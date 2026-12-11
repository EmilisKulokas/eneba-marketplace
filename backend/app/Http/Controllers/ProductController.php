<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'search' => 'nullable|string|max:100',
            'platform' => 'nullable|string|max:50',
            'region' => 'nullable|string|max:50',
            'max_price' => 'nullable|numeric|min:0',
            'sort' => 'nullable|in:price_asc,price_desc,name_asc'
        ]);

        $query = Product::withMin([
            'offers' => function ($query) {
                $query->whereHas('availableKeys');
            }
        ], 'price');

        // Search
        if ($request->filled('search')) {

            $search = trim($request->search);

            $query->where(function ($q) use ($search) {

                $q->where(
                    'name',
                    'ILIKE',
                    '%' . $search . '%'
                )
                ->orWhereRaw(
                    'word_similarity(?, name) >= 0.4',
                    [$search]
                );

            });
        }

        // Platform filter
        if ($request->filled('platform')) {
            $query->where(
                'platform',
                $request->platform
            );
        }

        // Region filter
        if ($request->filled('region')) {
            $query->where(
                'region',
                $request->region
            );
        }

        // Price filter
        if ($request->filled('max_price')) {

            $query->whereHas('offers', function ($q) use ($request) {

                $q->whereHas('availableKeys')
                    ->where(
                        'price',
                        '<=',
                        $request->max_price
                    );

            });
        }

        // Sorting
        switch ($request->sort) {

            case 'price_asc':
                $query->orderByRaw(
                    'offers_min_price ASC NULLS LAST'
                );
                break;

            case 'price_desc':
                $query->orderByRaw(
                    'offers_min_price DESC NULLS LAST'
                );
                break;

            case 'name_asc':
                $query->orderBy('name', 'asc');
                break;

            default:
                $query->orderBy('id');
        }

        return $query->get();
    }

    public function show($id)
    {
        return Product::with([
            'offers' => function ($query) {

                $query->with('seller')
                    ->withCount(
                        'availableKeys as available_stock'
                    );

            }
        ])->findOrFail($id);
    }
}