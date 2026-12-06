<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::with(['subcategories', 'categoryAttributes.values'])
            ->where('slug', '!=', 'uncategorized')
            ->orderBy('position')
            ->orderBy('name')
            ->get();

        $allIds = $categories->pluck('id')
            ->merge($categories->flatMap(fn($c) => $c->subcategories->pluck('id')))
            ->unique()
            ->values()
            ->all();

        $counts = \DB::table('products')
            ->selectRaw('category_id, COUNT(*) as cnt')
            ->whereIn('category_id', $allIds)
            ->groupBy('category_id')
            ->pluck('cnt', 'category_id');

        $pivotCounts = \DB::table('category_products')
            ->selectRaw('category_id, COUNT(DISTINCT product_id) as cnt')
            ->whereIn('category_id', $allIds)
            ->groupBy('category_id')
            ->pluck('cnt', 'category_id');

        $categories = $categories->map(function ($category) use ($counts, $pivotCounts) {
            $primary = (int) ($counts[$category->id] ?? 0);
            $pivot = (int) ($pivotCounts[$category->id] ?? 0);
            $category->products_count = $primary + $pivot;
            $category->subcategories = $category->subcategories->map(function ($sub) use ($counts, $pivotCounts) {
                $primary = (int) ($counts[$sub->id] ?? 0);
                $pivot = (int) ($pivotCounts[$sub->id] ?? 0);
                $sub->products_count = $primary + $pivot;
                return $sub;
            });
            return $category;
        });

        return response()->json($categories);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255',
            'parent_id' => 'nullable|exists:categories,id',
            'image' => 'nullable|string',
        ]);

        $maxPosition = Category::where('parent_id', $validated['parent_id'] ?? null)
            ->max('position') ?? 0;

        $category = Category::create([
            'name' => $validated['name'],
            'slug' => isset($validated['slug']) && $validated['slug'] ? Str::slug($validated['slug']) : Str::slug($validated['name']),
            'parent_id' => $validated['parent_id'] ?? null,
            'position' => $maxPosition + 1,
            'image' => $validated['image'] ?? null,
        ]);

        return response()->json($category);
    }

    public function update(Request $request, $id)
    {
        $category = Category::find($id);

        if (!$category) {
            return response()->json(['error' => 'Category not found'], 404);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255',
            'parent_id' => 'nullable|exists:categories,id',
            'image' => 'nullable|string',
        ]);

        $updateData = [
            'name' => $validated['name'],
            'parent_id' => $validated['parent_id'] ?? null,
            'image' => $validated['image'] ?? null,
        ];
        
        if (!empty($validated['slug'])) {
            $updateData['slug'] = Str::slug($validated['slug']);
        }

        $category->update($updateData);

        return response()->json($category);
    }

    public function reorder(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|exists:categories,id',
        ]);

        foreach ($validated['items'] as $index => $item) {
            Category::where('id', $item['id'])->update(['position' => $index + 1]);
        }

        return response()->json(['message' => 'Categories reordered successfully']);
    }

    public function attributes($id)
    {
        $category = Category::findOrFail($id);
        $attributes = $category->categoryAttributes()->with('values')->get();
        return response()->json($attributes);
    }

    public function updateAttributes(Request $request, $id)
    {
        $category = Category::findOrFail($id);
        $validated = $request->validate([
            'attribute_ids' => 'required|array',
            'attribute_ids.*' => 'exists:attributes,id',
        ]);
        $category->categoryAttributes()->sync($validated['attribute_ids']);
        $attributes = $category->categoryAttributes()->with('values')->get();
        return response()->json($attributes);
    }

    public function destroy($id)
    {
        $category = Category::find($id);

        if (!$category) {
            return response()->json(['error' => 'Category not found'], 404);
        }

        DB::transaction(function () use ($category) {
            Category::where('parent_id', $category->id)->update(['parent_id' => null]);

            $allCategoryIds = array_merge([$category->id], Category::where('parent_id', $category->id)->pluck('id')->toArray());

            foreach ($allCategoryIds as $catId) {
                $cat = Category::find($catId);
                if ($cat && $cat->products()->count() > 0) {
                    $cat->products()->update(['category_id' => null]);
                }
            }

            $category->delete();
        });

        return response()->json(['message' => 'Category deleted successfully.']);
    }
}
