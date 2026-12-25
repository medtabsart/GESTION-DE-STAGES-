<?php

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MessageSent implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $message;

    public function __construct(Message $message)
    {
        $this->message = $message;
    }

    public function broadcastOn()
    {
        return new PrivateChannel('private-conversation.' . $this->message->conversation_id);
    }

    public function broadcastWith()
    {
        return [
            'id' => $this->message->id,
            'contenu' => $this->message->contenu,
            'piece_jointe' => $this->message->piece_jointe,
            'envoye_le' => $this->message->envoye_le,
            'expediteur' => [
                'id' => $this->message->expediteur->id,
                'nom' => $this->message->expediteur->nom,
                'prenom' => $this->message->expediteur->prenom,
            ],
            'conversation_id' => $this->message->conversation_id,
        ];
    }

    public function broadcastAs()
    {
        return 'message.sent';
    }
}
