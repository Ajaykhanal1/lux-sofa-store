<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FrontendRevalidator
{
    public function revalidate(array $tags = [], array $paths = []): void
    {
        $frontendUrl = rtrim((string) env('FRONTEND_URL', ''), '/');
        $adminToken = (string) env('FRONTEND_ADMIN_TOKEN', '');

        if ($frontendUrl === '' || $adminToken === '') {
            return;
        }

        if (empty($tags) && empty($paths)) {
            return;
        }

        try {
            Http::timeout(3)->post("{$frontendUrl}/api/admin-revalidate", [
                'tags' => array_values(array_unique(array_filter($tags))),
                'paths' => array_values(array_unique(array_filter($paths))),
            ], [
                'x-admin-token' => $adminToken,
                'Accept' => 'application/json',
            ]);
        } catch (\Throwable $e) {
            Log::warning('Frontend revalidate failed: ' . $e->getMessage());
        }
    }
}