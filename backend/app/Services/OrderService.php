<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\PromoCode;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderService
{
    /**
     * Resolve prices, apply the promo code, reserve stock and persist the order + its items.
     *
     * $order  canonical (snake_case) order columns; user_id, promo, discount and
     *         the money columns are set here.
     * $items  the validated 'items' payload.
     */
    public function place(array $order, array $items, ?string $promoCode, ?int $userId): Order
    {
        [$itemsResolved, $subtotal] = $this->resolveItems($items);
        [$promo, $discount] = $this->applyPromoCode($promoCode, $subtotal);

        $shipping = $this->shippingCost($order['shipping_method'] ?? 'inside_kathmandu');
        $tax = 0;
        $total = max(0, $subtotal - $discount) + $shipping + $tax;

        $created = DB::transaction(function () use ($order, $itemsResolved, $shipping, $tax, $total, $subtotal, $discount, $promo, $userId) {
            foreach ($itemsResolved as $resolved) {
                $product = Product::where('id', $resolved['product']->id)
                    ->lockForUpdate()
                    ->first();
                if (!$product) {
                    throw ValidationException::withMessages([
                        'items' => ['Product unavailable'],
                    ]);
                }
                if ($product->stock < $resolved['quantity']) {
                    throw ValidationException::withMessages([
                        'items' => ["Insufficient stock for {$product->name}"],
                    ]);
                }
                $product->stock -= $resolved['quantity'];
                $product->save();
            }

            return Order::create(array_merge($order, [
                'user_id' => $userId,
                'promo_code' => $promo?->code,
                'discount' => $discount,
                'subtotal' => $subtotal,
                'shipping_cost' => $shipping,
                'tax' => $tax,
                'total' => $total,
                'status' => 'pending',
            ]));
        });

        foreach ($itemsResolved as $idx => $resolved) {
            OrderItem::create([
                'order_id' => $created->id,
                'product_id' => $resolved['product']->id,
                'product_name' => $resolved['product']->name,
                'product_image' => $resolved['product']->image,
                'quantity' => $resolved['quantity'],
                'price' => $resolved['unit_price'],
                'size' => $items[$idx]['size'] ?? null,
                'attributes' => $items[$idx]['attributes'] ?? null,
            ]);
        }

        return $created;
    }

    private function resolveItems(array $items): array
    {
        $resolved = [];
        $subtotal = 0;

        foreach ($items as $item) {
            // Only active, published products can be ordered.
            $product = Product::where('id', $item['product_id'])
                ->where('status', 'active')
                ->first();
            if (!$product) {
                throw ValidationException::withMessages([
                    'items' => ['Product not found'],
                ]);
            }
            $unit = $product->sale_price && $product->sale_price > 0
                ? (float) $product->sale_price
                : (float) $product->price;
            $qty = (int) $item['quantity'];
            $subtotal += $unit * $qty;
            $resolved[] = [
                'product' => $product,
                'quantity' => $qty,
                'unit_price' => $unit,
            ];
        }

        return [$resolved, $subtotal];
    }

    private function applyPromoCode(?string $promoCode, float $subtotal): array
    {
        if ($promoCode === null || $promoCode === '') {
            return [null, 0];
        }

        $promo = DB::transaction(function () use ($promoCode, $subtotal) {
            $p = PromoCode::where('code', strtoupper($promoCode))
                ->lockForUpdate()
                ->first();
            if (!$p || !$p->isValid($subtotal)) {
                return null;
            }
            $p->increment('used_count');
            return $p;
        });

        return [$promo, $promo ? $promo->discountFor($subtotal) : 0];
    }

    private function shippingCost(string $method): float
    {
        return match ($method) {
            'outside_valley' => 3000,
            default => 0,
        };
    }
}
