<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = ['category_id', 'name', 'description', 'price', 'discount_price', 'image', 'is_featured', 'is_available'];

    protected function casts(): array
    {
        return [
            'price' => 'float',
            'discount_price' => 'float',
            'is_featured' => 'boolean',
            'is_available' => 'boolean',
            'rating_count' => 'integer',
        ];
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    // Loads the category plus rating_avg and rating_count, as the website expects.
    public function scopeForSite(Builder $query): Builder
    {
        return $query->with('category:id,name')
            ->withCount('reviews as rating_count')
            ->withAvg('reviews as rating_avg', 'rating');
    }

    protected function ratingAvg(): Attribute
    {
        return Attribute::get(fn ($value) => round((float) $value, 1));
    }

    // The price a customer actually pays for one unit.
    public function unitPrice(): float
    {
        return $this->discount_price > 0 ? (float) $this->discount_price : (float) $this->price;
    }
}
