<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('prenom');
            $table->string('email')->unique();
            $table->string('password');
            $table->string('telephone')->nullable();
            $table->enum('role', ['admin', 'encadrant', 'stagiaire']);
            $table->boolean('actif')->default(true);
            
            // Champs spécifiques stagiaire
            $table->string('etablissement')->nullable();
            $table->string('filiere')->nullable();
            
            // Champs spécifiques encadrant
            $table->string('fonction')->nullable();
            $table->string('service')->nullable();
            
            $table->string('photo')->nullable();
            $table->timestamp('email_verified_at')->nullable();
            $table->rememberToken();
            $table->softDeletes();
            $table->timestamps();
            
            $table->index(['role', 'actif']);
            $table->index('email');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
