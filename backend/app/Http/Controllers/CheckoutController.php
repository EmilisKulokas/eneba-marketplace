<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Offer;
use App\Models\DigitalKey;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function checkout(Request $request)
    {
        $validated = $request->validate([
            'idempotency_key' => 'required|uuid',

            'items' => 'required|array|min:1|max:50',

            'items.*.offer_id' =>
                'required|integer|distinct|exists:offers,id',

            'items.*.quantity' =>
                'required|integer|min:1|max:10'
        ]);

        $userId = $request->user()->id;

        $items = collect($validated['items'])
            ->map(function ($item) {
                return [
                    'offer_id' => (int) $item['offer_id'],
                    'quantity' => (int) $item['quantity']
                ];
            })
            ->sortBy('offer_id')
            ->values()
            ->all();

        $requestHash = hash(
            'sha256',
            json_encode($items)
        );

        $result = DB::transaction(function () use (
            $userId,
            $validated,
            $items,
            $requestHash
        ) {

            // Prevent simultaneous purchases by the same user
            User::query()
                ->lockForUpdate()
                ->findOrFail($userId);

            // Check whether this purchase already exists
            $existingOrder = Order::where('user_id', $userId)
                ->where(
                    'idempotency_key',
                    $validated['idempotency_key']
                )
                ->first();

            if ($existingOrder) {

                if ($existingOrder->request_hash !== $requestHash) {
                    abort(
                        409,
                        'This payment request ID has already been used with different items.'
                    );
                }

                return [
                    'order' => $existingOrder,
                    'reused' => true
                ];
            }

            // Create a new order
            $order = Order::create([
                'user_id' => $userId,
                'total' => '0.00',
                'status' => 'paid',
                'idempotency_key' => $validated['idempotency_key'],
                'request_hash' => $requestHash
            ]);

            $totalCents = 0;

            foreach ($items as $item) {

                $offer = Offer::query()
                    ->lockForUpdate()
                    ->findOrFail($item['offer_id']);

                $quantity = $item['quantity'];

                $keys = DigitalKey::where(
                    'offer_id',
                    $offer->id
                )
                    ->where('is_sold', false)
                    ->orderBy('id')
                    ->limit($quantity)
                    ->lockForUpdate()
                    ->get();

                if ($keys->count() < $quantity) {

                    throw ValidationException::withMessages([
                        'items' => [
                            'Not enough digital keys are available.'
                        ]
                    ]);
                }

                foreach ($keys as $key) {

                    OrderItem::create([
                        'order_id' => $order->id,
                        'offer_id' => $offer->id,
                        'digital_key_id' => $key->id,
                        'price' => $offer->price
                    ]);

                    $key->update([
                        'is_sold' => true
                    ]);

                    $totalCents += (int) round(
                        (float) $offer->price * 100
                    );
                }
            }

            $order->update([
                'total' => number_format(
                    $totalCents / 100,
                    2,
                    '.',
                    ''
                )
            ]);

            return [
                'order' => $order,
                'reused' => false
            ];

        }, 3);

        return response()->json([
            'message' => $result['reused']
                ? 'Existing purchase retrieved.'
                : 'Purchase completed successfully.',

            'order' => $result['order']->load([
                'items.offer.product',
                'items.offer.seller',
                'items.digitalKey'
            ])

        ], $result['reused'] ? 200 : 201);
    }

    public function orders(Request $request)
    {
        return Order::where(
            'user_id',
            $request->user()->id
        )
            ->with([
                'items.offer.product',
                'items.offer.seller',
                'items.digitalKey'
            ])
            ->latest('id')
            ->get();
    }

    public function show(Request $request, $id)
    {
        return Order::where(
            'user_id',
            $request->user()->id
        )
            ->with([
                'items.offer.product',
                'items.offer.seller',
                'items.digitalKey'
            ])
            ->findOrFail($id);
    }
}