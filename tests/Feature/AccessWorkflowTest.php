<?php

use App\Models\AccessRequest;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Services\AccessManagement;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

test('list pages ignore non-scalar search and filter values', function (string $name, bool $admin) {
    $user = $admin ? User::factory()->admin()->create() : User::factory()->create();

    $this->actingAs($user)->get(route($name, ['search' => ['invalid'], 'status' => ['invalid']]))
        ->assertOk()->assertInertia(fn (Assert $page) => $page->where('search', ''));
})->with([
    'admin customers' => ['admin.customers.index', true],
    'admin videos' => ['admin.videos.index', true],
    'admin requests' => ['admin.access-requests.index', true],
    'customer catalog' => ['customer.videos.index', false],
]);

test('customer requests their own video access only once and cannot set grant fields', function () {
    $customer = User::factory()->create();
    $other = User::factory()->create();
    $video = Video::factory()->create();
    $this->actingAs($customer)->from(route('customer.videos.index'))
        ->post(route('customer.videos.request-access', $video), ['customer_id' => $other->id, 'status' => 'approved', 'expires_at' => '2030-01-01'])
        ->assertRedirect(route('customer.videos.index'))->assertSessionHasNoErrors();
    $item = AccessRequest::sole();
    expect($item->customer_id)->toBe($customer->id)->and($item->status)->toBe('pending');
    $this->post(route('customer.videos.request-access', $video))->assertSessionHasErrors('access');
    expect(AccessRequest::count())->toBe(1);
    $otherVideo = Video::factory()->create();
    $this->actingAs($other)->post(route('customer.videos.request-access', $otherVideo))->assertSessionHasNoErrors();
    $this->actingAs($customer)->get(route('customer.requests.index'))->assertInertia(fn (Assert $page) => $page->has('requests.data', 1)->where('requests.data.0.id', $item->id));
    $this->get(route('customer.videos.index'))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('videos.data', fn ($data) => $data->firstWhere('id', $video->id)['access']['status'] === 'pending'
            && $data->firstWhere('id', $otherVideo->id)['access'] === null)
        ->missing('videos.data.0.file_path'));
});

test('routes enforce guest and role boundaries', function () {
    $item = AccessRequest::factory()->create();
    $this->get(route('customer.videos.index'))->assertRedirect(route('login'));
    $this->get(route('admin.access-requests.show', $item))->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create())->get(route('admin.access-requests.show', $item))->assertForbidden();
    $this->post(route('admin.access-requests.approve', $item))->assertForbidden();
    $this->post(route('admin.access-requests.reject', $item))->assertForbidden();
    $this->actingAs(User::factory()->admin()->create())->get(route('customer.requests.index'))->assertForbidden();
    $this->post(route('customer.videos.request-access', $item->video))->assertForbidden();
});

test('duration approval uses server time, converts units and cannot be repeated', function (string $unit, int $minutes) {
    $this->travelTo(Carbon::parse('2026-12-01 02:00:00 UTC'));
    $item = AccessRequest::factory()->create();
    $admin = User::factory()->admin()->create();
    $url = route('admin.access-requests.approve', $item);
    $payload = ['method' => 'duration', 'duration' => 2, 'unit' => $unit, 'starts_at' => '2030-01-01T00:00'];
    $this->actingAs($admin)->post($url, $payload)->assertSessionHasNoErrors();
    $grant = $item->fresh()->videoAccess;
    $this->assertDatabaseHas('access_requests', ['id' => $item->id, 'status' => 'approved', 'reviewed_by' => $admin->id]);
    expect($grant->starts_at->equalTo(now()))->toBeTrue()
        ->and($grant->expires_at->equalTo(now()->addMinutes($minutes)))->toBeTrue();
    $this->post($url, $payload)->assertSessionHasErrors('access');
    expect(VideoAccess::count())->toBe(1);
})->with([['minutes', 2], ['hours', 120], ['days', 2880]]);

test('scheduled access converts WIB to UTC and uses exact start and expiry boundaries', function () {
    $this->travelTo(Carbon::parse('2026-12-01 02:00:00 UTC'));
    $item = AccessRequest::factory()->create();
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.access-requests.approve', $item), [
        'method' => 'schedule', 'starts_at' => '2026-12-01T10:00', 'expires_at' => '2026-12-01T11:00',
    ])->assertSessionHasNoErrors();
    $this->assertDatabaseHas('video_accesses', [
        'access_request_id' => $item->id, 'starts_at' => '2026-12-01 03:00:00', 'expires_at' => '2026-12-01 04:00:00',
    ]);
    $this->get(route('admin.access-requests.index', ['status' => 'approved', 'search' => $item->video->title]))
        ->assertInertia(fn (Assert $page) => $page->has('requests.data', 1)->where('requests.data.0.status', 'scheduled'));
    $this->get(route('admin.access-requests.show', $item))
        ->assertInertia(fn (Assert $page) => $page->where('item.status', 'scheduled')->where('item.email', $item->customer->email));
    $this->actingAs($item->customer);
    $url = route('customer.videos.request-access', $item->video);
    $this->get(route('customer.videos.index'))->assertInertia(fn (Assert $page) => $page
        ->where('videos.data.0.access.status', 'scheduled')->where('videos.data.0.access.starts_at', '2026-12-01T03:00:00+00:00'));
    $permissions = route('customer.requests.index', ['current' => 1]);
    $this->get($permissions)->assertInertia(fn (Assert $page) => $page->where('requests.data.0.status', 'scheduled'));
    $this->post($url)->assertSessionHasErrors('access');
    $this->travelTo(Carbon::parse('2026-12-01 03:00:00 UTC'));
    $this->get(route('customer.requests.index'))->assertInertia(fn (Assert $page) => $page->where('requests.data.0.status', 'active'));
    $this->travelTo(Carbon::parse('2026-12-01 03:59:59 UTC'));
    $this->post($url)->assertSessionHasErrors('access');
    $this->travelTo(Carbon::parse('2026-12-01 04:00:00 UTC'));
    $this->get(route('customer.requests.index'))->assertInertia(fn (Assert $page) => $page->where('requests.data.0.status', 'expired'));
    $this->get($permissions)->assertInertia(fn (Assert $page) => $page->has('requests.data', 0));
    $this->post($url)->assertSessionHasNoErrors();
    expect($item->fresh()->status)->toBe('approved')->and(AccessRequest::count())->toBe(2);
});

test('invalid approval inputs leave the request pending', function (array $payload, string $error) {
    $this->travelTo(Carbon::parse('2026-12-01 02:00:00 UTC'));
    $item = AccessRequest::factory()->create();
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.access-requests.approve', $item), $payload)->assertSessionHasErrors($error);
    expect($item->fresh()->status)->toBe('pending')->and($item->fresh()->reviewed_by)->toBeNull();
    expect(VideoAccess::count())->toBe(0);
})->with([
    'zero' => [['method' => 'duration', 'duration' => 0, 'unit' => 'minutes'], 'duration'],
    'too long' => [['method' => 'duration', 'duration' => 8, 'unit' => 'days'], 'duration'],
    'fraction' => [['method' => 'duration', 'duration' => 1.5, 'unit' => 'hours'], 'duration'],
    'invalid calendar day' => [['method' => 'schedule', 'starts_at' => '2026-12-32T10:00', 'expires_at' => '2027-01-01T11:00'], 'starts_at'],
    'past start' => [['method' => 'schedule', 'starts_at' => '2026-12-01T08:59', 'expires_at' => '2026-12-01T11:00'], 'starts_at'],
    'same end' => [['method' => 'schedule', 'starts_at' => '2026-12-01T10:00', 'expires_at' => '2026-12-01T10:00'], 'expires_at'],
    'before start' => [['method' => 'schedule', 'starts_at' => '2026-12-01T10:00', 'expires_at' => '2026-12-01T09:59'], 'expires_at'],
    'outside storage range' => [['method' => 'schedule', 'starts_at' => '2038-01-19T10:00', 'expires_at' => '2038-01-19T10:15'], 'expires_at'],
]);

test('rejection records the reviewer and allows another request', function () {
    $item = AccessRequest::factory()->create();
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->post(route('admin.access-requests.reject', $item))->assertSessionHasNoErrors();
    expect($item->fresh()->status)->toBe('rejected')->and($item->fresh()->reviewed_by)->toBe($admin->id);
    expect(VideoAccess::count())->toBe(0);
    $this->post(route('admin.access-requests.reject', $item))->assertSessionHasErrors('access');
    $this->actingAs($item->customer)->post(route('customer.videos.request-access', $item->video))->assertSessionHasNoErrors();
    expect(AccessRequest::count())->toBe(2);
});

test('a competing pending request cannot be approved while a grant exists', function () {
    $first = AccessRequest::factory()->create();
    $second = AccessRequest::factory()->for($first->customer, 'customer')->for($first->video)->create();
    $payload = ['method' => 'duration', 'duration' => 1, 'unit' => 'hours'];
    $this->actingAs(User::factory()->admin()->create());
    $this->post(route('admin.access-requests.approve', $first), $payload)->assertSessionHasNoErrors();
    $this->post(route('admin.access-requests.approve', $second), $payload)->assertSessionHasErrors('access');
    expect($second->fresh()->status)->toBe('pending')->and(VideoAccess::count())->toBe(1);
});

test('grant insert failure rolls back the status and review metadata', function () {
    $item = AccessRequest::factory()->create();
    VideoAccess::creating(fn () => throw new RuntimeException('Simulated grant write failure'));
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.access-requests.approve', $item), [
        'method' => 'duration', 'duration' => 1, 'unit' => 'hours',
    ])->assertServerError();
    expect($item->fresh()->status)->toBe('pending')->and($item->fresh()->reviewed_at)->toBeNull()
        ->and($item->fresh()->reviewed_by)->toBeNull()->and(VideoAccess::count())->toBe(0);
});

test('a second MySQL connection cannot request or review while the customer row is locked', function () {
    $item = AccessRequest::factory()->create();
    $admin = User::factory()->admin()->create();
    $customer = $item->customer;
    $video = $item->video;
    $service = app(AccessManagement::class);
    $original = DB::getDefaultConnection();
    User::query()->lockForUpdate()->findOrFail($customer->id);

    config(['database.connections.access_lock_test' => DB::connection()->getConfig()]);
    $peer = DB::connection('access_lock_test');
    $peer->statement('SET SESSION innodb_lock_wait_timeout = 1');
    DB::setDefaultConnection('access_lock_test');

    try {
        foreach ([
            fn () => $service->request($customer, $video),
            fn () => $service->review($item, $admin, minutes: 1),
        ] as $operation) {
            expect($operation)->toThrow(QueryException::class, 'Lock wait timeout exceeded');
        }
    } finally {
        DB::setDefaultConnection($original);
        DB::purge('access_lock_test');
    }

    expect($item->fresh()->status)->toBe('pending')->and(VideoAccess::count())->toBe(0);
});
