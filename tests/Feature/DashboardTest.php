<?php

use App\Models\AccessRequest;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('customer.dashboard'));
});

test('administrator dashboard counts live records and lists recent requests', function () {
    $this->freezeSecond();
    $admin = User::factory()->admin()->create();
    $customer = User::factory()->create();
    $video = Video::factory()->create();
    $active = AccessRequest::factory()->for($customer, 'customer')->for($video)->create(['status' => AccessRequest::APPROVED]);
    VideoAccess::factory()->for($active)->create(['starts_at' => now(), 'expires_at' => now()->addMinute()]);
    $expired = AccessRequest::factory()->for($customer, 'customer')->for($video)->create(['status' => AccessRequest::APPROVED]);
    VideoAccess::factory()->for($expired)->create(['starts_at' => now()->subMinute(), 'expires_at' => now()]);
    $pending = AccessRequest::factory()->for($customer, 'customer')->for($video)->create();

    $this->actingAs($admin)->get(route('admin.dashboard'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('dashboard')->where('role', 'admin')
            ->where('stats.customers', 1)->where('stats.videos', 1)
            ->where('stats.pending', 1)->where('stats.active', 1)
            ->where('recent.0.id', $pending->id)->where('recent.0.access.status', 'pending')
            ->where('recent.1.access.status', 'expired')->missing('recent.0.file_path'));
});

test('customer dashboard isolates counts and per video access', function () {
    $this->freezeSecond();
    $customer = User::factory()->create();
    $other = User::factory()->create();
    $scheduled = Video::factory()->create();
    $otherVideo = Video::factory()->create();
    $activeVideo = Video::factory()->create();
    $pendingVideo = Video::factory()->create();
    $ownGrant = AccessRequest::factory()->for($customer, 'customer')->for($scheduled)->create(['status' => AccessRequest::APPROVED]);
    VideoAccess::factory()->for($ownGrant)->create(['starts_at' => now()->addMinute(), 'expires_at' => now()->addHour()]);
    $otherGrant = AccessRequest::factory()->for($other, 'customer')->for($otherVideo)->create(['status' => AccessRequest::APPROVED]);
    VideoAccess::factory()->for($otherGrant)->create(['starts_at' => now(), 'expires_at' => now()->addMinute()]);
    AccessRequest::factory()->for($other, 'customer')->for($scheduled)->create();
    $activeGrant = AccessRequest::factory()->for($customer, 'customer')->for($activeVideo)->create(['status' => AccessRequest::APPROVED]);
    VideoAccess::factory()->for($activeGrant)->create(['starts_at' => now(), 'expires_at' => now()->addMinutes(5)]);
    AccessRequest::factory()->for($customer, 'customer')->for($pendingVideo)->create();

    $this->actingAs($customer)->get(route('customer.dashboard'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('role', 'customer')->where('stats.videos', 4)
            ->where('stats.active', 1)->where('stats.pending', 1)->where('stats.scheduled', 1)
            ->where('recent.0.access.status', 'pending')->where('recent.1.access.status', 'active')
            ->where('recent.2.id', $otherVideo->id)->where('recent.2.access', null)
            ->where('recent.3.access.status', 'scheduled')->missing('recent.3.customer')->missing('recent.3.file_path'));
});

test('workspace dashboards enforce roles and guest authentication', function () {
    $this->get(route('admin.dashboard'))->assertRedirect(route('login'));
    $this->get(route('customer.dashboard'))->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create())->get(route('admin.dashboard'))->assertForbidden();
    $this->actingAs(User::factory()->admin()->create())->get(route('customer.dashboard'))->assertForbidden();
});
