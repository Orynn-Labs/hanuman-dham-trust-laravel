<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('member_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('membership_number', 40)->unique();
            $table->string('membership_tier', 50)->default('Seva Volunteer');
            $table->string('designation', 100)->default('Seva Member');
            $table->string('father_or_spouse_name', 120)->nullable();
            $table->date('date_of_birth')->nullable();
            $table->string('gender', 20)->nullable();
            $table->string('blood_group', 10)->nullable();
            $table->string('occupation', 120)->nullable();
            $table->text('address')->nullable();
            $table->string('city', 80)->nullable();
            $table->string('state', 80)->nullable();
            $table->string('pincode', 20)->nullable();
            $table->string('photo_path')->nullable();
            $table->date('valid_from')->nullable();
            $table->date('valid_until')->nullable();
            $table->string('id_card_status', 20)->default('pending')->index();
            $table->timestamp('id_card_issued_at')->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });

        Schema::create('membership_applications', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('father_or_spouse_name', 120)->nullable();
            $table->string('email', 160)->index();
            $table->string('phone', 40);
            $table->date('date_of_birth')->nullable();
            $table->string('gender', 20)->nullable();
            $table->string('blood_group', 10)->nullable();
            $table->string('occupation', 120)->nullable();
            $table->text('address');
            $table->string('city', 80);
            $table->string('state', 80)->default('Uttar Pradesh');
            $table->string('pincode', 20);
            $table->string('membership_tier', 50)->default('Seva Volunteer');
            $table->string('seva_interest', 160)->nullable();
            $table->string('photo_path')->nullable();
            $table->string('id_proof_ref', 80)->nullable();
            $table->text('notes')->nullable();
            $table->string('status', 20)->default('pending')->index();
            $table->text('admin_remarks')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('membership_applications');
        Schema::dropIfExists('member_profiles');
    }
};
