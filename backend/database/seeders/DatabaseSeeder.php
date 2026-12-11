<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            MarketplaceSeeder::class,
            CatalogSeeder::class,
            DigitalKeySeeder::class,
            ProductImageSeeder::class,
        ]);
    }
}