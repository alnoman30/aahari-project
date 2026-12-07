<?php

namespace App\Http\Controllers;

use App\Models\Charge;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\Product;
use App\Services\Pricing;
use App\Services\SslCommerz;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        return Order::where('user_id', $request->user()->id)->latest('id')->get();
    }

    public function show(Request $request, int $id)
    {
        return Order::where('user_id', $request->user()->id)->findOrFail($id);
    }

    // Public: anyone holding the order number can follow its progress.
    public function track(string $number)
    {
        $order = Order::whereRaw('LOWER(order_number) = ?', [mb_strtolower(trim($number))])->first();
        abort_unless($order, 404, 'No order found with this number.');

        return $order->only(['order_number', 'status', 'total', 'payment_method', 'payment_status', 'items', 'location_note', 'created_at'])
            + ['delivery_man' => $order->deliveryMan];
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'customer_name' => 'required|string|max:255',
            'phone' => 'required|string|max:30',
            'address' => 'required|string|max:1000',
            'note' => 'nullable|string|max:1000',
            'payment_method' => 'required|in:cod,bkash,card',
            'coupon_code' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer',
            'items.*.quantity' => 'required|integer|min:1|max:99',
        ], ['items.required' => 'Your cart is empty.']);

        $online = $data['payment_method'] !== 'cod';
        if ($online && ! SslCommerz::enabled()) {
            throw ValidationException::withMessages(['payment_method' => 'Online payment is not set up yet. Please choose cash on delivery.']);
        }

        // Prices always come from the database, never from the browser.
        $products = Product::whereIn('id', collect($data['items'])->pluck('product_id'))->get()->keyBy('id');
        $items = [];
        foreach ($data['items'] as $line) {
            $product = $products->get($line['product_id']);
            if (! $product || ! $product->is_available) {
                throw ValidationException::withMessages(['items' => 'One of the dishes in your cart is no longer available.']);
            }
            $items[] = [
                'product_id' => $product->id,
                'name' => $product->name,
                'price' => $product->unitPrice(),
                'quantity' => (int) $line['quantity'],
                'image' => $product->image,
            ];
        }

        $subtotal = array_sum(array_map(fn ($i) => $i['price'] * $i['quantity'], $items));
        $coupon = ! empty($data['coupon_code']) ? Coupon::findUsable($data['coupon_code'], $subtotal) : null;
        $totals = Pricing::totals($items, Charge::where('is_active', true)->orderBy('id')->get(), $coupon);

        $order = DB::transaction(function () use ($request, $data, $items, $totals, $coupon) {
            $order = Order::create([
                'order_number' => Order::newNumber(),
                'user_id' => $request->user()->id,
                'customer_name' => $data['customer_name'],
                'phone' => $data['phone'],
                'address' => $data['address'],
                'note' => $data['note'] ?? null,
                'subtotal' => $totals['subtotal'],
                'discount' => $totals['discount'],
                'coupon_code' => $totals['discount'] > 0 ? $coupon?->code : null,
                'charge_lines' => $totals['lines'],
                'charges_total' => $totals['charges_total'],
                'total' => $totals['total'],
                'payment_method' => $data['payment_method'],
                'payment_status' => 'unpaid',
                'status' => 'pending',
            ]);
            $order->items()->createMany($items);

            return $order;
        });

        $order = Order::find($order->id);
        $response = $order->toArray();

        if ($online) {
            $url = SslCommerz::start($order, $request->user()->email);
            if (! $url) {
                $order->update(['status' => 'cancelled']);
                throw ValidationException::withMessages(['payment_method' => 'We could not reach the payment gateway. Please try again or choose cash on delivery.']);
            }
            $response['payment_url'] = $url;
        }

        return response()->json($response, 201);
    }

    public function cancel(Request $request, int $id)
    {
        $order = Order::where('user_id', $request->user()->id)->findOrFail($id);
        if ($order->status !== 'pending') {
            throw ValidationException::withMessages(['status' => 'This order is already being prepared and cannot be cancelled.']);
        }
        $order->update(['status' => 'cancelled']);

        return $order;
    }
}
