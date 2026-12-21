<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('receipt_sequences')) {
            Schema::create('receipt_sequences', function (Blueprint $table) {
                $table->string('prefix', 80)->primary();
                $table->unsignedBigInteger('last_number')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('audit_logs')) {
            Schema::create('audit_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('action', 100)->index();
                $table->string('subject_type', 160)->nullable()->index();
                $table->unsignedBigInteger('subject_id')->nullable()->index();
                $table->text('description');
                $table->json('old_values')->nullable();
                $table->json('new_values')->nullable();
                $table->string('ip_address', 45)->nullable();
                $table->string('user_agent', 500)->nullable();
                $table->timestamp('created_at')->useCurrent()->index();
            });
        }

        if (! Schema::hasTable('webhook_events')) {
            Schema::create('webhook_events', function (Blueprint $table) {
                $table->id();
                $table->string('provider', 40)->index();
                $table->string('event_id', 120)->nullable()->unique();
                $table->string('event_type', 100)->index();
                $table->string('order_id', 100)->nullable()->index();
                $table->string('payment_id', 100)->nullable()->index();
                $table->json('payload');
                $table->string('status', 40)->default('received')->index();
                $table->text('error_message')->nullable();
                $table->timestamp('processed_at')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('event_registrations')) {
            Schema::create('event_registrations', function (Blueprint $table) {
                $table->id();
                $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('name', 120);
                $table->string('email', 160);
                $table->string('phone', 40)->nullable();
                $table->unsignedSmallInteger('guests_count')->default(1);
                $table->text('notes')->nullable();
                $table->string('status', 30)->default('registered')->index();
                $table->timestamp('checked_in_at')->nullable();
                $table->timestamps();
                $table->unique(['event_id', 'email']);
            });
        }

        Schema::table('donations', function (Blueprint $table) {
            if (! Schema::hasColumn('donations', 'is_anonymous')) {
                $table->boolean('is_anonymous')->default(false)->after('hide_amount_publicly');
            }
            if (! Schema::hasColumn('donations', 'cancelled_at')) {
                $table->timestamp('cancelled_at')->nullable()->after('receipt_issued_at');
            }
            if (! Schema::hasColumn('donations', 'cancelled_by')) {
                $table->foreignId('cancelled_by')->nullable()->constrained('users')->nullOnDelete();
            }
            if (! Schema::hasColumn('donations', 'cancellation_reason')) {
                $table->text('cancellation_reason')->nullable()->after('cancelled_at');
            }
            if (! Schema::hasColumn('donations', 'refund_id')) {
                $table->string('refund_id', 100)->nullable()->index();
            }
            if (! Schema::hasColumn('donations', 'refund_amount')) {
                $table->unsignedInteger('refund_amount')->nullable();
            }
            if (! Schema::hasColumn('donations', 'replaces_receipt_id')) {
                $table->foreignId('replaces_receipt_id')->nullable()->constrained('donations')->nullOnDelete();
            }
        });

        Schema::table('appointment_letters', function (Blueprint $table) {
            if (! Schema::hasColumn('appointment_letters', 'revoked_at')) {
                $table->timestamp('revoked_at')->nullable();
            }
            if (! Schema::hasColumn('appointment_letters', 'revoked_by')) {
                $table->foreignId('revoked_by')->nullable()->constrained('users')->nullOnDelete();
            }
            if (! Schema::hasColumn('appointment_letters', 'revocation_reason')) {
                $table->text('revocation_reason')->nullable();
            }
        });

        Schema::table('certificates', function (Blueprint $table) {
            if (! Schema::hasColumn('certificates', 'revoked_at')) {
                $table->timestamp('revoked_at')->nullable();
            }
            if (! Schema::hasColumn('certificates', 'revoked_by')) {
                $table->foreignId('revoked_by')->nullable()->constrained('users')->nullOnDelete();
            }
            if (! Schema::hasColumn('certificates', 'revocation_reason')) {
                $table->text('revocation_reason')->nullable();
            }
        });

        Schema::table('inquiries', function (Blueprint $table) {
            if (! Schema::hasColumn('inquiries', 'status')) {
                $table->string('status', 30)->default('new')->index();
            }
            if (! Schema::hasColumn('inquiries', 'admin_notes')) {
                $table->text('admin_notes')->nullable();
            }
        });

        Schema::table('events', function (Blueprint $table) {
            if (! Schema::hasColumn('events', 'is_published')) {
                $table->boolean('is_published')->default(true)->index();
            }
            if (! Schema::hasColumn('events', 'capacity')) {
                $table->unsignedInteger('capacity')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('event_registrations');
        Schema::dropIfExists('webhook_events');
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('receipt_sequences');
    }
};
