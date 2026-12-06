<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pages', function (Blueprint $table) {
            $table->boolean('use_breadcrumb')->default(true)->after('status');
            $table->string('banner_heading')->nullable()->after('use_breadcrumb');
            $table->string('banner_image')->nullable()->after('banner_heading');
            $table->dropColumn('excerpt');
        });
    }

    public function down(): void
    {
        Schema::table('pages', function (Blueprint $table) {
            $table->dropColumn(['use_breadcrumb', 'banner_heading', 'banner_image']);
            $table->text('excerpt')->nullable()->after('slug');
        });
    }
};
