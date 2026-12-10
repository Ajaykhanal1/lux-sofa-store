<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PageController extends Controller
{
    public function index()
    {
        return Page::orderBy('created_at', 'desc')->get();
    }

    public function publicIndex()
    {
        return Page::where('status', 'published')
            ->orderBy('title')
            ->get(['title', 'slug']);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|unique:pages,slug',
            'content' => 'nullable|string',
            'status' => 'required|in:draft,published',
            'use_breadcrumb' => 'nullable|boolean',
            'banner_heading' => 'nullable|string|max:255',
            'banner_image' => 'nullable|string',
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

        $page = Page::create($data);
        return response()->json($page, 201);
    }

    public function show($slug)
    {
        $page = Page::where('slug', $slug)->first();
        if (!$page) {
            $page = Page::find($slug);
        }
        if (!$page) {
            return response()->json(['error' => 'Resource not found.'], 404);
        }
        return response()->json($page);
    }

    public function showPublicBySlug($slug)
    {
        $page = Page::where('slug', $slug)->where('status', 'published')->firstOrFail();
        return response()->json($page);
    }

    public function updateBySlug(Request $request, $slug)
    {
        $page = Page::where('slug', $slug)->firstOrFail();

        $data = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|unique:pages,slug,' . $page->id,
            'content' => 'nullable|string',
            'status' => 'required|in:draft,published',
            'use_breadcrumb' => 'nullable|boolean',
            'banner_heading' => 'nullable|string|max:255',
            'banner_image' => 'nullable|string',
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

        $page->update($data);
        return response()->json($page);
    }

    public function destroy($slug)
    {
        $page = Page::where('slug', $slug)->first() ?? Page::findOrFail($slug);
        $page->delete();
        return response()->json(['message' => 'Page deleted successfully']);
    }
}
