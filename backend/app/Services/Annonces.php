<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Prévient les stagiaires d'une annonce : cloche de l'application, e-mail et SMS (httpSMS).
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

        // e-mails et SMS partent après la réponse : l'encadrant n'attend pas
        defer(function () use ($stagiaires, $titre, $contenu) {
            set_time_limit(300);

            foreach ($stagiaires as $stagiaire) {
                self::email($stagiaire, $titre, $contenu);
                self::sms($stagiaire, "$titre : $contenu");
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

    private static function sms(User $stagiaire, string $texte): void
    {
        $config = config('services.httpsms');
        $numero = self::numero($stagiaire->telephone);

        if (!$config['key'] || !$config['from'] || !$numero) {
            return;
        }

        // pendant les essais : n'envoyer qu'aux numéros autorisés
        $autorises = array_filter(array_map(self::numero(...), explode(',', (string) $config['only_to'])));
        if ($autorises && !in_array($numero, $autorises)) {
            return;
        }

        try {
            Http::withHeaders(['x-api-key' => $config['key']])
                ->acceptJson()
                ->timeout(10)
                ->post('https://api.httpsms.com/v1/messages/send', [
                    'from' => $config['from'],
                    'to' => $numero,
                    'content' => mb_strimwidth($texte, 0, 300, '…'),
                ])
                ->throw();
        } catch (Throwable $e) {
            report($e);
        }
    }

    // « 06 12 34 56 78 » devient +212612345678
    public static function numero(?string $telephone): ?string
    {
        $n = preg_replace('/[^\d+]/', '', (string) $telephone);
        $n = preg_replace(['/^00/', '/^0([5-7]\d{8})$/'], ['+', '+212$1'], $n);

        return preg_match('/^\+\d{9,15}$/', $n) ? $n : null;
    }
}
