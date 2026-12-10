<?php

namespace App\Policies;

use App\Models\Conversation;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class ConversationPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Conversation $conversation): bool
    {
        return $conversation->estParticipant($user->id);
    }

    public function create(User $user): bool
    {
        return $user->estEncadrant() || $user->estStagiaire();
    }

    public function update(User $user, Conversation $conversation): bool
    {
        return false;
    }

    public function delete(User $user, Conversation $conversation): bool
    {
        return false;
    }

    public function sendMessage(User $user, Conversation $conversation): bool
    {
        if (!$conversation->estParticipant($user->id)) {
            return false;
        }

        if ($conversation->type === 'annonce') {
            return $user->estEncadrant() && $conversation->cree_par === $user->id;
        }

        if ($conversation->type === 'privee') {
            return true;
        }

        return false;
    }
}
