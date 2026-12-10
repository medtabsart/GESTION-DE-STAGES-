<?php

use Illuminate\Support\Facades\Broadcast;
use App\Models\Conversation;
use App\Models\User;

Broadcast::channel('private-user.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('private-conversation.{id}', function ($user, $id) {
    $conversation = Conversation::find($id);
    
    if (!$conversation) {
        return false;
    }

    return $conversation->estParticipant($user->id);
});
