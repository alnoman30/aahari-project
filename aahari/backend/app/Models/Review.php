<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    protected $fillable = ['product_id', 'user_id', 'rating', 'comment'];

    protected $appends = ['user_name'];

    protected $hidden = ['user', 'updated_at'];

    protected function casts(): array
    {
        return ['rating' => 'integer'];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function getUserNameAttribute(): string
    {
        return $this->user?->name ?? 'Customer';
    }
}
