<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PfePhaseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'intitule' => $this->intitule,
            'description' => $this->description,
            'date_debut' => $this->date_debut,
            'date_limite' => $this->date_limite,
            'statut' => $this->statut,
            'ordre' => $this->ordre,
            'est_en_retard' => $this->estEnRetard(),
            'date_derniere_modification' => $this->date_derniere_modification,
            'livrables' => PfeDeliverableResource::collection($this->whenLoaded('livrables')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
