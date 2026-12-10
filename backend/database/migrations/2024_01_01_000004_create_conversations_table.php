<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('conversations', function (Blueprint $table) {
            $table->id();
            $table->enum('type', ['privee', 'annonce'])->default('privee');
            $table->foreignId('cree_par')->constrained('users')->onDelete('cascade');
            $table->timestamp('dernier_message_at')->nullable();
            $table->timestamps();
            
            $table->index('type');
            $table->index('dernier_message_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('conversations');
    }
};
