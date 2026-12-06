<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $color = DB::table('attributes')->where('name', 'Color')->first();

        // ponytail: the bag catalogue is replaced by the furniture one. Old categories are
        // mapped onto the new ones so every product stays reachable, then the leftovers go.
        $map = [
            'hand-bags' => 'sofa',
            'laptop-bags' => 'bed',
            'wallets' => 'wardrobe',
            'belts' => 'dining-table',
        ];

        $new = [
            ['name' => 'Sofa', 'slug' => 'sofa'],
            ['name' => 'Bed', 'slug' => 'bed'],
            ['name' => 'Wardrobe', 'slug' => 'wardrobe'],
            ['name' => 'Dining Table', 'slug' => 'dining-table'],
        ];

        $oldIds = DB::table('categories')->pluck('id', 'slug');

        $newIds = [];

        foreach ($new as $index => $category) {
            $id = DB::table('categories')->insertGetId([
                'name' => $category['name'],
                'slug' => $category['slug'],
                'image' => null,
                'position' => $index + 1,
                'parent_id' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $newIds[$category['slug']] = $id;

            if ($color) {
                DB::table('category_attribute')->insert([
                    'category_id' => $id,
                    'attribute_id' => $color->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        foreach ($map as $oldSlug => $newSlug) {
            if (!isset($oldIds[$oldSlug], $newIds[$newSlug])) {
                continue;
            }

            DB::table('products')
                ->where('category_id', $oldIds[$oldSlug])
                ->update(['category_id' => $newIds[$newSlug]]);

            DB::table('category_products')
                ->where('category_id', $oldIds[$oldSlug])
                ->update(['category_id' => $newIds[$newSlug]]);
        }

        DB::table('category_products')->whereIn('category_id', $oldIds->all())->delete();
        DB::table('category_attribute')->whereIn('category_id', $oldIds->all())->delete();
        DB::table('categories')->whereIn('id', $oldIds->all())->delete();
    }

    public function down(): void
    {
        // destructive by design: the old bag categories are not restored
    }
};
