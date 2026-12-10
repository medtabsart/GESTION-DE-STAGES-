<?php

namespace App\Policies;

use App\Models\Message;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class MessagePolicy
{
    use HandlesAuthorization;

    public function view(User $user, Message $message): bool
    {
        return $message->conversation->estParticipant($user->id);
    }

    public function create(User $user): bool
    {
        return $user->estEncadrant() || $user->estStagiaire();
    }

    public function markAsRead(User $user, Message $message): bool
    {
        return $message->conversation->estParticipant($user->id) && 
               $message->expediteur_id !== $user->id;
    }
}
