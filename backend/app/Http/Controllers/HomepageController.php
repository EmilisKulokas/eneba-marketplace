<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Support\Facades\DB;

class HomepageController extends Controller
{
    private function availableProducts()
    {
        $availableOffer = function ($query) {
            $query->whereExists(function ($keys) {
                $keys->selectRaw('1')
                    ->from('digital_keys')
                    ->whereColumn(
                        'digital_keys.offer_id',
                        'offers.id'
                    )
                    ->where('is_sold', false);
            });
        };

        return Product::query()
            ->whereHas('offers', $availableOffer)
            ->withMin([
                'offers' => $availableOffer
            ], 'price');
    }

    public function index()
    {
        $bestDeals = $this->availableProducts()
            ->orderBy('offers_min_price')
            ->orderBy('id')
            ->limit(6)
            ->get();

        $popularGames = $this->availableProducts()
            ->addSelect([
                'sales_count' => DB::table('order_items')
                    ->join(
                        'offers',
                        'offers.id',
                        '=',
                        'order_items.offer_id'
                    )
                    ->join(
                        'orders',
                        'orders.id',
                        '=',
                        'order_items.order_id'
                    )
                    ->whereColumn(
                        'offers.product_id',
                        'products.id'
                    )
                    ->where('orders.status', 'paid')
                    ->selectRaw('COUNT(*)')
            ])
            ->orderByDesc('sales_count')
            ->orderBy('id')
            ->limit(6)
            ->get();

        $recentlyAdded = $this->availableProducts()
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(6)
            ->get();

        return response()->json([
            'sections' => [
                [
                    'id' => 'best-deals',
                    'title' => 'Best deals',
                    'description' => 'Great games at great prices.',
                    'products' => $bestDeals
                ],
                [
                    'id' => 'popular-games',
                    'title' => 'Popular games',
                    'description' => 'Discover what our customers are buying.',
                    'products' => $popularGames
                ],
                [
                    'id' => 'recently-added',
                    'title' => 'Recently added',
                    'description' => 'Explore the latest additions to our marketplace.',
                    'products' => $recentlyAdded
                ]
            ]
        ]);
    }
}