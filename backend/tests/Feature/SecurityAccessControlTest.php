<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SecurityAccessControlTest extends TestCase
{
    use DatabaseTransactions;

    private function product(array $overrides = []): Product
    {
        return Product::create(array_merge([
            'name' => 'Test Sofa',
            'slug' => 'test-sofa-' . uniqid(),
            'description' => 'Test description',
            'sku' => 'TEST-' . uniqid(),
            'price' => 1500,
            'stock' => 20,
            'status' => 'active',
        ], $overrides));
    }

    private function user(string $role = 'user'): User
    {
        $user = new User();
        $user->forceFill([
            'name' => 'Test '.ucfirst($role),
            'email' => uniqid().'@example.com',
            'phone' => '9810000000',
            'password' => Hash::make('password123'),
            'role' => $role,
            'email_verified_at' => now(),
        ])->save();

        return $user;
    }

    public function test_invoice_of_a_customer_order_is_not_public(): void
    {
        $owner = User::where('role', 'user')->first() ?? $this->user();

        $order = Order::create([
            'user_id' => $owner->id,
            'email' => 'owner@example.com',
            'phone' => '9810000000',
            'full_name' => 'Owner Person',
            'address' => 'Owner street',
            'subtotal' => 1500,
            'total' => 1500,
            'status' => 'pending',
        ]);

        // No credentials at all -> must not leak the invoice.
        $this->getJson('/api/orders/'.$order->order_number.'/invoice')->assertForbidden();

        // Wrong customer -> must not leak the invoice.
        $other = $this->user();
        $this->actingAs($other, 'sanctum')
            ->getJson('/api/orders/'.$order->order_number.'/invoice')
            ->assertForbidden();

        // The owner may read it.
        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/orders/'.$order->order_number.'/invoice')
            ->assertOk();
    }

    public function test_guest_invoice_requires_email_and_phone(): void
    {
        $order = Order::create([
            'user_id' => null,
            'email' => 'guest@example.com',
            'phone' => '9810000000',
            'full_name' => 'Guest Person',
            'address' => 'Guest street',
            'subtotal' => 1500,
            'total' => 1500,
            'status' => 'pending',
        ]);

        $this->getJson('/api/orders/'.$order->order_number.'/invoice')->assertForbidden();

        $this->getJson('/api/orders/'.$order->order_number.'/invoice?email=guest@example.com&phone=9810000000')
            ->assertOk();
    }

    public function test_public_product_list_cannot_filter_by_status(): void
    {
        $this->product(['name' => 'Draft Sofa', 'status' => 'draft', 'featured' => false]);

        $response = $this->getJson('/api/products?status=draft&per_page=50');

        $response->assertOk()->assertJsonMissing(['name' => 'Draft Sofa']);
    }

    public function test_inactive_products_cannot_be_ordered(): void
    {
        $product = $this->product(['status' => 'draft']);

        $this->postJson('/api/guest-orders', [
            'email' => 'buyer@example.com',
            'fullName' => 'Buyer',
            'address' => 'Street',
            'phone' => '9810000002',
            'shippingMethod' => 'inside_kathmandu',
            'paymentMethod' => 'cod',
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
        ])->assertUnprocessable()->assertJsonValidationErrors('items');
    }

    public function test_negative_limit_does_not_unbound_the_query(): void
    {
        $this->product();

        $response = $this->getJson('/api/products/latest?limit=-1');

        $response->assertOk();
        $this->assertLessThanOrEqual(100, count($response->json()));
    }

    public function test_staff_cannot_rewrite_the_flash_sale(): void
    {
        $staff = $this->user('staff');
        $token = $staff->createToken('t')->plainTextToken;

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/admin/flash-sale', ['product_ids' => []])
            ->assertForbidden();
    }

    public function test_role_cannot_be_mass_assigned(): void
    {
        $user = $this->user();

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/user/profile', [
                'name' => 'Renamed',
                'role' => 'super_admin',
            ])->assertOk();

        $this->assertSame('user', $user->fresh()->role);
    }
}
