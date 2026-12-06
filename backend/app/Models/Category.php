<?php

namespace App\Models;

use App\Models\Concerns\ResolvesMediaUrls;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use ResolvesMediaUrls;

    protected array $mediaUrlAttributes = ['image'];

    protected $fillable = ['name', 'slug', 'parent_id', 'position', 'image'];

    protected $casts = [
        'position' => 'integer',
    ];

    public function products()
    {
        return $this->hasMany(Product::class);
    }

    public function categoryProducts()
    {
        return $this->belongsToMany(Product::class, 'category_products');
    }

    public function getProductsCountAttribute()
    {
        $primaryCount = $this->products()->count();
        $pivotCount = $this->categoryProducts()->whereNotIn('product_id', function($q) {
            $q->select('id')->from('products')->where('category_id', $this->id);
        })->count();
        return $primaryCount + $pivotCount;
    }

    public function parent()
    {
        return $this->belongsTo(Category::class, 'parent_id');
    }

    public function subcategories()
    {
        return $this->hasMany(Category::class, 'parent_id')->orderBy('position')->orderBy('name');
    }

    public function categoryAttributes()
    {
        return $this->belongsToMany(Attribute::class, 'category_attribute');
    }
}
