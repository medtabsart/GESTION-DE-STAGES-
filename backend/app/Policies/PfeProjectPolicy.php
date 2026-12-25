<?php

namespace App\Policies;

use App\Models\PfeProject;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class PfeProjectPolicy
{
    use HandlesAuthorization;

    public function view(User $user, PfeProject $project): bool
    {
        if ($user->estAdmin()) {
            return true;
        }

        if ($user->estEncadrant()) {
            return $user->stagiairesActifs()->where('users.id', $project->stagiaire_id)->exists();
        }

        if ($user->estStagiaire()) {
            return $project->stagiaire_id === $user->id;
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->estAdmin() || $user->estStagiaire();
    }

    public function update(User $user, PfeProject $project): bool
    {
        if ($user->estAdmin()) {
            return true;
        }

        if ($user->estStagiaire()) {
            return $project->stagiaire_id === $user->id;
        }

        return false;
    }

    public function delete(User $user, PfeProject $project): bool
    {
        return $user->estAdmin();
    }
}
