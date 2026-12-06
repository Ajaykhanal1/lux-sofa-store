<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BlogController extends Controller
{
    /** Cap the page size so a caller cannot ask for the whole table at once. */
    private function perPage(Request $request, int $default = 12): int
    {
        return max(1, min((int) $request->query('per_page', $default), 50));
    }

    // Public endpoints
    public function index(Request $request)
    {
        $query = Post::with(['author'])
            ->where('status', 'published')
            ->orderBy('published_at', 'desc');

        if ($request->category) {
            $query->where('category', $request->category);
        }

        if ($request->search) {
            foreach (preg_split('/\s+/', trim($request->search)) as $term) {
                if ($term === '') continue;
                $query->where(function ($q) use ($term) {
                    $q->where('title', 'like', "%{$term}%")
                        ->orWhere('content', 'like', "%{$term}%")
                        ->orWhere('excerpt', 'like', "%{$term}%")
                        ->orWhere('seo_keywords', 'like', "%{$term}%");
                });
            }
        }

        $posts = $query->paginate($this->perPage($request));
        return response()->json($posts);
    }

    public function show($slug)
    {
        $post = Post::with(['author'])
            ->where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        if (!request()->user() || !in_array(request()->user()->role, ['super_admin', 'staff'], true)) {
            $post->increment('views');
        }

        $related = Post::with(['author'])
            ->where('status', 'published')
            ->where('id', '!=', $post->id)
            ->limit(4)
            ->get();

        return response()->json([
            'post' => $post,
            'related' => $related,
        ]);
    }

    public function recent()
    {
        $posts = Post::with(['author'])
            ->where('status', 'published')
            ->orderBy('published_at', 'desc')
            ->limit(5)
            ->get();
        return response()->json($posts);
    }

    // Admin endpoints
    public function adminIndex(Request $request)
    {
        $query = Post::with(['author'])->orderBy('created_at', 'desc');

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->search) {
            $query->where('title', 'like', "%{$request->search}%");
        }

        return response()->json($query->paginate($this->perPage($request, 10)));
    }

    public function adminStore(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|unique:posts,slug',
            'excerpt' => 'nullable|string',
            'content' => 'required|string',
            'featured_image' => 'nullable|string',
            'category' => 'nullable|string|max:80',
            'status' => 'required|in:draft,published',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'seo_keywords' => 'nullable|string|max:255',
            'seo_canonical' => 'nullable|string',
            'seo_og_title' => 'nullable|string|max:255',
            'seo_og_description' => 'nullable|string|max:500',
            'seo_og_image' => 'nullable|string',
            'seo_robots' => 'nullable|string',
        ]);

        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['title']);
        }
        $data['author_id'] = auth()->id();

        $post = Post::create($data);
        return response()->json($post, 201);
    }

    public function adminShow($id)
    {
        $post = Post::with(['author'])->findOrFail($id);
        return response()->json($post);
    }

    public function adminUpdate(Request $request, $id)
    {
        $post = Post::findOrFail($id);

        $data = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|unique:posts,slug,' . $id,
            'excerpt' => 'nullable|string',
            'content' => 'required|string',
            'featured_image' => 'nullable|string',
            'category' => 'nullable|string|max:80',
            'status' => 'required|in:draft,published',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'seo_keywords' => 'nullable|string|max:255',
            'seo_canonical' => 'nullable|string',
            'seo_og_title' => 'nullable|string|max:255',
            'seo_og_description' => 'nullable|string|max:500',
            'seo_og_image' => 'nullable|string',
            'seo_robots' => 'nullable|string',
        ]);

        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['title']);
        }

        $post->update($data);
        return response()->json($post);
    }

    public function adminDestroy($id)
    {
        $post = Post::findOrFail($id);
        $post->delete();
        return response()->json(['message' => 'Post deleted successfully']);
    }
}
