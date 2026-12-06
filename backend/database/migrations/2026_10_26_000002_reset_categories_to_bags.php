<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $color = DB::table('attributes')->where('name', 'Color')->first();

        // ponytail: the old catalogue is gone - only the four bag categories remain.
        // products keep existing but end up uncategorized (FK is ON DELETE SET NULL).
        DB::table('products')->update(['category_id' => null]);
        DB::table('category_products')->delete();
        DB::table('category_attribute')->delete();
        DB::table('categories')->delete();

        $categories = [
            ['name' => 'Hand Bags', 'slug' => 'hand-bags'],
            ['name' => 'Laptop Bags', 'slug' => 'laptop-bags'],
            ['name' => 'Women Wallet', 'slug' => 'women-wallet'],
            ['name' => 'Women Belts', 'slug' => 'women-belts'],
        ];

        foreach ($categories as $index => $category) {
            $id = DB::table('categories')->insertGetId([
                'name' => $category['name'],
                'slug' => $category['slug'],
                'image' => null,
                'position' => $index + 1,
                'parent_id' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            if ($color) {
                DB::table('category_attribute')->insert([
                    'category_id' => $id,
                    'attribute_id' => $color->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        // destructive by design: the old categories are not restored
    }
};
