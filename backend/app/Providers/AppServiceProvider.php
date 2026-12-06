<?php

namespace App\Providers;

use App\Models\Category;
use App\Models\GlobalSetting;
use App\Models\Order;
use App\Models\Page;
use App\Models\Post;
use App\Models\Product;
use App\Observers\RevalidateObserver;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $observer = new RevalidateObserver(app(\App\Services\FrontendRevalidator::class));

        foreach ([Product::class, Category::class, Post::class, Page::class, GlobalSetting::class, Order::class] as $model) {
            $model::observe($observer);
        }
    }
}