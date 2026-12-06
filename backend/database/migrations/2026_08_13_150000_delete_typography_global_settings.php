<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('global_settings')->whereIn('group', ['typography', 'colors'])->delete();
    }

    public function down(): void
    {
        // No-op: typography and colors groups removed by design.
    }
};
