<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::get('/cart', [\App\Http\Controllers\CartController::class, 'show']);
    Route::post('/cart/items', [\App\Http\Controllers\CartController::class, 'addItem']);
    Route::put('/cart/items/{cartItem}', [\App\Http\Controllers\CartController::class, 'updateItem']);
    Route::delete('/cart/items/{cartItem}', [\App\Http\Controllers\CartController::class, 'removeItem']);

    Route::post('/checkout', [\App\Http\Controllers\TransactionController::class, 'checkout']);
    Route::get('/transactions', [\App\Http\Controllers\TransactionController::class, 'getUserTransactions']);

    Route::get('/chat/{user}', [\App\Http\Controllers\ChatController::class, 'fetchMessages']);
    Route::post('/chat/{user}', [\App\Http\Controllers\ChatController::class, 'sendMessage']);
});

Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::get('/chats/users', [\App\Http\Controllers\AdminChatController::class, 'getUsers']);
    Route::get('/chats/{user}', [\App\Http\Controllers\AdminChatController::class, 'getMessages']);
    Route::post('/chats/{user}', [\App\Http\Controllers\AdminChatController::class, 'sendMessage']);
    Route::put('/users/{user}/toggle-admin', [\App\Http\Controllers\UserController::class, 'toggleAdmin']);

    Route::get('/carts/users', [\App\Http\Controllers\AdminCartController::class, 'getUsers']);
    Route::get('/carts/{user}', [\App\Http\Controllers\AdminCartController::class, 'getUserCart']);

    Route::get('/transactions', [\App\Http\Controllers\AdminTransactionController::class, 'index']);
    Route::put('/transactions/{transaction}/status', [\App\Http\Controllers\AdminTransactionController::class, 'updateStatus']);
    Route::delete('/transactions/{transaction}', [\App\Http\Controllers\AdminTransactionController::class, 'destroy']);
});

Route::apiResource('books', \App\Http\Controllers\BookController::class);
Route::apiResource('categories', \App\Http\Controllers\CategoryController::class);
Route::apiResource('users', \App\Http\Controllers\UserController::class);
