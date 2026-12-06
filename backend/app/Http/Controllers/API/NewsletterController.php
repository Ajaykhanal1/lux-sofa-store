<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\Request;

class NewsletterController extends Controller
{
    public function store(Request $request)
    {
        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
        ]);

        $validated = $request->validate([
            'email' => 'required|email|max:200|unique:newsletter_subscribers,email',
        ]);

        NewsletterSubscriber::create($validated);

        return response()->json(['message' => 'You are on the list.'], 201);
    }
}
