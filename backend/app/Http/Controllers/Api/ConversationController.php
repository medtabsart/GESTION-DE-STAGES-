<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\User;
use App\Services\Annonces;
use Illuminate\Http\Request;

class ConversationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $conversations = $user->conversations()
            ->with(['participants', 'lastMessage'])
            ->orderByDesc('dernier_message_at')
            ->get();

        $conversations->transform(function ($conversation) use ($user) {
            $conversation->non_lus_count = $conversation->nonLusPour($user->id);
            return $conversation;
        });

        return response()->json($conversations);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Conversation::class);

        $request->validate([
            'stagiaire_id' => 'required|exists:users,id',
        ]);

        $user = $request->user();
        $stagiaire = User::findOrFail($request->stagiaire_id);

        if (!$user->estEncadrant()) {
            return response()->json(['message' => 'Seuls les encadrants peuvent créer des conversations.'], 403);
        }

        if (!$user->stagiairesActifs()->where('users.id', $stagiaire->id)->exists()) {
            return response()->json(['message' => 'Ce stagiaire ne vous est pas affecté.'], 403);
        }

        $existingConversation = Conversation::privee()
            ->whereHas('participants', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            })
            ->whereHas('participants', function ($q) use ($stagiaire) {
                $q->where('user_id', $stagiaire->id);
            })
            ->first();

        if ($existingConversation) {
            return response()->json($existingConversation);
        }

        $conversation = Conversation::create([
            'type' => 'privee',
            'cree_par' => $user->id,
        ]);

        $conversation->participants()->attach($user->id, [
            'role_dans_conversation' => 'expediteur',
            'rejoint_le' => now(),
        ]);

        $conversation->participants()->attach($stagiaire->id, [
            'role_dans_conversation' => 'destinataire',
            'rejoint_le' => now(),
        ]);

        return response()->json($conversation->load('participants'), 201);
    }

    public function show(Conversation $conversation)
    {
        $this->authorize('view', $conversation);
        return response()->json($conversation->load(['participants', 'messages.expediteur']));
    }

    public function createAnnouncement(Request $request)
    {
        $request->validate([
            'contenu' => 'required|string|max:5000',
            'piece_jointe' => 'nullable|file|max:10240',
        ]);

        $user = $request->user();
        $stagiaires = $user->stagiairesActifs()->where('users.actif', true)->get();

        if ($stagiaires->isEmpty()) {
            return response()->json(['message' => 'Aucun stagiaire affecté.'], 400);
        }

        $conversation = Conversation::create([
            'type' => 'annonce',
            'cree_par' => $user->id,
        ]);

        $conversation->participants()->attach($user->id, [
            'role_dans_conversation' => 'expediteur',
            'rejoint_le' => now(),
        ]);

        foreach ($stagiaires as $stagiaire) {
            $conversation->participants()->attach($stagiaire->id, [
                'role_dans_conversation' => 'destinataire',
                'rejoint_le' => now(),
            ]);
        }

        $message = $conversation->messages()->create([
            'expediteur_id' => $user->id,
            'contenu' => $request->contenu,
            'piece_jointe' => $request->file('piece_jointe') ? $request->file('piece_jointe')->store('attachments', 'private') : null,
        ]);

        $conversation->update(['dernier_message_at' => now()]);

        Annonces::diffuser($user, $stagiaires, $request->contenu, $conversation->id);

        return response()->json($conversation->load(['participants', 'messages']), 201);
    }
}
