<?php

$origins = array_filter(array_map('trim', explode(',', (string) env('CORS_ALLOWED_ORIGINS', ''))));

return [
    'paths' => ['api/*'],
    // Explicit allowlist from CORS_ALLOWED_ORIGINS. A wildcard origin combined
    // with credentials would let any site read authenticated API responses,
    // so local dev falls back to localhost/LAN patterns instead of '*'.
    'allowed_origins' => $origins,
    'allowed_origin_patterns' => env('APP_ENV') === 'local' && empty($origins)
        ? [
            '#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#',
            '#^https?://(\d{1,3}\.){3}\d{1,3}(:\d+)?$#',
        ]
        : [],
    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 86400,
    'supports_credentials' => true,
];
