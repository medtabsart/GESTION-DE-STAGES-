<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class PfePhase extends Model
{
    use HasFactory;

    protected $appends = ['est_en_retard'];

    protected $fillable = [
        'projet_id',
        'intitule',
        'description',
        'date_debut',
        'date_limite',
        'statut',
        'ordre',
        'date_derniere_modification',
    ];

    protected $casts = [
        'date_debut' => 'date',
        'date_limite' => 'date',
        'date_derniere_modification' => 'datetime',
    ];

    public function projet()
    {
        return $this->belongsTo(PfeProject::class, 'projet_id');
    }

    public function livrables()
    {
        return $this->hasMany(PfeDeliverable::class, 'phase_id');
    }

    public function scopeNonCommencee($query)
    {
        return $query->where('statut', 'non_commencee');
    }

    public function scopeEnCours($query)
    {
        return $query->where('statut', 'en_cours');
    }

    public function scopeTerminee($query)
    {
        return $query->where('statut', 'terminee');
    }

    public function scopeEnRetard($query)
    {
        return $query->where('statut', '!=', 'terminee')
            ->where('date_limite', '<', now());
    }

    public function getEstEnRetardAttribute(): bool
    {
        return (bool) $this->estEnRetard();
    }

    public function estEnRetard(): bool
    {
        return $this->statut !== 'terminee' && 
               $this->date_limite && 
               $this->date_limite->isPast();
    }
}
