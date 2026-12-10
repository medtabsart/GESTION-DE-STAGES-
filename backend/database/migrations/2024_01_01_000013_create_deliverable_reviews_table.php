<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('deliverable_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('livrable_id')->constrained('pfe_deliverables')->onDelete('cascade');
            $table->foreignId('encadrant_id')->constrained('users')->onDelete('cascade');
            $table->text('commentaire')->nullable();
            $table->enum('decision', ['val ide', 'demande_correction'])->default('demande_correction');
            $table->timestamp('date_review')->useCurrent();
            $table->timestamps();
            
            $table->index('livrable_id');
            $table->index('encadrant_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deliverable_reviews');
    }
};
