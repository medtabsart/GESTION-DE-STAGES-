<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FiliereEncadrant extends Model
{
    protected $fillable = ['filiere', 'encadrant_id'];

    public function encadrant()
    {
        return $this->belongsTo(User::class, 'encadrant_id');
    }
}
