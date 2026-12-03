<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ai_products', function (Blueprint $table) {
            $table->decimal('compare_price_inr', 10, 2)->nullable()->after('price_inr');
            $table->decimal('compare_price_usd', 10, 2)->nullable()->after('price_usd');
        });
    }

    public function down(): void
    {
        Schema::table('ai_products', function (Blueprint $table) {
            $table->dropColumn(['compare_price_inr', 'compare_price_usd']);
        });
    }
};
