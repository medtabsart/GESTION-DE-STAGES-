<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function index(Request $request, Conversation $conversation)
    {
        $this->authorize('view', $conversation);

        $messages = $conversation->messages()
            ->with(['expediteur', 'reads'])
            ->orderBy('envoye_le')
            ->paginate(30);

        return response()->json($messages);
    }

    public function store(Request $request, Conversation $conversation)
    {
        $this->authorize('sendMessage', $conversation);

        $request->validate([
            'contenu' => 'required|string|max:5000',
            'piece_jointe' => 'nullable|file|max:10240',
        ]);

        $message = $conversation->messages()->create([
            'expediteur_id' => $request->user()->id,
            'contenu' => $request->contenu,
            'piece_jointe' => $request->file('piece_jointe') ? $request->file('piece_jointe')->store('attachments', 'private') : null,
        ]);

        $conversation->update(['dernier_message_at' => now()]);

        rescue(fn () => event(new \App\Events\MessageSent($message)));

        return response()->json($message->load('expediteur'), 201);
    }

    public function markAsRead(Request $request, Message $message)
    {
        $this->authorize('markAsRead', $message);

        $message->marquerCommeLuPar($request->user()->id);

        return response()->json(['message' => 'Message marqué comme lu.']);
    }
}
