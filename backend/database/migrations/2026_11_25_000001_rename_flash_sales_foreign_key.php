<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Dropping the foreign key also drops the index InnoDB created for it,
        // so ADD CONSTRAINT already recreates it under the new name.
        DB::statement('ALTER TABLE `flash_sales` DROP FOREIGN KEY `hot_deals_product_id_foreign`, ADD CONSTRAINT `flash_sales_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE `flash_sales` DROP FOREIGN KEY `flash_sales_product_id_foreign`, ADD CONSTRAINT `hot_deals_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE');
    }
};
