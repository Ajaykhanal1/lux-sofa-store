<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Order #{{ $order->order_number }}</title>
    <style>
        @font-face {
            font-family: 'Poppins';
            src: url('{{ public_path('fonts/Poppins-Regular.ttf') }}') format('truetype');
            font-weight: 400;
            font-style: normal;
        }
        @font-face {
            font-family: 'Poppins';
            src: url('{{ public_path('fonts/Poppins-Bold.ttf') }}') format('truetype');
            font-weight: 700;
            font-style: normal;
        }
        @page {
            margin: 48px;
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        .page-pad {
            padding: 24px;
        }
        body {
            font-family: 'Poppins', sans-serif;
            font-size: 13px;
            line-height: 1.5;
            color: #333;
        }
        .header {
            background: #072788;
            color: white;
            padding: 15px 20px;
            margin-bottom: 20px;
            border-radius: 8px;
        }
        .header .header-table { width: 100%; }
        .header .header-table td { vertical-align: top; border: none; }
        .header .company-cell { text-align: left; }
        .header .info-cell { text-align: right; width: 60%; }
        .company-info h1 { font-size: 22px; font-weight: 700; margin-bottom: 0; line-height: 1.1; }
        .company-info p { opacity: 0.85; font-size: 12px; margin-bottom: 1px; line-height: 1.1; }
        .order-info { text-align: right; }
        .order-info h2 { font-size: 18px; margin-bottom: 8px; font-weight: 300; letter-spacing: 1px; }
        .order-info p { font-size: 12px; margin-bottom: 2px; opacity: 0.9; }
        .order-info p strong { font-weight: 700; }
        .card {
            background: #eef1f7;
            padding: 14px;
            border-radius: 6px;
            border-left: none;
            margin-bottom: 15px;
        }
        .card h4 {
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: #072788;
            margin-bottom: 10px;
            font-weight: 700;
            border-bottom: 1px solid #d8dce6;
            padding-bottom: 6px;
        }
        .row { margin-bottom: 3px; }
        .row .label {
            font-weight: 700;
            color: #444;
            font-size: 14px;
            display: block;
            line-height: 1.2;
        }
        .row .value {
            color: #333;
            font-weight: 400;
            font-size: 14px;
            display: block;
            line-height: 1.2;
            padding-bottom: 1px;
            margin-top: -3px;
        }
        table { width: 100%; border-collapse: collapse; }
        .items-table th {
            background: #072788;
            color: white;
            padding: 8px 10px;
            text-align: left;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.3px;
        }
        .items-table td {
            padding: 8px 10px;
            border-bottom: 1px solid #eee;
            font-size: 12px;
        }
        .items-table td:first-child { line-height: 1.25; }
        .items-table td:first-child strong {
            font-size: 13px;
            line-height: 1.25;
            display: inline-block;
        }
        .items-table tbody tr:last-child td { border-bottom: none; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .summary { margin: 15px 0 15px auto; width: 280px; background: #eef1f7; border-radius: 6px; }
        .summary table { width: 100%; }
        .summary td { padding: 5px 10px; font-size: 12px; }
        .summary .total-row td {
            background: #072788;
            color: white;
            font-size: 12px;
            font-weight: 700;
            padding: 8px 10px;
        }
        .footer {
            margin-top: 30px;
            border-top: 2px solid #072788;
            text-align: center;
            font-size: 11px;
            color: #888;
            padding: 20px 0 20px;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
        }
    </style>
</head>
<body>
    <div class="page-pad">
    <div class="header">
      <table class="header-table">
        <tr>
          <td class="company-cell">
            <div class="company-info">
                <h1>Lux Sofa</h1>
                <p>Electronics Store</p>
            </div>
          </td>
          <td class="info-cell">
            <div class="order-info">
                <h2>ORDER</h2>
                <p><strong>Order Number:</strong> #{{ $order->id }}</p>
                <p><strong>Order ID:</strong> {{ $order->order_number }}</p>
                <p><strong>Date:</strong> {{ $order->created_at->format('M d, Y, h:i A') }}</p>
                <p><strong>Last Updated:</strong> {{ $order->updated_at->format('M d, Y, h:i A') }}</p>
                <p><strong>Status:</strong> {{ ucfirst($order->status) }}</p>
                <p><strong>Device:</strong> {{ $order->device_type ?: 'Desktop' }}</p>
            </div>
          </td>
        </tr>
      </table>
    </div>

    <div class="card">
        <h4>Order Items</h4>
        <table class="items-table">
            <thead>
                <tr>
                    <th style="width:55%">Product</th>
                    <th>Attributes</th>
                    <th class="text-right">Price</th>
                    <th class="text-center">Qty</th>
                    <th class="text-right">Total</th>
                </tr>
            </thead>
            <tbody>
                @foreach($order->items as $item)
                <tr>
                    <td><strong>{{ $item->product_name ?? $item->product->name ?? 'Product #' . $item->product_id }}</strong></td>
                    <td>{{ $item->attributes ?: ($item->size ? 'Size: ' . $item->size : '-') }}</td>
                    <td class="text-right">Rs {{ number_format($item->price, 0) }}</td>
                    <td class="text-center">{{ $item->quantity }}</td>
                    <td class="text-right">Rs {{ number_format($item->price * $item->quantity, 0) }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div class="summary">
        <table>
            <tr>
                <td>Subtotal</td>
                <td class="text-right">Rs {{ number_format($order->subtotal, 0) }}</td>
            </tr>
            <tr>
                <td>Shipping</td>
                <td class="text-right">Rs {{ number_format($order->shipping_cost, 0) }}</td>
            </tr>
            @if(($order->discount ?? 0) > 0)
            <tr>
                <td>Discount{{ $order->promo_code ? ' (' . $order->promo_code . ')' : '' }}</td>
                <td class="text-right">-Rs {{ number_format($order->discount, 0) }}</td>
            </tr>
            @endif
            <tr class="total-row">
                <td><strong>Total</strong></td>
                <td class="text-right"><strong>Rs {{ number_format($order->total, 0) }}</strong></td>
            </tr>
        </table>
    </div>

    <div class="card">
        <h4>Billing Address</h4>
        <div class="row">
            <span class="label">Full Name:</span>
            <span class="value">{{ $order->billing_full_name ?: trim(($order->billing_first_name ?? '') . ' ' . ($order->billing_last_name ?? '')) ?: ($order->full_name ?: trim($order->first_name . ' ' . $order->last_name)) }}</span>
        </div>
        <div class="row">
            <span class="label">Email Address:</span>
            <span class="value">{{ $order->billing_email ?: $order->email }}</span>
        </div>
        <div class="row">
            <span class="label">Phone:</span>
            <span class="value">{{ $order->billing_phone ?: $order->phone }}</span>
        </div>
        <div class="row">
            <span class="label">Full Address:</span>
            <span class="value">{{ $order->billing_address ?: $order->address }}</span>
        </div>
        <div class="row">
            <span class="label">Nearest Landmark:</span>
            <span class="value">{{ $order->billing_apartment ?: $order->apartment }}</span>
        </div>
        <div class="row">
            <span class="label">Company Name:</span>
            <span class="value">{{ $order->billing_company_name ?: '-' }}</span>
        </div>
        <div class="row">
            <span class="label">PAN / VAT:</span>
            <span class="value">{{ $order->billing_pan_vat ?: '-' }}</span>
        </div>
    </div>

    <div class="card">
        <h4>Shipping Address</h4>
        <div class="row">
            <span class="label">Full Name:</span>
            <span class="value">{{ $order->full_name ?: trim($order->first_name . ' ' . $order->last_name) }}</span>
        </div>
        <div class="row">
            <span class="label">Phone:</span>
            <span class="value">{{ $order->phone }}</span>
        </div>
        <div class="row">
            <span class="label">Full Address:</span>
            <span class="value">{{ $order->address }}</span>
        </div>
        <div class="row">
            <span class="label">Nearest Landmark:</span>
            <span class="value">{{ $order->apartment }}</span>
        </div>
    </div>

    <div class="footer">
        <p>Thank you for shopping with Lux Sofa!</p>
    </div>
    </div>
</body>
</html>
