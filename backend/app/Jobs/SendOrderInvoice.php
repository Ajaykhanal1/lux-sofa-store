<?php

namespace App\Jobs;

use App\Mail\OrderInvoice;
use App\Models\Order;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendOrderInvoice implements ShouldQueue
{
    use Queueable;

    public function __construct(public Order $order) {}

    public function handle(): void
    {
        try {
            $this->order->loadMissing('items');

            $pdf = Pdf::loadView('invoices.order', ['order' => $this->order]);

            $invoicePath = storage_path('app/invoices/invoice-' . $this->order->order_number . '.pdf');
            if (!file_exists(dirname($invoicePath))) {
                mkdir(dirname($invoicePath), 0755, true);
            }
            file_put_contents($invoicePath, $pdf->output());

            Mail::to($this->order->email)->send(new OrderInvoice($this->order, $invoicePath));
        } catch (\Exception $e) {
            Log::error('Failed to send invoice email: ' . $e->getMessage());
        }
    }
}