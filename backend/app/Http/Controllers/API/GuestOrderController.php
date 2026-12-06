<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Jobs\SendOrderInvoice;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;
use Barryvdh\DomPDF\Facade\Pdf;

class GuestOrderController extends Controller
{
    public function __construct(private OrderService $orders) {}

    public function store(Request $request)
    {
        $shipToDifferentAddress = $request->boolean('shipToDifferentAddress');

        $data = $request->validate([
            'email' => 'required|email',
            'firstName' => 'nullable|string',
            'lastName' => 'nullable|string',
            'fullName' => ['nullable', 'string', Rule::requiredIf($shipToDifferentAddress)],
            'address' => ['required', 'string'],
            'apartment' => 'nullable|string',
            'city' => 'nullable|string',
            'postalCode' => 'nullable|string',
            'phone' => 'required|string',
            'shipToDifferentAddress' => 'nullable|boolean',
            'shippingMethod' => 'required|in:inside_kathmandu,outside_valley',
            'paymentMethod' => ['required', Rule::in(['bank_transfer', 'cod'])],
            'billingFullName' => 'nullable|string',
            'billingEmail' => 'nullable|email',
            'billingAddress' => 'nullable|string',
            'billingApartment' => 'nullable|string',
            'billingPhone' => 'nullable|string',
            'billingCompanyName' => 'nullable|string',
            'billingPanVat' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.size' => 'nullable|string',
            'items.*.attributes' => 'nullable|string',
            'promo_code' => 'nullable|string|max:50',
            'device_type' => 'nullable|string',
        ]);

        // When the toggle is off, the billing address is the shipping address.
        $shippingName = $shipToDifferentAddress
            ? $data['fullName']
            : ($data['billingFullName'] ?? $data['fullName'] ?? null);
        $shippingAddress = $shipToDifferentAddress
            ? $data['address']
            : ($data['billingAddress'] ?? $data['address']);
        $shippingApartment = $shipToDifferentAddress
            ? ($data['apartment'] ?? null)
            : ($data['billingApartment'] ?? $data['apartment'] ?? null);
        $shippingPhone = $shipToDifferentAddress
            ? $data['phone']
            : ($data['billingPhone'] ?? $data['phone']);

        $order = $this->orders->place([
            'email' => $data['email'],
            'first_name' => $data['firstName'] ?? null,
            'last_name' => $data['lastName'] ?? null,
            'full_name' => $shippingName,
            'address' => $shippingAddress,
            'apartment' => $shippingApartment,
            'city' => $data['city'] ?? null,
            'postal_code' => $data['postalCode'] ?? null,
            'phone' => $shippingPhone,
            'ship_to_different_address' => $shipToDifferentAddress,
            'billing_full_name' => $data['billingFullName'] ?? null,
            'billing_email' => $data['billingEmail'] ?? null,
            'billing_address' => $data['billingAddress'] ?? null,
            'billing_apartment' => $data['billingApartment'] ?? null,
            'billing_phone' => $data['billingPhone'] ?? null,
            'billing_company_name' => $data['billingCompanyName'] ?? null,
            'billing_pan_vat' => $data['billingPanVat'] ?? null,
            'shipping_method' => $data['shippingMethod'],
            'payment_method' => $data['paymentMethod'],
            'device_type' => $data['device_type'] ?? null,
        ], $data['items'], $data['promo_code'] ?? null, null);

        // ponytail: sync invoice email (PDF + Resend) added ~3-4s to order placement;
        // queued instead, needs queue:listen running (already in composer dev script)
        SendOrderInvoice::dispatch($order);

        return response()->json([
            'success' => true,
            'order' => $order->load('items'),
            'order_number' => $order->order_number,
        ]);
    }

    public function getInvoice(Request $request, $orderNumber)
    {
        $order = $this->invoiceOrder($request, $orderNumber);

        return Pdf::loadView('invoices.order', ['order' => $order])
            ->download('invoice-' . $order->order_number . '.pdf');
    }

    public function viewInvoice(Request $request, $orderNumber)
    {
        $order = $this->invoiceOrder($request, $orderNumber);

        return Pdf::loadView('invoices.order', ['order' => $order])
            ->stream('invoice-' . $order->order_number . '.pdf');
    }

    /**
     * Guest invoices need the order number plus the matching email and phone.
     * Customer orders are only readable by their owner or an admin.
     */
    private function invoiceOrder(Request $request, string $orderNumber): Order
    {
        $order = Order::with('items')->where('order_number', $orderNumber)->first();

        if (!$order) {
            throw new HttpResponseException(response()->json(['error' => 'Order not found'], 404));
        }

        if ($order->user_id === null) {
            $email = (string) $request->query('email', '');
            $phone = (string) $request->query('phone', '');

            if (strcasecmp($email, (string) $order->email) !== 0 || $phone !== (string) $order->phone) {
                throw new HttpResponseException(response()->json(['error' => 'Email and phone required to access guest invoice'], 403));
            }

            return $order;
        }

        $user = $request->user();
        $isAdmin = $user && in_array($user->role, ['super_admin', 'staff'], true);

        if (! $isAdmin && (! $user || $order->user_id !== $user->id)) {
            throw new HttpResponseException(response()->json(['error' => 'Forbidden'], 403));
        }

        return $order;
    }
}
