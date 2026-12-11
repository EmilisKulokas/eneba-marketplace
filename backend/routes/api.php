<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\HomepageController;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'message' => 'Marketplace API is working!'
    ]);
});

// Homepage
Route::get('/homepage', [
    HomepageController::class, 'index'
]);

// Products
Route::get('/products', [
    ProductController::class, 'index'
]);

Route::get('/products/{id}', [
    ProductController::class, 'show'
]);

// Authentication
Route::middleware('throttle:10,1')->group(function () {

    Route::post('/register', [
        AuthController::class, 'register'
    ]);

    Route::post('/login', [
        AuthController::class, 'login'
    ]);

});

// Protected endpoints
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::post('/logout', [
        AuthController::class, 'logout'
    ]);

    Route::post('/checkout', [
        CheckoutController::class, 'checkout'
    ])->middleware('throttle:10,1');

    Route::get('/orders', [
        CheckoutController::class, 'orders'
    ]);

    Route::get('/orders/{id}', [
        CheckoutController::class, 'show'
    ]);

});