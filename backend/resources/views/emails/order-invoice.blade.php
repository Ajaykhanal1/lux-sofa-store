<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Order Confirmation</title>
</head>
<body style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="font-size: 28px; margin-bottom: 5px;">Lux Sofa</h1>
        <p style="color: #666;">Electronics Store</p>
    </div>

    <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
        <h2 style="font-size: 20px; margin-bottom: 10px;">Thank You for Your Order!</h2>
        <p>Dear {{ $order->first_name }},</p>
        <p>Your order has been successfully placed. Below is a summary of your order:</p>
    </div>

    <div style="margin-bottom: 30px;">
        <h3 style="font-size: 16px; margin-bottom: 10px; border-bottom: 2px solid #333; padding-bottom: 8px;">Order Details</h3>
        <p><strong>Order Number:</strong> {{ $order->order_number }}</p>
        <p><strong>Order Date:</strong> {{ $order->created_at->format('F d, Y') }}</p>
        <p><strong>Shipping Address:</strong><br>
            {{ $order->address }}<br>
            @if($order->apartment){{ $order->apartment }}<br>@endif
            {{ $order->city }}, {{ $order->postal_code }}
        </p>
    </div>

    <div style="margin-bottom: 30px;">
        <h3 style="font-size: 16px; margin-bottom: 10px; border-bottom: 2px solid #333; padding-bottom: 8px;">Items Ordered</h3>
        @foreach($order->items as $item)
        <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #ddd;">
            <div>
                <p style="margin: 0;"><strong>{{ $item->product_name }}</strong></p>
                <p style="margin: 0; color: #666; font-size: 12px;">Size: {{ $item->size }} | Qty: {{ $item->quantity }}</p>
            </div>
            <p style="margin: 0;">${{ number_format($item->price * $item->quantity, 2) }}</p>
        </div>
        @endforeach
    </div>

    <div style="background: #333; color: #fff; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
            <span>Subtotal:</span>
            <span>${{ number_format($order->subtotal, 2) }}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
            <span>Shipping:</span>
            <span>${{ number_format($order->shipping_cost, 2) }}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
            <span>Tax:</span>
            <span>${{ number_format($order->tax, 2) }}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 18px; font-weight: bold; border-top: 1px solid #555; padding-top: 10px; margin-top: 10px;">
            <span>Total:</span>
            <span>${{ number_format($order->total, 2) }}</span>
        </div>
    </div>

    <div style="text-align: center; margin-bottom: 30px;">
        <p style="font-size: 16px;"><strong>Your invoice is attached to this email.</strong></p>
        <p style="color: #666;">You can also download your invoice from our website using your order number.</p>
    </div>

    <div style="text-align: center; color: #666; font-size: 12px; border-top: 1px solid #ddd; padding-top: 20px;">
        <p>If you have any questions, please contact us at contact@luxsofa.com</p>
        <p>&copy; {{ date('Y') }} Lux Sofa. All rights reserved.</p>
    </div>
</body>
</html>