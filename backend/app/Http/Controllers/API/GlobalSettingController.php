<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\GlobalSetting;
use Illuminate\Http\Request;

class GlobalSettingController extends Controller
{
    public function index()
    {
        $settings = GlobalSetting::all();
        $grouped = $settings->groupBy('group')->map(function ($items) {
            return $items->pluck('setting_value', 'setting_key');
        });
        return response()->json($grouped);
    }

    public function update(Request $request, $group)
    {
        $request->validate([
            'settings' => 'required|array',
        ]);
        
        // Delete old settings for this group
        GlobalSetting::where('group', $group)->delete();
        
        // Insert new settings
        foreach ($request->settings as $key => $value) {
            GlobalSetting::create([
                'setting_key' => $key,
                'setting_value' => $value,
                'group' => $group,
            ]);
        }
        
        return response()->json(['message' => 'Settings updated successfully']);
    }

    public function show($group)
    {
        $settings = GlobalSetting::where('group', $group)->get();
        return response()->json($settings->pluck('setting_value', 'setting_key'));
    }
}
