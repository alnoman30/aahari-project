<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ReservationController;
use Illuminate\Support\Facades\Route;

/*
| Every address here starts with /api.
| The React website (src/api/client.js) talks only to these routes.
*/

// ---------- Open to everyone ----------
Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::get('/settings', [CatalogController::class, 'settings']);
Route::get('/banners', [CatalogController::class, 'banners']);
Route::get('/categories', [CatalogController::class, 'categories']);
Route::get('/chefs', [CatalogController::class, 'chefs']);
Route::get('/charges', [CatalogController::class, 'charges']);
Route::get('/products', [CatalogController::class, 'products']);
Route::get('/products/{id}', [CatalogController::class, 'product'])->whereNumber('id');
Route::post('/coupons/apply', [CatalogController::class, 'applyCoupon']);

Route::get('/orders/track/{number}', [OrderController::class, 'track'])->middleware('throttle:30,1');
Route::post('/reservations', [ReservationController::class, 'store'])->middleware('throttle:10,1');

// SSLCommerz returns the customer here after an online payment.
Route::match(['get', 'post'], '/payment/success', [PaymentController::class, 'success']);
Route::match(['get', 'post'], '/payment/fail', [PaymentController::class, 'failed']);
Route::match(['get', 'post'], '/payment/cancel', [PaymentController::class, 'failed']);
Route::post('/payment/ipn', [PaymentController::class, 'ipn']);

// ---------- Logged-in customers ----------
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);

    Route::post('/products/{id}/reviews', [CatalogController::class, 'review'])->whereNumber('id');

    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{id}', [OrderController::class, 'show'])->whereNumber('id');
    Route::post('/orders/{id}/cancel', [OrderController::class, 'cancel'])->whereNumber('id');

    Route::get('/reservations', [ReservationController::class, 'index']);
});

// ---------- Admin panel ----------
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::get('/stats', [Admin\DashboardController::class, 'stats']);

    Route::get('/orders', [Admin\OrderController::class, 'index']);
    Route::get('/orders/{id}', [Admin\OrderController::class, 'show'])->whereNumber('id');
    Route::put('/orders/{id}', [Admin\OrderController::class, 'update'])->whereNumber('id');

    Route::get('/reservations', [Admin\ReservationController::class, 'index']);
    Route::put('/reservations/{id}', [Admin\ReservationController::class, 'update'])->whereNumber('id');
    Route::delete('/reservations/{id}', [Admin\ReservationController::class, 'destroy'])->whereNumber('id');

    Route::put('/settings', [Admin\SettingController::class, 'update']);
    Route::post('/upload', [Admin\UploadController::class, 'store']);

    // products, categories, chefs, coupons, charges, banners, users
    Route::get('/{resource}', [Admin\ResourceController::class, 'index']);
    Route::post('/{resource}', [Admin\ResourceController::class, 'store']);
    Route::put('/{resource}/{id}', [Admin\ResourceController::class, 'update'])->whereNumber('id');
    Route::delete('/{resource}/{id}', [Admin\ResourceController::class, 'destroy'])->whereNumber('id');
});
