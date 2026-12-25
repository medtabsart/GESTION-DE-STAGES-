<?php

namespace App\Policies;

use App\Models\Stage;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class StagePolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return $user->estAdmin() || $user->estEncadrant() || $user->estStagiaire();
    }

    public function view(User $user, Stage $stage): bool
    {
        if ($user->estAdmin()) {
            return true;
        }

        if ($user->estEncadrant()) {
            return $user->stagiairesActifs()->where('users.id', $stage->stagiaire_id)->exists();
        }

        if ($user->estStagiaire()) {
            return $stage->stagiaire_id === $user->id;
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->estAdmin();
    }

    public function update(User $user, Stage $stage): bool
    {
        return $user->estAdmin();
    }

    public function delete(User $user, Stage $stage): bool
    {
        return $user->estAdmin();
    }

    public function updateStatus(User $user, Stage $stage): bool
    {
        if ($user->estAdmin()) {
            return true;
        }

        if ($user->estEncadrant()) {
            return $user->stagiairesActifs()->where('users.id', $stage->stagiaire_id)->exists();
        }

        return false;
    }
}
