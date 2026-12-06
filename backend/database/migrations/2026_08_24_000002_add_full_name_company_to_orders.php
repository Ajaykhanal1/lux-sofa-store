<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('full_name')->nullable()->after('last_name');
            $table->string('billing_full_name')->nullable()->after('billing_last_name');
            $table->string('billing_company_name')->nullable()->after('billing_postal_code');
            $table->string('billing_pan_vat')->nullable()->after('billing_company_name');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['full_name', 'billing_full_name', 'billing_company_name', 'billing_pan_vat']);
        });
    }
};
