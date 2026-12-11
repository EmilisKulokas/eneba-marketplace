<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;

class ProductImageSeeder extends Seeder
{
    public function run(): void
    {
        $images = [
            'Minecraft' => 'minecraft.jpg',
            'Grand Theft Auto V' => 'gta5.jpg',
            'Elden Ring' => 'elden-ring.jpg',
            'Cyberpunk 2077' => 'cyberpunk.jpg',
            'Red Dead Redemption 2' => 'red-dead-redemption-2.jpg',
            'Hogwarts Legacy' => 'hogwarts-legacy.jpg',
            'The Witcher 3' => 'the-witcher-3.jpg',
            'Terraria' => 'terraria.jpg',
            'Stardew Valley' => 'stardew-valley.jpg',
            'Rust' => 'rust.jpg',
            'Euro Truck Simulator 2' => 'euro-truck-simulator-2.jpg',
            'Forza Horizon 5' => 'forza5.jpg',
            'God of War' => 'god-of-war.jpg',
            'Hades' => 'hades.jpg',
            'Hollow Knight' => 'hollow-knight.jpg',
            'Resident Evil 4' => 'resident-evil-4.jpg',
            'Sekiro: Shadows Die Twice' => 'sekiro.jpg',
            'Dark Souls III' => 'dark-souls-3.jpg',
            "No Man's Sky" => 'no-mans-sky.jpg',
            'Subnautica' => 'subnautica.jpg',
            'Portal 2' => 'portal2.jpg',
            'Civilization VI' => 'civilization.jpg',
            'ARK: Survival Ascended' => 'ark.jpg',
            'Project Zomboid' => 'project-zomboid.jpg'
        ];

        foreach ($images as $name => $image) {

            $product = Product::where('name', $name)->first();

            if ($product) {

                $product->update([
                    'image_url' => '/images/' . $image
                ]);

                $this->command->info(
                    $name . ' -> ' . $image
                );

            } else {

                $this->command->warn(
                    'Product not found: ' . $name
                );

            }
        }
    }
}