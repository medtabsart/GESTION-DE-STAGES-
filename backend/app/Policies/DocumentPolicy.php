<?php

namespace App\Policies;

use App\Models\Document;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class DocumentPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Document $document): bool
    {
        if ($user->estAdmin()) {
            return true;
        }

        if ($user->estEncadrant()) {
            return $user->stagiairesActifs()->where('users.id', $document->stagiaire_id)->exists();
        }

        if ($user->estStagiaire()) {
            return $document->stagiaire_id === $user->id;
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->estStagiaire();
    }

    public function update(User $user, Document $document): bool
    {
        return $document->stagiaire_id === $user->id;
    }

    public function delete(User $user, Document $document): bool
    {
        return $document->stagiaire_id === $user->id || $user->estAdmin();
    }

    public function download(User $user, Document $document): bool
    {
        if ($user->estAdmin()) {
            return true;
        }

        if ($user->estEncadrant()) {
            return $user->stagiairesActifs()->where('users.id', $document->stagiaire_id)->exists();
        }

        if ($user->estStagiaire()) {
            return $document->stagiaire_id === $user->id;
        }

        return false;
    }
}
