<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class DeliverableReview extends Model
{
    use HasFactory;

    protected $fillable = [
        'livrable_id',
        'encadrant_id',
        'commentaire',
        'decision',
        'date_review',
    ];

    protected $casts = [
        'date_review' => 'datetime',
    ];

    public function livrable()
    {
        return $this->belongsTo(PfeDeliverable::class, 'livrable_id');
    }

    public function encadrant()
    {
        return $this->belongsTo(User::class, 'encadrant_id');
    }

    public function scopeValide($query)
    {
        return $query->where('decision', 'valide');
    }

    public function scopeDemandeCorrection($query)
    {
        return $query->where('decision', 'demande_correction');
    }
}
