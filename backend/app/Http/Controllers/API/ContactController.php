<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|min:2|max:120',
            'email' => 'required|email|max:200',
            'phone' => ['required', 'string', 'max:40', 'regex:/^(\+977[\s-]?)?9[6-9][0-9]{8}$/'],
            'subject' => 'required|string|in:order,product,warranty,delivery,other',
            'message' => 'required|string|min:5|max:4000',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors(), 'message' => 'Validation failed'], 422);
        }

        $message = ContactMessage::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'subject' => $request->subject,
            'message' => $request->message,
        ]);

        return response()->json(['message' => 'Message sent successfully', 'data' => $message], 201);
    }

    public function adminIndex(Request $request)
    {
        $query = ContactMessage::query();

        $subject = $request->query('subject');
        if ($subject) {
            $query->where('subject', $subject);
        }

        $messages = $query->orderBy('created_at', 'desc')->get();

        $counts = [
            'total' => ContactMessage::count(),
            'order' => ContactMessage::where('subject', 'order')->count(),
            'product' => ContactMessage::where('subject', 'product')->count(),
            'warranty' => ContactMessage::where('subject', 'warranty')->count(),
            'delivery' => ContactMessage::where('subject', 'delivery')->count(),
            'other' => ContactMessage::where('subject', 'other')->count(),
        ];

        return response()->json(['messages' => $messages, 'counts' => $counts]);
    }

    public function adminDestroy($id)
    {
        $message = ContactMessage::findOrFail($id);
        $message->delete();

        return response()->json(['message' => 'Message deleted successfully']);
    }
}
