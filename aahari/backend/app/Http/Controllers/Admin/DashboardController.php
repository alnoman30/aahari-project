<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\Reservation;
use App\Models\User;

class DashboardController extends Controller
{
    public function stats()
    {
        $from = now()->subDays(6)->startOfDay();
        $recentSales = Order::withoutEagerLoads()
            ->where('status', '!=', 'cancelled')
            ->where('created_at', '>=', $from)
            ->get(['total', 'created_at'])
            ->groupBy(fn ($order) => $order->created_at->toDateString());

        $days = [];
        for ($i = 0; $i < 7; $i++) {
            $date = $from->copy()->addDays($i)->toDateString();
            $days[] = ['date' => $date, 'total' => round((float) ($recentSales->get($date)?->sum('total') ?? 0), 2)];
        }

        return [
            'total_orders' => Order::count(),
            'pending_orders' => Order::where('status', 'pending')->count(),
            'revenue' => round((float) Order::where('status', '!=', 'cancelled')->sum('total'), 2),
            'customers' => User::where('role', 'customer')->count(),
            'products' => Product::count(),
            'pending_reservations' => Reservation::where('status', 'pending')->count(),
            'sales_by_day' => $days,
            'recent_orders' => Order::latest('id')->limit(6)->get(),
        ];
    }
}
