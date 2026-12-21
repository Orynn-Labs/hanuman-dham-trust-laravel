<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('grievances', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_number', 40)->unique();
            $table->string('complainant_name', 120);
            $table->string('email', 160);
            $table->string('phone', 40)->nullable();
            $table->string('city', 80)->nullable();
            $table->string('category', 80)->default('General Grievance');
            $table->string('subject', 200);
            $table->text('description');
            $table->string('status', 25)->default('Pending')->index();
            $table->text('resolution_remarks')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('grievances');
    }
};
