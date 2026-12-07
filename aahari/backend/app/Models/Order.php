<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    public const STATUSES = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

    protected $fillable = [
        'order_number', 'user_id', 'customer_name', 'phone', 'address', 'note',
        'subtotal', 'discount', 'coupon_code', 'charge_lines', 'charges_total', 'total',
        'payment_method', 'payment_status', 'transaction_id', 'status', 'delivery_man_id', 'location_note',
    ];

    // Every order is sent to the website with its items and rider.
    protected $with = ['items', 'deliveryMan:id,name,phone'];

    protected function casts(): array
    {
        return [
            'subtotal' => 'float',
            'discount' => 'float',
            'charges_total' => 'float',
            'total' => 'float',
            'charge_lines' => 'array',
        ];
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function deliveryMan()
    {
        return $this->belongsTo(User::class, 'delivery_man_id');
    }

    public static function newNumber(): string
    {
        do {
            $number = 'ORD-'.random_int(100000, 999999);
        } while (static::where('order_number', $number)->exists());

        return $number;
    }
}
