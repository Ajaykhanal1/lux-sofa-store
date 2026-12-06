<?php

namespace App\Models;

use App\Models\Concerns\ResolvesMediaUrls;
use Illuminate\Database\Eloquent\Model;

class ProductGallery extends Model
{
    use ResolvesMediaUrls;

    protected array $mediaUrlAttributes = ['image'];

    protected $table = 'product_gallery';

    protected $fillable = [
        'product_id',
        'image',
        'sort_order',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
