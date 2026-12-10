<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->boolean('new_arrival')->default(false)->after('featured');
        });

        // Keep the current "Latest products" list visible until admins curate it.
        DB::table('products')->orderByDesc('created_at')->limit(10)->update(['new_arrival' => true]);
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('new_arrival');
        });
    }
};
