<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pfe_projects', function (Blueprint $table) {
            $table->id();
            $table->string('titre');
            $table->text('contexte')->nullable();
            $table->text('description')->nullable();
            $table->text('problematique')->nullable();
            $table->text('objectifs')->nullable();
            $table->text('technologies')->nullable();
            $table->string('organisme')->nullable();
            $table->date('date_debut')->nullable();
            $table->date('date_fin_prevue')->nullable();
            $table->enum('statut', ['a_definir', 'en_cours', 'termine', 'annule'])->default('a_definir');
            $table->string('lien_repo')->nullable();
            $table->foreignId('stagiaire_id')->constrained('users')->onDelete('cascade')->unique();
            $table->timestamps();
            
            $table->index('stagiaire_id');
            $table->index('statut');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pfe_projects');
    }
};
