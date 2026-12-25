<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Stage;
use App\Models\User;
use App\Models\Document;
use App\Models\Message;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $request->user();
        $data = [];

        if ($user->estAdmin()) {
            $data = [
                'total_stagiaires' => User::stagiaire()->actif()->count(),
                'total_encadrants' => User::encadrant()->actif()->count(),
                'stages_par_statut' => [
                    'a_venir' => Stage::aVenir()->count(),
                    'en_cours' => Stage::enCours()->count(),
                    'termine' => Stage::termine()->count(),
                    'annule' => Stage::annule()->count(),
                ],
                'stagiaires_sans_encadrant' => User::stagiaire()->actif()
                    ->whereDoesntHave('encadrantActif')
                    ->count(),
                'stages_se_terminant_sous_30_jours' => Stage::seTerminantBientot(30)->count(),
                'activite_recente' => Message::with('expediteur')
                    ->latest('envoye_le')
                    ->take(10)
                    ->get(),
            ];
        } elseif ($user->estEncadrant()) {
            $stagiaireIds = $user->stagiairesActifs()->pluck('users.id');
            
            $data = [
                'nombre_stagiaires' => $stagiaireIds->count(),
                'messages_non_lus' => $user->conversations()->get()->sum(fn ($c) => $c->nonLusPour($user->id)),
                'derniers_documents' => Document::whereIn('stagiaire_id', $stagiaireIds)
                    ->with('stagiaire')
                    ->latest('created_at')
                    ->take(5)
                    ->get(),
                'stages_a_surveiller' => Stage::whereIn('stagiaire_id', $stagiaireIds)
                    ->enCours()
                    ->get()
                    ->filter(fn($stage) => $stage->estInactifDepuis(14)),
            ];
        } elseif ($user->estStagiaire()) {
            $encadrant = $user->encadrantActif()->first();
            $stage = $user->stagesEnTantQueStagiaire()->latest()->first();
            
            $data = [
                'stage' => $stage ? $stage->load('encadrant') : null,
                'encadrant' => $encadrant,
                'messages_non_lus' => $user->conversations()->get()->sum(fn ($c) => $c->nonLusPour($user->id)),
                'documents_deposes' => $user->documentsDeposes()->count(),
            ];
        }

        return response()->json($data);
    }

    public function statistics(Request $request)
    {
        $user = $request->user();
        $data = [];

        if ($user->estAdmin()) {
            $data = [
                'utilisateurs_par_role' => [
                    'admin' => User::admin()->actif()->count(),
                    'encadrant' => User::encadrant()->actif()->count(),
                    'stagiaire' => User::stagiaire()->actif()->count(),
                ],
                'stages_par_statut' => [
                    'a_venir' => Stage::aVenir()->count(),
                    'en_cours' => Stage::enCours()->count(),
                    'termine' => Stage::termine()->count(),
                    'annule' => Stage::annule()->count(),
                ],
                'documents_par_type' => [
                    'rapport_intermediaire' => Document::rapportIntermediaire()->count(),
                    'rapport_final' => Document::rapportFinal()->count(),
                    'autre' => Document::autre()->count(),
                ],
            ];
        } elseif ($user->estEncadrant()) {
            $stagiaireIds = $user->stagiairesActifs()->pluck('users.id');
            
            $data = [
                'stages_par_statut' => [
                    'a_venir' => Stage::whereIn('stagiaire_id', $stagiaireIds)->aVenir()->count(),
                    'en_cours' => Stage::whereIn('stagiaire_id', $stagiaireIds)->enCours()->count(),
                    'termine' => Stage::whereIn('stagiaire_id', $stagiaireIds)->termine()->count(),
                ],
                'documents_deposes' => Document::whereIn('stagiaire_id', $stagiaireIds)->count(),
            ];
        }

        return response()->json($data);
    }
}
