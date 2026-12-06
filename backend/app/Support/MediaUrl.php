<?php

namespace App\Support;

/**
 * Stored image URLs point at whatever host produced the row (or a host that is
 * gone). Whenever the file also exists in storage/app/public we serve that copy,
 * so a fresh clone shows the same images without depending on another server.
 */
class MediaUrl
{
    public static function resolve(?string $value): ?string
    {
        if (! $value) {
            return $value;
        }

        $path = self::localPath($value);

        if ($path === null || ! is_file(storage_path('app/public/' . $path))) {
            return $value;
        }

        return self::baseUrl() . '/storage/' . $path;
    }

    public static function baseUrl(): string
    {
        if (! app()->runningInConsole()) {
            return request()->getSchemeAndHttpHost();
        }

        return rtrim((string) config('app.url'), '/');
    }

    private static function localPath(string $value): ?string
    {
        if (preg_match('#^https?://#i', $value)) {
            $position = strpos($value, '/storage/');
            if ($position === false) {
                return null;
            }
            $path = substr($value, $position + strlen('/storage/'));
        } else {
            $path = ltrim($value, '/');
        }

        return str_starts_with($path, 'uploads/') ? $path : null;
    }
}
