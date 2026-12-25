<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class Message extends Model
{
    use HasFactory;

    protected $fillable = [
        'conversation_id',
        'expediteur_id',
        'contenu',
        'piece_jointe',
        'envoye_le',
    ];

    protected $casts = [
        'envoye_le' => 'datetime',
    ];

    public function conversation()
    {
        return $this->belongsTo(Conversation::class);
    }

    public function expediteur()
    {
        return $this->belongsTo(User::class, 'expediteur_id');
    }

    public function reads()
    {
        return $this->hasMany(MessageRead::class, 'message_id');
    }

    public function estLuPar($userId): bool
    {
        return $this->reads()->where('user_id', $userId)->exists();
    }

    public function marquerCommeLuPar($userId)
    {
        $read = $this->reads()->firstOrCreate(['user_id' => $userId]);
        if (!$read->lu_le) {
            $read->update(['lu_le' => now()]);
        }
        return $read;
    }
}
