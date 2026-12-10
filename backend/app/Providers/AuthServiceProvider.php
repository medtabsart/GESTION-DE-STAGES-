<?php

namespace App\Providers;

use App\Models\User;
use App\Models\Stage;
use App\Models\EncadrantStagiaire;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\Document;
use App\Models\PfeProject;
use App\Models\PfePhase;
use App\Models\PfeDeliverable;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    protected $policies = [
        User::class => \App\Policies\UserPolicy::class,
        Stage::class => \App\Policies\StagePolicy::class,
        EncadrantStagiaire::class => \App\Policies\AssignmentPolicy::class,
        Conversation::class => \App\Policies\ConversationPolicy::class,
        Message::class => \App\Policies\MessagePolicy::class,
        Document::class => \App\Policies\DocumentPolicy::class,
        PfeProject::class => \App\Policies\PfeProjectPolicy::class,
        PfePhase::class => \App\Policies\PfePhasePolicy::class,
        PfeDeliverable::class => \App\Policies\PfeDeliverablePolicy::class,
    ];

    public function boot(): void
    {
        Gate::before(function ($user, $ability) {
            return $user->estAdmin() ? true : null;
        });
    }
}
