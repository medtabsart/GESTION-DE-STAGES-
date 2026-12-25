<?php

namespace App\Policies;

use App\Models\PfeDeliverable;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class PfeDeliverablePolicy
{
    use HandlesAuthorization;

    public function view(User $user, PfeDeliverable $deliverable): bool
    {
        if ($user->estAdmin()) {
            return true;
        }

        if ($user->estEncadrant()) {
            return $user->stagiairesActifs()->where('users.id', $deliverable->projet->stagiaire_id)->exists();
        }

        if ($user->estStagiaire()) {
            return $deliverable->projet->stagiaire_id === $user->id;
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->estStagiaire();
    }

    public function update(User $user, PfeDeliverable $deliverable): bool
    {
        return $deliverable->projet->stagiaire_id === $user->id;
    }

    public function delete(User $user, PfeDeliverable $deliverable): bool
    {
        return $deliverable->projet->stagiaire_id === $user->id;
    }

    public function review(User $user, PfeDeliverable $deliverable): bool
    {
        if ($user->estEncadrant()) {
            return $user->stagiairesActifs()->where('users.id', $deliverable->projet->stagiaire_id)->exists();
        }

        return false;
    }
}
