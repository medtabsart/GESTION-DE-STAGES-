<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EncadrantStagiaire;
use App\Models\User;
use Illuminate\Http\Request;

class AssignmentController extends Controller
{
    public function index(Request $request)
    {
        $query = EncadrantStagiaire::with(['encadrant', 'stagiaire']);

        if ($request->has('encadrant_id')) {
            $query->where('encadrant_id', $request->encadrant_id);
        }

        if ($request->has('stagiaire_id')) {
            $query->where('stagiaire_id', $request->stagiaire_id);
        }

        if ($request->has('actif')) {
            $query->where('actif', $request->actif);
        }

        return response()->json($query->paginate(15));
    }

    public function store(Request $request)
    {
        $request->validate([
            'encadrant_id' => 'required|exists:users,id',
            'stagiaire_id' => 'required|exists:users,id',
            'date_debut' => 'required|date',
            'date_fin' => 'nullable|date|after_or_equal:date_debut',
        ]);

        $existing = EncadrantStagiaire::where('stagiaire_id', $request->stagiaire_id)
            ->where('actif', true)
            ->first();

        if ($existing) {
            $existing->update(['actif' => false, 'date_fin' => now()]);
        }

        $assignment = EncadrantStagiaire::create([
            'encadrant_id' => $request->encadrant_id,
            'stagiaire_id' => $request->stagiaire_id,
            'date_debut' => $request->date_debut,
            'date_fin' => $request->date_fin,
            'actif' => true,
        ]);

        return response()->json($assignment, 201);
    }

    public function show(EncadrantStagiaire $assignment)
    {
        $this->authorize('view', $assignment);
        return response()->json($assignment->load(['encadrant', 'stagiaire']));
    }

    public function update(Request $request, EncadrantStagiaire $assignment)
    {
        $this->authorize('update', $assignment);

        $request->validate([
            'date_debut' => 'sometimes|required|date',
            'date_fin' => 'nullable|date|after_or_equal:date_debut',
            'actif' => 'sometimes|required|boolean',
        ]);

        $assignment->update($request->all());

        return response()->json($assignment);
    }

    public function destroy(EncadrantStagiaire $assignment)
    {
        $this->authorize('delete', $assignment);
        $assignment->update(['actif' => false, 'date_fin' => now()]);
        return response()->json(['message' => 'Affectation retirée.']);
    }

    public function myInterns(Request $request)
    {
        $user = $request->user();
        $interns = $user->stagiairesActifs()->with('pfeProject')->get();
        return response()->json($interns);
    }

    public function showIntern(Request $request, $id)
    {
        $user = $request->user();
        $intern = $user->stagiairesActifs()->with(['pfeProject', 'stages'])->find($id);
        
        if (!$intern) {
            return response()->json(['message' => 'Stagiaire non trouvé.'], 404);
        }

        return response()->json($intern);
    }

    public function mySupervisor(Request $request)
    {
        $user = $request->user();
        $supervisor = $user->encadrantActif()->first();
        
        if (!$supervisor) {
            return response()->json(['message' => 'Aucun encadrant assigné.'], 404);
        }

        return response()->json($supervisor);
    }
}
