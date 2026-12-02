<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('deployed_agents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('agent_name');
            $table->enum('agent_type', ['customer_support', 'lead_gen', 'researcher', 'mcp_server', 'custom']);
            $table->enum('status', ['live', 'idle', 'error', 'maintenance'])->default('live');
            $table->string('model_name', 100)->default('Claude 3.5 Sonnet');
            $table->string('webhook_url')->nullable();
            $table->string('api_key', 100)->nullable();
            $table->unsignedInteger('executions_count')->default(0);
            $table->timestamp('last_active_at')->nullable();
            $table->json('config_json')->nullable();
            $table->timestamps();

            $table->index('user_id');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deployed_agents');
    }
};
