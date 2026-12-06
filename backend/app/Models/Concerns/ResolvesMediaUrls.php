<?php

namespace App\Models\Concerns;

use App\Support\MediaUrl;

/**
 * Models list the columns that hold a media URL in $mediaUrlAttributes;
 * those are rewritten to the local copy on every API response.
 */
trait ResolvesMediaUrls
{
    public function attributesToArray(): array
    {
        $attributes = parent::attributesToArray();

        foreach ($this->mediaUrlAttributes ?? [] as $attribute) {
            if (isset($attributes[$attribute])) {
                $attributes[$attribute] = MediaUrl::resolve($attributes[$attribute]);
            }
        }

        return $attributes;
    }
}
