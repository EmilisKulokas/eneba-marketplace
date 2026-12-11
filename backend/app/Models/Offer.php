<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Offer extends Model
{
    protected $fillable = [
        'product_id',
        'seller_id',
        'price'
    ];

    protected $casts = [
        'price' => 'decimal:2'
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function seller()
    {
        return $this->belongsTo(Seller::class);
    }

    public function digitalKeys()
    {
        return $this->hasMany(DigitalKey::class);
    }

    public function availableKeys()
    {
        return $this->hasMany(DigitalKey::class)
            ->where('is_sold', false);
    }
}