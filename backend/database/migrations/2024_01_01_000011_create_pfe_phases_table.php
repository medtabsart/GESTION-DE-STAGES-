<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pfe_phases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('projet_id')->constrained('pfe_projects')->onDelete('cascade');
            $table->string('intitule');
            $table->text('description')->nullable();
            $table->date('date_debut')->nullable();
            $table->date('date_limite')->nullable();
            $table->enum('statut', ['non_commencee', 'en_cours', 'terminee'])->default('non_commencee');
            $table->integer('ordre')->default(1);
            $table->timestamp('date_derniere_modification')->nullable();
            $table->timestamps();
            
            $table->index('projet_id');
            $table->index('statut');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pfe_phases');
    }
};
