<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        return Order::when($request->filled('status'), fn ($q) => $q->where('status', $request->query('status')))
            ->latest('id')
            ->limit(500)
            ->get();
    }

    public function show(int $id)
    {
        return Order::findOrFail($id);
    }

    public function update(Request $request, int $id)
    {
        $order = Order::findOrFail($id);
        $data = $request->validate([
            'status' => ['sometimes', Rule::in(Order::STATUSES)],
            'payment_status' => 'sometimes|in:paid,unpaid',
            'delivery_man_id' => ['sometimes', 'nullable', Rule::exists('users', 'id')->where('role', 'delivery')],
            'location_note' => 'sometimes|nullable|string|max:255',
        ]);

        $order->fill($data);
        // Cash is collected at the door, so a delivered order counts as paid.
        if ($order->status === 'delivered') {
            $order->payment_status = 'paid';
        }
        $order->save();

        return Order::find($order->id);
    }
}
