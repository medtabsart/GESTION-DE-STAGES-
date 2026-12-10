<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stages', function (Blueprint $table) {
            $table->id();
            $table->string('intitule');
            $table->text('description')->nullable();
            $table->string('organisme');
            $table->date('date_debut');
            $table->date('date_fin');
            $table->enum('statut', ['a_venir', 'en_cours', 'termine', 'annule'])->default('a_venir');
            $table->foreignId('stagiaire_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('encadrant_id')->constrained('users')->onDelete('cascade');
            $table->softDeletes();
            $table->timestamps();
            
            $table->index(['statut', 'date_fin']);
            $table->index('stagiaire_id');
            $table->index('encadrant_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stages');
    }
};
