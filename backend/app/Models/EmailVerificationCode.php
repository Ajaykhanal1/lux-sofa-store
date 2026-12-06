<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;

class EmailVerificationCode extends Model
{
    protected $fillable = [
        'email',
        'code',
        'expires_at',
        'verified_at',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'verified_at' => 'datetime',
    ];

    public static function generateCode(string $email): string
    {
        $code = sprintf('%06d', random_int(0, 999999));

        self::updateOrCreate(
            ['email' => $email],
            [
                'code' => Hash::make($code),
                'expires_at' => now()->addMinutes(10),
                'verified_at' => null,
            ]
        );

        return $code;
    }

    public static function verifyCode(string $email, string $code): bool
    {
        $now = now();

        $candidates = self::where('email', $email)
            ->where('expires_at', '>', $now)
            ->whereNull('verified_at')
            ->get();

        foreach ($candidates as $verification) {
            if (Hash::check($code, $verification->code)) {
                $verification->update(['verified_at' => $now]);
                self::where('email', $email)
                    ->where('id', '!=', $verification->id)
                    ->whereNull('verified_at')
                    ->update(['verified_at' => $now]);
                return true;
            }
        }

        return false;
    }

    public static function isVerified(string $email): bool
    {
        return self::where('email', $email)
            ->whereNotNull('verified_at')
            ->where('expires_at', '>', now())
            ->exists();
    }
}
