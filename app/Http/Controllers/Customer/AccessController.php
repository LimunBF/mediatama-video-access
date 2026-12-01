<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\AccessRequest;
use App\Models\Video;
use App\Services\AccessManagement;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AccessController extends Controller
{
    public function catalog(Request $request): Response
    {
        $now = now();
        $customer = $request->user();
        $search = trim($request->string('search')->toString());
        $videos = Video::query()->select(['id', 'title', 'description'])
            ->when($search !== '', fn (Builder $query) => $query->where('title', 'like', '%'.$search.'%'))
            ->with(['accessRequests' => fn ($query) => $query->where('customer_id', $customer->id)
                ->with('videoAccess')->withExists(['videoAccess as current_grant' => fn ($grant) => $grant->current($now)])
                ->orderByRaw('CASE WHEN status = ? AND current_grant THEN 0 WHEN status = ? THEN 1 ELSE 2 END', [AccessRequest::APPROVED, AccessRequest::PENDING])
                ->orderByDesc('id')->limit(1)])
            ->orderBy('title')->orderBy('id')->paginate(12)->appends(['search' => $search])
            ->through(fn (Video $video) => [
                'id' => $video->id,
                'title' => $video->title,
                'description' => $video->description,
                'access' => $video->accessRequests->first()?->accessSummary($now),
            ]);

        return Inertia::render('customer/videos', ['videos' => $videos, 'search' => $search]);
    }

    public function history(Request $request): Response
    {
        $now = now();
        $current = $request->boolean('current');
        $requests = $request->user()->accessRequests()->with(['video:id,title', 'videoAccess'])
            ->when($current, fn (Builder $query) => $query->where('status', AccessRequest::APPROVED)
                ->whereHas('videoAccess', fn ($grant) => $grant->current($now)))
            ->orderByDesc('id')->paginate(10)->appends($current ? ['current' => 1] : [])
            ->through(fn (AccessRequest $item) => [
                'id' => $item->id,
                'video' => $item->video->title,
                'requested_at' => $item->created_at->toIso8601String(),
                ...$item->accessSummary($now),
            ]);

        return Inertia::render('customer/requests', compact('requests', 'current'));
    }

    public function store(Request $request, Video $video, AccessManagement $access): RedirectResponse
    {
        Gate::authorize('create', AccessRequest::class);
        $access->request($request->user(), $video);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Access requested.']);

        return back();
    }
}
