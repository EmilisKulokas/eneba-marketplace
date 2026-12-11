<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;
use App\Models\Seller;
use App\Models\Offer;

class MarketplaceSeeder extends Seeder
{
    public function run(): void
    {
        // Create sellers
        $seller1 = Seller::firstOrCreate(
            ['name' => 'GameHub'],
            ['rating' => 4.95]
        );

        $seller2 = Seller::firstOrCreate(
            ['name' => 'KeyMarket'],
            ['rating' => 4.80]
        );

        $seller3 = Seller::firstOrCreate(
            ['name' => 'DigitalStore'],
            ['rating' => 4.70]
        );

        // Create products
        $product1 = Product::firstOrCreate(
            ['name' => 'Minecraft'],
            [
                'description' => 'Explore, build and survive in an endless world.',
                'platform' => 'PC',
                'region' => 'Global',
                'image_url' => '/images/minecraft.jpg'
            ]
        );

        $product2 = Product::firstOrCreate(
            ['name' => 'Grand Theft Auto V'],
            [
                'description' => 'Explore the open world of Los Santos.',
                'platform' => 'Rockstar',
                'region' => 'Global',
                'image_url' => '/images/gta5.jpg'
            ]
        );

        $product3 = Product::firstOrCreate(
            ['name' => 'Elden Ring'],
            [
                'description' => 'Explore the mysterious Lands Between.',
                'platform' => 'Steam',
                'region' => 'Europe',
                'image_url' => '/images/elden-ring.jpg'
            ]
        );

        // Create seller offers
        $offers = [
            [$product1, $seller1, '14.99'],
            [$product1, $seller2, '15.49'],
            [$product1, $seller3, '16.99'],

            [$product2, $seller1, '19.99'],
            [$product2, $seller2, '17.49'],
            [$product2, $seller3, '18.99'],

            [$product3, $seller1, '34.99'],
            [$product3, $seller2, '32.49'],
            [$product3, $seller3, '35.99']
        ];

        foreach ($offers as [$product, $seller, $price]) {
            Offer::updateOrCreate(
                [
                    'product_id' => $product->id,
                    'seller_id' => $seller->id
                ],
                ['price' => $price]
            );
        }
    }
}