<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('donations', function (Blueprint $table) {
            $table->string('gateway', 30)->nullable()->index()->after('payment_mode');
            $table->string('gateway_order_id', 100)->nullable()->unique()->after('gateway');
            $table->string('gateway_payment_id', 100)->nullable()->unique()->after('gateway_order_id');
            $table->string('gateway_signature', 255)->nullable()->after('gateway_payment_id');
            $table->string('gateway_method', 40)->nullable()->after('gateway_signature');
            $table->string('gateway_status', 40)->nullable()->index()->after('gateway_method');
            $table->json('gateway_meta')->nullable()->after('gateway_status');
            $table->timestamp('payment_verified_at')->nullable()->after('donated_at');
        });
    }

    public function down(): void
    {
        Schema::table('donations', function (Blueprint $table) {
            $table->dropUnique(['gateway_order_id']);
            $table->dropUnique(['gateway_payment_id']);
            $table->dropIndex(['gateway']);
            $table->dropIndex(['gateway_status']);
            $table->dropColumn([
                'gateway',
                'gateway_order_id',
                'gateway_payment_id',
                'gateway_signature',
                'gateway_method',
                'gateway_status',
                'gateway_meta',
                'payment_verified_at',
            ]);
        });
    }
};
