<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    public $timestamps = false;

    public $incrementing = false;

    protected $primaryKey = 'key';

    protected $keyType = 'string';

    protected $fillable = ['key', 'value'];

    // Website details an admin may edit from Admin > Settings.
    public const KEYS = [
        'site_name', 'tagline', 'about_title', 'about_text', 'about_image', 'reserve_image',
        'phone', 'email', 'address', 'opening_hours', 'facebook', 'instagram',
    ];

    // All settings as one key => value list, plus what the server itself knows.
    public static function forSite(): array
    {
        return static::pluck('value', 'key')->all() + [
            'online_payment' => (bool) config('services.sslcommerz.store_id'),
        ];
    }
}
