<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Facades\Http;

// Online payment through SSLCommerz (cards, bKash, Nagad and more on one page).
// It switches on by itself once SSLCZ_STORE_ID and SSLCZ_STORE_PASSWORD are set.
class SslCommerz
{
    public static function enabled(): bool
    {
        return (bool) config('services.sslcommerz.store_id');
    }

    protected static function host(): string
    {
        return config('services.sslcommerz.sandbox')
            ? 'https://sandbox.sslcommerz.com'
            : 'https://securepay.sslcommerz.com';
    }

    // Opens a payment session and returns the page the customer must be sent to.
    public static function start(Order $order, string $email): ?string
    {
        $callback = fn (string $result) => url("/api/payment/{$result}");

        $response = Http::asForm()->timeout(25)->post(static::host().'/gwprocess/v4/api.php', [
            'store_id' => config('services.sslcommerz.store_id'),
            'store_passwd' => config('services.sslcommerz.store_password'),
            'total_amount' => number_format($order->total, 2, '.', ''),
            'currency' => 'BDT',
            'tran_id' => $order->order_number,
            'success_url' => $callback('success'),
            'fail_url' => $callback('fail'),
            'cancel_url' => $callback('cancel'),
            'ipn_url' => $callback('ipn'),
            'multi_card_name' => $order->payment_method === 'bkash' ? 'bkash' : '',
            'cus_name' => $order->customer_name,
            'cus_email' => $email,
            'cus_phone' => $order->phone,
            'cus_add1' => $order->address,
            'cus_city' => 'Dhaka',
            'cus_country' => 'Bangladesh',
            'shipping_method' => 'NO',
            'product_name' => 'Food order '.$order->order_number,
            'product_category' => 'Food',
            'product_profile' => 'general',
        ]);

        return $response->json('status') === 'SUCCESS' ? $response->json('GatewayPageURL') : null;
    }

    // Asks SSLCommerz whether a payment really went through for this order.
    public static function confirm(Order $order, ?string $validationId): bool
    {
        if (! $validationId) {
            return false;
        }

        $response = Http::timeout(25)->get(static::host().'/validator/api/validationserverAPI.php', [
            'val_id' => $validationId,
            'store_id' => config('services.sslcommerz.store_id'),
            'store_passwd' => config('services.sslcommerz.store_password'),
            'format' => 'json',
        ]);

        return in_array($response->json('status'), ['VALID', 'VALIDATED'], true)
            && $response->json('tran_id') === $order->order_number
            && abs((float) $response->json('amount') - $order->total) < 1;
    }
}
