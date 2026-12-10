<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pfe_follow_ups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('projet_id')->constrained('pfe_projects')->onDelete('cascade');
            $table->foreignId('auteur_id')->constrained('users')->onDelete('cascade');
            $table->text('commentaire');
            $table->timestamp('date')->useCurrent();
            $table->timestamps();
            
            $table->index('projet_id');
            $table->index('auteur_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pfe_follow_ups');
    }
};
