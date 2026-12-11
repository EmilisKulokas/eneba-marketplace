<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Order;
use Tests\DatabaseTestCase;

class OrderSecurityTest extends DatabaseTestCase
{
    private User $firstUser;
    private User $secondUser;

    private Order $firstOrder;
    private Order $secondOrder;

    protected function setUp(): void
    {
        parent::setUp();

        $this->firstUser = User::create([
            'name' => 'First Customer',
            'email' => 'first@example.com',
            'password' => 'TestPassword123'
        ]);

        $this->secondUser = User::create([
            'name' => 'Second Customer',
            'email' => 'second@example.com',
            'password' => 'TestPassword123'
        ]);

        $this->firstOrder = Order::create([
            'user_id' => $this->firstUser->id,
            'total' => '14.99',
            'status' => 'paid'
        ]);

        $this->secondOrder = Order::create([
            'user_id' => $this->secondUser->id,
            'total' => '29.99',
            'status' => 'paid'
        ]);
    }

    public function test_guest_cannot_view_order_history(): void
    {
        $this->getJson('/api/orders')
            ->assertStatus(401);
    }

    public function test_guest_cannot_view_individual_order(): void
    {
        $this->getJson(
            '/api/orders/' . $this->firstOrder->id
        )->assertStatus(401);
    }

    public function test_customer_only_sees_own_orders(): void
    {
        $token = $this->firstUser
            ->createToken('test-token')
            ->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/orders')
            ->assertStatus(200)
            ->assertJsonCount(1)
            ->assertJsonPath(
                '0.id',
                $this->firstOrder->id
            )
            ->assertJsonMissing([
                'id' => $this->secondOrder->id
            ]);
    }

    public function test_customer_can_view_own_order(): void
    {
        $token = $this->firstUser
            ->createToken('test-token')
            ->plainTextToken;

        $this->withToken($token)
            ->getJson(
                '/api/orders/' . $this->firstOrder->id
            )
            ->assertStatus(200)
            ->assertJsonPath(
                'id',
                $this->firstOrder->id
            );
    }

    public function test_customer_cannot_view_another_users_order(): void
    {
        $token = $this->firstUser
            ->createToken('test-token')
            ->plainTextToken;

        $this->withToken($token)
            ->getJson(
                '/api/orders/' . $this->secondOrder->id
            )
            ->assertStatus(404);
    }

    public function test_nonexistent_order_returns_404(): void
    {
        $token = $this->firstUser
            ->createToken('test-token')
            ->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/orders/999999')
            ->assertStatus(404);
    }
}