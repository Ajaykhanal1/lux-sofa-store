<?php

namespace App\Models;

use App\Models\Concerns\ResolvesMediaUrls;
use Illuminate\Database\Eloquent\Model;

class ProductAttribute extends Model
{
    use ResolvesMediaUrls;

    protected array $mediaUrlAttributes = ['image'];

    protected $fillable = ['product_id', 'attribute_id', 'value', 'price', 'image', 'color'];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function attribute()
    {
        return $this->belongsTo(Attribute::class);
    }
}
