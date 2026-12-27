<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    protected $appends = ['nom_complet'];

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'password',
        'telephone',
        'role',
        'actif',
        'etablissement',
        'filiere',
        'fonction',
        'service',
        'photo',
        'github_url',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'actif' => 'boolean',
    ];

    // Relations avec les stages
    public function stagesEnTantQueStagiaire()
    {
        return $this->hasMany(Stage::class, 'stagiaire_id');
    }

    public function stagesEnTantQueEncadrant()
    {
        return $this->hasMany(Stage::class, 'encadrant_id');
    }

    public function stages()
    {
        return $this->stagesEnTantQueStagiaire();
    }

    // Filières confiées à un encadrant
    public function filieres()
    {
        return $this->hasMany(FiliereEncadrant::class, 'encadrant_id');
    }

    // Relations d'affectation
    public function affectationsEnTantQueEncadrant()
    {
        return $this->hasMany(EncadrantStagiaire::class, 'encadrant_id');
    }

    public function affectationsEnTantQueStagiaire()
    {
        return $this->hasMany(EncadrantStagiaire::class, 'stagiaire_id');
    }

    public function encadrantActif()
    {
        return $this->belongsToMany(User::class, 'encadrant_stagiaires', 'stagiaire_id', 'encadrant_id')
            ->wherePivot('actif', true)
            ->withPivot(['date_debut', 'date_fin']);
    }

    public function stagiairesActifs()
    {
        return $this->belongsToMany(User::class, 'encadrant_stagiaires', 'encadrant_id', 'stagiaire_id')
            ->wherePivot('actif', true)
            ->withPivot(['date_debut', 'date_fin']);
    }

    // Relations messagerie
    public function conversationsCrees()
    {
        return $this->hasMany(Conversation::class, 'cree_par');
    }

    public function conversations()
    {
        return $this->belongsToMany(Conversation::class, 'conversation_participants')
            ->withPivot(['role_dans_conversation', 'rejoint_le', 'quitter_le'])
            ->whereNull('conversation_participants.quitter_le');
    }

    public function messagesEnvoyes()
    {
        return $this->hasMany(Message::class, 'expediteur_id');
    }

    public function messagesLus()
    {
        return $this->hasMany(MessageRead::class, 'user_id');
    }

    // Relations documents
    public function documentsDeposes()
    {
        return $this->hasMany(Document::class, 'stagiaire_id');
    }

    public function documentsTeleverses()
    {
        return $this->hasMany(Document::class, 'depose_par');
    }

    // Relations notifications
    public function notifications()
    {
        return $this->hasMany(Notification::class, 'user_id');
    }

    // Relations PFE
    public function pfeProject()
    {
        return $this->hasOne(PfeProject::class, 'stagiaire_id');
    }

    public function livrablesReviews()
    {
        return $this->hasMany(DeliverableReview::class, 'encadrant_id');
    }

    public function pfeFollowUps()
    {
        return $this->hasMany(PfeFollowUp::class, 'auteur_id');
    }

    // Scopes
    public function scopeActif($query)
    {
        return $query->where('actif', true);
    }

    public function scopeAdmin($query)
    {
        return $query->where('role', 'admin');
    }

    public function scopeEncadrant($query)
    {
        return $query->where('role', 'encadrant');
    }

    public function scopeStagiaire($query)
    {
        return $query->where('role', 'stagiaire');
    }

    public function getNomCompletAttribute()
    {
        return "{$this->prenom} {$this->nom}";
    }

    public function estAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function estEncadrant(): bool
    {
        return $this->role === 'encadrant';
    }

    public function estStagiaire(): bool
    {
        return $this->role === 'stagiaire';
    }
}
