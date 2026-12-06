<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        $groups = [
            'Kitchen Appliances' => [
                'Microwave', 'Microwaves', 'Electric Pressurecookers', 'Stovetop Pressure Cookers',
                'Electric Slow Cookers', 'Electric Multicookers', 'Rice Cookers',
                'Toasters', 'Egg Boilers', 'Bread Makers', 'Popcorn Makers', 'Pizza Maker',
                'Yogurt Makers', 'Electric Sandwich Makers', 'Air Fryers',
            ],
            'Food Preparation' => [
                'Juicers Fruit Extractors', 'Blenders', 'Mixers', 'Grinders',
                'Coffee Grinders', 'Food Processors', 'Electric Food Steamers',
            ],
            'Beverage' => [
                'Coffee Machines', 'Electric Kettles', 'Stove Kettles',
                'Milk Frothers', 'Thermo Pots', 'Teapots Coffee Servers',
            ],
            'Cookware & Serveware' => [
                'Electric Pans', 'Electric Woks', 'Woks Stir Fry Pans',
                'Specialty Cookware', 'Casserole Pots', 'Pots Pans',
                'Serving Bowls', 'Steamers Stock Pasta Pots',
                'Electric Contact Grills', 'Griddle Grills',
            ],
            'Cooking & Stoves' => [
                'Cooktops Ranges', 'Gas Stoves', 'Ovens', 'Range Hoods',
            ],
            'Kitchen Storage & Accessories' => [
                'Jugs Pitchers', 'Lunch Bags Boxes', 'Drink Bottles',
                'Water Bottles', 'Thermal Flasks Containers',
                'Oil Sprayers Dispensers', 'Small Kitchen Appliance Part',
            ],
            'Cleaning' => [
                'Vacuum Cleaners', 'Vacuum Cleaners 1', 'Vacuums',
                'Wet Dry Vacuums', 'Electric Brooms', 'Brooms Mops Sweepers',
                'Steam Mops', 'Pressure Washers', 'Dishwashers', 'Washing Powder',
            ],
            'Laundry' => [
                'Washing Machines', 'Combo Washer Dryer', 'Clothes Dryers',
                'Washer Dryer Parts Accessoris', 'Gas Stove Parts Accessories',
            ],
            'Refrigeration' => [
                'Refrigerators', 'Freezers',
            ],
            'Air & Climate' => [
                'Air Coolers', 'Air Conditioners', 'Air Purifiers', 'Air Purifier Accessories',
                'Humidifiers', 'Heaters', 'Fans', 'Exhaust Fans', 'Water Heaters',
            ],
            'Water Solutions' => [
                'Water Dispensers', 'Gravity Water Dispenser',
                'Water Purifiers', 'Water Purifiers Filters Acce',
            ],
            'Personal Care' => [
                'Trimmers Groomers Clippers', 'Shavers', 'Hair Dryers',
                'Flat Irons', 'Irons', 'Garment Steamers',
                'Hair Removal Appliances', 'Body Slimming Electric Massa',
                'Electric Insect Killers',
            ],
            'Television' => [
                'Smart Televisions', 'LED Televisions', 'LCD Televisions',
                'QLED Televisions', '4K Televisions',
            ],
            'Audio' => [
                'Subwoofer', 'Soundbars', 'PC Soundbars',
                'Home Theater Systems', 'Portable Speakers', 'Speaker Stands',
            ],
            'Lighting & Phones' => [
                'Light Bulbs', 'Landline Phones',
            ],
        ];

        DB::transaction(function () use ($groups) {
            $pos = 1;
            foreach ($groups as $parentName => $childNames) {
                $parent = DB::table('categories')->where('name', $parentName)->first();
                if (!$parent) {
                    $parentId = DB::table('categories')->insertGetId([
                        'name' => $parentName,
                        'slug' => Str::slug($parentName),
                        'parent_id' => null,
                        'position' => $pos,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                } else {
                    $parentId = $parent->id;
                    DB::table('categories')->where('id', $parentId)->update(['position' => $pos]);
                }
                $pos++;

                foreach ($childNames as $i => $childName) {
                    DB::table('categories')
                        ->where('name', $childName)
                        ->update([
                            'parent_id' => $parentId,
                            'position' => $i + 1,
                            'updated_at' => now(),
                        ]);
                }
            }
        });
    }

    public function down(): void
    {
        DB::table('categories')->whereNotNull('parent_id')->update(['parent_id' => null]);
        $parentNames = [
            'Kitchen Appliances', 'Food Preparation', 'Beverage', 'Cookware & Serveware',
            'Cooking & Stoves', 'Kitchen Storage & Accessories', 'Cleaning', 'Laundry',
            'Refrigeration', 'Air & Climate', 'Water Solutions', 'Personal Care',
            'Television', 'Audio', 'Lighting & Phones',
        ];
        DB::table('categories')->whereIn('name', $parentNames)->delete();
    }
};
