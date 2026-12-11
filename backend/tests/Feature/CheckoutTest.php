<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Product;
use App\Models\Seller;
use App\Models\Offer;
use App\Models\DigitalKey;
use Illuminate\Support\Str;
use Tests\DatabaseTestCase;

class CheckoutTest extends DatabaseTestCase
{
    private User $user;
    private Offer $offer;
    private string $token;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::create([
            'name' => 'Checkout Customer',
            'email' => 'checkout@example.com',
            'password' => 'TestPassword123'
        ]);

        $this->token = $this->user
            ->createToken('test-token')
            ->plainTextToken;

        $product = Product::create([
            'name' => 'Minecraft',
            'description' => 'Test product',
            'platform' => 'PC',
            'region' => 'Global',
            'image_url' => '/images/minecraft.jpg'
        ]);

        $seller = Seller::create([
            'name' => 'Test Seller',
            'rating' => 4.90
        ]);

        $this->offer = Offer::create([
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'price' => '14.99'
        ]);

        for ($i = 1; $i <= 3; $i++) {
            DigitalKey::create([
                'offer_id' => $this->offer->id,
                'code' => 'TEST-KEY-' . $i,
                'is_sold' => false
            ]);
        }
    }

    private function paymentData(
        int $quantity = 1,
        ?string $key = null
    ): array {
        return [
            'idempotency_key' => $key ?? (string) Str::uuid(),
            'items' => [
                [
                    'offer_id' => $this->offer->id,
                    'quantity' => $quantity
                ]
            ]
        ];
    }

    public function test_customer_can_complete_purchase(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/checkout', $this->paymentData())
            ->assertStatus(201)
            ->assertJsonPath('order.status', 'paid')
            ->assertJsonPath('order.total', '14.99')
            ->assertJsonPath('order.user_id', $this->user->id)
            ->assertJsonCount(1, 'order.items');

        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('order_items', 1);
    }

    public function test_multiple_copies_receive_unique_keys(): void
    {
        $response = $this->withToken($this->token)
            ->postJson('/api/checkout', $this->paymentData(2));

        $response->assertStatus(201)
            ->assertJsonPath('order.total', '29.98')
            ->assertJsonCount(2, 'order.items');

        $firstKey = $response->json(
            'order.items.0.digital_key.code'
        );

        $secondKey = $response->json(
            'order.items.1.digital_key.code'
        );

        $this->assertNotEmpty($firstKey);
        $this->assertNotEmpty($secondKey);
        $this->assertNotEquals($firstKey, $secondKey);
    }

    public function test_purchase_reduces_available_stock(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/checkout', $this->paymentData(2))
            ->assertStatus(201);

        $this->assertEquals(
            1,
            $this->offer->availableKeys()->count()
        );

        $this->assertEquals(
            2,
            DigitalKey::where('is_sold', true)->count()
        );
    }

    public function test_insufficient_stock_is_rejected(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/checkout', $this->paymentData(4))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['items']);

        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('order_items', 0);

        $this->assertEquals(
            3,
            $this->offer->availableKeys()->count()
        );
    }

    public function test_failed_purchase_rolls_back_all_items(): void
    {
        $secondOffer = Offer::create([
            'product_id' => $this->offer->product_id,
            'seller_id' => Seller::create([
                'name' => 'Second Seller',
                'rating' => 4.80
            ])->id,
            'price' => '19.99'
        ]);

        $body = [
            'idempotency_key' => (string) Str::uuid(),
            'items' => [
                [
                    'offer_id' => $this->offer->id,
                    'quantity' => 1
                ],
                [
                    'offer_id' => $secondOffer->id,
                    'quantity' => 1
                ]
            ]
        ];

        $this->withToken($this->token)
            ->postJson('/api/checkout', $body)
            ->assertStatus(422);

        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('order_items', 0);

        $this->assertEquals(
            3,
            $this->offer->availableKeys()->count()
        );
    }

    public function test_server_calculates_actual_price(): void
    {
        $body = $this->paymentData(2);

        $body['total'] = 0.01;
        $body['items'][0]['price'] = 0.01;

        $this->withToken($this->token)
            ->postJson('/api/checkout', $body)
            ->assertStatus(201)
            ->assertJsonPath('order.total', '29.98');
    }

    public function test_guest_cannot_checkout(): void
    {
        $this->postJson(
            '/api/checkout',
            $this->paymentData()
        )->assertStatus(401);

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_invalid_quantity_is_rejected(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/checkout', $this->paymentData(0))
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'items.0.quantity'
            ]);
    }

    public function test_invalid_offer_is_rejected(): void
    {
        $body = $this->paymentData();

        $body['items'][0]['offer_id'] = 999999;

        $this->withToken($this->token)
            ->postJson('/api/checkout', $body)
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'items.0.offer_id'
            ]);
    }

    public function test_empty_cart_is_rejected(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/checkout', [
                'idempotency_key' => (string) Str::uuid(),
                'items' => []
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['items']);
    }

    public function test_duplicate_request_returns_same_order(): void
    {
        $body = $this->paymentData();

        $first = $this->withToken($this->token)
            ->postJson('/api/checkout', $body)
            ->assertStatus(201);

        $second = $this->withToken($this->token)
            ->postJson('/api/checkout', $body)
            ->assertStatus(200);

        $this->assertEquals(
            $first->json('order.id'),
            $second->json('order.id')
        );

        $this->assertEquals(
            $first->json('order.items.0.digital_key.code'),
            $second->json('order.items.0.digital_key.code')
        );

        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('order_items', 1);

        $this->assertEquals(
            2,
            $this->offer->availableKeys()->count()
        );
    }

    public function test_modified_duplicate_request_is_rejected(): void
    {
        $key = (string) Str::uuid();

        $this->withToken($this->token)
            ->postJson('/api/checkout', $this->paymentData(1, $key))
            ->assertStatus(201);

        $this->withToken($this->token)
            ->postJson('/api/checkout', $this->paymentData(2, $key))
            ->assertStatus(409);

        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('order_items', 1);

        $this->assertEquals(
            2,
            $this->offer->availableKeys()->count()
        );
    }

    public function test_new_payment_key_creates_new_order(): void
    {
        $first = $this->withToken($this->token)
            ->postJson('/api/checkout', $this->paymentData())
            ->assertStatus(201);

        $second = $this->withToken($this->token)
            ->postJson('/api/checkout', $this->paymentData())
            ->assertStatus(201);

        $this->assertNotEquals(
            $first->json('order.id'),
            $second->json('order.id')
        );

        $this->assertDatabaseCount('orders', 2);
    }
}