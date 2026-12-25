<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class Document extends Model
{
    use HasFactory;

    protected $appends = ['taille_formatee'];

    protected $fillable = [
        'titre',
        'type',
        'chemin_fichier',
        'nom_original',
        'mime',
        'taille',
        'stagiaire_id',
        'stage_id',
        'depose_par',
    ];

    protected $casts = [
        'taille' => 'integer',
    ];

    public function stagiaire()
    {
        return $this->belongsTo(User::class, 'stagiaire_id');
    }

    public function stage()
    {
        return $this->belongsTo(Stage::class);
    }

    public function depositeur()
    {
        return $this->belongsTo(User::class, 'depose_par');
    }

    public function scopeRapportIntermediaire($query)
    {
        return $query->where('type', 'rapport_intermediaire');
    }

    public function scopeRapportFinal($query)
    {
        return $query->where('type', 'rapport_final');
    }

    public function scopeAutre($query)
    {
        return $query->where('type', 'autre');
    }

    public function getTailleFormateeAttribute()
    {
        $unites = ['o', 'Ko', 'Mo', 'Go'];
        $taille = $this->taille;
        
        for ($i = 0; $taille >= 1024 && $i < count($unites) - 1; $i++) {
            $taille /= 1024;
        }
        
        return round($taille, 2) . ' ' . $unites[$i];
    }
}
