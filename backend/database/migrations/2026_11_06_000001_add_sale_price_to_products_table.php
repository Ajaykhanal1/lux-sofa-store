<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('products', 'sale_price')) {
            return;
        }

        Schema::table('products', function (Blueprint $table) {
            $table->decimal('sale_price', 10, 2)->nullable();
        });
    }

    public function down(): void
    {
        if (!Schema::hasColumn('products', 'sale_price')) {
            return;
        }

        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('sale_price');
        });
    }
};
