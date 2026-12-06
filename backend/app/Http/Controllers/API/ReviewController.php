<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\Product;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ReviewController extends Controller
{
    public function publicIndex()
    {
        return Review::approved()
            ->with('product:id,name,slug')
            ->latest()
            ->limit(20)
            ->get()
            ->map(fn ($review) => [
                'id' => $review->id,
                'author_name' => $review->author_name,
                'rating' => $review->rating,
                'comment' => $review->comment,
                'is_verified_purchase' => $review->is_verified_purchase,
                'created_at' => $review->created_at,
                'product' => $review->product ? [
                    'name' => $review->product->name,
                    'slug' => $review->product->slug,
                ] : null,
            ]);
    }

    public function index(Request $request, $productId)
    {
        $product = Product::findOrFail($productId);

        $reviewsQuery = Review::where('product_id', $productId)
            ->where('status', 'approved')
            // Public endpoint: never expose the reviewer's email address.
            ->with('user:id,name');

        if ($rating = $request->query('rating')) {
            $reviewsQuery->where('rating', (int) $rating);
        }

        $perPage = (int) $request->query('per_page', 5);
        $perPage = max(1, min($perPage, 50));
        $reviews = $reviewsQuery->orderBy('created_at', 'desc')->paginate($perPage);

        $stats = Review::where('product_id', $productId)
            ->where('status', 'approved')
            ->selectRaw('AVG(rating) as average_rating, COUNT(*) as total_reviews')
            ->first();

        $ratingCounts = Review::where('product_id', $productId)
            ->where('status', 'approved')
            ->selectRaw('rating, COUNT(*) as count')
            ->groupBy('rating')
            ->pluck('count', 'rating')
            ->all();

        return response()->json([
            'reviews' => $reviews->items(),
            'pagination' => [
                'current_page' => $reviews->currentPage(),
                'last_page' => $reviews->lastPage(),
                'per_page' => $reviews->perPage(),
                'total' => $reviews->total(),
            ],
            'stats' => [
                'average_rating' => round($stats->average_rating ?? 0, 1),
                'total_reviews' => $stats->total_reviews ?? 0,
                'rating_counts' => $ratingCounts,
            ],
        ]);
    }

    public function store(Request $request, $productId)
    {
        $product = Product::findOrFail($productId);
        $user = auth('sanctum')->user();

        $validator = Validator::make($request->all(), [
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:2000',
            'author_name' => $user ? 'nullable|string|max:255' : 'required|string|max:255',
            'author_email' => $user ? 'nullable|email' : 'nullable|email',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors(), 'message' => 'Validation failed'], 422);
        }

        $isVerifiedPurchase = false;
        if ($user) {
            $isVerifiedPurchase = OrderItem::whereHas('order', function ($q) use ($user) {
                $q->where('user_id', $user->id)->where('status', '!=', 'cancelled');
            })
                ->where('product_id', $productId)
                ->exists();
        }

        $review = Review::create([
            'product_id' => $productId,
            'user_id' => $user?->id,
            'author_name' => $user?->name ?? $request->author_name,
            'author_email' => $user?->email ?? $request->author_email,
            'rating' => $request->rating,
            'comment' => $request->comment,
            'is_verified_purchase' => $isVerifiedPurchase,
            'status' => 'approved',
        ]);

        return response()->json([
            'message' => 'Review submitted successfully',
            'review' => $review->load('user:id,name,email'),
        ], 201);
    }

    public function userReviews(Request $request)
    {
        $user = $request->user();

        $reviews = Review::where('user_id', $user->id)
            ->with('product:id,name,image')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['reviews' => $reviews]);
    }

    public function adminIndex(Request $request)
    {
        $query = Review::with(['product:id,name,image', 'user:id,name,email']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $reviews = $query->orderBy('created_at', 'desc')->get();

        return response()->json(['reviews' => $reviews]);
    }

    public function adminCounts()
    {
        $counts = Review::selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

        return response()->json([
            'total' => array_sum($counts),
            'approved' => $counts['approved'] ?? 0,
            'rejected' => $counts['rejected'] ?? 0,
            'pending' => $counts['pending'] ?? 0,
        ]);
    }

    public function adminApprove($id)
    {
        $review = Review::findOrFail($id);
        $review->update(['status' => 'approved']);

        return response()->json(['message' => 'Review approved', 'review' => $review]);
    }

    public function adminReject($id)
    {
        $review = Review::findOrFail($id);
        $review->update(['status' => 'rejected']);

        return response()->json(['message' => 'Review rejected', 'review' => $review]);
    }

    public function adminDestroy($id)
    {
        $review = Review::findOrFail($id);
        $review->delete();

        return response()->json(['message' => 'Review deleted successfully']);
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();

        $review = Review::where('id', $id)
            ->where('user_id', $user->id)
            ->first();

        if (!$review) {
            return response()->json(['error' => 'Review not found'], 404);
        }

        $review->delete();

        return response()->json(['message' => 'Review deleted successfully']);
    }
}
