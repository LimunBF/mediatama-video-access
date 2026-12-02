<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ApproveAccessRequest;
use App\Models\AccessRequest;
use App\Services\AccessManagement;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AccessRequestController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', AccessRequest::class);
        $search = trim($request->string('search', strict: true)->toString());
        $status = $request->string('status', strict: true)->toString();
        $now = now();

        $requests = AccessRequest::query()->with(['customer:id,name,email', 'video:id,title', 'videoAccess'])
            ->when($search !== '', fn (Builder $query) => $query->where(fn (Builder $query) => $query
                ->whereHas('customer', fn (Builder $customer) => $customer->where('name', 'like', '%'.$search.'%')->orWhere('email', 'like', '%'.$search.'%'))
                ->orWhereHas('video', fn (Builder $video) => $video->where('title', 'like', '%'.$search.'%'))))
            ->when(in_array($status, [AccessRequest::PENDING, AccessRequest::APPROVED, AccessRequest::REJECTED], true),
                fn (Builder $query) => $query->where('status', $status))
            ->orderByDesc('id')->paginate(10)->appends(['search' => $search, 'status' => $status])
            ->through(fn (AccessRequest $item) => [
                'id' => $item->id,
                'customer' => $item->customer->name,
                'video' => $item->video->title,
                ...$item->accessSummary($now),
            ]);

        return Inertia::render('admin/access-requests/index', compact('requests', 'search', 'status'));
    }

    public function show(AccessRequest $accessRequest): Response
    {
        Gate::authorize('view', $accessRequest);

        return Inertia::render('admin/access-requests/show', ['item' => [
            'id' => $accessRequest->id,
            'customer' => $accessRequest->customer->name,
            'email' => $accessRequest->customer->email,
            'video' => $accessRequest->video->title,
            'requested_at' => $accessRequest->created_at->toIso8601String(),
            'reviewed_at' => $accessRequest->reviewed_at?->toIso8601String(),
            'reviewer' => $accessRequest->reviewer?->name,
            ...$accessRequest->accessSummary(now()),
        ]]);
    }

    public function approve(ApproveAccessRequest $request, AccessRequest $accessRequest, AccessManagement $access): RedirectResponse
    {
        if ($request->validated('method') === 'duration') {
            $factor = match ($request->validated('unit')) {
                'hours' => 60,
                'days' => 1440,
                default => 1,
            };
            $minutes = $request->integer('duration') * $factor;
            if ($minutes > 10080) {
                throw ValidationException::withMessages(['duration' => __('Duration must be at most 7 days.')]);
            }
            $access->review($accessRequest, $request->user(), minutes: $minutes);
        } else {
            $format = '!'.ApproveAccessRequest::DATE_FORMAT;
            $zone = ApproveAccessRequest::TIMEZONE;
            $access->review($accessRequest, $request->user(), start: $request->date('starts_at', $format, $zone), end: $request->date('expires_at', $format, $zone));
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Access approved.')]);

        return to_route('admin.access-requests.show', $accessRequest);
    }

    public function reject(Request $request, AccessRequest $accessRequest, AccessManagement $access): RedirectResponse
    {
        Gate::authorize('review', $accessRequest);
        $access->review($accessRequest, $request->user());
        Inertia::flash('toast', ['type' => 'success', 'message' => __('Access rejected.')]);

        return to_route('admin.access-requests.show', $accessRequest);
    }
}
