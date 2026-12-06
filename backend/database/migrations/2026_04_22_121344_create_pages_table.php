<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('excerpt')->nullable();
            $table->longText('content')->nullable();
            $table->string('status')->default('draft');
            $table->string('template')->default('default');
            $table->string('featured_image')->nullable();
            $table->integer('menu_order')->default(0);
            
            // SEO Fields (Yoast-like)
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->string('seo_keywords')->nullable();
            $table->string('seo_canonical')->nullable();
            $table->string('seo_og_title')->nullable();
            $table->text('seo_og_description')->nullable();
            $table->string('seo_og_image')->nullable();
            $table->string('seo_robots')->default('index,follow');
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pages');
    }
};
