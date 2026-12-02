<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCustomerRequest;
use App\Http\Requests\Admin\UpdateCustomerRequest;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', User::class);
        $search = trim($request->string('search', strict: true)->toString());
        $customers = User::query()->whereHas('role', fn ($query) => $query->where('name', Role::CUSTOMER))
            ->when($search !== '', fn ($query) => $query->where(fn ($q) => $q->where('name', 'like', '%'.$search.'%')->orWhere('email', 'like', '%'.$search.'%')))
            ->select(['id', 'name', 'email', 'created_at'])->orderBy('name')->paginate(10)->withQueryString();

        return Inertia::render('admin/customers/index', ['customers' => $customers, 'search' => $search]);
    }

    public function create(): Response
    {
        Gate::authorize('create', User::class);

        return Inertia::render('admin/customers/form', ['customer' => null]);
    }

    public function store(StoreCustomerRequest $request): RedirectResponse
    {
        $data = $request->validated();
        DB::transaction(fn () => Role::where('name', Role::CUSTOMER)->firstOrFail()->users()->create(Arr::only($data, ['name', 'email', 'password'])));
        Inertia::flash('toast', ['type' => 'success', 'message' => __('Customer created.')]);

        return to_route('admin.customers.index');
    }

    public function show(User $customer): Response
    {
        Gate::authorize('view', $customer);

        return Inertia::render('admin/customers/show', ['customer' => $customer->only(['id', 'name', 'email', 'created_at'])]);
    }

    public function edit(User $customer): Response
    {
        Gate::authorize('update', $customer);

        return Inertia::render('admin/customers/form', ['customer' => $customer->only(['id', 'name', 'email'])]);
    }

    public function update(UpdateCustomerRequest $request, User $customer): RedirectResponse
    {
        $data = $request->validated();
        if (empty($data['password'])) {
            unset($data['password']);
        }
        $customer->update(Arr::only($data, ['name', 'email', 'password']));
        Inertia::flash('toast', ['type' => 'success', 'message' => __('Customer updated.')]);

        return to_route('admin.customers.index');
    }

    public function destroy(User $customer): RedirectResponse
    {
        Gate::authorize('delete', $customer);
        DB::transaction(fn () => $customer->delete());
        Inertia::flash('toast', ['type' => 'success', 'message' => __('Customer deleted.')]);

        return to_route('admin.customers.index');
    }
}
