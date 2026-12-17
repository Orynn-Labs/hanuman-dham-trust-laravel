<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('donations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('donation_pledge_id')->nullable()->constrained('donation_pledges')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('receipt_number', 50)->nullable()->unique();
            $table->string('donor_name', 120);
            $table->string('donor_email', 160)->nullable();
            $table->string('donor_phone', 40)->nullable();
            $table->text('donor_address')->nullable();
            $table->string('donor_city', 80)->nullable();
            $table->string('donor_pan', 20)->nullable();
            $table->unsignedInteger('amount');
            $table->string('frequency', 30)->default('One-Time');
            $table->string('cause', 180);
            $table->string('payment_mode', 30)->default('online_upi')->index();
            $table->string('transaction_ref', 120)->nullable();
            $table->string('cash_book_ref', 80)->nullable();
            $table->string('collected_by', 120)->nullable();
            $table->text('notes')->nullable();
            $table->string('status', 30)->default('pledged')->index();
            $table->boolean('show_in_donor_list')->default(true)->index();
            $table->boolean('hide_amount_publicly')->default(false);
            $table->timestamp('donated_at');
            $table->timestamp('receipt_issued_at')->nullable();
            $table->foreignId('issued_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('donations');
    }
};
