<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('programs')) {
            Schema::table('programs', function (Blueprint $table) {
                if (! Schema::hasColumn('programs', 'goal_amount')) {
                    $table->unsignedInteger('goal_amount')->nullable()->after('suggested_seva_inr');
                }
                if (! Schema::hasColumn('programs', 'raised_amount')) {
                    $table->unsignedInteger('raised_amount')->default(0)->after('goal_amount');
                }
            });
        }

        if (Schema::hasTable('member_profiles')) {
            Schema::table('member_profiles', function (Blueprint $table) {
                if (! Schema::hasColumn('member_profiles', 'ward')) {
                    $table->string('ward', 120)->nullable()->after('state');
                }
                if (! Schema::hasColumn('member_profiles', 'show_in_public_directory')) {
                    $table->boolean('show_in_public_directory')->default(true)->after('status');
                }
            });
        }

        if (Schema::hasTable('users')) {
            Schema::table('users', function (Blueprint $table) {
                if (! Schema::hasColumn('users', 'assigned_ward')) {
                    $table->string('assigned_ward', 120)->nullable()->after('is_active');
                }
                if (! Schema::hasColumn('users', 'permissions')) {
                    $table->json('permissions')->nullable()->after('assigned_ward');
                }
            });
        }

        if (Schema::hasTable('events')) {
            Schema::table('events', function (Blueprint $table) {
                if (! Schema::hasColumn('events', 'created_by')) {
                    $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                }
            });
        }

        if (Schema::hasTable('activities')) {
            Schema::table('activities', function (Blueprint $table) {
                if (! Schema::hasColumn('activities', 'created_by')) {
                    $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                }
            });
        }
    }

    public function down(): void
    {
        // Intentionally non-destructive: columns may hold production data from prior out-of-band migrations.
    }
};
