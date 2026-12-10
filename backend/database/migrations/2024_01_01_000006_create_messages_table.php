<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('conversation_id')->constrained('conversations')->onDelete('cascade');
            $table->foreignId('expediteur_id')->constrained('users')->onDelete('cascade');
            $table->text('contenu');
            $table->string('piece_jointe')->nullable();
            $table->timestamp('envoye_le')->useCurrent();
            $table->timestamps();
            
            $table->index(['conversation_id', 'envoye_le']);
            $table->index('expediteur_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};
