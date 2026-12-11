<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('digital_keys', function (Blueprint $table) {
            $table->id();

            $table->foreignId('offer_id')
                ->constrained('offers');

            $table->string('code')->unique();

            $table->boolean('is_sold')->default(false);

            $table->timestamps();

            $table->index(['offer_id', 'is_sold']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('digital_keys');
    }
};