<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('filiere_encadrants', function (Blueprint $table) {
            $table->id();
            // une filière (groupe) a un seul encadrant
            $table->string('filiere', 100)->unique();
            $table->foreignId('encadrant_id')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('filiere_encadrants');
    }
};
