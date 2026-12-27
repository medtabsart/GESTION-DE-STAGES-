<?php

namespace App\Services;

use App\Models\EncadrantStagiaire;
use App\Models\FiliereEncadrant;
use App\Models\User;
use Illuminate\Validation\ValidationException;

/**
 * Affecte automatiquement les stagiaires à l'encadrant de leur filière.
 */
class Filieres
{
    // « devowfs 202 » et « DEVOWFS202 » désignent la même filière
    public static function code(?string $filiere): string
    {
        return mb_strtoupper(preg_replace('/\s+/u', '', $filiere ?? ''));
    }

    public static function liste(?string $texte): array
    {
        return collect(preg_split('/[,;]+/', $texte ?? ''))
            ->map(fn ($f) => self::code($f))->filter()->unique()->values()->all();
    }

    public static function encadrantDe(string $code): ?int
    {
        return FiliereEncadrant::where('filiere', $code)
            ->whereHas('encadrant', fn ($q) => $q->where('role', 'encadrant')->where('actif', true))
            ->value('encadrant_id');
    }

    /** Remplace les filières confiées à un encadrant. */
    public static function definir(User $encadrant, array $codes): void
    {
        // libère les filières d'un compte supprimé ou qui n'est plus encadrant
        FiliereEncadrant::whereIn('filiere', $codes)
            ->whereDoesntHave('encadrant', fn ($q) => $q->where('role', 'encadrant'))
            ->delete();

        $prise = FiliereEncadrant::with('encadrant')->whereIn('filiere', $codes)
            ->where('encadrant_id', '!=', $encadrant->id)->first();

        if ($prise) {
            throw ValidationException::withMessages([
                'filieres_encadrees' => "La filière {$prise->filiere} est déjà confiée à {$prise->encadrant->nom_complet}.",
            ]);
        }

        $anciennes = FiliereEncadrant::where('encadrant_id', $encadrant->id)->pluck('filiere')->all();
        $stagiaires = User::where('role', 'stagiaire')->whereNotNull('filiere')->get();

        $retires = $stagiaires->filter(fn ($s) => in_array(self::code($s->filiere), array_diff($anciennes, $codes)));
        self::terminer($retires->pluck('id')->all(), $encadrant->id);

        FiliereEncadrant::where('encadrant_id', $encadrant->id)->delete();
        foreach ($codes as $code) {
            FiliereEncadrant::create(['filiere' => $code, 'encadrant_id' => $encadrant->id]);
        }

        $stagiaires->filter(fn ($s) => in_array(self::code($s->filiere), $codes))
            ->each(fn ($s) => self::affecter($s));
    }

    /** À appeler quand un stagiaire est créé ou change de filière. */
    public static function affecter(User $stagiaire, ?string $ancienne = null): void
    {
        if ($stagiaire->role !== 'stagiaire') {
            return;
        }

        $code = self::code($stagiaire->filiere);

        if ($ancienne !== null && self::code($ancienne) !== $code && ($ex = self::encadrantDe(self::code($ancienne)))) {
            self::terminer([$stagiaire->id], $ex);
        }

        $encadrantId = self::encadrantDe($code);
        if (!$encadrantId) {
            return;
        }

        $actives = EncadrantStagiaire::where('stagiaire_id', $stagiaire->id)->where('actif', true);
        if ((clone $actives)->where('encadrant_id', $encadrantId)->exists()) {
            return;
        }
        $actives->update(['actif' => false, 'date_fin' => now()->toDateString()]);

        EncadrantStagiaire::create([
            'encadrant_id' => $encadrantId,
            'stagiaire_id' => $stagiaire->id,
            'date_debut' => now()->toDateString(),
            'actif' => true,
        ]);
    }

    private static function terminer(array $stagiaireIds, int $encadrantId): void
    {
        EncadrantStagiaire::where('encadrant_id', $encadrantId)
            ->whereIn('stagiaire_id', $stagiaireIds)
            ->where('actif', true)
            ->update(['actif' => false, 'date_fin' => now()->toDateString()]);
    }
}
