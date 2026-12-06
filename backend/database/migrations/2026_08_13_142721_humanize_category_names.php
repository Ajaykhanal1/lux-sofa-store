<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('categories')->orderBy('id')->chunkById(100, function ($rows) {
            foreach ($rows as $row) {
                $name = $this->humanize($row->name);
                if ($name !== $row->name) {
                    DB::table('categories')->where('id', $row->id)->update(['name' => $name]);
                }
            }
        });
    }

    public function down(): void
    {
        // No-op: humanizing names is one-way and lossy on intent.
    }

    private function humanize(string $name): string
    {
        $name = preg_replace('/([a-z])([A-Z0-9])/', '$1 $2', $name);
        $name = preg_replace('/([A-Z\d])([A-Z][a-z])/', '$1 $2', $name);
        return trim(preg_replace('/\s+/', ' ', $name));
    }
};
