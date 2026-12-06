<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $bagsId = DB::table('categories')->insertGetId([
            'name' => 'Bags',
            'slug' => 'bags',
            'image' => null,
            'position' => 1,
            'parent_id' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('categories')
            ->whereIn('slug', ['hand-bags', 'laptop-bags'])
            ->update(['parent_id' => $bagsId]);

        DB::table('categories')->where('slug', 'hand-bags')->update(['position' => 1]);
        DB::table('categories')->where('slug', 'laptop-bags')->update(['position' => 2]);

        DB::table('categories')->where('slug', 'women-wallet')->update([
            'name' => 'Wallets',
            'slug' => 'wallets',
            'position' => 2,
        ]);

        DB::table('categories')->where('slug', 'women-belts')->update([
            'name' => 'Belts',
            'slug' => 'belts',
            'position' => 3,
        ]);
    }

    public function down(): void
    {
        $bagsId = DB::table('categories')->where('slug', 'bags')->value('id');

        if ($bagsId) {
            DB::table('categories')->where('parent_id', $bagsId)->update(['parent_id' => null]);
            DB::table('categories')->where('id', $bagsId)->delete();
        }

        DB::table('categories')->where('slug', 'wallets')->update(['name' => 'Women Wallet', 'slug' => 'women-wallet']);
        DB::table('categories')->where('slug', 'belts')->update(['name' => 'Women Belts', 'slug' => 'women-belts']);
    }
};
