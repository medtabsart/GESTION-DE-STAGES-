<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PfeProject;
use Illuminate\Http\Request;

class PfeProjectController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = PfeProject::with(['stagiaire', 'phases', 'livrables']);

        if ($user->estAdmin()) {
            // Admin voit tout
        } elseif ($user->estEncadrant()) {
            $stagiaireIds = $user->stagiairesActifs()->pluck('users.id');
            $query->whereIn('stagiaire_id', $stagiaireIds);
        } elseif ($user->estStagiaire()) {
            $query->where('stagiaire_id', $user->id);
        }

        return response()->json($query->paginate(min($request->integer('per_page', 15), 200)));
    }

    public function show(Request $request, $id)
    {
        $project = PfeProject::with(['stagiaire', 'phases', 'livrables.reviews', 'followUps.auteur'])->findOrFail($id);
        $this->authorize('view', $project);
        return response()->json($project);
    }

    public function store(Request $request)
    {
        $this->authorize('create', PfeProject::class);

        if ($request->user()->estStagiaire()) {
            $request->merge(['stagiaire_id' => $request->user()->id]);
        }

        abort_if(PfeProject::where('stagiaire_id', $request->stagiaire_id)->exists(), 422, 'Ce stagiaire a déjà un projet PFE.');

        $request->validate([
            'titre' => 'required|string|max:255',
            'contexte' => 'nullable|string',
            'description' => 'nullable|string',
            'problematique' => 'nullable|string',
            'objectifs' => 'nullable|string',
            'technologies' => 'nullable|string',
            'organisme' => 'nullable|string|max:255',
            'date_debut' => 'nullable|date',
            'date_fin_prevue' => 'nullable|date|after_or_equal:date_debut',
            'lien_repo' => 'nullable|url|max:500',
            'stagiaire_id' => 'required|exists:users,id',
        ]);

        $project = PfeProject::create($request->all());

        // Créer les 7 étapes par défaut
        $etapes = [
            ['intitule' => 'Choix et validation du sujet', 'description' => 'Proposition du sujet, définition du besoin et validation', 'ordre' => 1],
            ['intitule' => 'Analyse et conception', 'description' => 'Étude de l\'existant, problématique, cahier des charges et diagrammes UML', 'ordre' => 2],
            ['intitule' => 'Conception technique', 'description' => 'Architecture, modèle de données et choix des technologies', 'ordre' => 3],
            ['intitule' => 'Développement', 'description' => 'Réalisation progressive des fonctionnalités du projet', 'ordre' => 4],
            ['intitule' => 'Tests et corrections', 'description' => 'Vérification du fonctionnement et traitement des anomalies', 'ordre' => 5],
            ['intitule' => 'Rédaction du rapport PFE', 'description' => 'Préparation et dépôt du rapport', 'ordre' => 6],
            ['intitule' => 'Préparation de la soutenance', 'description' => 'Préparation du support et finalisation du projet', 'ordre' => 7],
        ];

        foreach ($etapes as $etape) {
            $project->phases()->create($etape);
        }

        return response()->json($project->load('phases'), 201);
    }

    public function update(Request $request, $id)
    {
        $project = PfeProject::findOrFail($id);
        $this->authorize('update', $project);

        $request->validate([
            'titre' => 'sometimes|required|string|max:255',
            'contexte' => 'nullable|string',
            'description' => 'nullable|string',
            'problematique' => 'nullable|string',
            'objectifs' => 'nullable|string',
            'technologies' => 'nullable|string',
            'organisme' => 'nullable|string|max:255',
            'date_debut' => 'nullable|date',
            'date_fin_prevue' => 'nullable|date|after_or_equal:date_debut',
            'lien_repo' => 'nullable|url|max:500',
        ]);

        $project->update($request->except(['stagiaire_id', 'statut']));

        return response()->json($project);
    }
}
