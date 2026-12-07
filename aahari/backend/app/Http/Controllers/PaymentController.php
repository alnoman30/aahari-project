<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\SslCommerz;
use Illuminate\Http\Request;

// SSLCommerz sends the customer (and a background notice) back to these addresses.
class PaymentController extends Controller
{
    public function success(Request $request)
    {
        $order = $this->settle($request);

        return redirect()->away($this->site($order && $order->payment_status === 'paid'
            ? "/order-success/{$order->id}"
            : ($order ? "/orders/{$order->id}" : '/orders')));
    }

    // Background notice from SSLCommerz; covers customers who close the tab early.
    public function ipn(Request $request)
    {
        $this->settle($request);

        return ['received' => true];
    }

    public function failed(Request $request)
    {
        $order = Order::where('order_number', $request->input('tran_id'))->first();
        if ($order && $order->payment_status !== 'paid' && $order->status === 'pending') {
            $order->update(['status' => 'cancelled']);
        }

        return redirect()->away($this->site($order ? "/orders/{$order->id}" : '/orders'));
    }

    protected function settle(Request $request): ?Order
    {
        $order = Order::where('order_number', $request->input('tran_id'))->first();

        if ($order && $order->payment_status !== 'paid' && SslCommerz::confirm($order, $request->input('val_id'))) {
            $order->update([
                'payment_status' => 'paid',
                'transaction_id' => $request->input('bank_tran_id') ?: $request->input('val_id'),
            ]);
        }

        return $order;
    }

    protected function site(string $path): string
    {
        return rtrim(config('app.frontend_url'), '/').$path;
    }
}
