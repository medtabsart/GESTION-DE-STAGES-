<?php

namespace App\Policies;

use App\Models\EncadrantStagiaire;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class AssignmentPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return $user->estAdmin();
    }

    public function view(User $user, EncadrantStagiaire $assignment): bool
    {
        return $user->estAdmin();
    }

    public function create(User $user): bool
    {
        return $user->estAdmin();
    }

    public function update(User $user, EncadrantStagiaire $assignment): bool
    {
        return $user->estAdmin();
    }

    public function delete(User $user, EncadrantStagiaire $assignment): bool
    {
        return $user->estAdmin();
    }
}
