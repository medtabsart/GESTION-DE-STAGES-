<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PfeDeliverableResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'titre' => $this->titre,
            'categorie' => $this->categorie,
            'fichier' => $this->fichier,
            'url' => $this->url,
            'version' => $this->version,
            'statut' => $this->statut,
            'date_depot' => $this->date_depot,
            'phase' => new PfePhaseResource($this->whenLoaded('phase')),
            'reviews' => DeliverableReviewResource::collection($this->whenLoaded('reviews')),
            'dernier_review' => new DeliverableReviewResource($this->whenLoaded('dernierReview')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
