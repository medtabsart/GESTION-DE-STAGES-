<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class UserPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return $user->estAdmin();
    }

    public function view(User $user, User $model): bool
    {
        if ($user->estAdmin()) {
            return true;
        }

        if ($user->estEncadrant()) {
            return $model->estStagiaire() && 
                   $user->stagiairesActifs()->where('users.id', $model->id)->exists();
        }

        if ($user->estStagiaire()) {
            return $user->id === $model->id;
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->estAdmin();
    }

    public function update(User $user, User $model): bool
    {
        if ($user->estAdmin()) {
            return true;
        }

        return $user->id === $model->id;
    }

    public function delete(User $user, User $model): bool
    {
        return $user->estAdmin();
    }

    public function updateStatus(User $user): bool
    {
        return $user->estAdmin();
    }

    public function managePassword(User $user, User $model): bool
    {
        return $user->id === $model->id || $user->estAdmin();
    }
}
