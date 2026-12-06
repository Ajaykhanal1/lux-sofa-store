<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private array $removedKeys = ['esewa_qr_image', 'khalti_qr_image', 'phonepay_qr_image'];

    private array $addedKeys = ['bank_name', 'bank_account_holder', 'bank_account_number', 'whatsapp_number'];

    public function up(): void
    {
        DB::table('global_settings')->whereIn('setting_key', $this->removedKeys)->delete();

        foreach ($this->addedKeys as $key) {
            DB::table('global_settings')->insertOrIgnore([
                'setting_key' => $key,
                'setting_value' => '',
                'group' => 'payment',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        DB::table('global_settings')->whereIn('setting_key', $this->addedKeys)->delete();

        foreach ($this->removedKeys as $key) {
            DB::table('global_settings')->insertOrIgnore([
                'setting_key' => $key,
                'setting_value' => null,
                'group' => 'payment',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
};
