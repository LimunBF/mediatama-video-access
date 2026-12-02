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
        $search = trim($request->string('search', strict: true)->toString());
        $videos = Video::query()->select(['id', 'title', 'description'])
            ->when($search !== '', fn (Builder $query) => $query->where('title', 'like', '%'.$search.'%'))
            ->with(['accessRequests' => fn ($query) => $query->forCatalog($customer, $now)->limit(1)])
            ->orderBy('title')->orderBy('id')->paginate(12)->appends(['search' => $search])
            ->through(fn (Video $video) => [
                'id' => $video->id,
                'title' => $video->title,
                'description' => $video->description,
                'access' => $video->accessRequests->first()?->accessSummary($now),
            ]);

        return Inertia::render('customer/videos', ['videos' => $videos, 'search' => $search]);
    }

    public function show(Request $request, Video $video): Response
    {
        return Inertia::render('customer/video', [
            'video' => $video->only(['id', 'title', 'description']),
            'playback' => function () use ($request, $video): array {
                $now = now();
                $record = $video->accessRequests()->forCatalog($request->user(), $now)->first();

                return [
                    'access' => $record?->accessSummary($now),
                    'server_time' => $now->toISOString(),
                ];
            },
        ]);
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
                'video_id' => $item->video_id,
                'requested_at' => $item->created_at->toIso8601String(),
                ...$item->accessSummary($now),
            ]);

        return Inertia::render('customer/requests', compact('requests', 'current'));
    }

    public function store(Request $request, Video $video, AccessManagement $access): RedirectResponse
    {
        Gate::authorize('create', AccessRequest::class);
        $access->request($request->user(), $video);
        Inertia::flash('toast', ['type' => 'success', 'message' => __('Access requested.')]);

        return back();
    }
}
