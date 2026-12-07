<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class UploadController extends Controller
{
    // Saves a picture and answers with its public link.
    // With Cloudinary keys in .env the picture goes there (it survives redeploys);
    // without them it is kept on this server's own disk.
    public function store(Request $request)
    {
        $request->validate(['image' => 'required|image|max:5120'], [
            'image.max' => 'The picture must be smaller than 5 MB.',
        ]);
        $file = $request->file('image');

        $cloud = config('services.cloudinary');
        if ($cloud['cloud_name'] && $cloud['api_key'] && $cloud['api_secret']) {
            $params = ['folder' => 'aahari', 'timestamp' => time()];
            $signature = sha1(urldecode(http_build_query($params)).$cloud['api_secret']);

            $response = Http::timeout(60)
                ->attach('file', fopen($file->getRealPath(), 'r'), $file->getClientOriginalName())
                ->post("https://api.cloudinary.com/v1_1/{$cloud['cloud_name']}/image/upload", $params + [
                    'api_key' => $cloud['api_key'],
                    'signature' => $signature,
                ]);

            if (! $response->successful() || ! $response->json('secure_url')) {
                throw ValidationException::withMessages(['image' => 'The picture could not be uploaded. Please check the Cloudinary keys.']);
            }

            return ['url' => $response->json('secure_url')];
        }

        $path = $file->store('uploads', 'public');

        return ['url' => rtrim(config('app.url'), '/').'/storage/'.$path];
    }
}
