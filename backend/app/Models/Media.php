<?php

namespace App\Models;

use App\Models\Concerns\ResolvesMediaUrls;
use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    use ResolvesMediaUrls;

    protected array $mediaUrlAttributes = ['url', 'thumbnail'];

    protected $fillable = [
        'name',
        'file_name',
        'mime_type',
        'extension',
        'size',
        'url',
        'path',
        'thumbnail',
        'uploaded_by',
    ];

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}