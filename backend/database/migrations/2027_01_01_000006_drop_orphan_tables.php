<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tables and columns left behind by the original store that no model,
     * migration or query touches any more:
     *   menus            - legacy CMS menu table
     *   product_variants - superseded by product_attributes
     *   category_product - duplicate pivot, the live one is category_products
     *   reviews.country_id - the countries table it pointed at was dropped
     */
    public function up(): void
    {
        Schema::dropIfExists('menus');
        Schema::dropIfExists('product_variants');
        Schema::dropIfExists('category_product');

        if (Schema::hasTable('reviews') && Schema::hasColumn('reviews', 'country_id')) {
            Schema::table('reviews', function (Blueprint $table) {
                $table->dropColumn('country_id');
            });
        }
    }

    public function down(): void
    {
        if (!Schema::hasTable('product_variants')) {
            Schema::create('product_variants', function (Blueprint $table) {
                $table->id();
                $table->foreignId('product_id')->constrained()->cascadeOnDelete();
                $table->string('size')->nullable();
                $table->string('color')->nullable();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('category_product')) {
            Schema::create('category_product', function (Blueprint $table) {
                $table->id();
                $table->foreignId('category_id')->constrained()->cascadeOnDelete();
                $table->foreignId('product_id')->constrained()->cascadeOnDelete();
                $table->timestamps();

                $table->unique(['category_id', 'product_id']);
            });
        }

        if (Schema::hasTable('reviews') && !Schema::hasColumn('reviews', 'country_id')) {
            Schema::table('reviews', function (Blueprint $table) {
                $table->unsignedBigInteger('country_id')->nullable()->after('user_id');
            });
        }
    }
};
