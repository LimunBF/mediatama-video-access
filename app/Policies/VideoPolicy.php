<?php

namespace App\Policies;

use App\Models\Role;
use App\Models\User;
use App\Models\Video;

class VideoPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole(Role::ADMIN);
    }

    public function create(User $user): bool
    {
        return $user->hasRole(Role::ADMIN);
    }

    public function view(User $user, Video $video): bool
    {
        return $user->hasRole(Role::ADMIN);
    }

    public function update(User $user, Video $video): bool
    {
        return $user->hasRole(Role::ADMIN);
    }

    public function delete(User $user, Video $video): bool
    {
        return $user->hasRole(Role::ADMIN);
    }
}
