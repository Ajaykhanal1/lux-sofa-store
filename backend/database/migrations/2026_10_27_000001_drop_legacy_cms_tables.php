<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['orders', 'users'] as $tableName) {
            if (Schema::hasTable($tableName) && Schema::hasColumn($tableName, 'country_id')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->dropForeign(['country_id']);
                    $table->dropColumn('country_id');
                });
            }
        }

        Schema::dropIfExists('product_prices');
        Schema::dropIfExists('home_section_items');
        Schema::dropIfExists('home_sections');
        Schema::dropIfExists('settings');
        Schema::dropIfExists('countries');
    }

    public function down(): void
    {
        //
    }
};
