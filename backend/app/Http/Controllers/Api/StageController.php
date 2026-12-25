<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Stage;
use Illuminate\Http\Request;

class StageController extends Controller
{
    public function index(Request $request)
    {
        $query = Stage::with(['stagiaire', 'encadrant']);

        if ($request->user()->estEncadrant()) {
            $query->whereIn('stagiaire_id', $request->user()->stagiairesActifs()->pluck('users.id'));
        }

        if ($request->filled('statut')) {
            $query->where('statut', $request->statut);
        }

        if ($request->filled('encadrant_id')) {
            $query->where('encadrant_id', $request->encadrant_id);
        }

        if ($request->filled('periode_debut')) {
            $query->where('date_debut', '>=', $request->periode_debut);
        }

        if ($request->filled('periode_fin')) {
            $query->where('date_fin', '<=', $request->periode_fin);
        }

        return response()->json($query->paginate(min($request->integer('per_page', 15), 200)));
    }

    public function store(Request $request)
    {
        $request->validate([
            'intitule' => 'required|string|max:255',
            'description' => 'nullable|string',
            'organisme' => 'required|string|max:255',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after:date_debut',
            'statut' => 'required|in:a_venir,en_cours,termine,annule',
            'stagiaire_id' => 'required|exists:users,id,role,stagiaire',
            'encadrant_id' => 'required|exists:users,id,role,encadrant',
        ]);

        $stage = Stage::create($request->all());

        return response()->json($stage, 201);
    }

    public function show(Stage $stage)
    {
        $this->authorize('view', $stage);
        return response()->json($stage->load(['stagiaire', 'encadrant', 'documents']));
    }

    public function update(Request $request, Stage $stage)
    {
        $this->authorize('update', $stage);

        $request->validate([
            'intitule' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'organisme' => 'sometimes|required|string|max:255',
            'date_debut' => 'sometimes|required|date',
            'date_fin' => 'sometimes|required|date|after:date_debut',
            'statut' => 'sometimes|required|in:a_venir,en_cours,termine,annule',
            'stagiaire_id' => 'sometimes|required|exists:users,id,role,stagiaire',
            'encadrant_id' => 'sometimes|required|exists:users,id,role,encadrant',
        ]);

        $stage->update($request->all());

        return response()->json($stage);
    }

    public function destroy(Stage $stage)
    {
        $this->authorize('delete', $stage);
        $stage->delete();
        return response()->json(['message' => 'Stage supprimé.']);
    }

    public function updateStatus(Request $request, Stage $stage)
    {
        $this->authorize('updateStatus', $stage);

        $request->validate([
            'statut' => 'required|in:a_venir,en_cours,termine,annule',
        ]);

        $stage->update(['statut' => $request->statut]);

        return response()->json($stage);
    }
}
