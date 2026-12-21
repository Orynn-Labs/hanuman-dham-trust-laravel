<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('press_notes', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->string('type', 30)->default('press_note')->index();
            $table->string('source', 160)->nullable();
            $table->date('published_date')->nullable();
            $table->text('summary')->nullable();
            $table->string('attachment_path')->nullable();
            $table->string('attachment_type', 20)->nullable();
            $table->string('external_url', 500)->nullable();
            $table->boolean('is_published')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('press_notes');
    }
};
