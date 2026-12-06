<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('categories', 'position')) {
            Schema::table('categories', function (Blueprint $table) {
                $table->integer('position')->default(0)->after('slug');
            });
            
            // Set initial position based on existing order
            $categories = DB::table('categories')->orderBy('id')->get();
            $position = 1;
            foreach ($categories as $category) {
                DB::table('categories')->where('id', $category->id)->update(['position' => $position++]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            if (Schema::hasColumn('categories', 'position')) {
                $table->dropColumn('position');
            }
        });
    }
};
