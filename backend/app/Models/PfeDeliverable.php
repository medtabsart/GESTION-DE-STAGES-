<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class PfeDeliverable extends Model
{
    use HasFactory;

    protected $fillable = [
        'projet_id',
        'phase_id',
        'titre',
        'categorie',
        'fichier',
        'url',
        'version',
        'statut',
        'date_depot',
    ];

    protected $casts = [
        'date_depot' => 'datetime',
        'version' => 'integer',
    ];

    public function projet()
    {
        return $this->belongsTo(PfeProject::class, 'projet_id');
    }

    public function phase()
    {
        return $this->belongsTo(PfePhase::class, 'phase_id');
    }

    public function reviews()
    {
        return $this->hasMany(DeliverableReview::class, 'livrable_id')->latest('date_review');
    }

    public function dernierReview()
    {
        return $this->hasOne(DeliverableReview::class, 'livrable_id')->latest('date_review');
    }

    public function scopeEnAttente($query)
    {
        return $query->where('statut', 'en_attente');
    }

    public function scopeEnRevision($query)
    {
        return $query->where('statut', 'en_revision');
    }

    public function scopeValide($query)
    {
        return $query->where('statut', 'valide');
    }

    public function incrementerVersion()
    {
        $this->increment('version');
        $this->update(['statut' => 'en_attente']);
    }
}
