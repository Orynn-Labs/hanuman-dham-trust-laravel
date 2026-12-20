<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('programs', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 160)->unique();
            $table->string('title', 200);
            $table->string('hindi_title', 200)->nullable();
            $table->string('category', 80)->default('Religious Seva');
            $table->text('short_description');
            $table->longText('overview')->nullable();
            $table->string('schedule', 255)->nullable();
            $table->string('beneficiaries', 255)->nullable();
            $table->unsignedInteger('suggested_seva_inr')->default(1100);
            $table->json('highlights')->nullable();
            $table->string('icon_name', 40)->default('flame');
            $table->string('image_path')->nullable();
            $table->string('image_alt', 255)->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('programs');
    }
};
