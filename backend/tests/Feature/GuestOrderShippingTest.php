<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\PromoCode;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class GuestOrderShippingTest extends TestCase
{
    use DatabaseTransactions;

    private function product(): Product
    {
        return Product::create([
            'name' => 'Test Sofa',
            'slug' => 'test-sofa-' . uniqid(),
            'description' => 'Test description',
            'sku' => 'TEST-' . uniqid(),
            'price' => 1500,
            'stock' => 20,
            'status' => 'active',
        ]);
    }

    public function test_outside_valley_rate_is_calculated_server_side_and_billing_is_used_when_toggle_is_off(): void
    {
        $product = $this->product();

        $response = $this->postJson('/api/guest-orders', [
            'email' => 'buyer@example.com',
            'fullName' => 'Shipping Person',
            'address' => 'Shipping street',
            'phone' => '9810000001',
            'shipToDifferentAddress' => false,
            'billingFullName' => 'Billing Person',
            'billingAddress' => 'Billing street',
            'billingPhone' => '9810000002',
            'shippingMethod' => 'outside_valley',
            'paymentMethod' => 'bank_transfer',
            'paymentProof' => 'https://example.com/old-proof.webp',
            // Client-submitted prices must never win.
            'shipping_cost' => 1,
            'total' => 1,
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
        ]);

        $response->assertOk();
        $order = $response->json('order');

        $this->assertSame('outside_valley', $order['shipping_method']);
        $this->assertEquals(3000, (float) $order['shipping_cost']);
        $this->assertEquals(6000, (float) $order['total']);
        $this->assertSame('Billing Person', $order['full_name']);
        $this->assertSame('Billing street', $order['address']);
        $this->assertSame('9810000002', $order['phone']);
        $this->assertFalse((bool) $order['ship_to_different_address']);
        $this->assertSame('bank_transfer', $order['payment_method']);

        $this->assertDatabaseHas('orders', [
            'id' => $order['id'],
            'shipping_cost' => 3000,
            'total' => 6000,
            'full_name' => 'Billing Person',
            'payment_method' => 'bank_transfer',
            'payment_screenshot' => null,
        ]);
    }

    public function test_separate_shipping_details_are_saved_when_toggle_is_on(): void
    {
        $product = $this->product();

        $response = $this->postJson('/api/guest-orders', [
            'email' => 'buyer@example.com',
            'shipToDifferentAddress' => true,
            'fullName' => 'Recipient Name',
            'address' => 'Recipient street',
            'phone' => '9810000003',
            'billingFullName' => 'Billing Person',
            'billingAddress' => 'Billing street',
            'billingPhone' => '9810000002',
            'shippingMethod' => 'inside_kathmandu',
            'paymentMethod' => 'bank_transfer',
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
        ]);

        $response->assertOk();
        $order = $response->json('order');

        $this->assertEquals(0, (float) $order['shipping_cost']);
        $this->assertEquals(1500, (float) $order['total']);
        $this->assertSame('Recipient Name', $order['full_name']);
        $this->assertSame('Recipient street', $order['address']);
        $this->assertSame('9810000003', $order['phone']);
        $this->assertTrue((bool) $order['ship_to_different_address']);
        $this->assertSame('Billing street', $order['billing_address']);

        $this->assertDatabaseHas('orders', [
            'id' => $order['id'],
            'full_name' => 'Recipient Name',
            'billing_address' => 'Billing street',
            'ship_to_different_address' => 1,
        ]);
    }

    public function test_discount_is_applied_before_delivery_charge(): void
    {
        $product = $this->product();
        PromoCode::create([
            'code' => 'SAVE500',
            'type' => 'fixed',
            'value' => 500,
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/guest-orders', [
            'email' => 'buyer@example.com',
            'fullName' => 'Billing Person',
            'address' => 'Billing street',
            'phone' => '9810000002',
            'shippingMethod' => 'outside_valley',
            'paymentMethod' => 'bank_transfer',
            'promo_code' => 'SAVE500',
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
        ]);

        $response->assertOk();
        $order = $response->json('order');

        $this->assertEquals(3000, (float) $order['subtotal']);
        $this->assertEquals(500, (float) $order['discount']);
        $this->assertEquals(3000, (float) $order['shipping_cost']);
        $this->assertEquals(5500, (float) $order['total']);
    }

    public function test_separate_shipping_requires_recipient_name(): void
    {
        $product = $this->product();

        $this->postJson('/api/guest-orders', [
            'email' => 'buyer@example.com',
            'shipToDifferentAddress' => true,
            'address' => 'Recipient street',
            'phone' => '9810000003',
            'billingFullName' => 'Billing Person',
            'billingAddress' => 'Billing street',
            'billingPhone' => '9810000002',
            'shippingMethod' => 'outside_valley',
            'paymentMethod' => 'bank_transfer',
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
        ])->assertUnprocessable()->assertJsonValidationErrors('fullName');
    }

    public function test_cod_order_is_saved_with_pending_status_and_no_screenshot(): void
    {
        $product = $this->product();

        $response = $this->postJson('/api/guest-orders', [
            'email' => 'buyer@example.com',
            'fullName' => 'Billing Person',
            'address' => 'Billing street',
            'phone' => '9810000002',
            'shippingMethod' => 'inside_kathmandu',
            'paymentMethod' => 'cod',
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
        ]);

        $response->assertOk();
        $order = $response->json('order');

        $this->assertSame('cod', $order['payment_method']);
        $this->assertSame('pending', $order['status']);
        $this->assertEquals(0, (float) $order['shipping_cost']);

        $this->assertDatabaseHas('orders', [
            'id' => $order['id'],
            'payment_method' => 'cod',
            'payment_screenshot' => null,
            'status' => 'pending',
        ]);
    }

    public function test_unsupported_payment_methods_are_rejected(): void
    {
        $product = $this->product();

        foreach (['esewa', 'esewa_qr', 'khalti_qr', 'phonepay_qr', 'bank_qr', 'card'] as $method) {
            $this->postJson('/api/guest-orders', [
                'email' => 'buyer@example.com',
                'fullName' => 'Billing Person',
                'address' => 'Billing street',
                'phone' => '9810000002',
                'shippingMethod' => 'inside_kathmandu',
                'paymentMethod' => $method,
                'items' => [['product_id' => $product->id, 'quantity' => 1]],
            ])->assertUnprocessable()->assertJsonValidationErrors('paymentMethod');
        }
    }
}
