<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Models\Category;
use App\Models\Charge;
use App\Models\Chef;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

// One controller for every simple admin list (dishes, categories, coupons…).
// The {resource} part of the address picks the model and its validation rules.
class ResourceController extends Controller
{
    protected function config(string $resource, ?int $id = null): array
    {
        $image = 'nullable|string|max:2048';

        $all = [
            'products' => [Product::class, [
                'name' => 'required|string|max:255',
                'category_id' => 'required|integer|exists:categories,id',
                'price' => 'required|numeric|min:0',
                'discount_price' => 'nullable|numeric|min:0|lt:price',
                'description' => 'nullable|string|max:5000',
                'image' => $image,
                'is_featured' => 'boolean',
                'is_available' => 'boolean',
            ]],
            'categories' => [Category::class, [
                'name' => 'required|string|max:255',
                'image' => $image,
            ]],
            'chefs' => [Chef::class, [
                'name' => 'required|string|max:255',
                'designation' => 'required|string|max:255',
                'bio' => 'nullable|string|max:1000',
                'image' => $image,
            ]],
            'coupons' => [Coupon::class, [
                'code' => ['required', 'string', 'max:50', Rule::unique('coupons', 'code')->ignore($id)],
                'type' => 'required|in:percent,fixed',
                'value' => 'required|numeric|min:0',
                'min_order' => 'nullable|numeric|min:0',
                'expires_at' => 'nullable|date',
                'is_active' => 'boolean',
            ]],
            'charges' => [Charge::class, [
                'name' => 'required|string|max:255',
                'type' => 'required|in:fixed,percent',
                'amount' => 'required|numeric|min:0',
                'is_active' => 'boolean',
            ]],
            'banners' => [Banner::class, [
                'title' => 'required|string|max:255',
                'subtitle' => 'nullable|string|max:1000',
                'image' => $image,
                'button_text' => 'nullable|string|max:60',
                'button_link' => 'nullable|string|max:255',
                'is_active' => 'boolean',
            ]],
            'users' => [User::class, [
                'name' => 'required|string|max:255',
                'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($id)],
                'phone' => 'nullable|string|max:30',
                'address' => 'nullable|string|max:1000',
                'role' => 'required|in:customer,admin,delivery',
                'password' => 'required|string|min:6|max:255',
            ]],
        ];

        abort_unless(isset($all[$resource]), 404);

        return $all[$resource];
    }

    public function index(Request $request, string $resource)
    {
        [$model] = $this->config($resource);
        $query = $model::query()->latest('id');

        if ($resource === 'products') {
            $query->forSite();
        }
        if ($resource === 'users' && $request->filled('role')) {
            $role = $request->query('role');
            $role === 'staff' ? $query->whereIn('role', ['admin', 'delivery']) : $query->where('role', $role);
        }

        return $query->limit(1000)->get();
    }

    public function store(Request $request, string $resource)
    {
        [$model, $rules] = $this->config($resource);
        $row = $model::create($this->clean($request->validate($rules), $resource));

        return response()->json($this->fresh($row, $resource), 201);
    }

    public function update(Request $request, string $resource, int $id)
    {
        [$model, $rules] = $this->config($resource, $id);
        $row = $model::findOrFail($id);

        // When editing, only the fields that were sent are checked and changed.
        $rules = array_map(fn ($rule) => array_merge(['sometimes'], is_array($rule) ? $rule : explode('|', $rule)), $rules);
        if ($resource === 'users') {
            $rules['password'] = 'nullable|string|min:6|max:255';
        }

        $data = $this->clean($request->validate($rules), $resource);
        if ($resource === 'users' && empty($data['password'])) {
            unset($data['password']);
        }
        if ($resource === 'users' && $row->id === $request->user()->id && ($data['role'] ?? 'admin') !== 'admin') {
            throw ValidationException::withMessages(['role' => 'You cannot remove your own admin access.']);
        }
        $row->update($data);

        return $this->fresh($row, $resource);
    }

    public function destroy(Request $request, string $resource, int $id)
    {
        [$model] = $this->config($resource);
        $row = $model::findOrFail($id);

        if ($resource === 'users' && $row->id === $request->user()->id) {
            throw ValidationException::withMessages(['id' => 'You cannot delete your own account.']);
        }
        $row->delete();

        return ['message' => 'Deleted'];
    }

    protected function clean(array $data, string $resource): array
    {
        if ($resource === 'coupons') {
            if (isset($data['code'])) {
                $data['code'] = strtoupper(trim($data['code']));
            }
            if (array_key_exists('min_order', $data)) {
                $data['min_order'] = $data['min_order'] ?? 0;
            }
        }

        return $data;
    }

    protected function fresh($row, string $resource)
    {
        return $resource === 'products' ? Product::forSite()->find($row->id) : $row->fresh();
    }
}
