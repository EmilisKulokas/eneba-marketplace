<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'name',
        'description',
        'platform',
        'region',
        'image_url'
    ];

    public function offers()
    {
        return $this->hasMany(Offer::class);
    }
}