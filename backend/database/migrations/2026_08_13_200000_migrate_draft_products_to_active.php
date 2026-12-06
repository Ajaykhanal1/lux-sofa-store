<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('products')->where('status', 'draft')->update(['status' => 'active']);
    }

    public function down(): void
    {
        DB::table('products')->where('status', 'active')->update(['status' => 'draft']);
    }
};
