<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Prévient les stagiaires d'une annonce : cloche de l'application et e-mail.
 */
class Annonces
{
    public static function diffuser(User $encadrant, Collection $stagiaires, string $contenu, int $conversationId): void
    {
        $titre = "Annonce de {$encadrant->nom_complet}";

        foreach ($stagiaires as $stagiaire) {
            Notification::create([
                'user_id' => $stagiaire->id,
                'type' => 'annonce',
                'donnees' => ['titre' => $titre, 'message' => $contenu, 'conversation_id' => $conversationId],
            ]);
        }

        // les e-mails partent après la réponse : l'encadrant n'attend pas
        defer(function () use ($stagiaires, $titre, $contenu) {
            set_time_limit(300);

            foreach ($stagiaires as $stagiaire) {
                self::email($stagiaire, $titre, $contenu);
            }
        });
    }

    private static function email(User $stagiaire, string $titre, string $contenu): void
    {
        try {
            Mail::raw($contenu, fn ($m) => $m->to($stagiaire->email)->subject($titre));
        } catch (Throwable $e) {
            report($e);
        }
    }
}
