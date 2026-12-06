<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Barryvdh\DomPDF\Facade\Pdf;

class OrderController extends Controller
{
    public function __construct(private OrderService $orders) {}

    public function store(Request $request)
    {
        $user = $request->user();
        $shipToDifferentAddress = $request->boolean('ship_to_different_address');

        $data = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.size' => 'nullable|string',
            'items.*.attributes' => 'nullable|string',
            'first_name' => 'nullable|string',
            'last_name' => 'nullable|string',
            'full_name' => ['nullable', 'string', Rule::requiredIf($shipToDifferentAddress)],
            'email' => 'nullable|email',
            'address' => ['nullable', 'string', Rule::requiredIf($shipToDifferentAddress)],
            'apartment' => 'nullable|string',
            'city' => 'nullable|string',
            'postal_code' => 'nullable|string',
            'phone' => 'required|string',
            'ship_to_different_address' => 'nullable|boolean',
            'billing_full_name' => 'nullable|string',
            'billing_email' => 'nullable|email',
            'billing_address' => 'nullable|string',
            'billing_apartment' => 'nullable|string',
            'billing_phone' => 'nullable|string',
            'billing_company_name' => 'nullable|string',
            'billing_pan_vat' => 'nullable|string',
            'shipping_method' => 'nullable|in:inside_kathmandu,outside_valley',
            'payment_method' => ['required', Rule::in(['bank_transfer', 'cod'])],
            'promo_code' => 'nullable|string|max:50',
            'device_type' => 'nullable|string',
            'cancellation_reason' => 'nullable|string|max:500',
        ]);

        // When the toggle is off, the billing address is the shipping address.
        $shippingName = $shipToDifferentAddress
            ? $data['full_name']
            : ($data['billing_full_name'] ?? $data['full_name'] ?? null);
        $shippingAddress = $shipToDifferentAddress
            ? $data['address']
            : ($data['billing_address'] ?? $data['address'] ?? '');
        $shippingApartment = $shipToDifferentAddress
            ? ($data['apartment'] ?? '')
            : ($data['billing_apartment'] ?? $data['apartment'] ?? '');
        $shippingPhone = $shipToDifferentAddress
            ? $data['phone']
            : ($data['billing_phone'] ?? $data['phone']);

        $order = $this->orders->place([
            'first_name' => $data['first_name'] ?? $user->name,
            'last_name' => $data['last_name'] ?? '',
            'full_name' => $shippingName,
            'email' => $data['billing_email'] ?? $data['email'] ?? $user->email,
            'address' => $shippingAddress,
            'apartment' => $shippingApartment,
            'city' => $data['city'] ?? '',
            'postal_code' => $data['postal_code'] ?? '',
            'phone' => $shippingPhone,
            'ship_to_different_address' => $shipToDifferentAddress,
            'billing_full_name' => $data['billing_full_name'] ?? null,
            'billing_email' => $data['billing_email'] ?? null,
            'billing_address' => $data['billing_address'] ?? null,
            'billing_apartment' => $data['billing_apartment'] ?? null,
            'billing_phone' => $data['billing_phone'] ?? null,
            'billing_company_name' => $data['billing_company_name'] ?? null,
            'billing_pan_vat' => $data['billing_pan_vat'] ?? null,
            'shipping_method' => $data['shipping_method'] ?? 'inside_kathmandu',
            'payment_method' => $data['payment_method'],
            'device_type' => $data['device_type'] ?? null,
        ], $data['items'], $data['promo_code'] ?? null, $user->id);

        return response()->json([
            'success' => true,
            'order' => $order->load('items'),
            'order_number' => $order->order_number,
        ]);
    }

    public function userOrders(Request $request)
    {
        $user = $request->user();

        $orders = Order::with(['items.product'])
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($orders);
    }

    public function userCancelOrder(Request $request, $id)
    {
        $user = $request->user();

        $order = Order::where('id', $id)
            ->where('user_id', $user->id)
            ->first();

        if (!$order) {
            return response()->json(['error' => 'Order not found'], 404);
        }

        if (!in_array($order->status, ['pending', 'processing'], true)) {
            return response()->json(['error' => 'Order cannot be cancelled'], 400);
        }

        DB::transaction(function () use ($order, $request) {
            $this->restoreStock($order);

            $order->update([
                'status' => 'cancelled',
                'cancellation_reason' => $request->cancellation_reason,
            ]);
        });

        return response()->json($order->load('items'));
    }

    public function getAllOrders(Request $request)
    {
        $perPage = max(1, min((int) $request->query('per_page', 25), 100));
        $query = Order::with(['items.product', 'user'])
            ->orderBy('created_at', 'desc');

        if ($userId = $request->query('user_id')) {
            $query->where('user_id', (int) $userId);
        }
        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }
        if ($payment = $request->query('payment_method')) {
            if ($payment === 'bank_transfer') {
                $query->whereIn('payment_method', ['bank_transfer', 'bank_qr']);
            } elseif ($payment === 'cod') {
                $query->whereIn('payment_method', ['cod', 'cash_on_delivery']);
            } elseif ($payment === 'legacy') {
                $query->whereNotIn('payment_method', ['bank_transfer', 'bank_qr', 'cod', 'cash_on_delivery']);
            }
        }
        if ($search = trim((string) $request->query('search'))) {
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhere('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }
        if ($from = $request->query('date_from')) {
            $query->whereDate('created_at', '>=', $from);
        }
        if ($to = $request->query('date_to')) {
            $query->whereDate('created_at', '<=', $to);
        }

        $paginator = $query->paginate($perPage);

        $countsQuery = Order::query();
        if ($userId = $request->query('user_id')) {
            $countsQuery->where('user_id', (int) $userId);
        }
        if ($search = trim((string) $request->query('search'))) {
            $countsQuery->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhere('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }
        if ($from = $request->query('date_from')) {
            $countsQuery->whereDate('created_at', '>=', $from);
        }
        if ($to = $request->query('date_to')) {
            $countsQuery->whereDate('created_at', '<=', $to);
        }
        $statusCounts = $countsQuery
            ->select('status', DB::raw('COUNT(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

        return response()->json([
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'total' => $paginator->total(),
                'per_page' => $paginator->perPage(),
            ],
            'status_counts' => $statusCounts,
        ]);
    }

    public function getOrderDetails(Request $request, $id)
    {
        $order = Order::with(['items.product', 'user'])->find($id);

        if (!$order) {
            return response()->json(['error' => 'Order not found'], 404);
        }

        return response()->json($order);
    }

    public function getOrderPdf($id)
    {
        $order = Order::with(['items.product', 'user'])->find($id);

        if (!$order) {
            return response()->json(['error' => 'Order not found'], 404);
        }

        $pdf = Pdf::loadView('admin.order-pdf', ['order' => $order])
            ->setPaper('a4');

        return response($pdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="order-' . $order->order_number . '.pdf"',
        ]);
    }

    public function updateOrder(Request $request, $id)
    {
        $order = Order::find($id);

        if (!$order) {
            return response()->json(['error' => 'Order not found'], 404);
        }

        $data = $request->validate([
            'status' => 'sometimes|in:pending,processing,shipped,delivered,cancelled',
        ]);

        if (isset($data['status']) && $data['status'] === 'cancelled' && $order->status !== 'cancelled') {
            DB::transaction(function () use ($order) {
                $this->restoreStock($order);
                $order->update(['status' => 'cancelled']);
            });
        } elseif (isset($data['status'])) {
            $order->update(['status' => $data['status']]);
        }

        return response()->json($order->fresh(['items.product', 'user']));
    }

    public function deleteOrder(Request $request, $id)
    {
        $order = Order::find($id);

        if (!$order) {
            return response()->json(['error' => 'Order not found'], 404);
        }

        DB::transaction(function () use ($order) {
            if ($order->status !== 'cancelled') {
                $this->restoreStock($order);
            }
            $order->delete();
        });

        return response()->json(['message' => 'Order deleted successfully']);
    }

    public function getInvoice($orderNumber)
    {
        $order = $this->invoiceOrder($orderNumber);

        return Pdf::loadView('invoices.order', ['order' => $order])
            ->download('invoice-' . $order->order_number . '.pdf');
    }

    public function viewInvoice($orderNumber)
    {
        $order = $this->invoiceOrder($orderNumber);

        return Pdf::loadView('invoices.order', ['order' => $order])
            ->stream('invoice-' . $order->order_number . '.pdf');
    }

    /** Put the reserved stock back on the shelf. */
    private function restoreStock(Order $order): void
    {
        foreach ($order->items as $item) {
            $product = Product::where('id', $item->product_id)->lockForUpdate()->first();
            if ($product) {
                $product->stock += $item->quantity;
                $product->save();
            }
        }
    }

    /** Owners and admins only. */
    private function invoiceOrder(string $orderNumber): Order
    {
        $user = request()->user();

        $order = Order::with('items')->where('order_number', $orderNumber)->first();

        if (!$order) {
            throw new HttpResponseException(response()->json(['error' => 'Order not found'], 404));
        }

        if (!$user) {
            throw new HttpResponseException(response()->json(['error' => 'Unauthenticated'], 401));
        }

        if (!in_array($user->role, ['super_admin', 'staff'], true) && $order->user_id !== $user->id) {
            throw new HttpResponseException(response()->json(['error' => 'Forbidden'], 403));
        }

        return $order;
    }
}
