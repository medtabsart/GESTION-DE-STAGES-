<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PfePhase;
use Illuminate\Http\Request;

class PfePhaseController extends Controller
{
    public function index(Request $request, $projectId)
    {
        $this->authorize('view', \App\Models\PfeProject::findOrFail($projectId));

        $phases = PfePhase::where('projet_id', $projectId)
            ->orderBy('ordre')
            ->get();

        return response()->json($phases);
    }

    public function update(Request $request, $id)
    {
        $phase = PfePhase::findOrFail($id);
        $this->authorize('update', $phase);

        $request->validate([
            'intitule' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'date_debut' => 'nullable|date',
            'date_limite' => 'nullable|date|after_or_equal:date_debut',
        ]);

        $phase->update($request->all());

        return response()->json($phase);
    }

    public function updateStatus(Request $request, $id)
    {
        $phase = PfePhase::findOrFail($id);
        $this->authorize('updateStatus', $phase);

        $request->validate([
            'statut' => 'required|in:non_commencee,en_cours,terminee',
        ]);

        $phase->update([
            'statut' => $request->statut,
            'date_derniere_modification' => now(),
        ]);

        return response()->json($phase);
    }
}
