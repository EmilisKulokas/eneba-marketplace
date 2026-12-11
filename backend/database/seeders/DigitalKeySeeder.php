<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Offer;
use App\Models\DigitalKey;

class DigitalKeySeeder extends Seeder
{
    public function run(): void
    {
        $offers = Offer::all();

        foreach ($offers as $offer) {
            for ($i = 1; $i <= 20; $i++) {

                $code = 'DEMO-' . $offer->id . '-' .
                    str_pad($i, 5, '0', STR_PAD_LEFT);

                DigitalKey::firstOrCreate(
                    ['code' => $code],
                    [
                        'offer_id' => $offer->id,
                        'is_sold' => false
                    ]
                );
            }
        }
    }
}