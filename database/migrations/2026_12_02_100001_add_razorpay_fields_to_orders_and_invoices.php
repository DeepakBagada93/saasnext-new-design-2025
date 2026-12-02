<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('razorpay_order_id')->nullable()->unique()->after('payment_status');
            $table->string('razorpay_payment_id')->nullable()->index()->after('razorpay_order_id');
            $table->string('razorpay_signature')->nullable()->after('razorpay_payment_id');
            $table->string('payment_method', 64)->nullable()->after('razorpay_signature');
            $table->boolean('is_international')->default(false)->after('payment_method');
            $table->timestamp('paid_at')->nullable()->after('is_international');
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->string('razorpay_order_id')->nullable()->unique()->after('status');
            $table->string('razorpay_payment_id')->nullable()->index()->after('razorpay_order_id');
            $table->timestamp('paid_at')->nullable()->after('razorpay_payment_id');
        });

        Schema::create('razorpay_webhook_events', function (Blueprint $table) {
            $table->id();
            $table->string('event_id')->unique();
            $table->string('event_type', 100);
            $table->string('payload_hash', 64);
            $table->timestamp('processed_at')->useCurrent();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('razorpay_webhook_events');

        Schema::table('invoices', function (Blueprint $table) {
            $table->dropColumn(['razorpay_order_id', 'razorpay_payment_id', 'paid_at']);
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'razorpay_order_id',
                'razorpay_payment_id',
                'razorpay_signature',
                'payment_method',
                'is_international',
                'paid_at',
            ]);
        });
    }
};
