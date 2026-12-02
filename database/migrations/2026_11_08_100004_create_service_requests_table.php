<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->enum('service_type', ['ai_agent', 'agentic_website', 'mcp_development', 'custom_api', 'enterprise_ai_os']);
            $table->text('description')->nullable();
            $table->string('budget_range', 100)->nullable();
            $table->enum('status', ['pending', 'in_review', 'in_progress', 'completed'])->default('pending');
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->index('user_id');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_requests');
    }
};
