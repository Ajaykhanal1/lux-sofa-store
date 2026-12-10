<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\CartController;
use App\Http\Controllers\API\OrderController;
use App\Http\Controllers\API\GuestOrderController;
use App\Http\Controllers\API\CategoryController;
use App\Http\Controllers\API\AttributeController;
use App\Http\Controllers\API\WishlistController;
use App\Http\Controllers\API\ReviewController;
use App\Http\Controllers\API\MediaController;
use App\Http\Controllers\API\DashboardController;

use App\Http\Controllers\API\PageController;
use App\Http\Controllers\API\GlobalSettingController;
use App\Http\Controllers\API\BlogController;
use App\Http\Controllers\API\FlashSaleController;
use App\Http\Controllers\API\PromoCodeController;
use App\Http\Controllers\API\ContactController;
use App\Http\Controllers\API\NewsletterController;
use App\Http\Controllers\API\AdminUserController;

Route::middleware('throttle:5,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/admin/login', [AuthController::class, 'adminLogin']);
    Route::post('/contact', [ContactController::class, 'store']);
    Route::post('/newsletter', [NewsletterController::class, 'store']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/verify-otp', [AuthController::class, 'verifyOtp']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
    Route::post('/send-verification-code', [AuthController::class, 'sendVerificationCode']);
    Route::post('/verify-email', [AuthController::class, 'verifyEmail']);
});

Route::middleware('throttle:10,1')->group(function () {
    Route::post('/guest-orders', [GuestOrderController::class, 'store']);
});

Route::middleware('throttle:30,1')->group(function () {
    // PDF rendering is expensive; keep it out of reach of a brute-force loop.
    Route::get('/orders/{orderNumber}/invoice', [GuestOrderController::class, 'getInvoice']);
    Route::get('/orders/{orderNumber}/invoice/view', [GuestOrderController::class, 'viewInvoice']);
});

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/latest', [ProductController::class, 'latest']);
Route::get('/products/featured', [ProductController::class, 'featured']);
Route::get('/products/{slug}', [ProductController::class, 'showBySlugPublic']);
Route::get('/products/{slug}/related', [ProductController::class, 'relatedProducts']);

Route::get('/products/{productId}/reviews', [ReviewController::class, 'index']);
Route::middleware('throttle:5,1')->post('/products/{productId}/reviews', [ReviewController::class, 'store']);

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{id}/attributes', [CategoryController::class, 'attributes']);

Route::get('/attributes', [AttributeController::class, 'index']);
Route::get('/pages', [PageController::class, 'publicIndex']);
Route::get('/pages/{slug}', [PageController::class, 'showPublicBySlug']);

// Public Blog
Route::get('/blog', [BlogController::class, 'index']);
Route::get('/blog/recent', [BlogController::class, 'recent']);
Route::get('/blog/{slug}', [BlogController::class, 'show']);

// Public approved reviews
Route::get('/reviews', [ReviewController::class, 'publicIndex']);

// Public Global Settings
Route::get('/global-settings/{group}', [GlobalSettingController::class, 'show']);

// Public Flash Sale
Route::get('/flash-sale', [FlashSaleController::class, 'publicIndex']);

// Public Promo Code validation
Route::middleware('throttle:20,1')->post('/promo-codes/validate', [PromoCodeController::class, 'validate']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'me']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);
    Route::put('/user/update-password', [AuthController::class, 'updatePassword']);
    Route::post('/cart', [CartController::class, 'store']);
    Route::get('/cart', [CartController::class, 'index']);
    Route::delete('/cart/{id}', [CartController::class, 'destroy']);

    Route::get('/wishlist', [WishlistController::class, 'index']);
    Route::post('/wishlist', [WishlistController::class, 'store']);
    Route::delete('/wishlist/{productId}', [WishlistController::class, 'destroy']);
    Route::get('/wishlist/check/{productId}', [WishlistController::class, 'check']);

    Route::get('/orders', [OrderController::class, 'userOrders']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::put('/orders/{id}', [OrderController::class, 'userCancelOrder']);
    Route::get('/user/orders/{orderNumber}/invoice', [OrderController::class, 'getInvoice']);
    Route::get('/user/orders/{orderNumber}/invoice/view', [OrderController::class, 'viewInvoice']);

    Route::get('/user/reviews', [ReviewController::class, 'userReviews']);
    Route::delete('/user/reviews/{id}', [ReviewController::class, 'destroy']);
});

Route::middleware(['auth:sanctum', 'admin.only'])->prefix('admin')->group(function () {
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{slug}', [ProductController::class, 'showBySlug']);
    Route::post('/products', [ProductController::class, 'store']);
    Route::post('/products/{slug}/duplicate', [ProductController::class, 'duplicate']);
    Route::put('/products/{slug}', [ProductController::class, 'updateBySlug']);
    Route::delete('/products/{slug}', [ProductController::class, 'destroyBySlug']);
    Route::post('/products/bulk-destroy', [ProductController::class, 'bulkDestroy']);

    Route::get('/customers', [AuthController::class, 'getCustomers']);
    Route::put('/customers/{id}', [AuthController::class, 'updateCustomer']);
    Route::delete('/customers/{id}', [AuthController::class, 'deleteCustomer']);
    Route::get('/me', [AuthController::class, 'adminMe']);

    Route::get('/admins', [AdminUserController::class, 'adminIndex']);
    Route::post('/admins', [AdminUserController::class, 'adminStore']);
    Route::put('/admins/{id}', [AdminUserController::class, 'adminUpdate']);
    Route::delete('/admins/{id}', [AdminUserController::class, 'adminDestroy']);

    Route::get('/orders', [OrderController::class, 'getAllOrders']);
    Route::get('/orders/{id}', [OrderController::class, 'getOrderDetails']);
    Route::get('/orders/{id}/pdf', [OrderController::class, 'getOrderPdf']);
    Route::put('/orders/{id}', [OrderController::class, 'updateOrder']);
    Route::delete('/orders/{id}', [OrderController::class, 'deleteOrder']);

    Route::get('/dashboard/stats', [DashboardController::class, 'getStats']);

    Route::get('/categories', [CategoryController::class, 'index']);
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);
    Route::post('/categories/reorder', [CategoryController::class, 'reorder']);
    Route::get('/categories/{id}/attributes', [CategoryController::class, 'attributes']);
    Route::post('/categories/{id}/attributes', [CategoryController::class, 'updateAttributes']);

    Route::get('/attributes', [AttributeController::class, 'index']);
    Route::post('/attributes', [AttributeController::class, 'store']);
    Route::put('/attributes/{id}', [AttributeController::class, 'update']);
    Route::delete('/attributes/{id}', [AttributeController::class, 'destroy']);

    Route::post('/settings/password', [AuthController::class, 'updatePassword']);

    Route::get('/reviews', [ReviewController::class, 'adminIndex']);
    Route::get('/reviews/counts', [ReviewController::class, 'adminCounts']);
    Route::put('/reviews/{id}/approve', [ReviewController::class, 'adminApprove']);
    Route::put('/reviews/{id}/reject', [ReviewController::class, 'adminReject']);
    Route::delete('/reviews/{id}', [ReviewController::class, 'adminDestroy']);

    Route::get('/media', [MediaController::class, 'index']);
    Route::post('/media', [MediaController::class, 'store']);
    Route::post('/media/multiple', [MediaController::class, 'uploadMultiple']);
    Route::delete('/media/{id}', [MediaController::class, 'destroy']);


    Route::get('/pages', [PageController::class, 'index']);
    Route::post('/pages', [PageController::class, 'store']);
    Route::get('/pages/{slug}', [PageController::class, 'show']);
    Route::put('/pages/{slug}', [PageController::class, 'updateBySlug']);
    Route::delete('/pages/{slug}', [PageController::class, 'destroy']);

    Route::get('/global-settings', [GlobalSettingController::class, 'index']);
    Route::get('/global-settings/{group}', [GlobalSettingController::class, 'show']);
    Route::put('/global-settings/{group}', [GlobalSettingController::class, 'update']);

    Route::get('/flash-sale', [FlashSaleController::class, 'adminIndex']);
    Route::post('/flash-sale', [FlashSaleController::class, 'update']);

    Route::get('/promo-codes', [PromoCodeController::class, 'index']);
    Route::post('/promo-codes', [PromoCodeController::class, 'store']);
    Route::put('/promo-codes/{id}', [PromoCodeController::class, 'update']);
    Route::delete('/promo-codes/{id}', [PromoCodeController::class, 'destroy']);

    Route::get('/blog', [BlogController::class, 'adminIndex']);
    Route::post('/blog', [BlogController::class, 'adminStore']);
    Route::get('/blog/{id}', [BlogController::class, 'adminShow']);
    Route::put('/blog/{id}', [BlogController::class, 'adminUpdate']);
    Route::delete('/blog/{id}', [BlogController::class, 'adminDestroy']);

    Route::get('/contact-messages', [ContactController::class, 'adminIndex']);
    Route::delete('/contact-messages/{id}', [ContactController::class, 'adminDestroy']);
});