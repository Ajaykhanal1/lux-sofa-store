<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminOnly
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        if (!in_array($user->role, ['super_admin', 'staff'], true)) {
            return response()->json(['error' => 'Forbidden'], 403);
        }

        // Staff can do everything except delete (and the POST-based bulk destroy).
        // The flash-sale endpoint rewrites the whole table, so it counts as a delete.
        $destructive = $request->isMethod('DELETE')
            || $request->is('api/admin/products/bulk-destroy')
            || $request->is('api/admin/flash-sale');

        if ($user->role !== 'super_admin' && $destructive) {
            return response()->json(['error' => 'Staff cannot delete items'], 403);
        }

        return $next($request);
    }
}
