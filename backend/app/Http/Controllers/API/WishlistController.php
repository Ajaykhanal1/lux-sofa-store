<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Wishlist;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $wishlists = Wishlist::with('product')
            ->where('user_id', $user->id)
            ->get()
            ->pluck('product')
            ->filter();

        return response()->json($wishlists);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $request->validate([
            'product_id' => 'required|exists:products,id'
        ]);

        $wishlist = Wishlist::firstOrCreate([
            'user_id' => $user->id,
            'product_id' => $request->product_id,
        ]);

        $status = $wishlist->wasRecentlyCreated ? 201 : 200;
        $message = $wishlist->wasRecentlyCreated ? 'Added to wishlist' : 'Product already in wishlist';

        return response()->json(['message' => $message, 'wishlist' => $wishlist->load('product')], $status);
    }

    public function destroy(Request $request, $productId)
    {
        $user = $request->user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $deleted = Wishlist::where('user_id', $user->id)
            ->where('product_id', $productId)
            ->delete();

        if ($deleted) {
            return response()->json(['message' => 'Removed from wishlist'], 200);
        }

        return response()->json(['error' => 'Product not in wishlist'], 404);
    }

    public function check(Request $request, $productId)
    {
        $user = $request->user();
        
        if (!$user) {
            return response()->json(['in_wishlist' => false]);
        }

        $exists = Wishlist::where('user_id', $user->id)
            ->where('product_id', $productId)
            ->exists();

        return response()->json(['in_wishlist' => $exists]);
    }
}
