<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\Seller;
use App\Models\Offer;
use App\Models\DigitalKey;
use Tests\DatabaseTestCase;

class MarketplaceTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $product = Product::create([
            'name' => 'Minecraft',
            'description' => 'Test game description',
            'platform' => 'PC',
            'region' => 'Global',
            'image_url' => '/images/minecraft.jpg'
        ]);

        $seller = Seller::create([
            'name' => 'Test Seller',
            'rating' => 4.90
        ]);

        $offer = Offer::create([
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'price' => '14.99'
        ]);

        DigitalKey::create([
            'offer_id' => $offer->id,
            'code' => 'TEST-KEY-00001',
            'is_sold' => false
        ]);
    }

    public function test_api_is_working(): void
    {
        $this->getJson('/api/health')
            ->assertStatus(200)
            ->assertJson([
                'status' => 'ok'
            ]);
    }

    public function test_products_can_be_retrieved(): void
    {
        $this->getJson('/api/products')
            ->assertStatus(200)
            ->assertJsonCount(1)
            ->assertJsonFragment([
                'name' => 'Minecraft'
            ]);
    }

    public function test_partial_search_works(): void
    {
        $this->getJson('/api/products?search=mine')
            ->assertStatus(200)
            ->assertJsonCount(1)
            ->assertJsonFragment([
                'name' => 'Minecraft'
            ]);
    }

    public function test_typo_tolerant_search_works(): void
    {
        $this->getJson('/api/products?search=mincraft')
            ->assertStatus(200)
            ->assertJsonCount(1)
            ->assertJsonFragment([
                'name' => 'Minecraft'
            ]);
    }

    public function test_platform_filter_works(): void
    {
        $this->getJson('/api/products?platform=PC')
            ->assertStatus(200)
            ->assertJsonCount(1);

        $this->getJson('/api/products?platform=Steam')
            ->assertStatus(200)
            ->assertJsonCount(0);
    }

    public function test_region_filter_works(): void
    {
        $this->getJson('/api/products?region=Global')
            ->assertStatus(200)
            ->assertJsonCount(1);

        $this->getJson('/api/products?region=Europe')
            ->assertStatus(200)
            ->assertJsonCount(0);
    }

    public function test_price_filter_works(): void
    {
        $this->getJson('/api/products?max_price=20')
            ->assertStatus(200)
            ->assertJsonCount(1);

        $this->getJson('/api/products?max_price=10')
            ->assertStatus(200)
            ->assertJsonCount(0);
    }

    public function test_product_details_include_seller_and_stock(): void
    {
        $product = Product::firstOrFail();

        $this->getJson('/api/products/' . $product->id)
            ->assertStatus(200)
            ->assertJsonPath('name', 'Minecraft')
            ->assertJsonPath(
                'offers.0.seller.name',
                'Test Seller'
            )
            ->assertJsonPath(
                'offers.0.available_stock',
                1
            )
            ->assertDontSee('TEST-KEY-00001');
    }

    public function test_nonexistent_product_returns_404(): void
    {
        $this->getJson('/api/products/999999')
            ->assertStatus(404);
    }

    public function test_homepage_returns_dynamic_sections(): void
    {
        $this->getJson('/api/homepage')
            ->assertStatus(200)
            ->assertJsonCount(3, 'sections')
            ->assertJsonPath(
                'sections.0.products.0.name',
                'Minecraft'
            );
    }
}