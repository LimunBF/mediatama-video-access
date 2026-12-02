<?php

namespace App\Policies;

use App\Models\AccessRequest;
use App\Models\Role;
use App\Models\User;
use App\Models\Video;

class VideoPolicy
{
    public function watch(User $user, Video $video): bool
    {
        return $user->hasRole(Role::CUSTOMER)
            && $user->accessRequests()->where('video_id', $video->id)
                ->where('status', AccessRequest::APPROVED)
                ->whereHas('videoAccess', fn ($grant) => $grant->active(now()))
                ->exists();
    }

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
