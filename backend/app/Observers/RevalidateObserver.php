<?php

namespace App\Observers;

use App\Models\Category;
use App\Models\GlobalSetting;
use App\Models\Order;
use App\Models\Page;
use App\Models\Post;
use App\Models\Product;
use App\Services\FrontendRevalidator;
use Illuminate\Support\Facades\DB;

class RevalidateObserver
{
    public function __construct(private readonly FrontendRevalidator $revalidator) {}

    private const PUBLIC_PATHS = [
        '/', '/shop', '/about', '/contact', '/blog',
        '/flash-sale', '/new-collection',
    ];

    private function targetsFor(string $modelClass): array
    {
        $tags = ['public'];
        $paths = self::PUBLIC_PATHS;

        if ($modelClass === Product::class) {
            $tags[] = 'products';
            $paths = array_merge($paths, ['/products']);
        } elseif ($modelClass === Category::class) {
            $tags[] = 'categories';
        } elseif ($modelClass === Post::class) {
            $tags[] = 'blog';
            $paths[] = '/blog';
        } elseif ($modelClass === Page::class) {
            $tags[] = 'pages';
        } elseif ($modelClass === GlobalSetting::class) {
            $tags[] = 'global-settings';
        } elseif ($modelClass === Order::class) {
            $tags[] = 'dashboard';
        }

        return ['tags' => $tags, 'paths' => $paths];
    }

    public function handle($model): void
    {
        $targets = $this->targetsFor(get_class($model));

        // The revalidate call is a blocking HTTP request: never run it while a
        // transaction is still holding row locks (order placement does).
        DB::afterCommit(function () use ($targets) {
            $this->revalidator->revalidate($targets['tags'], $targets['paths']);
        });
    }

    // ponytail: 'saved' covers create+update; listing 'created'/'updated' too would
    // fire the revalidate POST three times per write.
    public function saved($model): void { $this->handle($model); }
    public function deleted($model): void { $this->handle($model); }
}