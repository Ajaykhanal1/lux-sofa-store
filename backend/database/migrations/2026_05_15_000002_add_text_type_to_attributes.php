<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE attributes MODIFY COLUMN type ENUM('dropdown', 'swatches', 'text') NOT NULL DEFAULT 'dropdown'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE attributes MODIFY COLUMN type ENUM('dropdown', 'swatches') NOT NULL DEFAULT 'dropdown'");
    }
};
