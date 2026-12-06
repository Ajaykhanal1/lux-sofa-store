<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::table('categories')->where('slug', 'tv-racks')->exists()) {
            return;
        }

        $id = DB::table('categories')->insertGetId([
            'name' => 'TV Racks',
            'slug' => 'tv-racks',
            'image' => null,
            'position' => 5,
            'parent_id' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $color = DB::table('attributes')->where('name', 'Color')->first();

        if ($color) {
            DB::table('category_attribute')->insert([
                'category_id' => $id,
                'attribute_id' => $color->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        $id = DB::table('categories')->where('slug', 'tv-racks')->value('id');

        if (! $id) {
            return;
        }

        DB::table('category_attribute')->where('category_id', $id)->delete();
        DB::table('category_products')->where('category_id', $id)->delete();
        DB::table('categories')->where('id', $id)->delete();
    }
};
