<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nom' => 'sometimes|required|string|max:255',
            'prenom' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|unique:users,email,' . $this->user->id,
            'telephone' => 'nullable|string|max:20',
            'role' => 'sometimes|required|in:admin,encadrant,stagiaire',
            'etablissement' => 'nullable|string|max:255',
            'filiere' => 'nullable|string|max:255',
            'fonction' => 'nullable|string|max:255',
            'service' => 'nullable|string|max:255',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(response()->json([
            'message' => 'Erreur de validation',
            'errors' => $validator->errors(),
        ], 422));
    }
}
