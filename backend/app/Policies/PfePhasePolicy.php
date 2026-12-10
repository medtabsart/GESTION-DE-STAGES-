<?php

namespace App\Policies;

use App\Models\PfePhase;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class PfePhasePolicy
{
    use HandlesAuthorization;

    public function view(User $user, PfePhase $phase): bool
    {
        return $phase->projet->stagiaire_id === $user->id || 
               $user->estEncadrant() || 
               $user->estAdmin();
    }

    public function update(User $user, PfePhase $phase): bool
    {
        return $phase->projet->stagiaire_id === $user->id;
    }

    public function updateStatus(User $user, PfePhase $phase): bool
    {
        return $phase->projet->stagiaire_id === $user->id;
    }
}
