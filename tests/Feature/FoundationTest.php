<?php

use App\Models\AccessRequest;
use App\Models\Role;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Hash;

test('both roles can log in and reach only their own dashboard', function (string $role) {
    $user = $role === Role::ADMIN ? User::factory()->admin()->create() : User::factory()->create();

    $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password'])
        ->assertRedirect(route($role.'.dashboard'));
    $this->get(route($role.'.dashboard'))->assertOk();
    $otherRole = $role === Role::ADMIN ? Role::CUSTOMER : Role::ADMIN;
    $this->get(route($otherRole.'.dashboard'))->assertForbidden();
})->with([Role::ADMIN, Role::CUSTOMER]);

test('guests cannot access either role dashboard', function (string $role) {
    $this->get(route($role.'.dashboard'))->assertRedirect(route('login'));
})->with([Role::ADMIN, Role::CUSTOMER]);

test('profile updates cannot change roles and self deletion is forbidden', function (string $role) {
    $user = $role === Role::ADMIN ? User::factory()->admin()->create() : User::factory()->create();
    $otherRole = Role::firstOrCreate(['name' => $role === Role::ADMIN ? Role::CUSTOMER : Role::ADMIN]);
    $this->actingAs($user)->patch(route('profile.update'), [
        'name' => 'Updated', 'email' => $user->email, 'role_id' => $otherRole->id,
    ])->assertSessionHasNoErrors();
    expect($user->fresh()->role->name)->toBe($role);
    $this->delete(route('profile.destroy'), ['password' => 'password'])->assertForbidden();
})->with([Role::ADMIN, Role::CUSTOMER]);

test('seeded demo accounts have roles and hashed passwords', function () {
    config(['demo.admin_password' => 'synthetic-admin-password', 'demo.customer_password' => 'synthetic-customer-password']);
    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);
    foreach ([Role::ADMIN, Role::CUSTOMER] as $role) {
        $user = User::where('email', $role.'@example.test')->firstOrFail();
        expect($user->role->name)->toBe($role)
            ->and(Hash::check('synthetic-'.$role.'-password', $user->password))->toBeTrue();
    }
    expect(User::count())->toBe(2);
});

test('business relationships and cascades follow the schema', function () {
    $customer = User::factory()->create();
    $video = Video::factory()->create();
    $request = AccessRequest::factory()->for($customer, 'customer')->for($video)->create();
    $grant = VideoAccess::factory()->for($request)->create();

    expect($request->customer->is($customer))->toBeTrue()
        ->and($request->video->is($video))->toBeTrue()
        ->and($grant->accessRequest->is($request))->toBeTrue()
        ->and($request->videoAccess->is($grant))->toBeTrue()
        ->and($video->toArray())->not->toHaveKey('file_path');

    $customer->delete();
    $this->assertDatabaseMissing('access_requests', ['id' => $request->id]);
    $this->assertDatabaseMissing('video_accesses', ['id' => $grant->id]);
});

test('a grant cannot expire before it starts', function () {
    $request = AccessRequest::factory()->create();
    expect(fn () => VideoAccess::factory()->for($request)->create([
        'starts_at' => now(), 'expires_at' => now()->subMinute(),
    ]))->toThrow(QueryException::class);
});

test('a request cannot have two grants', function () {
    $request = AccessRequest::factory()->create();
    VideoAccess::factory()->for($request)->create();
    expect(fn () => VideoAccess::factory()->for($request)->create())->toThrow(QueryException::class);
});

test('videos cascade their requests and grants while uploader and role deletion is restricted', function () {
    $video = Video::factory()->create();
    $uploader = $video->uploader;
    $request = AccessRequest::factory()->for($video)->create();
    $grant = VideoAccess::factory()->for($request)->create();

    expect(fn () => $uploader->delete())->toThrow(QueryException::class);
    expect(fn () => $uploader->role->delete())->toThrow(QueryException::class);

    $video->delete();
    $this->assertDatabaseMissing('access_requests', ['id' => $request->id]);
    $this->assertDatabaseMissing('video_accesses', ['id' => $grant->id]);
});
