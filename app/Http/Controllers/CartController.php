<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Cart;
use App\Models\CartItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CartController extends Controller
{
    /**
     * Display the specified resource (the user's cart).
     */
    public function show(Request $request)
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $cart = $user->cart()->with('items.book')->where('status', 'active')->first();

        if (!$cart) {
            $cart = $user->cart()->create([
                'status' => 'active',
            ]);
            // We load the relationships for the newly created cart
            $cart->load('items.book');
        }

        return response()->json($cart);
    }

    /**
     * Add an item to the cart.
     */
    public function addItem(Request $request)
    {
        try {
            $request->validate([
                'book_id' => 'required|exists:books,id',
                'quantity' => 'required|integer|min:1',
            ]);

            $user = Auth::user();
            if (!$user) {
                return response()->json(['message' => 'Unauthenticated.'], 401);
            }

            $book = Book::find($request->book_id);
            if (!$book) {
                return response()->json(['message' => 'Book not found.'], 404);
            }

            $cart = $user->cart()->where('status', 'active')->first();

            if (!$cart) {
                $cart = $user->cart()->create([
                    'user_id' => $user->id,
                    'status' => 'active'
                ]);
            }

            $cartItem = $cart->items()->where('book_id', $book->id)->first();

            if ($cartItem) {
                $cartItem->quantity += $request->quantity;
                $cartItem->save();
            } else {
                $cartItem = $cart->items()->create([
                    'book_id' => $book->id,
                    'quantity' => $request->quantity,
                    'price_at_time_of_addition' => $book->price,
                ]);
            }

            return response()->json($cartItem->load('book'), 201);
        } catch (\Exception $e) {
            // Log the exception for server-side debugging
            \Illuminate\Support\Facades\Log::error('Error adding item to cart: ' . $e->getMessage(), ['exception' => $e]);
            return response()->json(['message' => 'Failed to add item to cart.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Update the quantity of an item in the cart.
     */
    public function updateItem(Request $request, CartItem $cartItem)
    {
        $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $user = Auth::user();
        if (!$user || $cartItem->cart->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $cartItem->quantity = $request->quantity;
        $cartItem->save();

        return response()->json($cartItem->load('book'));
    }

    /**
     * Remove an item from the cart.
     */
    public function removeItem(CartItem $cartItem)
    {
        $user = Auth::user();
        if (!$user || $cartItem->cart->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $cartItem->delete();

        return response()->json(null, 204);
    }
}
