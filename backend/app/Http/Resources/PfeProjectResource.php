<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PfeProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'titre' => $this->titre,
            'contexte' => $this->contexte,
            'description' => $this->description,
            'problematique' => $this->problematique,
            'objectifs' => $this->objectifs,
            'technologies' => $this->technologies,
            'organisme' => $this->organisme,
            'date_debut' => $this->date_debut,
            'date_fin_prevue' => $this->date_fin_prevue,
            'statut' => $this->statut_global,
            'avancement' => $this->avancement,
            'lien_repo' => $this->lien_repo,
            'stagiaire' => new UserResource($this->whenLoaded('stagiaire')),
            'phases' => PfePhaseResource::collection($this->whenLoaded('phases')),
            'livrables' => PfeDeliverableResource::collection($this->whenLoaded('livrables')),
            'follow_ups' => PfeFollowUpResource::collection($this->whenLoaded('followUps')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
