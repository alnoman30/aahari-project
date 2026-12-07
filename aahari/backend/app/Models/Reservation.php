<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reservation extends Model
{
    protected $fillable = ['user_id', 'name', 'email', 'phone', 'date', 'time', 'guests', 'message', 'status'];

    protected function casts(): array
    {
        return ['date' => 'date:Y-m-d', 'guests' => 'integer'];
    }
}
