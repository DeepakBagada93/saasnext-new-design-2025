<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (DB::getDriverName() !== 'mysql') {
            return;
        }

        DB::statement("ALTER TABLE ai_products MODIFY category ENUM(
            'prebuilt_agent',
            'agentic_website',
            'mcp_server',
            'ai_skill',
            'custom_api',
            'plugin',
            'ai_automation'
        ) NOT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::getDriverName() !== 'mysql') {
            return;
        }

        DB::table('ai_products')
            ->whereIn('category', ['plugin', 'ai_automation'])
            ->update(['category' => 'custom_api']);

        DB::statement("ALTER TABLE ai_products MODIFY category ENUM(
            'prebuilt_agent',
            'agentic_website',
            'mcp_server',
            'ai_skill',
            'custom_api'
        ) NOT NULL");
    }
};
