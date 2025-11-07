<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');
Route::get('/about', function () {
    return Inertia::render('about', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('about');
Route::get('/books', function () {
    return Inertia::render('bookList', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('bookList');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->middleware('admin')->name('dashboard');

    Route::get('dashboard/books', function () {
        return Inertia::render('books/indexBooks');
    })->middleware('admin')->name('dashboard.books');

    Route::get('dashboard/books/update/{id}', function ($id) {
        return Inertia::render('books/updateBook', ['id' => $id]);
    })->middleware('admin')->name('dashboard.books.update');

    Route::get('dashboard/categories', function () {
        return Inertia::render('categories/indexCategories');
    })->middleware('admin')->name('dashboard.categories');

    Route::get('dashboard/categories/update/{id}', function ($id) {
        return Inertia::render('categories/updateCategory', ['id' => $id]);
    })->middleware('admin')->name('dashboard.categories.update');

    Route::get('dashboard/users', function () {
        return Inertia::render('users/indexUsers');
    })->middleware('admin')->name('dashboard.users');

    Route::get('dashboard/chats', function () {
        return Inertia::render('dashboard/chats');
    })->middleware('admin')->name('dashboard.chats');

    Route::get('dashboard/carts', function () {
        return Inertia::render('dashboard/Carts');
    })->middleware('admin')->name('dashboard.carts');

    Route::get('dashboard/transactions', function () {
        return Inertia::render('dashboard/Transactions');
    })->middleware('admin')->name('dashboard.transactions');

    Route::get('cart', function () {
        return Inertia::render('Cart');
    })->name('cart');

    Route::get('chat', function () {
        return Inertia::render('main/chat');
    })->name('chat');
});

require __DIR__.'/settings.php';
