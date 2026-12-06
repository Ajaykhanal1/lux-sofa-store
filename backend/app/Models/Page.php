<?php

namespace App\Models;

use App\Models\Concerns\ResolvesMediaUrls;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Page extends Model
{
    use ResolvesMediaUrls;

    protected array $mediaUrlAttributes = ['featured_image', 'banner_image', 'seo_og_image'];

    protected $fillable = [
        'title',
        'slug',
        'content',
        'status',
        'template',
        'menu_order',
        'use_breadcrumb',
        'banner_heading',
        'banner_image',
        'seo_title',
        'seo_description',
        'seo_keywords',
        'seo_canonical',
        'seo_og_title',
        'seo_og_description',
        'seo_og_image',
        'seo_robots',
    ];

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($page) {
            if (!$page->slug) {
                $page->slug = Str::slug($page->title);
            }
        });
    }
}
