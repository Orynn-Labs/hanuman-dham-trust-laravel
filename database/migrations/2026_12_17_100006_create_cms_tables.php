<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->string('slug', 220)->unique();
            $table->string('category', 60)->default('Festival');
            $table->text('summary');
            $table->longText('description')->nullable();
            $table->date('event_date')->index();
            $table->string('start_time', 40)->nullable();
            $table->string('end_time', 40)->nullable();
            $table->string('venue', 200);
            $table->string('banner_path')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->string('status', 30)->default('upcoming')->index();
            $table->timestamps();
        });

        Schema::create('activities', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->string('slug', 220)->unique();
            $table->string('category', 60)->default('Seva Drive');
            $table->text('summary');
            $table->longText('body')->nullable();
            $table->date('activity_date')->index();
            $table->string('location', 160)->nullable();
            $table->string('image_path')->nullable();
            $table->unsignedInteger('beneficiaries_count')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_published')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('gallery_items', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->text('caption')->nullable();
            $table->string('category', 60)->default('Mandir Darshan');
            $table->string('image_path');
            $table->date('taken_on')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('videos', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->text('description')->nullable();
            $table->string('youtube_url');
            $table->string('youtube_id', 30);
            $table->string('category', 60)->default('Aarti & Bhajan');
            $table->date('published_date')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('team_members', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('designation', 120);
            $table->string('role_group', 60)->default('Trustee');
            $table->text('bio')->nullable();
            $table->string('photo_path')->nullable();
            $table->string('phone', 40)->nullable();
            $table->string('email', 160)->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('author_name', 120);
            $table->string('role_or_city', 120)->nullable();
            $table->text('quote');
            $table->string('avatar_path')->nullable();
            $table->unsignedTinyInteger('rating')->default(5);
            $table->boolean('is_featured')->default(true);
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 80)->unique();
            $table->longText('value')->nullable();
            $table->timestamps();
        });

        Schema::create('email_logs', function (Blueprint $table) {
            $table->id();
            $table->string('action_name', 80)->index();
            $table->string('mailable_class', 160);
            $table->string('recipient_email', 160)->index();
            $table->string('recipient_name', 120)->nullable();
            $table->string('subject', 255);
            $table->string('status', 30)->default('sent')->index();
            $table->text('error_message')->nullable();
            $table->string('related_type', 120)->nullable();
            $table->unsignedBigInteger('related_id')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('email_logs');
        Schema::dropIfExists('site_settings');
        Schema::dropIfExists('testimonials');
        Schema::dropIfExists('team_members');
        Schema::dropIfExists('videos');
        Schema::dropIfExists('gallery_items');
        Schema::dropIfExists('activities');
        Schema::dropIfExists('events');
    }
};
