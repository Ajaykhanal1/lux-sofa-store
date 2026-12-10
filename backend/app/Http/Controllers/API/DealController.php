<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

abstract class DealController extends Controller
{
    /** @var class-string<Model> */
    protected string $model;

    protected string $label;

    public function adminIndex()
    {
        $selectedIds = $this->model::orderBy('sort_order')->pluck('product_id')->toArray();

        $products = Product::with(['category'])
            ->orderBy('name')
            ->get()
            ->map(function ($product) use ($selectedIds) {
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'image' => $product->image,
                    'price' => $product->price,
                    'sale_price' => $product->sale_price,
                    'sku' => $product->sku,
                    'category' => $product->category?->name,
                    'selected' => in_array($product->id, $selectedIds),
                ];
            });

        return [
            'products' => $products,
            'selected_ids' => $selectedIds,
        ];
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'product_ids' => 'present|array',
            'product_ids.*' => 'exists:products,id',
        ]);

        $this->model::query()->delete();

        foreach ($data['product_ids'] as $index => $productId) {
            $this->model::create([
                'product_id' => $productId,
                'sort_order' => $index,
            ]);
        }

        return response()->json([
            'message' => $this->label . ' updated successfully',
            'count' => count($data['product_ids']),
        ]);
    }

    public function publicIndex(Request $request)
    {
        $limit = (int) $request->query('limit', 0);

        $productIds = Product::where('status', 'active')->select('id');
        $deals = $this->model::with(['product' => function ($q) {
                $q->withAvg('approvedReviews as average_rating', 'rating')
                  ->withCount('approvedReviews as reviews_count')
                  ->with(['category']);
            }])
            ->whereIn('product_id', $productIds)
            ->orderBy('sort_order')
            ->when($limit > 0, fn ($q) => $q->limit($limit))
            ->get();

        return $deals->pluck('product')->filter()->values();
    }
}
