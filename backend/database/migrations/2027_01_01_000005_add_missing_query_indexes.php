<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The public site reads products by slug and lists them ordered by
     * created_at / price / featured, the admin lists orders by status and
     * date and the invoice lookup is by order_number. None of those columns
     * were indexed, so every one of those queries was a full table scan.
     */
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->unique('slug', 'products_slug_unique');
            $table->index(['status', 'created_at'], 'products_status_created_at_index');
            $table->index(['status', 'price'], 'products_status_price_index');
            $table->index(['featured', 'created_at'], 'products_featured_created_at_index');
            $table->index('stock', 'products_stock_index');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->unique('order_number', 'orders_order_number_unique');
            $table->index(['user_id', 'created_at'], 'orders_user_id_created_at_index');
            $table->index(['status', 'created_at'], 'orders_status_created_at_index');
            $table->index('created_at', 'orders_created_at_index');
        });

        Schema::table('reviews', function (Blueprint $table) {
            $table->index(['product_id', 'status', 'created_at'], 'reviews_product_status_created_at_index');
            $table->index('status', 'reviews_status_index');
        });

        Schema::table('posts', function (Blueprint $table) {
            $table->index(['status', 'published_at'], 'posts_status_published_at_index');
            $table->index('category', 'posts_category_index');
        });

        Schema::table('global_settings', function (Blueprint $table) {
            $table->index('group', 'global_settings_group_index');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->index('role', 'users_role_index');
        });

        Schema::table('media', function (Blueprint $table) {
            $table->index('created_at', 'media_created_at_index');
        });

        Schema::table('contact_messages', function (Blueprint $table) {
            $table->index('created_at', 'contact_messages_created_at_index');
        });
    }

    public function down(): void
    {
        Schema::table('contact_messages', function (Blueprint $table) {
            $table->dropIndex('contact_messages_created_at_index');
        });

        Schema::table('media', function (Blueprint $table) {
            $table->dropIndex('media_created_at_index');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex('users_role_index');
        });

        Schema::table('global_settings', function (Blueprint $table) {
            $table->dropIndex('global_settings_group_index');
        });

        Schema::table('posts', function (Blueprint $table) {
            $table->dropIndex('posts_category_index');
            $table->dropIndex('posts_status_published_at_index');
        });

        Schema::table('reviews', function (Blueprint $table) {
            $table->dropIndex('reviews_status_index');
            $table->dropIndex('reviews_product_status_created_at_index');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->dropIndex('orders_created_at_index');
            $table->dropIndex('orders_status_created_at_index');
            $table->dropIndex('orders_user_id_created_at_index');
            $table->dropUnique('orders_order_number_unique');
        });

        Schema::table('products', function (Blueprint $table) {
            $table->dropIndex('products_stock_index');
            $table->dropIndex('products_featured_created_at_index');
            $table->dropIndex('products_status_price_index');
            $table->dropIndex('products_status_created_at_index');
            $table->dropUnique('products_slug_unique');
        });
    }
};
