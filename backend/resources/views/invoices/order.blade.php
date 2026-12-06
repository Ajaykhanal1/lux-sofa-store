<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $order->order_number }}</title>
    <style>
        @page {
            margin: 0;
        }
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 12px;
            line-height: 1.6;
            color: #333;
        }
        .invoice-wrapper {
            max-width: 800px;
            margin: 0 auto;
        }
        .header {
            background: linear-gradient(135deg, #072788 0%, #0a3daa 100%);
            color: white;
            padding: 40px;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
        }
        .company-info h1 {
            font-size: 32px;
            font-weight: bold;
            margin-bottom: 5px;
            letter-spacing: -0.5px;
        }
        .company-info p {
            opacity: 0.9;
            font-size: 11px;
            margin-bottom: 2px;
        }
        .invoice-info {
            text-align: right;
        }
        .invoice-info h2 {
            font-size: 28px;
            margin-bottom: 15px;
            font-weight: 300;
            letter-spacing: 2px;
        }
        .invoice-info p {
            font-size: 11px;
            margin-bottom: 4px;
            opacity: 0.9;
        }
        .invoice-info p strong {
            font-weight: 600;
        }
        .content {
            padding: 40px;
        }
        .info-cards {
            display: flex;
            gap: 20px;
            margin-bottom: 40px;
        }
        .info-card {
            flex: 1;
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #072788;
        }
        .info-card h3 {
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #072788;
            margin-bottom: 12px;
            font-weight: 600;
        }
        .info-card p {
            font-size: 11px;
            margin-bottom: 3px;
            color: #555;
        }
        .info-card p strong {
            color: #333;
        }
        .items-section {
            margin-bottom: 40px;
        }
        .items-section h3 {
            font-size: 14px;
            color: #072788;
            margin-bottom: 15px;
            font-weight: 600;
        }
        .items-table {
            width: 100%;
            border-collapse: collapse;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .items-table thead {
            background: #072788;
        }
        .items-table th {
            color: white;
            padding: 15px;
            text-align: left;
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            font-weight: 600;
        }
        .items-table td {
            padding: 15px;
            border-bottom: 1px solid #f0f0f0;
            vertical-align: middle;
        }
        .items-table tbody tr:last-child td {
            border-bottom: none;
        }
        .items-table tbody tr:hover {
            background: #f8f9fa;
        }
        .product-cell {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .product-image {
            width: 50px;
            height: 50px;
            object-fit: cover;
            border-radius: 6px;
            border: 1px solid #e0e0e0;
        }
        .product-name {
            font-weight: 600;
            color: #333;
            font-size: 12px;
        }
        .product-details {
            font-size: 10px;
            color: #666;
            margin-top: 3px;
        }
        .price-col {
            text-align: right;
            font-weight: 600;
        }
        .qty-col {
            text-align: center;
        }
        .summary-section {
            display: flex;
            justify-content: flex-end;
            margin-bottom: 40px;
        }
        .totals {
            width: 350px;
        }
        .totals table {
            width: 100%;
        }
        .totals td {
            padding: 10px 15px;
            font-size: 12px;
            border-bottom: 1px solid #f0f0f0;
        }
        .totals tr:last-child td {
            border-bottom: none;
        }
        .totals .label {
            color: #666;
        }
        .totals .amount {
            text-align: right;
            font-weight: 600;
        }
        .totals .total-row {
            background: #072788;
            color: white;
            font-size: 14px;
            font-weight: bold;
        }
        .totals .total-row td {
            padding: 15px;
        }
        .payment-section {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #072788;
            margin-bottom: 40px;
        }
        .payment-section h3 {
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #072788;
            margin-bottom: 8px;
            font-weight: 600;
        }
        .payment-section p {
            font-size: 12px;
            color: #333;
            font-weight: 600;
        }
        .footer {
            background: #f8f9fa;
            padding: 30px 40px;
            text-align: center;
            border-top: 3px solid #072788;
        }
        .footer p {
            font-size: 10px;
            color: #666;
            margin-bottom: 3px;
        }
        .footer p:first-child {
            color: #072788;
            font-weight: 600;
            font-size: 11px;
            margin-bottom: 5px;
        }
    </style>
</head>
<body>
    <div class="invoice-wrapper">
        <div class="header">
            <div class="company-info">
                <h1>Lux Sofa</h1>
                <p>Electronics Store</p>
                <p>123 Electronics Street</p>
                <p>New York, NY 10001</p>
                <p>contact@luxsofa.com</p>
            </div>
            <div class="invoice-info">
                <h2>INVOICE</h2>
                <p><strong>Invoice #:</strong> {{ $order->order_number }}</p>
                <p><strong>Date:</strong> {{ $order->created_at->format('F d, Y') }}</p>
                <p><strong>Status:</strong> {{ ucfirst($order->status) }}</p>
            </div>
        </div>

        <div class="content">
            <div class="info-cards">
                <div class="info-card">
                    <h3>Bill To</h3>
                    <p><strong>{{ $order->first_name }} {{ $order->last_name }}</strong></p>
                    <p>{{ $order->email }}</p>
                    <p>{{ $order->phone }}</p>
                </div>
                <div class="info-card">
                    <h3>Ship To</h3>
                    <p>{{ $order->address }}</p>
                    @if($order->apartment)
                        <p>{{ $order->apartment }}</p>
                    @endif
                    <p>{{ $order->city }}, {{ $order->postal_code }}</p>
                </div>
            </div>

            <div class="items-section">
                <h3>Order Items</h3>
                <table class="items-table">
                    <thead>
                        <tr>
                            <th style="width: 40%">Product</th>
                            <th style="width: 30%">Details</th>
                            <th style="width: 15%" class="price-col">Price</th>
                            <th style="width: 10%" class="qty-col">Qty</th>
                            <th style="width: 15%" class="price-col">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($order->items as $item)
                        <tr>
                            <td>
                                <div class="product-cell">
                                    @if($item->product_image)
                                        @php
                                            $localPath = str_replace(url('/'), public_path(), $item->product_image);
                                            $localPath = str_replace('http://localhost:8000/storage', storage_path('app/public'), $item->product_image);
                                        @endphp
                                        <img src="{{ file_exists($localPath) ? $localPath : $item->product_image }}" class="product-image">
                                    @endif
                                    <div>
                                        <div class="product-name">{{ $item->product_name }}</div>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <span style="font-size: 10px; color: #666;">
                                    {{ $item->attributes ?: ($item->size ? 'Size: ' . $item->size : 'N/A') }}
                                </span>
                            </td>
                            <td class="price-col">${{ number_format($item->price, 2) }}</td>
                            <td class="qty-col">{{ $item->quantity }}</td>
                            <td class="price-col">${{ number_format($item->price * $item->quantity, 2) }}</td>
                        </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>

            <div class="summary-section">
                <div class="totals">
                    <table>
                        <tr>
                            <td class="label">Subtotal</td>
                            <td class="amount">${{ number_format($order->subtotal, 2) }}</td>
                        </tr>
                        <tr>
                            <td class="label">Shipping ({{ ucfirst($order->shipping_method) }})</td>
                            <td class="amount">${{ number_format($order->shipping_cost, 2) }}</td>
                        </tr>
                        <tr>
                            <td class="label">Tax</td>
                            <td class="amount">${{ number_format($order->tax, 2) }}</td>
                        </tr>
                        @if ($order->discount > 0)
                        <tr>
                            <td class="label">Discount ({{ $order->promo_code }})</td>
                            <td class="amount">-${{ number_format($order->discount, 2) }}</td>
                        </tr>
                        @endif
                        <tr class="total-row">
                            <td>TOTAL</td>
                            <td class="amount">${{ number_format($order->total, 2) }}</td>
                        </tr>
                    </table>
                </div>
            </div>

            <div class="payment-section">
                <h3>Payment Method</h3>
                <p>
                    @php
                        $method = $order->payment_method;
                        $paymentLabel = match ($method) {
                            'bank_transfer', 'bank_qr' => 'Bank Transfer',
                            'cod', 'cash_on_delivery' => 'Cash on Delivery',
                            'card', 'credit_card' => 'Credit/Debit Card',
                            'paypal' => 'PayPal',
                            'esewa', 'esewa_qr' => 'eSewa',
                            'khalti', 'khalti_qr' => 'Khalti',
                            'phonepay', 'phonepay_qr' => 'PhonePay',
                            default => $method ? ucwords(str_replace('_', ' ', $method)) : '-',
                        };
                    @endphp
                    {{ $paymentLabel }}
                </p>
            </div>
        </div>

        <div class="footer">
            <p>Thank you for shopping with Lux Sofa!</p>
            <p>If you have any questions about this invoice, please contact us at contact@luxsofa.com</p>
        </div>
    </div>
</body>
</html>