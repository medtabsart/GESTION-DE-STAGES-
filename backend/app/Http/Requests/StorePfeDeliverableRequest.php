<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class StorePfeDeliverableRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'projet_id' => 'required|exists:pfe_projects,id',
            'phase_id' => 'nullable|exists:pfe_phases,id',
            'titre' => 'required|string|max:255',
            'categorie' => 'required|string|max:255',
            'fichier' => 'nullable|file|max:10240',
            'url' => 'nullable|url|max:500',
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
