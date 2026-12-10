<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Symfony\Component\HttpFoundation\Response;

class EnsureEmailIsVerified
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user() ||
            is_null($request->user()->email_verified_at)) {
            return response()->json(['message' => 'Votre adresse email doit être vérifiée.'], 403);
        }

        return $next($request);
    }
}
