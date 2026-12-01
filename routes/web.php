<?php

use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\VideoController;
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

    Route::inertia('admin/dashboard', 'dashboard', ['role' => 'admin'])
        ->middleware('role:admin')->name('admin.dashboard');
    Route::inertia('customer/dashboard', 'dashboard', ['role' => 'customer'])
        ->middleware('role:customer')->name('customer.dashboard');
});

Route::middleware(['auth', 'verified', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::resource('customers', CustomerController::class);
    Route::get('videos/{video}/preview', [VideoController::class, 'preview'])->name('videos.preview');
    Route::resource('videos', VideoController::class)->except('show');
});

require __DIR__.'/settings.php';
