<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // per-color variant data: each color row can carry its own price and image
        Schema::table('product_attributes', function (Blueprint $table) {
            $table->decimal('price', 10, 2)->nullable()->after('value');
            $table->string('image')->nullable()->after('price');
        });
    }

    public function down(): void
    {
        Schema::table('product_attributes', function (Blueprint $table) {
            $table->dropColumn(['price', 'image']);
        });
    }
};
