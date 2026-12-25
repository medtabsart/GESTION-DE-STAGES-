<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class PfeFollowUp extends Model
{
    use HasFactory;

    protected $fillable = [
        'projet_id',
        'auteur_id',
        'commentaire',
        'date',
    ];

    protected $casts = [
        'date' => 'datetime',
    ];

    public function projet()
    {
        return $this->belongsTo(PfeProject::class, 'projet_id');
    }

    public function auteur()
    {
        return $this->belongsTo(User::class, 'auteur_id');
    }
}
