<?php

namespace App\Policies;

use App\Models\Role;
use App\Models\User;

class CustomerPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole(Role::ADMIN);
    }

    public function create(User $user): bool
    {
        return $user->hasRole(Role::ADMIN);
    }

    public function view(User $user, User $customer): bool
    {
        return $user->hasRole(Role::ADMIN) && $customer->hasRole(Role::CUSTOMER);
    }

    public function update(User $user, User $customer): bool
    {
        return $this->view($user, $customer);
    }

    public function delete(User $user, User $customer): bool
    {
        return $this->view($user, $customer);
    }
}
