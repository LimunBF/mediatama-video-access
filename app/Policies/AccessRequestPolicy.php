<?php

namespace App\Policies;

use App\Models\AccessRequest;
use App\Models\Role;
use App\Models\User;

class AccessRequestPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole(Role::ADMIN);
    }

    public function view(User $user, AccessRequest $accessRequest): bool
    {
        return $this->viewAny($user)
            || ($user->hasRole(Role::CUSTOMER) && $user->id === $accessRequest->customer_id);
    }

    public function create(User $user): bool
    {
        return $user->hasRole(Role::CUSTOMER);
    }

    public function review(User $user, AccessRequest $accessRequest): bool
    {
        return $this->viewAny($user);
    }
}
