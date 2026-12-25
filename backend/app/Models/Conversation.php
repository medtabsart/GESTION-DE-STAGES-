<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class Conversation extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'cree_par',
        'dernier_message_at',
    ];

    protected $casts = [
        'dernier_message_at' => 'datetime',
    ];

    public function createur()
    {
        return $this->belongsTo(User::class, 'cree_par');
    }

    public function participants()
    {
        return $this->belongsToMany(User::class, 'conversation_participants')
            ->withPivot(['role_dans_conversation', 'rejoint_le', 'quitter_le'])
            ->whereNull('conversation_participants.quitter_le');
    }

    public function tousParticipants()
    {
        return $this->belongsToMany(User::class, 'conversation_participants')
            ->withPivot(['role_dans_conversation', 'rejoint_le', 'quitter_le']);
    }

    public function messages()
    {
        return $this->hasMany(Message::class)->orderBy('envoye_le');
    }

    public function lastMessage()
    {
        return $this->hasOne(Message::class)->latestOfMany();
    }

    public function scopePrivee($query)
    {
        return $query->where('type', 'privee');
    }

    public function scopeAnnonce($query)
    {
        return $query->where('type', 'annonce');
    }

    public function scopePourUtilisateur($query, $userId)
    {
        return $query->whereHas('participants', function ($q) use ($userId) {
            $q->where('user_id', $userId)
              ->whereNull('conversation_participants.quitter_le');
        });
    }

    public function nonLusPour($userId): int
    {
        return $this->messages()
            ->where('expediteur_id', '!=', $userId)
            ->whereDoesntHave('reads', function ($q) use ($userId) {
                $q->where('user_id', $userId);
            })
            ->count();
    }

    public function estParticipant($userId): bool
    {
        return $this->participants()->where('user_id', $userId)->exists();
    }
}
