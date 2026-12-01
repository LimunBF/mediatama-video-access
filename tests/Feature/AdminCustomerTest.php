<?php

use App\Models\AccessRequest;
use App\Models\Role;
use App\Models\User;
use App\Models\VideoAccess;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

test('admin can search, create, view, update and delete customers', function () {
    $this->seed(RoleSeeder::class);
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->post(route('admin.customers.store'), [
        'name' => 'Synthetic Person', 'email' => 'PERSON@example.test',
        'password' => 'synthetic-password', 'password_confirmation' => 'synthetic-password',
        'role_id' => $admin->role_id,
    ])->assertRedirect(route('admin.customers.index'));
    $customer = User::where('email', 'person@example.test')->firstOrFail();
    expect($customer->role->name)->toBe(Role::CUSTOMER)->and(Hash::check('synthetic-password', $customer->password))->toBeTrue();

    $this->get(route('admin.customers.index', ['search' => 'Synthetic']))
        ->assertOk()->assertInertia(fn (Assert $page) => $page->component('admin/customers/index')->has('customers.data', 1)->where('customers.data.0.id', $customer->id));
    $this->get(route('admin.customers.show', $customer))->assertOk();
    $this->get(route('admin.customers.edit', $customer))->assertOk();
    $this->put(route('admin.customers.update', $customer), ['name' => 'Changed', 'email' => $customer->email, 'role_id' => $admin->role_id])
        ->assertRedirect(route('admin.customers.index'));
    expect($customer->fresh()->role->name)->toBe(Role::CUSTOMER)->and(Hash::check('synthetic-password', $customer->fresh()->password))->toBeTrue();
    $this->put(route('admin.customers.update', $customer), ['name' => 'Changed', 'email' => $customer->email, 'password' => 'another-synthetic-password', 'password_confirmation' => 'another-synthetic-password'])->assertRedirect();
    expect(Hash::check('another-synthetic-password', $customer->fresh()->password))->toBeTrue();

    $request = AccessRequest::factory()->for($customer, 'customer')->create();
    $grant = VideoAccess::factory()->for($request)->create();
    $this->delete(route('admin.customers.destroy', $customer))->assertRedirect(route('admin.customers.index'));
    $this->assertDatabaseMissing('users', ['id' => $customer->id]);
    $this->assertDatabaseMissing('video_accesses', ['id' => $grant->id]);
});

test('customer forms validate required fields and duplicate emails', function () {
    $admin = User::factory()->admin()->create();
    $customer = User::factory()->create(['email' => 'used@example.test']);
    $this->actingAs($admin)->post(route('admin.customers.store'), [])->assertSessionHasErrors(['name', 'email', 'password']);
    $this->post(route('admin.customers.store'), ['name' => 'Name', 'email' => 'USED@example.test', 'password' => 'synthetic-password', 'password_confirmation' => 'synthetic-password'])->assertSessionHasErrors('email');
    $other = User::factory()->create();
    $this->put(route('admin.customers.update', $other), ['name' => 'Name', 'email' => $customer->email])->assertSessionHasErrors('email');
});

test('admins cannot access or manipulate administrator accounts through customer routes', function () {
    $admin = User::factory()->admin()->create();
    $other = User::factory()->admin()->create();
    $this->actingAs($admin)->get(route('admin.customers.show', $other))->assertForbidden();
    $this->get(route('admin.customers.edit', $other))->assertForbidden();
    $this->put(route('admin.customers.update', $other), ['name' => 'Bad', 'email' => 'bad@example.test'])->assertForbidden();
    $this->delete(route('admin.customers.destroy', $other))->assertForbidden();
    expect($other->fresh()->hasRole(Role::ADMIN))->toBeTrue();
});

test('guests and customers cannot manage customers', function () {
    $target = User::factory()->create();
    $this->get(route('admin.customers.index'))->assertRedirect(route('login'));
    $this->actingAs($target)->get(route('admin.customers.index'))->assertForbidden();
    $this->post(route('admin.customers.store'), [])->assertForbidden();
    $this->put(route('admin.customers.update', $target), [])->assertForbidden();
    $this->delete(route('admin.customers.destroy', $target))->assertForbidden();
});

test('customer listing is paginated', function () {
    $admin = User::factory()->admin()->create();
    User::factory()->count(12)->create();
    $this->actingAs($admin)->get(route('admin.customers.index'))->assertInertia(fn (Assert $page) => $page->has('customers.data', 10)->where('customers.total', 12));
});
