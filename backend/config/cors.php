<?php

return [
    'paths' => ['api/*'],
    'allowed_methods' => ['*'],
    'allowed_origins' => array_filter([
        env('FRONTEND_URL', 'https://akcakent.com'),
        env('FRONTEND_WWW_URL', 'https://www.akcakent.com'),
        env('FRONTEND_LOCAL_URL', 'http://localhost:3000'),
    ]),
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['Content-Type', 'Accept', 'Origin'],
    'exposed_headers' => [],
    'max_age' => 3600,
    'supports_credentials' => false,
];
