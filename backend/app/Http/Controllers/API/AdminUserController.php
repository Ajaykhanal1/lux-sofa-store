<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AdminUserController extends Controller
{
    public function adminIndex(Request $request)
    {
        $admins = User::whereIn('role', ['super_admin', 'staff'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['admins' => $admins]);
    }

    public function adminStore(Request $request)
    {
        $current = $request->user();

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => 'required|string|in:super_admin,staff',
        ]);

        if ($data['role'] === 'super_admin' && $current->role !== 'super_admin') {
            throw ValidationException::withMessages([
                'role' => ['Only a super admin can create super admins'],
            ]);
        }

        $user = new User();
        $user->forceFill([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
            'email_verified_at' => now(),
        ])->save();

        return response()->json(['message' => 'Admin created successfully', 'admin' => $user], 201);
    }

    public function adminUpdate(Request $request, $id)
    {
        $current = $request->user();
        $admin = User::whereIn('role', ['super_admin', 'staff'])->findOrFail($id);

        if ($current->role !== 'super_admin' && $admin->role === 'super_admin') {
            return response()->json(['error' => 'Staff cannot edit super admin accounts'], 403);
        }

        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $id,
            'password' => 'sometimes|string|min:8|nullable',
            'role' => 'sometimes|string|in:super_admin,staff',
        ]);

        if (isset($data['role']) && $data['role'] === 'super_admin' && $current->role !== 'super_admin') {
            throw ValidationException::withMessages([
                'role' => ['Only a super admin can assign the super admin role'],
            ]);
        }

        // Staff must not be able to take over another admin account.
        if ($current->role !== 'super_admin' && $admin->id !== $current->id) {
            if (isset($data['password'])) {
                throw ValidationException::withMessages([
                    'password' => ['Only a super admin can reset another admin password'],
                ]);
            }
            if (isset($data['role'])) {
                throw ValidationException::withMessages([
                    'role' => ['Only a super admin can change another admin role'],
                ]);
            }
        }

        if ($admin->id === $current->id && isset($data['role']) && $data['role'] !== $admin->role) {
            throw ValidationException::withMessages([
                'role' => ['You cannot change your own role'],
            ]);
        }

        if (isset($data['password']) && !empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        // 'role' is not fillable, so it has to be set explicitly.
        $role = $data['role'] ?? null;
        unset($data['role']);

        $admin->fill($data);
        if ($role !== null) {
            $admin->role = $role;
        }
        $admin->save();

        return response()->json(['message' => 'Admin updated successfully', 'admin' => $admin]);
    }

    public function adminDestroy(Request $request, $id)
    {
        $current = $request->user();
        $admin = User::whereIn('role', ['super_admin', 'staff'])->findOrFail($id);

        if ($admin->id === $current->id) {
            return response()->json(['error' => 'You cannot delete your own account'], 422);
        }

        if ($admin->role === 'super_admin' && User::where('role', 'super_admin')->count() <= 1) {
            return response()->json(['error' => 'Cannot delete the last super admin'], 422);
        }

        $admin->delete();

        return response()->json(['message' => 'Admin deleted successfully']);
    }
}
