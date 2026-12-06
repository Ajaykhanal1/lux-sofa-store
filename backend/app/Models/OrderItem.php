<?php

namespace App\Models;

use App\Models\Concerns\ResolvesMediaUrls;
use Illuminate\Database\Eloquent\Model;

class OrderItem extends Model
{
    use ResolvesMediaUrls;

    protected array $mediaUrlAttributes = ['product_image'];

    protected $fillable = ['order_id', 'product_id', 'product_name', 'product_image', 'quantity', 'price', 'size', 'attributes'];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
