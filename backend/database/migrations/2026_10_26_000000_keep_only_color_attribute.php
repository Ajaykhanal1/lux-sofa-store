<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // ponytail: the store only keeps the color specification; every other
        // spec field (Warranty, Model, Wattage, ...) is dropped on purpose.
        $color = DB::table('attributes')
            ->whereIn('name', ['Color', 'Colour', 'Color Family'])
            ->orderBy('id')
            ->first();

        if ($color) {
            $colorId = $color->id;
            DB::table('attributes')->where('id', $colorId)->update([
                'name' => 'Color',
                'type' => 'swatches',
                'updated_at' => now(),
            ]);
        } else {
            $colorId = DB::table('attributes')->insertGetId([
                'name' => 'Color',
                'type' => 'swatches',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        DB::table('product_attributes')->where('attribute_id', '!=', $colorId)->delete();
        DB::table('attribute_values')->where('attribute_id', '!=', $colorId)->delete();
        DB::table('category_attribute')->where('attribute_id', '!=', $colorId)->delete();
        DB::table('attributes')->where('id', '!=', $colorId)->delete();

        // every category gets the color field so products can be given a color
        $assigned = DB::table('category_attribute')->where('attribute_id', $colorId)->pluck('category_id')->all();
        $rows = [];
        foreach (DB::table('categories')->pluck('id') as $categoryId) {
            if (!in_array($categoryId, $assigned)) {
                $rows[] = [
                    'category_id' => $categoryId,
                    'attribute_id' => $colorId,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }
        if ($rows) {
            DB::table('category_attribute')->insert($rows);
        }

        // default palette: the admin picks a color, the storefront shows the swatch
        $existing = DB::table('attribute_values')->where('attribute_id', $colorId)->pluck('value')->all();
        $palette = [
            ['Black', '#000000'],
            ['White', '#FFFFFF'],
            ['Grey', '#808080'],
            ['Silver', '#C0C0C0'],
            ['Beige', '#F5F5DC'],
            ['Cream', '#FFFDD0'],
            ['Tan', '#D2B48C'],
            ['Brown', '#8B4513'],
            ['Red', '#FF0000'],
            ['Maroon', '#800000'],
            ['Pink', '#FFC0CB'],
            ['Orange', '#FFA500'],
            ['Yellow', '#FFFF00'],
            ['Green', '#008000'],
            ['Olive', '#808000'],
            ['Navy', '#000080'],
            ['Blue', '#0000FF'],
            ['Purple', '#800080'],
        ];
        $rows = [];
        foreach ($palette as [$value, $hex]) {
            if (!in_array($value, $existing)) {
                $rows[] = [
                    'attribute_id' => $colorId,
                    'value' => $value,
                    'color' => $hex,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }
        if ($rows) {
            DB::table('attribute_values')->insert($rows);
        }
    }

    public function down(): void
    {
        // destructive by design: removed spec fields are not restored
    }
};
