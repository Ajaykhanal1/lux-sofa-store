<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('billing_first_name')->nullable()->after('phone');
            $table->string('billing_last_name')->nullable()->after('billing_first_name');
            $table->string('billing_email')->nullable()->after('billing_last_name');
            $table->string('billing_address')->nullable()->after('billing_email');
            $table->string('billing_apartment')->nullable()->after('billing_address');
            $table->string('billing_city')->nullable()->after('billing_apartment');
            $table->string('billing_postal_code')->nullable()->after('billing_city');
            $table->string('billing_phone')->nullable()->after('billing_postal_code');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'billing_first_name', 'billing_last_name', 'billing_email',
                'billing_address', 'billing_apartment', 'billing_city',
                'billing_postal_code', 'billing_phone',
            ]);
        });
    }
};
