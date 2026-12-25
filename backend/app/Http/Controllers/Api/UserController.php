<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $query = User::query();

        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        if ($request->filled('statut')) {
            $query->where('actif', $request->statut === 'actif');
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nom', 'like', "%{$search}%")
                  ->orWhere('prenom', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        return response()->json($query->paginate(min($request->integer('per_page', 15), 200)));
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'telephone' => 'nullable|string|max:20',
            'role' => 'required|in:admin,encadrant,stagiaire',
            'etablissement' => 'nullable|string|max:255',
            'filiere' => 'nullable|string|max:255',
            'fonction' => 'nullable|string|max:255',
            'service' => 'nullable|string|max:255',
        ]);

        $user = User::create([
            'nom' => $request->nom,
            'prenom' => $request->prenom,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'telephone' => $request->telephone,
            'role' => $request->role,
            'etablissement' => $request->etablissement,
            'filiere' => $request->filiere,
            'fonction' => $request->fonction,
            'service' => $request->service,
            'actif' => true,
        ]);

        return response()->json($user, 201);
    }

    public function show(User $user)
    {
        $this->authorize('view', $user);
        return response()->json($user);
    }

    public function update(Request $request, User $user)
    {
        $this->authorize('update', $user);

        $request->validate([
            'nom' => 'sometimes|required|string|max:255',
            'prenom' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|unique:users,email,' . $user->id,
            'telephone' => 'nullable|string|max:20',
            'role' => 'sometimes|required|in:admin,encadrant,stagiaire',
            'etablissement' => 'nullable|string|max:255',
            'filiere' => 'nullable|string|max:255',
            'fonction' => 'nullable|string|max:255',
            'service' => 'nullable|string|max:255',
        ]);

        $user->update($request->only([
            'nom', 'prenom', 'email', 'telephone',
            'role', 'etablissement', 'filiere',
            'fonction', 'service'
        ]));

        return response()->json($user);
    }

    public function destroy(User $user)
    {
        $this->authorize('delete', $user);
        $user->delete();
        return response()->json(['message' => 'Utilisateur supprimé.']);
    }

    public function updateStatus(Request $request, User $user)
    {
        $this->authorize('updateStatus', $user);

        $request->validate([
            'actif' => 'required|boolean',
        ]);

        $user->update(['actif' => $request->actif]);

        return response()->json($user);
    }
}
