<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PfeDeliverable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PfeDeliverableController extends Controller
{
    public function index(Request $request, $projectId)
    {
        $this->authorize('view', \App\Models\PfeProject::findOrFail($projectId));

        $deliverables = PfeDeliverable::where('projet_id', $projectId)
            ->with(['phase', 'reviews.encadrant'])
            ->latest('date_depot')
            ->get();

        return response()->json($deliverables);
    }

    public function store(Request $request)
    {
        $this->authorize('create', PfeDeliverable::class);

        $request->validate([
            'projet_id' => 'required|exists:pfe_projects,id',
            'phase_id' => 'nullable|exists:pfe_phases,id',
            'titre' => 'required|string|max:255',
            'categorie' => 'required|string|max:255',
            'fichier' => 'nullable|file|max:10240',
            'url' => 'nullable|url|max:500',
        ]);

        if (!$request->hasFile('fichier') && !$request->url) {
            return response()->json(['message' => 'Fichier ou URL requis.'], 422);
        }

        $project = \App\Models\PfeProject::findOrFail($request->projet_id);
        abort_unless($project->stagiaire_id === $request->user()->id, 403, 'Ce projet ne vous appartient pas.');
        abort_if($request->phase_id && !$project->phases()->whereKey($request->phase_id)->exists(), 422, 'Étape invalide.');

        $path = null;
        if ($request->hasFile('fichier')) {
            $path = $request->file('fichier')->store('pfe_deliverables', 'private');
        }

        $deliverable = PfeDeliverable::create([
            'projet_id' => $request->projet_id,
            'phase_id' => $request->phase_id,
            'titre' => $request->titre,
            'categorie' => $request->categorie,
            'fichier' => $path,
            'url' => $request->url,
            'version' => 1,
            'statut' => 'en_attente',
        ]);

        return response()->json($deliverable, 201);
    }

    public function update(Request $request, $id)
    {
        $deliverable = PfeDeliverable::findOrFail($id);
        $this->authorize('update', $deliverable);

        $request->validate([
            'titre' => 'sometimes|required|string|max:255',
            'categorie' => 'sometimes|required|string|max:255',
            'fichier' => 'nullable|file|max:10240',
            'url' => 'nullable|url|max:500',
        ]);

        if ($request->hasFile('fichier')) {
            if ($deliverable->fichier) {
                Storage::disk('private')->delete($deliverable->fichier);
            }
            $deliverable->incrementerVersion();
            $deliverable->fichier = $request->file('fichier')->store('pfe_deliverables', 'private');
        }

        $deliverable->update($request->only(['titre', 'categorie', 'url']));

        return response()->json($deliverable);
    }

    public function download($id)
    {
        $deliverable = PfeDeliverable::findOrFail($id);
        $this->authorize('view', $deliverable);
        abort_unless($deliverable->fichier && Storage::disk('private')->exists($deliverable->fichier), 404, 'Fichier non trouvé.');

        return Storage::disk('private')->download($deliverable->fichier);
    }

    public function destroy($id)
    {
        $deliverable = PfeDeliverable::findOrFail($id);
        $this->authorize('delete', $deliverable);

        if ($deliverable->fichier) {
            Storage::disk('private')->delete($deliverable->fichier);
        }

        $deliverable->delete();

        return response()->json(['message' => 'Livrable supprimé.']);
    }

    public function review(Request $request, $id)
    {
        $deliverable = PfeDeliverable::findOrFail($id);
        $this->authorize('review', $deliverable);

        $request->validate([
            'commentaire' => 'nullable|string',
            'decision' => 'required|in:valide,demande_correction',
        ]);

        $review = $deliverable->reviews()->create([
            'encadrant_id' => $request->user()->id,
            'commentaire' => $request->commentaire,
            'decision' => $request->decision,
        ]);

        $deliverable->update(['statut' => $request->decision === 'valide' ? 'valide' : 'en_revision']);

        return response()->json($review, 201);
    }
}
