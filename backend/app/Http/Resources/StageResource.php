<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'intitule' => $this->intitule,
            'description' => $this->description,
            'organisme' => $this->organisme,
            'date_debut' => $this->date_debut,
            'date_fin' => $this->date_fin,
            'statut' => $this->statut,
            'pourcentage_temps_ecoule' => $this->pourcentage_temps_ecoule,
            'stagiaire' => new UserResource($this->whenLoaded('stagiaire')),
            'encadrant' => new UserResource($this->whenLoaded('encadrant')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
