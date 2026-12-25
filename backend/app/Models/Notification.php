<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class Notification extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'type',
        'donnees',
        'lue_le',
    ];

    protected $casts = [
        'donnees' => 'array',
        'lue_le' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function scopeNonLue($query)
    {
        return $query->whereNull('lue_le');
    }

    public function scopeLue($query)
    {
        return $query->whereNotNull('lue_le');
    }

    public function marquerCommeLue()
    {
        $this->update(['lue_le' => now()]);
    }
}
