<?php

namespace App\Providers;

use App\Models\Category;
use App\Models\GlobalSetting;
use App\Models\Order;
use App\Models\Page;
use App\Models\Post;
use App\Models\Product;
use App\Observers\RevalidateObserver;
use Illuminate\Foundation\Console\ServeCommand;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // `php artisan serve` starts a child `php -S` with a filtered environment.
        // That filter drops TEMP/TMP/USERPROFILE, so the child has no writable
        // temp dir and every upload fails with "unable to create a temporary file".
        foreach (['TEMP', 'TMP', 'USERPROFILE'] as $var) {
            if (! in_array($var, ServeCommand::$passthroughVariables, true)) {
                ServeCommand::$passthroughVariables[] = $var;
            }
        }

        $observer = new RevalidateObserver(app(\App\Services\FrontendRevalidator::class));

        foreach ([Product::class, Category::class, Post::class, Page::class, GlobalSetting::class, Order::class] as $model) {
            $model::observe($observer);
        }
    }
}