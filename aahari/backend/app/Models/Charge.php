<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Charge extends Model
{
    protected $fillable = ['name', 'type', 'amount', 'is_active'];

    protected function casts(): array
    {
        return ['amount' => 'float', 'is_active' => 'boolean'];
    }
}
