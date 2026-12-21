<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('programs', function (Blueprint $table) {
            if (! Schema::hasColumn('programs', 'short_description_hi')) {
                $table->text('short_description_hi')->nullable()->after('short_description');
            }
            if (! Schema::hasColumn('programs', 'overview_hi')) {
                $table->text('overview_hi')->nullable()->after('overview');
            }
            if (! Schema::hasColumn('programs', 'schedule_hi')) {
                $table->string('schedule_hi')->nullable()->after('schedule');
            }
            if (! Schema::hasColumn('programs', 'beneficiaries_hi')) {
                $table->string('beneficiaries_hi')->nullable()->after('beneficiaries');
            }
        });

        Schema::table('events', function (Blueprint $table) {
            if (! Schema::hasColumn('events', 'title_hi')) {
                $table->string('title_hi')->nullable()->after('title');
            }
            if (! Schema::hasColumn('events', 'summary_hi')) {
                $table->text('summary_hi')->nullable()->after('summary');
            }
            if (! Schema::hasColumn('events', 'description_hi')) {
                $table->text('description_hi')->nullable()->after('description');
            }
            if (! Schema::hasColumn('events', 'venue_hi')) {
                $table->string('venue_hi')->nullable()->after('venue');
            }
        });

        Schema::table('activities', function (Blueprint $table) {
            if (! Schema::hasColumn('activities', 'title_hi')) {
                $table->string('title_hi')->nullable()->after('title');
            }
            if (! Schema::hasColumn('activities', 'summary_hi')) {
                $table->text('summary_hi')->nullable()->after('summary');
            }
            if (! Schema::hasColumn('activities', 'body_hi')) {
                $table->text('body_hi')->nullable()->after('body');
            }
            if (! Schema::hasColumn('activities', 'location_hi')) {
                $table->string('location_hi')->nullable()->after('location');
            }
        });

        Schema::table('notices', function (Blueprint $table) {
            if (! Schema::hasColumn('notices', 'title_hi')) {
                $table->string('title_hi')->nullable()->after('title');
            }
            if (! Schema::hasColumn('notices', 'body_hi')) {
                $table->text('body_hi')->nullable()->after('body');
            }
        });

        Schema::table('team_members', function (Blueprint $table) {
            if (! Schema::hasColumn('team_members', 'name_hi')) {
                $table->string('name_hi')->nullable()->after('name');
            }
            if (! Schema::hasColumn('team_members', 'designation_hi')) {
                $table->string('designation_hi')->nullable()->after('designation');
            }
            if (! Schema::hasColumn('team_members', 'bio_hi')) {
                $table->text('bio_hi')->nullable()->after('bio');
            }
        });

        Schema::table('testimonials', function (Blueprint $table) {
            if (! Schema::hasColumn('testimonials', 'author_name_hi')) {
                $table->string('author_name_hi')->nullable()->after('author_name');
            }
            if (! Schema::hasColumn('testimonials', 'role_or_city_hi')) {
                $table->string('role_or_city_hi')->nullable()->after('role_or_city');
            }
            if (! Schema::hasColumn('testimonials', 'quote_hi')) {
                $table->text('quote_hi')->nullable()->after('quote');
            }
        });
    }

    public function down(): void
    {
        Schema::table('programs', function (Blueprint $table) {
            $table->dropColumn(['short_description_hi', 'overview_hi', 'schedule_hi', 'beneficiaries_hi']);
        });

        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn(['title_hi', 'summary_hi', 'description_hi', 'venue_hi']);
        });

        Schema::table('activities', function (Blueprint $table) {
            $table->dropColumn(['title_hi', 'summary_hi', 'body_hi', 'location_hi']);
        });

        Schema::table('notices', function (Blueprint $table) {
            $table->dropColumn(['title_hi', 'body_hi']);
        });

        Schema::table('team_members', function (Blueprint $table) {
            $table->dropColumn(['name_hi', 'designation_hi', 'bio_hi']);
        });

        Schema::table('testimonials', function (Blueprint $table) {
            $table->dropColumn(['author_name_hi', 'role_or_city_hi', 'quote_hi']);
        });
    }
};
