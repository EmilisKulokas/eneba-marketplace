<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DigitalKey extends Model
{
    protected $fillable = [
        'offer_id',
        'code',
        'is_sold'
    ];

    protected $casts = [
        'is_sold' => 'boolean'
    ];

    public function offer()
    {
        return $this->belongsTo(Offer::class);
    }
}