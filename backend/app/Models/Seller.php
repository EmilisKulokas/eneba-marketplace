<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Seller extends Model
{
    protected $fillable = [
        'name',
        'rating'
    ];

    public function offers()
    {
        return $this->hasMany(Offer::class);
    }
}