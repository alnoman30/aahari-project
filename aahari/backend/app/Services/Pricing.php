<?php

namespace App\Services;

use App\Models\Coupon;

// Works out order totals. The website shows the same maths in src/utils/pricing.js,
// but the numbers saved on an order always come from here.
class Pricing
{
    /**
     * @param  array<int, array{price: float, quantity: int}>  $items
     * @param  iterable<\App\Models\Charge>  $charges  active charges only
     */
    public static function totals(array $items, iterable $charges, ?Coupon $coupon = null): array
    {
        $subtotal = 0;
        foreach ($items as $item) {
            $subtotal += $item['price'] * $item['quantity'];
        }

        $discount = 0;
        if ($coupon && $subtotal >= $coupon->min_order) {
            $discount = $coupon->type === 'percent' ? $subtotal * $coupon->value / 100 : $coupon->value;
        }
        $discount = min($discount, $subtotal);

        $lines = [];
        $chargesTotal = 0;
        foreach ($charges as $charge) {
            $amount = round($charge->type === 'percent' ? ($subtotal - $discount) * $charge->amount / 100 : $charge->amount, 2);
            $lines[] = ['name' => $charge->name, 'amount' => $amount];
            $chargesTotal += $amount;
        }

        return [
            'subtotal' => round($subtotal, 2),
            'discount' => round($discount, 2),
            'lines' => $lines,
            'charges_total' => round($chargesTotal, 2),
            'total' => round($subtotal - $discount + $chargesTotal, 2),
        ];
    }
}
