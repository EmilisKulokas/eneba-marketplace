<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;
use App\Models\Seller;
use App\Models\Offer;

class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $sellerData = [
            ['GameHub', 4.95],
            ['KeyMarket', 4.80],
            ['DigitalStore', 4.70],
            ['PixelGames', 4.90],
            ['GameVault', 4.85],
            ['NextLevel', 4.75]
        ];

        $sellers = [];

        foreach ($sellerData as $data) {
            $sellers[] = Seller::firstOrCreate(
                ['name' => $data[0]],
                ['rating' => $data[1]]
            );
        }

        $games = [

            [
                'Cyberpunk 2077',
                'Explore Night City in an open-world action RPG.',
                'Steam', 'Global',
                'cyberpunk-2077', 2499
            ],

            [
                'Red Dead Redemption 2',
                'Experience an adventure through the American frontier.',
                'Rockstar', 'Global',
                'red-dead-redemption-2', 1999
            ],

            [
                'Hogwarts Legacy',
                'Explore a magical world and discover powerful spells.',
                'Steam', 'Europe',
                'hogwarts-legacy', 2199
            ],

            [
                'The Witcher 3',
                'Become a monster hunter in a vast fantasy world.',
                'Steam', 'Global',
                'witcher-3', 899
            ],

            [
                'Terraria',
                'Dig, explore, build and fight in a sandbox adventure.',
                'Steam', 'Global',
                'terraria', 499
            ],

            [
                'Stardew Valley',
                'Build your farm and become part of a charming community.',
                'Steam', 'Global',
                'stardew-valley', 799
            ],

            [
                'Rust',
                'Survive, gather resources and build your own base.',
                'Steam', 'Europe',
                'rust', 2999
            ],

            [
                'Euro Truck Simulator 2',
                'Travel across Europe and manage a trucking business.',
                'Steam', 'Global',
                'euro-truck-simulator-2', 999
            ],

            [
                'Forza Horizon 5',
                'Explore Mexico and race a collection of amazing cars.',
                'Steam', 'Europe',
                'forza-horizon-5', 3499
            ],

            [
                'God of War',
                'Embark on a mythological adventure with Kratos.',
                'Steam', 'Global',
                'god-of-war', 2799
            ],

            [
                'Hades',
                'Battle through the underworld in a fast-paced roguelike.',
                'Steam', 'Global',
                'hades', 1299
            ],

            [
                'Hollow Knight',
                'Discover a mysterious underground kingdom.',
                'Steam', 'Global',
                'hollow-knight', 649
            ],

            [
                'Resident Evil 4',
                'Experience a thrilling survival horror adventure.',
                'Steam', 'Europe',
                'resident-evil-4', 2949
            ],

            [
                'Sekiro: Shadows Die Twice',
                'Master sword combat in a challenging action adventure.',
                'Steam', 'Global',
                'sekiro', 3449
            ],

            [
                'Dark Souls III',
                'Explore a dark fantasy world filled with challenges.',
                'Steam', 'Europe',
                'dark-souls-3', 2299
            ],

            [
                "No Man's Sky",
                'Explore planets and discover an enormous universe.',
                'Steam', 'Global',
                'no-mans-sky', 1899
            ],

            [
                'Subnautica',
                'Explore an alien ocean and survive beneath the waves.',
                'Steam', 'Global',
                'subnautica', 1199
            ],

            [
                'Portal 2',
                'Solve creative puzzles using portal technology.',
                'Steam', 'Global',
                'portal-2', 299
            ],

            [
                'Civilization VI',
                'Build a civilization and lead it through history.',
                'Steam', 'Global',
                'civilization-6', 599
            ],

            [
                'ARK: Survival Ascended',
                'Survive in a world populated by prehistoric creatures.',
                'Steam', 'Europe',
                'ark-survival-ascended', 2999
            ],

            [
                'Project Zomboid',
                'Survive a zombie apocalypse in an open-world sandbox.',
                'Steam', 'Global',
                'project-zomboid', 1399
            ]
        ];

        foreach ($games as $index => $game) {

            $product = Product::firstOrCreate(
                ['name' => $game[0]],
                [
                    'description' => $game[1],
                    'platform' => $game[2],
                    'region' => $game[3],
                    'image_url' => '/images/' . $game[4] . '.svg'
                ]
            );

            for ($i = 0; $i < 3; $i++) {

                $seller = $sellers[
                    ($index + $i) % count($sellers)
                ];

                $priceCents = $game[5] + $i * 150;

                Offer::firstOrCreate(
                    [
                        'product_id' => $product->id,
                        'seller_id' => $seller->id
                    ],
                    [
                        'price' => number_format(
                            $priceCents / 100,
                            2,
                            '.',
                            ''
                        )
                    ]
                );
            }
        }
    }
}