<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\CredentialController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DealController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\WorkflowController;
use App\Http\Controllers\WorkspaceController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.store');
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->name('register.store');
});

Route::middleware('auth')->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::post('/workspaces', [WorkspaceController::class, 'store'])->name('workspaces.store');
    Route::post('/workspaces/{workspace}/switch', [WorkspaceController::class, 'switch'])->name('workspaces.switch');

    Route::prefix('contacts')->name('contacts.')->group(function (): void {
        Route::get('/', [ContactController::class, 'index'])->name('index');
        Route::post('/', [ContactController::class, 'store'])->name('store');
        Route::put('/{contact}', [ContactController::class, 'update'])->name('update');
        Route::delete('/{contact}', [ContactController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('deals')->name('deals.')->group(function (): void {
        Route::get('/', [DealController::class, 'index'])->name('index');
        Route::post('/', [DealController::class, 'store'])->name('store');
        Route::put('/{deal}', [DealController::class, 'update'])->name('update');
        Route::patch('/{deal}/move', [DealController::class, 'move'])->name('move');
        Route::delete('/{deal}', [DealController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('workflows')->name('workflows.')->group(function (): void {
        Route::get('/', [WorkflowController::class, 'index'])->name('index');
        Route::post('/', [WorkflowController::class, 'store'])->name('store');
        Route::get('/{workflow}/edit', [WorkflowController::class, 'edit'])->name('edit');
        Route::put('/{workflow}', [WorkflowController::class, 'update'])->name('update');
        Route::patch('/{workflow}/toggle', [WorkflowController::class, 'toggle'])->name('toggle');
        Route::post('/{workflow}/regenerate-token', [WorkflowController::class, 'regenerateToken'])->name('regenerate-token');
        Route::post('/{workflow}/test-run', [WorkflowController::class, 'testRun'])->name('test-run');
        Route::delete('/{workflow}', [WorkflowController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('credentials')->name('credentials.')->group(function (): void {
        Route::get('/', [CredentialController::class, 'index'])->name('index');
        Route::post('/', [CredentialController::class, 'store'])->name('store');
        Route::delete('/{credential}', [CredentialController::class, 'destroy'])->name('destroy');
    });
});
