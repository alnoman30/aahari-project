<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\ValidationException;

class Coupon extends Model
{
    protected $fillable = ['code', 'type', 'value', 'min_order', 'expires_at', 'is_active'];

    protected function casts(): array
    {
        return [
            'value' => 'float',
            'min_order' => 'float',
            'expires_at' => 'date:Y-m-d',
            'is_active' => 'boolean',
        ];
    }

    // Returns the coupon when it can be used on this subtotal, otherwise a 422 error.
    public static function findUsable(?string $code, float $subtotal): self
    {
        $coupon = static::whereRaw('LOWER(code) = ?', [mb_strtolower(trim((string) $code))])->first();

        $error = match (true) {
            ! $coupon || ! $coupon->is_active => 'This coupon code is not valid.',
            $coupon->expires_at && $coupon->expires_at->endOfDay()->isPast() => 'This coupon has expired.',
            $subtotal < $coupon->min_order => 'This coupon needs a minimum order of '.rtrim(rtrim(number_format($coupon->min_order, 2, '.', ''), '0'), '.').'.',
            default => null,
        };

        if ($error) {
            throw ValidationException::withMessages(['code' => $error]);
        }

        return $coupon;
    }
}
