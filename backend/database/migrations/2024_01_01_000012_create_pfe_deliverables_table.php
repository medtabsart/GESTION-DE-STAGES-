<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pfe_deliverables', function (Blueprint $table) {
            $table->id();
            $table->foreignId('projet_id')->constrained('pfe_projects')->onDelete('cascade');
            $table->foreignId('phase_id')->nullable()->constrained('pfe_phases')->onDelete('set null');
            $table->string('titre');
            $table->string('categorie');
            $table->string('fichier')->nullable();
            $table->string('url')->nullable();
            $table->integer('version')->default(1);
            $table->enum('statut', ['en_attente', 'en_revision', 'valide'])->default('en_attente');
            $table->timestamp('date_depot')->useCurrent();
            $table->timestamps();
            
            $table->index('projet_id');
            $table->index('phase_id');
            $table->index('statut');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pfe_deliverables');
    }
};
