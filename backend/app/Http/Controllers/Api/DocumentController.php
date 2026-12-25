<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\Stage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Document::with(['stagiaire', 'stage']);

        if ($user->estAdmin()) {
            // Admin voit tout
        } elseif ($user->estEncadrant()) {
            $stagiaireIds = $user->stagiairesActifs()->pluck('users.id');
            $query->whereIn('stagiaire_id', $stagiaireIds);
        } elseif ($user->estStagiaire()) {
            $query->where('stagiaire_id', $user->id);
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        if ($request->filled('stage_id')) {
            $query->where('stage_id', $request->stage_id);
        }

        return response()->json($query->paginate(min($request->integer('per_page', 15), 200)));
    }

    public function store(Request $request)
    {
        $this->authorize('create', Document::class);

        $request->validate([
            'titre' => 'required|string|max:255',
            'type' => 'required|in:rapport_intermediaire,rapport_final,autre',
            'fichier' => 'required|file|max:10240',
            'stage_id' => 'nullable|exists:stages,id',
        ]);

        $allowedMimes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'image/jpeg',
            'image/png',
        ];

        $file = $request->file('fichier');
        $mime = $file->getMimeType();

        if (!in_array($mime, $allowedMimes)) {
            return response()->json(['message' => 'Format de fichier non autorisé.'], 422);
        }

        $path = $file->store('documents', 'private');

        $document = Document::create([
            'titre' => $request->titre,
            'type' => $request->type,
            'chemin_fichier' => $path,
            'nom_original' => $file->getClientOriginalName(),
            'mime' => $mime,
            'taille' => $file->getSize(),
            'stagiaire_id' => $request->user()->id,
            'stage_id' => $request->stage_id,
            'depose_par' => $request->user()->id,
        ]);

        return response()->json($document, 201);
    }

    public function show(Document $document)
    {
        $this->authorize('view', $document);
        return response()->json($document->load(['stagiaire', 'stage']));
    }

    public function download(Document $document)
    {
        $this->authorize('download', $document);

        if (!Storage::disk('private')->exists($document->chemin_fichier)) {
            return response()->json(['message' => 'Fichier non trouvé.'], 404);
        }

        return Storage::disk('private')->download($document->chemin_fichier, $document->nom_original);
    }

    public function destroy(Document $document)
    {
        $this->authorize('delete', $document);

        Storage::disk('private')->delete($document->chemin_fichier);
        $document->delete();

        return response()->json(['message' => 'Document supprimé.']);
    }
}
