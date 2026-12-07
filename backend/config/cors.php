<?php

// Which websites may call this API from a browser.
// Set CORS_ALLOWED_ORIGINS to your Vercel address (comma separated for several),
// or leave it as * to allow any site. Logins use tokens, not cookies, so * is safe.
return [
    'paths' => ['api/*'],
    'allowed_methods' => ['*'],
    'allowed_origins' => array_map('trim', explode(',', env('CORS_ALLOWED_ORIGINS', '*'))),
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 86400,
    'supports_credentials' => false,
];
