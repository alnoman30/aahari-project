<?php

namespace App\Http\Controllers;

use App\Models\Banner;
use App\Models\Category;
use App\Models\Charge;
use App\Models\Chef;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\Review;
use App\Models\Setting;
use Illuminate\Http\Request;

// Everything a visitor can read without logging in.
class CatalogController extends Controller
{
    public function settings()
    {
        return Setting::forSite();
    }

    public function banners()
    {
        return Banner::where('is_active', true)->orderBy('id')->get();
    }

    public function categories()
    {
        return Category::orderBy('id')->get();
    }

    public function chefs()
    {
        return Chef::orderBy('id')->get();
    }

    public function charges()
    {
        return Charge::where('is_active', true)->orderBy('id')->get();
    }

    public function products(Request $request)
    {
        $query = Product::forSite()->where('is_available', true);

        if ($request->filled('category')) {
            $query->where('category_id', (int) $request->query('category'));
        }
        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }
        if ($request->filled('search')) {
            $term = '%'.mb_strtolower($request->query('search')).'%';
            $query->where(fn ($q) => $q->whereRaw('LOWER(name) LIKE ?', [$term])->orWhereRaw('LOWER(description) LIKE ?', [$term]));
        }

        $products = $query->latest()->orderByDesc('id')->get();

        $products = match ($request->query('sort')) {
            'price_asc' => $products->sortBy(fn (Product $p) => $p->unitPrice()),
            'price_desc' => $products->sortByDesc(fn (Product $p) => $p->unitPrice()),
            'rating' => $products->sortByDesc(fn (Product $p) => [$p->rating_avg, $p->rating_count]),
            default => $products,
        };

        if ($request->filled('limit')) {
            $products = $products->take((int) $request->query('limit'));
        }

        return $products->values();
    }

    public function product(int $id)
    {
        $product = Product::forSite()->findOrFail($id);
        $product->setRelation('reviews', $product->reviews()->with('user:id,name')->latest('updated_at')->get());

        return $product;
    }

    public function review(Request $request, int $id)
    {
        $product = Product::findOrFail($id);
        $data = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:2000',
        ], ['rating.*' => 'Please choose a rating.']);

        // One review per customer per dish; sending again updates it.
        Review::updateOrCreate(
            ['product_id' => $product->id, 'user_id' => $request->user()->id],
            ['rating' => $data['rating'], 'comment' => $data['comment'] ?? null],
        );

        return ['message' => 'Thanks for your review.'];
    }

    public function applyCoupon(Request $request)
    {
        $data = $request->validate(['code' => 'required|string', 'subtotal' => 'required|numeric|min:0']);

        return Coupon::findUsable($data['code'], (float) $data['subtotal'])->only(['code', 'type', 'value', 'min_order']);
    }
}
