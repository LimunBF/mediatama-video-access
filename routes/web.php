<?php

use App\Http\Controllers\Admin\AccessRequestController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\VideoController;
use App\Http\Controllers\Customer\AccessController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\VideoStreamController;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function (Request $request) {
        $role = $request->user()->role?->name;
        abort_unless(in_array($role, [Role::ADMIN, Role::CUSTOMER], true), 403);

        return redirect()->route($role.'.dashboard');
    })->name('dashboard');

    Route::get('admin/dashboard', [DashboardController::class, 'admin'])
        ->middleware('role:admin')->name('admin.dashboard');
    Route::get('customer/dashboard', [DashboardController::class, 'customer'])
        ->middleware('role:customer')->name('customer.dashboard');
});

Route::middleware(['auth', 'verified', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::resource('customers', CustomerController::class);
    Route::get('videos/{video}/preview', [VideoController::class, 'preview'])->name('videos.preview');
    Route::resource('videos', VideoController::class)->except('show');
    Route::get('access-requests', [AccessRequestController::class, 'index'])->name('access-requests.index');
    Route::get('access-requests/{accessRequest}', [AccessRequestController::class, 'show'])->name('access-requests.show');
    Route::post('access-requests/{accessRequest}/approve', [AccessRequestController::class, 'approve'])->name('access-requests.approve');
    Route::post('access-requests/{accessRequest}/reject', [AccessRequestController::class, 'reject'])->name('access-requests.reject');
});

Route::middleware(['auth', 'verified', 'role:customer'])->prefix('customer')->name('customer.')->group(function () {
    Route::get('videos', [AccessController::class, 'catalog'])->name('videos.index');
    Route::get('videos/{video}', [AccessController::class, 'show'])->name('videos.show');
    Route::post('videos/{video}/requests', [AccessController::class, 'store'])->name('videos.request-access');
    Route::get('requests', [AccessController::class, 'history'])->name('requests.index');
});

Route::get('videos/{video}/stream', VideoStreamController::class)
    ->middleware(['auth', 'verified', 'role:customer'])->name('videos.stream');

require __DIR__.'/settings.php';
