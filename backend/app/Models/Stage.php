<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;

class Stage extends Model
{
    use HasFactory, SoftDeletes;

    protected $appends = ['pourcentage_temps_ecoule'];

    protected $fillable = [
        'intitule',
        'description',
        'organisme',
        'date_debut',
        'date_fin',
        'statut',
        'stagiaire_id',
        'encadrant_id',
    ];

    protected $casts = [
        'date_debut' => 'date',
        'date_fin' => 'date',
    ];

    public function stagiaire()
    {
        return $this->belongsTo(User::class, 'stagiaire_id');
    }

    public function encadrant()
    {
        return $this->belongsTo(User::class, 'encadrant_id');
    }

    public function documents()
    {
        return $this->hasMany(Document::class, 'stage_id');
    }

    // Scopes
    public function scopeAVenir($query)
    {
        return $query->where('statut', 'a_venir');
    }

    public function scopeEnCours($query)
    {
        return $query->where('statut', 'en_cours');
    }

    public function scopeTermine($query)
    {
        return $query->where('statut', 'termine');
    }

    public function scopeAnnule($query)
    {
        return $query->where('statut', 'annule');
    }

    public function scopeSeTerminantBientot($query, $jours = 30)
    {
        return $query->where('statut', 'en_cours')
            ->whereBetween('date_fin', [now(), now()->addDays($jours)]);
    }

    public function getPourcentageTempsEcouleAttribute()
    {
        if (!$this->date_debut || !$this->date_fin) {
            return 0;
        }

        $total = $this->date_debut->diffInDays($this->date_fin);
        $ecoule = $this->date_debut->diffInDays(now());

        if ($total <= 0) return 0;
        if ($ecoule < 0) return 0;
        if ($ecoule > $total) return 100;

        return round(($ecoule / $total) * 100);
    }

    public function getDerniereActiviteAttribute()
    {
        $dernierMessage = Message::whereHas('conversation', function ($query) {
            $query->whereHas('participants', function ($q) {
                $q->where('user_id', $this->stagiaire_id);
            });
        })->latest('envoye_le')->first();

        $dernierDocument = $this->documents()->latest('created_at')->first();

        $activites = [];

        if ($dernierMessage) {
            $activites[] = ['type' => 'message', 'date' => $dernierMessage->envoye_le];
        }

        if ($dernierDocument) {
            $activites[] = ['type' => 'document', 'date' => $dernierDocument->created_at];
        }

        if (empty($activites)) {
            return null;
        }

        return collect($activites)->sortByDesc('date')->first();
    }

    public function estInactifDepuis($jours = 14): bool
    {
        if ($this->statut !== 'en_cours') {
            return false;
        }

        $derniereActivite = $this->derniere_activite;
        
        if (!$derniereActivite) {
            return $this->date_debut->diffInDays(now()) > $jours;
        }

        return $derniereActivite['date']->diffInDays(now()) > $jours;
    }
}
