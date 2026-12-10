<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductAttribute;
use App\Models\ProductGallery;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProductController extends Controller

{
    private function generateUniqueSlug($name, $excludeId = null)
    {
        $slug = Str::slug($name);
        $originalSlug = $slug;
        $counter = 1;
        
        while (Product::where('slug', $slug)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->exists()) {
            $slug = $originalSlug . '-' . $counter;
            $counter++;
        }
        
        return $slug;
    }

    public function index(Request $request)
    {
        // ponytail: list responses only need the first gallery image for card hover
        $baseRelations = ['category', 'categories', 'attributes.attribute', 'gallery:id,product_id,image'];
        $query = Product::with($baseRelations)
            ->withAvg('approvedReviews as average_rating', 'rating')
            ->withCount('approvedReviews as reviews_count');

        $user = $request->user();
        $isAdmin = $user && in_array($user->role, ['super_admin', 'staff'], true);

        // Admin list pages need gallery (only mode when authenticated as admin)
        if ($isAdmin) {
            $query->with('gallery');
        }

        // Only admins may filter by status; everyone else sees active products only.
        if ($isAdmin) {
            if ($request->has('status')) {
                $query->where('status', $request->query('status'));
            }
        } else {
            $query->where('status', 'active');
        }

        // Search (name, description, sku)
        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        // Category (slug or name) including its subcategories
        if ($cat = trim((string) $request->query('category', ''))) {
            $catIds = \DB::table('categories')
                ->where('slug', $cat)
                ->orWhereRaw('LOWER(name) = ?', [strtolower($cat)])
                ->pluck('id')
                ->all();
            if (!empty($catIds)) {
                $subIds = \DB::table('categories')->whereIn('parent_id', $catIds)->pluck('id')->all();
                $allIds = array_values(array_unique(array_merge($catIds, $subIds)));
                $query->whereIn('category_id', $allIds);
            }
        }

        // Price range
        if ($request->filled('min_price')) {
            $query->where('price', '>=', (float) $request->query('min_price'));
        }
        if ($request->filled('max_price')) {
            $query->where('price', '<=', (float) $request->query('max_price'));
        }

        // Stock filters
        if ($request->query('in_stock') === '1') {
            $query->where('stock', '>', 0);
        }
        if ($request->query('low_stock') === '1') {
            $query->where('stock', '>=', 1)->where('stock', '<=', 5);
        }
        if ($request->query('out_of_stock') === '1') {
            $query->where('stock', '<=', 0);
        }

        // Color / Size (attribute value filters)
        foreach (['color' => 'Color', 'size' => 'Size'] as $param => $attrName) {
            $vals = $request->query($param);
            if (!$vals) continue;
            $vals = is_array($vals) ? $vals : [$vals];
            $query->whereHas('attributes.attribute', function ($q) use ($attrName, $vals) {
                $q->where('name', $attrName)->whereIn('value', $vals);
            });
        }

        // Sort
        switch ($request->query('sort', 'created_at_desc')) {
            case 'featured': $query->orderBy('featured', 'desc')->orderBy('created_at', 'desc'); break;
            case 'top_selling':
                $query->withCount(['orderItems as sales_count' => function ($q) {
                    $q->whereHas('order', function ($oq) {
                        $oq->where('status', '!=', 'cancelled');
                    });
                }])->orderBy('sales_count', 'desc');
                break;
            case 'price_asc': $query->orderBy('price', 'asc'); break;
            case 'price_desc': $query->orderBy('price', 'desc'); break;
            case 'name_asc': $query->orderBy('name', 'asc'); break;
            case 'name_desc': $query->orderBy('name', 'desc'); break;
            case 'oldest': $query->orderBy('created_at', 'asc'); break;
            default: $query->orderBy('created_at', 'desc');
        }
        $query->orderBy('id', 'desc'); // stable tiebreak

        $perPage = (int) $request->query('per_page', 20);
        $perPage = max(1, min($perPage, 100));

        // Paginate when page param is present (server-side pagination for shop)
        if ($request->has('page')) {
            $paginator = $query->paginate($perPage)->withQueryString();
            return $paginator;
        }

        // Limit-only request: return first N (for sliders, home, hooks)
        if ($request->filled('per_page') || $request->filled('limit')) {
            $limit = (int) ($request->query('limit') ?: $perPage);
            $limit = max(1, min($limit, 500));
            return $query->limit($limit)->get();
        }

        // Backward compatible: return the first page (for home page, sliders, etc.)
        return $query->limit(100)->get();
    }

    public function latest(Request $request)
    {
        $limit = max(1, min((int) $request->query('limit', 8), 100));
        return Product::with(['category', 'categories', 'attributes.attribute', 'gallery:id,product_id,image'])
            ->withAvg('approvedReviews as average_rating', 'rating')
            ->withCount('approvedReviews as reviews_count')
            ->where('status', 'active')
            ->where('new_arrival', true)
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    public function featured(Request $request)
    {
        $limit = max(1, min((int) $request->query('limit', 8), 100));
        return Product::with(['category', 'categories', 'attributes.attribute', 'gallery:id,product_id,image'])
            ->withAvg('approvedReviews as average_rating', 'rating')
            ->withCount('approvedReviews as reviews_count')
            ->where('status', 'active')
            ->where('featured', true)
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    public function showBySlug($slug)
    {
        return Product::where('slug', $slug)
            ->with(['category', 'categories', 'attributes.attribute', 'gallery'])
            ->withAvg('approvedReviews as average_rating', 'rating')
            ->withCount('approvedReviews as reviews_count')
            ->firstOrFail();
    }

    public function showBySlugPublic($slug)
    {
        $query = Product::where('status', 'active')
            ->with(['category', 'categories', 'attributes.attribute', 'gallery'])
            ->withAvg('approvedReviews as average_rating', 'rating')
            ->withCount('approvedReviews as reviews_count');

        if (is_numeric($slug)) {
            $query->where('id', (int) $slug);
        } else {
            $query->where('slug', $slug);
        }

        return $query->firstOrFail();
    }

    public function relatedProducts($slug)
    {
        $product = Product::where('slug', $slug)->firstOrFail();

        $related = Product::where('id', '!=', $product->id)
            ->where('status', 'active')
            ->where(function ($query) use ($product) {
                $query->where('category_id', $product->category_id)
                      ->orWhereHas('categories', function ($q) use ($product) {
                          $q->whereIn('categories.id', $product->categories->pluck('id'));
                      });
            })
            ->with(['category', 'categories', 'attributes.attribute', 'gallery'])
            ->withAvg('approvedReviews as average_rating', 'rating')
            ->withCount('approvedReviews as reviews_count')
            ->latest()
            ->limit(8)
            ->get();

        if ($related->count() < 8) {
            $excludeIds = $related->pluck('id')->push($product->id)->toArray();
            $additional = Product::whereNotIn('id', $excludeIds)
                ->where('status', 'active')
                ->with(['category', 'categories', 'attributes.attribute', 'gallery'])
                ->withAvg('approvedReviews as average_rating', 'rating')
                ->withCount('approvedReviews as reviews_count')
                ->latest()
                ->limit(8 - $related->count())
                ->get();
            $related = $related->merge($additional);
        }

        return $related;
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'nullable|exists:categories,id',
            'category_ids' => 'nullable|array',
            'category_ids.*' => 'exists:categories,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'long_description' => 'nullable|string',
            'image' => 'nullable|string',
            'sku' => 'required|string|unique:products,sku',
            'price' => 'required|numeric|min:0',
            'sale_price' => 'nullable|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'status' => 'nullable|string|in:active,inactive',
            'attributes' => 'nullable|array',
            'attributes.*.attribute_id' => 'required|integer',
            'attributes.*.value' => 'required|string',
            'attributes.*.color' => 'nullable|string',
            'attributes.*.price' => 'nullable|numeric|min:0',
            'attributes.*.image' => 'nullable|string',
            'gallery' => 'nullable|array',
            'gallery.*' => 'required|string',
            'featured' => 'sometimes|boolean',
            'new_arrival' => 'sometimes|boolean',
            'video_url' => 'nullable|string',
        ]);

        $primaryCategoryId = $validated['category_ids'][0] ?? $validated['category_id'] ?? null;

        $product = Product::create([
            'category_id' => $primaryCategoryId,
            'name' => $validated['name'],
            'slug' => $this->generateUniqueSlug($validated['name']),
            'description' => $validated['description'] ?? '',
            'long_description' => $validated['long_description'] ?? null,
            'price' => $validated['price'],
            'sale_price' => $validated['sale_price'] ?? null,
            'image' => $validated['image'] ?? null,
            'video_url' => $validated['video_url'] ?? null,
            'stock' => $validated['stock'],
            'sku' => $validated['sku'],
            'status' => $validated['status'] ?? 'active',
            'featured' => $validated['featured'] ?? false,
            'new_arrival' => $validated['new_arrival'] ?? false,
        ]);

        if (isset($validated['category_ids'])) {
            $product->categories()->sync($validated['category_ids']);
        } elseif (isset($validated['category_id'])) {
            $product->categories()->sync([$validated['category_id']]);
        }

        if (isset($validated['attributes'])) {
            foreach ($validated['attributes'] as $attr) {
                ProductAttribute::create([
                    'product_id' => $product->id,
                    'attribute_id' => $attr['attribute_id'],
                    'value' => $attr['value'],
                    'price' => $attr['price'] ?? null,
                    'image' => $attr['image'] ?? null,
                    'color' => $attr['color'] ?? null,
                ]);
            }
        }

        if (isset($validated['gallery'])) {
            foreach ($validated['gallery'] as $index => $image) {
                ProductGallery::create([
                    'product_id' => $product->id,
                    'image' => $image,
                    'sort_order' => $index,
                ]);
            }
        }

        return $product->load('categories', 'attributes.attribute', 'gallery');
    }

    public function updateBySlug(Request $request, $slug)
    {
        $product = Product::where('slug', $slug)->firstOrFail();
        $id = $product->id;
        
        $validated = $request->validate([
            'category_id' => 'nullable|exists:categories,id',
            'category_ids' => 'nullable|array',
            'category_ids.*' => 'exists:categories,id',
            'name' => 'sometimes|string|max:255',
            'slug' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'long_description' => 'nullable|string',
            'image' => 'sometimes|string',
            'sku' => 'sometimes|string|unique:products,sku,' . $id,
            'price' => 'sometimes|numeric|min:0',
            'sale_price' => 'nullable|numeric|min:0',
            'stock' => 'sometimes|integer|min:0',
            'status' => 'sometimes|string|in:active,inactive',
            'attributes' => 'nullable|array',
            'attributes.*.attribute_id' => 'required|integer',
            'attributes.*.value' => 'required|string',
            'attributes.*.color' => 'nullable|string',
            'attributes.*.price' => 'nullable|numeric|min:0',
            'attributes.*.image' => 'nullable|string',
            'gallery' => 'nullable|array',
            'gallery.*' => 'required|string',
            'featured' => 'sometimes|boolean',
            'new_arrival' => 'sometimes|boolean',
            'video_url' => 'sometimes|string|nullable',
        ]);

        $productData = [
            'name' => $validated['name'] ?? $product->name,
            'slug' => isset($validated['slug']) && $validated['slug'] !== '' ? $this->generateUniqueSlug($validated['slug'], $id) : $product->slug,
            'description' => isset($validated['description']) && $validated['description'] !== '' ? $validated['description'] : $product->description,
            'long_description' => isset($validated['long_description']) && $validated['long_description'] !== '' ? $validated['long_description'] : $product->long_description,
            'image' => isset($validated['image']) && $validated['image'] !== '' ? $validated['image'] : $product->image,
            'video_url' => array_key_exists('video_url', $validated) ? $validated['video_url'] : $product->video_url,
            'sku' => $validated['sku'] ?? $product->sku,
            'featured' => array_key_exists('featured', $validated) ? (bool) $validated['featured'] : $product->featured,
            'new_arrival' => array_key_exists('new_arrival', $validated) ? (bool) $validated['new_arrival'] : $product->new_arrival,
            'price' => $validated['price'] ?? $product->price,
            'sale_price' => array_key_exists('sale_price', $validated) ? $validated['sale_price'] : $product->sale_price,
            'stock' => $validated['stock'] ?? $product->stock,
            'status' => $validated['status'] ?? $product->status,
        ];

        if (isset($validated['category_ids']) && !empty($validated['category_ids'])) {
            $productData['category_id'] = $validated['category_ids'][0];
            $product->categories()->sync($validated['category_ids']);
        } elseif (isset($validated['category_id'])) {
            $productData['category_id'] = $validated['category_id'];
            $product->categories()->sync([$validated['category_id']]);
        }

        $product->update($productData);

        if (isset($validated['attributes'])) {
            $product->attributes()->delete();
            foreach ($validated['attributes'] as $attr) {
                ProductAttribute::create([
                    'product_id' => $product->id,
                    'attribute_id' => $attr['attribute_id'],
                    'value' => $attr['value'],
                    'price' => $attr['price'] ?? null,
                    'image' => $attr['image'] ?? null,
                    'color' => $attr['color'] ?? null,
                ]);
            }
        }

        if (isset($validated['gallery'])) {
            $product->gallery()->delete();
            foreach ($validated['gallery'] as $index => $image) {
                ProductGallery::create([
                    'product_id' => $product->id,
                    'image' => $image,
                    'sort_order' => $index,
                ]);
            }
        }

        return $product->load('categories', 'attributes.attribute', 'gallery');
    }

    public function duplicate($slug)
    {
        $product = Product::with(['categories', 'attributes', 'gallery'])->where('slug', $slug)->firstOrFail();

        \DB::transaction(function () use ($product, &$newProduct) {
            $newProduct = $product->replicate();
            $newProduct->name = $product->name . ' (Copy)';
            $newProduct->slug = $this->generateUniqueSlug($product->name . ' Copy');

            $baseSku = $product->sku . '-COPY';
            $counter = 1;
            $newSku = $baseSku . '-' . $counter;
            while (Product::where('sku', $newSku)->exists()) {
                $counter++;
                $newSku = $baseSku . '-' . $counter;
            }
            $newProduct->sku = $newSku;

            $newProduct->featured = false;
            $newProduct->new_arrival = false;
            $newProduct->status = 'active';
            $newProduct->save();

            if ($product->categories->count() > 0) {
                $newProduct->categories()->sync($product->categories->pluck('id'));
            }

            foreach ($product->attributes as $attr) {
                ProductAttribute::create([
                    'product_id' => $newProduct->id,
                    'attribute_id' => $attr->attribute_id,
                    'value' => $attr->value,
                    'price' => $attr->price,
                    'image' => $attr->image,
                    'color' => $attr->color,
                ]);
            }

            foreach ($product->gallery as $index => $image) {
                ProductGallery::create([
                    'product_id' => $newProduct->id,
                    'image' => $image->image,
                    'sort_order' => $index,
                ]);
            }
        });

        return response()->json([
            'id' => $newProduct->id,
            'slug' => $newProduct->slug,
        ]);
    }

    public function destroyBySlug($slug)
    {
        $product = Product::with('attributes', 'gallery', 'orderItems')->where('slug', $slug)->firstOrFail();

        DB::transaction(function () use ($product) {
            $this->deleteProductRelations($product);
            $product->delete();
        });

        return response()->json(['message' => 'Product deleted']);
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => 'required|array|min:1',
            'ids.*' => 'integer|exists:products,id',
        ]);

        $products = Product::with('attributes', 'gallery', 'orderItems')
            ->whereIn('id', $validated['ids'])
            ->get();

        $deleted = DB::transaction(function () use ($products) {
            $count = 0;
            foreach ($products as $product) {
                $this->deleteProductRelations($product);
                $product->delete();
                $count++;
            }
            return $count;
        });

        return response()->json(['message' => 'Products deleted', 'deleted' => $deleted]);
    }

    private function deleteProductRelations(Product $product): void
    {
        $product->orderItems()->delete();
        $product->attributes()->delete();
        $product->gallery()->delete();
    }
}
