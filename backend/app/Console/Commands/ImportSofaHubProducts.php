<?php

namespace App\Console\Commands;

use App\Http\Controllers\API\MediaController;
use App\Models\Category;
use App\Models\FlashSale;
use App\Models\Media;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductGallery;
use Illuminate\Console\Command;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ImportSofaHubProducts extends Command
{
    protected $signature = 'products:import-sofahub
        {--fresh : Delete every existing product (and its relations) before importing}
        {--limit=20 : Maximum products per category}';

    protected $description = 'Import products from sofahubkathmandu.com into the media library and product tables';

    private const SITE = 'https://sofahubkathmandu.com';

    private const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

    /**
     * Backend category slug => source category slugs on sofahubkathmandu.com.
     * Source slugs are leaf categories; parent categories hold no products of their own.
     */
    private const SOURCES = [
        'sofa' => [
            'muda-corner-sofa', 'l-shaped-sofa', 'u-shaped-sofa', 'modular-sofa',
            'sofa-cum-bed', 'deban-sofa', '221-sofa', 'button-barfi-sofa',
            'heavy-sofa', 'double-bag-sofa', 'putali-sofa', 'salman-sofa',
            'other-sofas', '2-seater-sofa', '311-sofa', 'royal-sofa',
        ],
        'bed' => [
            'low-bed', 'single-bed', 'double-bed', 'storage-bed',
            'king-size-bed', 'queen-size-bed', 'royal-bed', 'mattress',
        ],
        'wardrobe' => [
            '1-pcs-daraz', '2-pcs-daraz', '3-pcs-daraz', '4-pcs-daraz', 'royal-daraz',
        ],
        'dining-table' => [
            '4-seater-dining-sets', '6-seaters-dining-sets',
            '4-seater-royal-dining-sets', '6-seater-royal-dining-sets', '8-seater-royal-dining-sets',
        ],
        'tv-racks' => [
            'tv-showcase', 'shoe-rack', 'kitchen-showcase', 'computer-table', 'dressing-table-makeup-showcase',
        ],
    ];

    /**
     * Backend category slug => category image on sofahubkathmandu.com.
     */
    private const CATEGORY_IMAGES = [
        'sofa' => 'sofa-a.webp',
        'bed' => 'bed-cat.webp',
        'wardrobe' => 'daraz.webp',
        'dining-table' => 'dining-category-thumbnail.webp',
        'tv-racks' => 'tv-rack.webp',
    ];

    public function handle(): int
    {
        $limit = max(1, (int) $this->option('limit'));

        $categories = [];
        foreach (array_keys(self::SOURCES) as $slug) {
            $category = Category::where('slug', $slug)->first();
            if (! $category) {
                $this->error("Missing category [{$slug}] - create it before importing.");
                return self::FAILURE;
            }
            $categories[$slug] = $category;
        }

        if ($this->option('fresh')) {
            $this->purgeProducts();
        }

        $featured = $this->scrapeProductSlugs(self::SITE . '/featured-products');
        // Source site's own listing slug; the local feature is Flash Sale.
        $flashSaleSlugs = $this->scrapeProductSlugs(self::SITE . '/hot-deals');

        $imported = [];

        foreach (self::SOURCES as $categorySlug => $sourceSlugs) {
            $category = $categories[$categorySlug];
            $selected = $this->selectProducts($sourceSlugs, $limit);

            foreach ($selected as $item) {
                $product = $this->importProduct($category, $item, $featured);

                if ($product) {
                    $imported[] = $product;
                }
            }

            $this->line("{$category->name}: " . count($selected) . ' product(s)');
        }

        $this->syncCategoryImages($categories);
        $this->syncFlashSale($flashSaleSlugs, $imported);

        $this->info('Imported ' . count($imported) . ' products.');

        return self::SUCCESS;
    }

    /**
     * @param  array<string, Category>  $categories
     */
    private function syncCategoryImages(array $categories): void
    {
        foreach (self::CATEGORY_IMAGES as $categorySlug => $file) {
            $media = $this->storeImage(self::SITE . '/uploads/category/' . $file, 'category-' . $categorySlug, 0);

            if (! $media) {
                $this->warn("  ! no category image for {$categorySlug}");

                continue;
            }

            $categories[$categorySlug]->update(['image' => $media['url']]);
        }
    }

    /**
     * Remove every product and everything attached to it (order items keep the
     * order history alive by nulling their product reference).
     */
    private function purgeProducts(): void
    {
        $ids = Product::pluck('id');

        if ($ids->isEmpty()) {
            return;
        }

        DB::transaction(function () use ($ids) {
            OrderItem::whereIn('product_id', $ids)->update(['product_id' => null]);
            ProductGallery::whereIn('product_id', $ids)->delete();
            DB::table('product_attributes')->whereIn('product_id', $ids)->delete();
            DB::table('category_products')->whereIn('product_id', $ids)->delete();
            FlashSale::whereIn('product_id', $ids)->delete();
            Product::whereIn('id', $ids)->delete();
        });

        $this->line('Removed ' . $ids->count() . ' existing product(s).');
    }

    /**
     * Pick up to $limit products spread evenly over the source categories.
     *
     * @return array<int, array{slug:string,name:string,price:?float,original:?float,image:?string}>
     */
    private function selectProducts(array $sourceSlugs, int $limit): array
    {
        $lists = [];

        foreach ($sourceSlugs as $sourceSlug) {
            $rows = $this->scrapeListing($sourceSlug);
            $lists[$sourceSlug] = $rows;
            $this->line("  {$sourceSlug}: " . count($rows) . ' product(s)');
        }

        $selected = [];
        $cursors = array_fill_keys(array_keys($lists), 0);
        $seen = [];

        while (count($selected) < $limit) {
            $progressed = false;

            foreach ($lists as $sourceSlug => $rows) {
                $cursor = $cursors[$sourceSlug];

                if (! isset($rows[$cursor])) {
                    continue;
                }

                $cursors[$sourceSlug] = $cursor + 1;
                $progressed = true;

                if (isset($seen[$rows[$cursor]['slug']])) {
                    continue;
                }

                $seen[$rows[$cursor]['slug']] = true;
                $selected[] = $rows[$cursor];

                if (count($selected) >= $limit) {
                    break;
                }
            }

            if (! $progressed) {
                break;
            }
        }

        return $selected;
    }

    /**
     * @return array<int, array{slug:string,name:string,price:?float,original:?float,image:?string}>
     */
    private function scrapeListing(string $sourceSlug): array
    {
        $html = $this->fetch(self::SITE . '/' . $sourceSlug);

        if (! $html) {
            return [];
        }

        $xpath = $this->xpath($html);
        $rows = [];

        foreach ($xpath->query('//div[contains(concat(" ", normalize-space(@class), " "), " product-list_single ")]') as $card) {
            $links = $xpath->query('.//a[contains(@href,"/product/")]', $card);
            $href = $links->length ? $links->item(0)->getAttribute('href') : null;

            if (! $href) {
                continue;
            }

            $name = trim($this->firstText($xpath->query('.//h3//a', $card)));
            $image = $this->firstValue($xpath->query('.//img[@data-src]/@data-src', $card));
            $prices = $this->texts($xpath->query('.//div[contains(@class,"product-price")]/span', $card));

            $rows[] = [
                'slug' => Str::after($href, '/product/'),
                'name' => $name,
                'price' => $this->parsePrice($prices[0] ?? null),
                'original' => $this->parsePrice($prices[1] ?? null),
                'image' => $image,
            ];
        }

        return $rows;
    }

    /**
     * @return array<int, string>
     */
    private function scrapeProductSlugs(string $url): array
    {
        $html = $this->fetch($url);

        if (! $html) {
            return [];
        }

        preg_match_all('#https://' . preg_quote(parse_url(self::SITE, PHP_URL_HOST), '#') . '/product/([a-z0-9-]+)#i', $html, $matches);

        return array_values(array_unique($matches[1]));
    }

    /**
     * @param  array{slug:string,name:string,price:?float,original:?float,image:?string}  $item
     */
    private function importProduct(Category $category, array $item, array $featuredSlugs): ?Product
    {
        $url = self::SITE . '/product/' . $item['slug'];
        $html = $this->fetch($url);

        if (! $html) {
            $this->warn("  ! could not load {$url}");

            return null;
        }

        $xpath = $this->xpath($html);

        $name = $this->firstText($xpath->query('//h1')) ?: $item['name'];
        $summary = trim($this->firstText($xpath->query('//div[contains(@class,"product-summary")]')));
        $descriptionHtml = $this->innerHtml($xpath->query('//div[@id="description"]//article')->item(0));

        $price = $item['price'] ?? $this->parsePrice($this->firstText($xpath->query('//div[contains(@class,"product-price")][span[contains(.,"Total")]]/span[2]')));
        $original = $item['original'];

        // Never import a product we could not price: it would sell for 0.
        if (! $original && ! $price) {
            $this->warn("  ! no price for {$item['slug']}");

            return null;
        }

        $sku = Str::upper(trim($this->firstText($xpath->query('//span[normalize-space(text())="SKU:"]/following-sibling::text()[1]'))));
        $stock = (int) ($this->firstText($xpath->query('//span[normalize-space(text())="In stock:"]/following-sibling::text()[1]')));

        $images = $this->galleryImages($xpath, $item['image']);

        $mediaIds = [];

        foreach ($images as $index => $imageUrl) {
            $media = $this->storeImage($imageUrl, $item['slug'], $index);

            if ($media) {
                $mediaIds[] = $media['id'];
            }
        }

        if (! $mediaIds) {
            $this->warn("  ! no image for {$item['slug']}");

            return null;
        }

        $mainUrl = Media::find($mediaIds[0])->url;

        $product = Product::updateOrCreate(
            ['slug' => $item['slug']],
            [
                'category_id' => $category->id,
                'name' => $name,
                'description' => $summary ?: Str::limit(strip_tags($descriptionHtml), 300),
                'long_description' => $descriptionHtml ?: null,
                'price' => $original ?: $price,
                'sale_price' => $original ? $price : null,
                'image' => $mainUrl,
                'stock' => $stock > 0 ? $stock : 10,
                'sku' => $this->uniqueSku($sku, $category),
                'status' => 'active',
                'featured' => in_array($item['slug'], $featuredSlugs, true),
            ]
        );

        $product->categories()->sync([$category->id]);

        ProductGallery::where('product_id', $product->id)->delete();

        foreach (array_slice($mediaIds, 1) as $offset => $mediaId) {
            ProductGallery::create([
                'product_id' => $product->id,
                'image' => Media::find($mediaId)->url,
                'sort_order' => $offset,
            ]);
        }

        $this->line("  + {$name}");

        return $product;
    }

    /**
     * Product images live in /uploads/fullbanner on the source site, the listing
     * thumbnail in /uploads/product.
     *
     * @return array<int, string>
     */
    private function galleryImages(\DOMXPath $xpath, ?string $thumbnail): array
    {
        $images = [];

        foreach ($xpath->query('//img/@src') as $node) {
            $src = $node->nodeValue;

            if (str_contains($src, '/uploads/fullbanner/') && ! in_array($src, $images, true)) {
                $images[] = $src;
            }
        }

        if (! $images && $thumbnail) {
            $images[] = $thumbnail;
        }

        return $images;
    }

    /**
     * Download an image into the media library and return the media row.
     *
     * @return array{id:int,url:string}|null
     */
    private function storeImage(string $url, string $slug, int $index): ?array
    {
        $response = Http::withUserAgent(self::UA)->timeout(90)->get($url);

        if (! $response->successful()) {
            return null;
        }

        $contents = $response->body();

        if (strlen($contents) < 1000) {
            return null;
        }

        $mime = $response->header('Content-Type') ?: 'image/webp';
        $mime = str_contains($mime, '/') ? explode(';', $mime)[0] : 'image/webp';

        if (! str_starts_with($mime, 'image/')) {
            return null;
        }

        $extension = strtolower(pathinfo((string) parse_url($url, PHP_URL_PATH), PATHINFO_EXTENSION)) ?: 'webp';

        if (! in_array($extension, ['jpg', 'jpeg', 'png', 'gif', 'webp'], true)) {
            $extension = $mime === 'image/png' ? 'png' : 'webp';
        }

        $uploadPath = 'uploads/media/' . date('Y/m');
        // The slug comes from the scraped page: keep it to a safe file name.
        $safeSlug = preg_replace('/[^A-Za-z0-9_-]+/', '-', $slug) ?: 'product';
        $fileName = $safeSlug . '-' . $index . '.' . $extension;
        $path = $uploadPath . '/' . $fileName;

        Storage::disk('public')->put($path, $contents);

        $media = Media::updateOrCreate(
            ['path' => $path],
            [
                'name' => Str::of($slug)->replace('-', ' ')->title() . ' ' . ($index + 1),
                'file_name' => basename((string) parse_url($url, PHP_URL_PATH)) ?: $fileName,
                'mime_type' => $mime,
                'extension' => $extension,
                'size' => strlen($contents),
                'url' => MediaController::publicUrl(Request::create(config('app.url')), $path),
                'thumbnail' => MediaController::publicUrl(Request::create(config('app.url')), $path),
                'uploaded_by' => null,
            ]
        );

        return ['id' => $media->id, 'url' => $media->url];
    }

    /**
     * @param  array<int, Product>  $products
     * @param  array<int, string>  $flashSaleSlugs
     */
    private function syncFlashSale(array $flashSaleSlugs, array $products): void
    {
        if (! $flashSaleSlugs || ! $products) {
            return;
        }

        FlashSale::query()->delete();

        $order = 0;

        foreach ($products as $product) {
            if (! in_array($product->slug, $flashSaleSlugs, true)) {
                continue;
            }

            FlashSale::create(['product_id' => $product->id, 'sort_order' => $order++]);
        }

        $this->line('Flash Sale: ' . $order);
    }

    private function uniqueSku(string $sku, Category $category): string
    {
        $sku = $sku !== '' ? $sku : 'SH-' . Str::upper(Str::slug($category->name, ''));

        if (! Product::where('sku', $sku)->exists()) {
            return $sku;
        }

        $base = $sku;
        $counter = 1;

        while (Product::where('sku', $sku)->exists()) {
            $sku = $base . '-' . $counter++;
        }

        return $sku;
    }

    private function fetch(string $url): ?string
    {
        $response = Http::withUserAgent(self::UA)->timeout(60)->get($url);

        if (! $response->successful()) {
            return null;
        }

        return $response->body();
    }

    private function xpath(string $html): \DOMXPath
    {
        $dom = new \DOMDocument();

        libxml_use_internal_errors(true);
        $dom->loadHTML('<?xml encoding="utf-8" ?>' . $html);
        libxml_clear_errors();

        return new \DOMXPath($dom);
    }

    private function firstText(\DOMNodeList $nodes): string
    {
        return $nodes->length ? trim(preg_replace('/\s+/', ' ', $nodes->item(0)->textContent)) : '';
    }

    private function firstValue(\DOMNodeList $nodes): ?string
    {
        return $nodes->length ? trim($nodes->item(0)->nodeValue) : null;
    }

    /**
     * @return array<int, string>
     */
    private function texts(\DOMNodeList $nodes): array
    {
        $out = [];

        foreach ($nodes as $node) {
            $out[] = trim(preg_replace('/\s+/', ' ', $node->textContent));
        }

        return $out;
    }

    private function innerHtml(?\DOMNode $node): string
    {
        if (! $node) {
            return '';
        }

        $html = '';

        foreach ($node->childNodes as $child) {
            $html .= $node->ownerDocument->saveHTML($child);
        }

        return trim($html);
    }

    private function parsePrice(?string $value): ?float
    {
        if (! $value) {
            return null;
        }

        $digits = preg_replace('/[^0-9.]/', '', str_replace(',', '', $value));

        return $digits !== '' ? (float) $digits : null;
    }
}
