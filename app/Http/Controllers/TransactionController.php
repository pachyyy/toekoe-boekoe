<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class TransactionController extends Controller
{
    public function checkout(Request $request)
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $cart = $user->cart()->with('items.book')->where('status', 'active')->first();

        if (!$cart || $cart->items->isEmpty()) {
            return response()->json(['message' => 'Cart is empty.'], 400);
        }

        $totalAmount = $cart->items->sum(function ($item) {
            return $item->quantity * $item->book->price;
        });

        $transactionCode = Str::random(10);

        $transaction = Transaction::create([
            'user_id' => $user->id,
            'transaction_code' => $transactionCode,
            'total_amount' => $totalAmount,
            'status' => 'pending',
        ]);

        // Update cart status to completed and associate with transaction
        $cart->status = 'completed';
        $cart->transaction_id = $transaction->id;
        $cart->save();

        // Create a new active cart for the user
        $user->cart()->create([
            'status' => 'active'
        ]);

        return response()->json(['message' => 'Checkout successful!', 'transaction' => $transaction], 201);
    }

    public function getUserTransactions(Request $request)
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $transactions = $user->transactions()->where('status', 'accepted')->with('user', 'cart.items.book')->get();

        return response()->json($transactions);
    }
}
