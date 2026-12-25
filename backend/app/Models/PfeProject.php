<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class PfeProject extends Model
{
    use HasFactory;

    protected $appends = ['avancement', 'statut_global'];

    protected $fillable = [
        'titre',
        'contexte',
        'description',
        'problematique',
        'objectifs',
        'technologies',
        'organisme',
        'date_debut',
        'date_fin_prevue',
        'statut',
        'lien_repo',
        'stagiaire_id',
    ];

    protected $casts = [
        'date_debut' => 'date',
        'date_fin_prevue' => 'date',
    ];

    public function stagiaire()
    {
        return $this->belongsTo(User::class, 'stagiaire_id');
    }

    public function phases()
    {
        return $this->hasMany(PfePhase::class, 'projet_id')->orderBy('ordre');
    }

    public function livrables()
    {
        return $this->hasMany(PfeDeliverable::class, 'projet_id');
    }

    public function followUps()
    {
        return $this->hasMany(PfeFollowUp::class, 'projet_id')->orderBy('date');
    }

    public function getAvancementAttribute()
    {
        $totalPhases = $this->phases()->count();
        if ($totalPhases === 0) return 0;

        $phasesTerminees = $this->phases()->where('statut', 'terminee')->count();

        return round(($phasesTerminees / $totalPhases) * 100);
    }

    public function getStatutGlobalAttribute()
    {
        $phases = $this->phases;
        
        if ($phases->isEmpty()) {
            return 'a_definir';
        }

        $toutesTerminees = $phases->every('statut', 'terminee');
        $aucuneCommencee = $phases->every('statut', 'non_commencee');

        if ($toutesTerminees) {
            return 'termine';
        }

        if ($aucuneCommencee) {
            return 'a_definir';
        }

        return 'en_cours';
    }

    public function getPhasesEnRetardAttribute()
    {
        return $this->phases()
            ->where('statut', '!=', 'terminee')
            ->where('date_limite', '<', now())
            ->get();
    }

    public function getLivrablesEnRetardAttribute()
    {
        return $this->livrables()
            ->where('statut', 'en_attente')
            ->whereHas('phase', function ($query) {
                $query->where('date_limite', '<', now());
            })
            ->get();
    }
}
