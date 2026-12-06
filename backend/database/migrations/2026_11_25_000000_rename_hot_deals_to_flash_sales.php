<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::rename('hot_deals', 'flash_sales');
    }

    public function down(): void
    {
        Schema::rename('flash_sales', 'hot_deals');
    }
};
