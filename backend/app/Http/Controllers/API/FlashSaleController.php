<?php

namespace App\Http\Controllers\API;

use App\Models\FlashSale;

class FlashSaleController extends DealController
{
    protected string $model = FlashSale::class;

    protected string $label = 'Flash Sale';
}
