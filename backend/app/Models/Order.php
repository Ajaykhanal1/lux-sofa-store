<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Order extends Model
{
    protected $fillable = [
        'user_id',
        'total',
        'status',
        'email',
        'first_name',
        'last_name',
        'full_name',
        'address',
        'apartment',
        'city',
        'postal_code',
        'phone',
        'billing_first_name',
        'billing_last_name',
        'billing_full_name',
        'billing_email',
        'billing_address',
        'billing_apartment',
        'billing_city',
        'billing_postal_code',
        'billing_phone',
        'billing_company_name',
        'billing_pan_vat',
        'ship_to_different_address',
        'shipping_method',
        'payment_method',
        'payment_screenshot',
        'promo_code',
        'discount',
        'device_type',
        'subtotal',
        'shipping_cost',
        'tax',
        'order_number',
        'cancellation_reason'
    ];

    protected $casts = [
        'total' => 'decimal:2',
        'subtotal' => 'decimal:2',
        'shipping_cost' => 'decimal:2',
        'tax' => 'decimal:2',
        'discount' => 'decimal:2',
        'ship_to_different_address' => 'boolean',
    ];

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($order) {
            $order->order_number = 'ORD-' . Str::upper(Str::random(6));
        });
    }
}
