<?php

namespace App\Services;

use App\Models\AccessRequest;
use App\Models\Role;
use App\Models\User;
use App\Models\Video;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AccessManagement
{
    public function request(User $customer, Video $video): void
    {
        DB::transaction(function () use ($customer, $video): void {
            $customer = $this->lockCustomer($customer->id);
            Video::query()->sharedLock()->findOrFail($video->id);

            $requests = $customer->accessRequests()->where('video_id', $video->id);
            if ((clone $requests)->where('status', AccessRequest::PENDING)->exists()) {
                throw ValidationException::withMessages(['access' => __('An access request is already pending.')]);
            }

            $this->ensureNoCurrentGrant($customer, $video->id, now());

            $customer->accessRequests()->create([
                'video_id' => $video->id,
                'status' => AccessRequest::PENDING,
            ]);
        }, 3);
    }

    public function review(
        AccessRequest $request,
        User $admin,
        ?int $minutes = null,
        ?CarbonInterface $start = null,
        ?CarbonInterface $end = null,
    ): void {
        DB::transaction(function () use ($request, $admin, $minutes, $start, $end): void {
            $customer = $this->lockCustomer($request->customer_id);
            Video::query()->sharedLock()->findOrFail($request->video_id);
            $request = AccessRequest::query()->lockForUpdate()->findOrFail($request->id);

            if ($request->status !== AccessRequest::PENDING) {
                throw ValidationException::withMessages(['access' => __('This request has already been reviewed.')]);
            }

            $now = now()->startOfSecond();
            $approved = $minutes !== null || $start !== null;
            $request->update([
                'status' => $approved ? AccessRequest::APPROVED : AccessRequest::REJECTED,
                'reviewed_by' => $admin->id,
                'reviewed_at' => $now,
            ]);

            if ($approved) {
                $this->ensureNoCurrentGrant($customer, $request->video_id, $now);
                $startsAt = $start ?? $now;
                $expiresAt = $end ?? $now->copy()->addMinutes($minutes ?? 0);

                if ($startsAt->lt($now)) {
                    throw ValidationException::withMessages(['starts_at' => __('Start time must be now or in the future.')]);
                }
                if ($expiresAt->lte($startsAt) || $expiresAt->greaterThan('2038-01-19 03:14:07 UTC')) {
                    throw ValidationException::withMessages(['expires_at' => __('Expiration must be after the start and within the supported timestamp range.')]);
                }

                $request->videoAccess()->create(['starts_at' => $startsAt->utc(), 'expires_at' => $expiresAt->utc()]);
            }
        }, 3);
    }

    private function lockCustomer(int $id): User
    {
        $customer = User::query()->lockForUpdate()->findOrFail($id);
        abort_unless($customer->hasRole(Role::CUSTOMER), 403);

        return $customer;
    }

    private function ensureNoCurrentGrant(User $customer, int $videoId, CarbonInterface $now): void
    {
        $exists = $customer->accessRequests()->where('video_id', $videoId)
            ->where('status', AccessRequest::APPROVED)
            ->whereHas('videoAccess', fn (Builder $query) => $query->current($now))
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages(['access' => __('An active or scheduled grant already exists.')]);
        }
    }
}
