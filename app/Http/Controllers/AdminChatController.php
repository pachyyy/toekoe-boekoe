<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AdminChatController extends Controller
{
    public function getUsers()
    {
        $adminId = Auth::id();

        $users = User::whereHas('sentMessages', function ($query) use ($adminId) {
            $query->where('receiver_id', $adminId);
        })->orWhereHas('receivedMessages', function ($query) use ($adminId) {
            $query->where('sender_id', $adminId);
        })->where('id', '!=', $adminId)->get();

        return response()->json($users);
    }

    public function getMessages(User $user)
    {
        $adminId = Auth::id();

        $messages = Message::where(function ($query) use ($adminId, $user) {
            $query->where('sender_id', $adminId)
                  ->where('receiver_id', $user->id);
        })->orWhere(function ($query) use ($adminId, $user) {
            $query->where('sender_id', $user->id)
                  ->where('receiver_id', $adminId);
        })->orderBy('created_at', 'asc')->get();

        return response()->json($messages);
    }

    public function sendMessage(Request $request, User $user)
    {
        $adminId = Auth::id();

        $request->validate([
            'message' => 'required|string',
        ]);

        $message = Message::create([
            'sender_id' => $adminId,
            'receiver_id' => $user->id,
            'message' => $request->message,
        ]);

        return response()->json($message, 201);
    }
}
