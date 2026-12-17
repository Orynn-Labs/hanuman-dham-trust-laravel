<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('donation_pledges', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('amount');
            $table->string('frequency', 30);
            $table->string('cause', 180);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('donation_pledges');
    }
};
