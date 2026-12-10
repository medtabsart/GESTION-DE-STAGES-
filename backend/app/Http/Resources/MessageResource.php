<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MessageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'contenu' => $this->contenu,
            'piece_jointe' => $this->piece_jointe,
            'envoye_le' => $this->envoye_le,
            'expediteur' => new UserResource($this->whenLoaded('expediteur')),
            'conversation_id' => $this->conversation_id,
            'reads' => $this->whenLoaded('reads'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
