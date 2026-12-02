<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('meeting_requests', function (Blueprint $table) {
            $table->id();
            $table->string('booking_id', 50)->unique();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->string('client_name');
            $table->string('client_email');
            $table->string('whatsapp', 50);
            $table->string('company_name')->nullable();
            $table->string('service');
            $table->date('date');
            $table->string('time_slot', 50);
            $table->text('description')->nullable();
            $table->enum('status', ['confirmed', 'completed', 'cancelled'])->default('confirmed');
            $table->timestamps();

            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('meeting_requests');
    }
};
