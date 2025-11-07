<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class AdminCartController extends Controller
{
    public function getUsers()
    {
        // Return all users except admin users, or adjust as needed
        $users = User::where('is_admin', false)->get();
        return response()->json($users);
    }

    public function getUserCart(User $user)
    {
        $cart = $user->cart()->with('items.book')->where('status', 'active')->first();

        if (!$cart || $cart->items->isEmpty()) {
            return response()->json(['message' => 'User cart is empty.', 'items' => []]);
        }

        return response()->json($cart);
    }
}
