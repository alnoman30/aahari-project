<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function update(Request $request)
    {
        $data = $request->validate(
            ['site_name' => 'sometimes|required|string|max:100']
            + array_fill_keys(Setting::KEYS, 'sometimes|nullable|string|max:5000')
        );

        foreach ($data as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value ?? '']);
        }

        return Setting::forSite();
    }
}
