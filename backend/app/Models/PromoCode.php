<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PromoCode extends Model
{
    protected $fillable = [
        'code',
        'type',
        'value',
        'min_order_amount',
        'max_discount',
        'max_uses',
        'used_count',
        'valid_from',
        'valid_until',
        'is_active',
    ];

    protected $casts = [
        'value' => 'decimal:2',
        'min_order_amount' => 'decimal:2',
        'max_discount' => 'decimal:2',
        'max_uses' => 'integer',
        'used_count' => 'integer',
        'is_active' => 'boolean',
        'valid_from' => 'datetime',
        'valid_until' => 'datetime',
    ];

    public function isValid(float $subtotal): bool
    {
        if (!$this->is_active) {
            return false;
        }

        $now = now();

        if ($this->valid_from && $this->valid_from->isAfter($now)) {
            return false;
        }

        if ($this->valid_until && $this->valid_until->isBefore($now)) {
            return false;
        }

        if ($this->max_uses !== null && $this->used_count >= $this->max_uses) {
            return false;
        }

        if ($this->min_order_amount !== null && $subtotal < $this->min_order_amount) {
            return false;
        }

        return true;
    }

    public function discountFor(float $subtotal): float
    {
        if ($this->type === 'fixed') {
            return min($this->value, $subtotal);
        }

        $discount = $subtotal * ($this->value / 100);
        if ($this->max_discount !== null) {
            $discount = min($discount, $this->max_discount);
        }

        return min($discount, $subtotal);
    }

    public static function applyFor(?string $code, float $subtotal): array
    {
        if (!$code) {
            return ['promo_code' => null, 'discount' => 0];
        }

        $result = \Illuminate\Support\Facades\DB::transaction(function () use ($code, $subtotal) {
            $promo = PromoCode::where('code', strtoupper($code))
                ->lockForUpdate()
                ->first();

            if (!$promo || !$promo->isValid($subtotal)) {
                return ['promo_code' => null, 'discount' => 0];
            }

            $promo->increment('used_count');

            return ['promo_code' => $promo->code, 'discount' => $promo->discountFor($subtotal)];
        });

        return $result;
    }
}
