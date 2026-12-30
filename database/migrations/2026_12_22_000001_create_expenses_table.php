<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('expenses')) {
            Schema::create('expenses', function (Blueprint $table) {
                $table->id();
                $table->string('voucher_number', 50)->unique();
                $table->string('title', 180);
                $table->string('category', 80)->index();
                $table->foreignId('program_id')->nullable()->constrained('programs')->nullOnDelete();
                $table->string('vendor_name', 150);
                $table->string('vendor_phone', 40)->nullable();
                $table->unsignedInteger('amount');
                $table->string('payment_mode', 30)->index();
                $table->string('reference_number', 120)->nullable()->index();
                $table->date('expense_date')->index();
                $table->string('paid_by', 120);
                $table->text('description')->nullable();
                $table->string('bill_attachment_path', 255)->nullable();
                $table->string('status', 30)->default('paid')->index();
                $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('approved_at')->nullable();
                $table->foreignId('cancelled_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('cancelled_at')->nullable();
                $table->text('cancellation_reason')->nullable();
                $table->timestamps();

                $table->index(['status', 'expense_date']);
                $table->index(['payment_mode', 'status']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('expenses');
    }
};
