<?php

use App\Http\Controllers\Api\WebhookController;
use Illuminate\Support\Facades\Route;

Route::post('/webhooks/{webhook_token}', [WebhookController::class, 'handle'])
    ->name('api.webhooks.trigger');
