<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('encadrant_stagiaires', function (Blueprint $table) {
            $table->id();
            $table->foreignId('encadrant_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('stagiaire_id')->constrained('users')->onDelete('cascade');
            $table->date('date_debut');
            $table->date('date_fin')->nullable();
            $table->boolean('actif')->default(true);
            $table->timestamps();
            
            $table->unique(['stagiaire_id', 'actif'], 'unique_active_assignment');
            $table->index(['encadrant_id', 'actif']);
            $table->index(['stagiaire_id', 'actif']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('encadrant_stagiaires');
    }
};
