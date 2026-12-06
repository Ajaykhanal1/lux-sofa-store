<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Attribute;
use App\Models\AttributeValue;
use Illuminate\Http\Request;

class AttributeController extends Controller
{
    /** ponytail: the store keeps one specification only - color. Everything else was removed. */
    private const COLOR = 'Color';

    public function index()
    {
        return Attribute::with('values')->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'nullable|string|max:255',
        ]);

        $attribute = Attribute::firstOrCreate(
            ['name' => self::COLOR],
            ['type' => 'swatches']
        );

        return $attribute->load('values');
    }

    public function update(Request $request, $id)
    {
        $attribute = Attribute::findOrFail($id);

        if (strcasecmp($attribute->name, self::COLOR) !== 0) {
            return response()->json(['message' => 'Only the color specification can be edited'], 422);
        }

        $validated = $request->validate([
            'values' => 'nullable|array',
            'values.*.value' => 'required|string|max:255',
            'values.*.color' => 'nullable|string|max:32',
        ]);

        $attribute->values()->delete();
        foreach ($validated['values'] ?? [] as $value) {
            AttributeValue::create([
                'attribute_id' => $attribute->id,
                'value' => $value['value'],
                'color' => $value['color'] ?? null,
            ]);
        }

        return $attribute->load('values');
    }

    public function destroy($id)
    {
        $attribute = Attribute::findOrFail($id);

        if (strcasecmp($attribute->name, self::COLOR) === 0) {
            return response()->json(['message' => 'The color specification cannot be deleted'], 422);
        }

        $attribute->values()->delete();
        $attribute->delete();

        return response()->json(['message' => 'Attribute deleted']);
    }
}
