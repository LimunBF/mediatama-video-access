<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreVideoRequest;
use App\Http\Requests\Admin\UpdateVideoRequest;
use App\Models\Video;
use App\Services\VideoStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class VideoController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Video::class);
        $search = trim((string) $request->query('search', ''));
        $videos = Video::query()->when($search !== '', fn ($query) => $query->where('title', 'like', '%'.$search.'%'))
            ->select(['id', 'title', 'description', 'original_filename', 'file_size', 'created_at'])
            ->orderBy('title')->paginate(10)->withQueryString();

        return Inertia::render('admin/videos/index', ['videos' => $videos, 'search' => $search]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Video::class);

        return Inertia::render('admin/videos/form', ['video' => null]);
    }

    public function store(StoreVideoRequest $request, VideoStorage $storage): RedirectResponse
    {
        $description = $request->validated('description');
        $storage->save($request->user(), ['title' => $request->string('title')->toString(), 'description' => is_string($description) ? $description : null], $request->file('video'));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Video uploaded.']);

        return to_route('admin.videos.index');
    }

    public function edit(Video $video): Response
    {
        Gate::authorize('update', $video);

        return Inertia::render('admin/videos/form', ['video' => $video->only(['id', 'title', 'description', 'original_filename'])]);
    }

    public function preview(Video $video): BinaryFileResponse
    {
        Gate::authorize('view', $video);
        $disk = Storage::disk('private_videos');
        abort_unless($disk->exists($video->file_path), 404);

        $response = response()->file($disk->path($video->file_path), [
            'Content-Type' => 'video/mp4',
            'X-Content-Type-Options' => 'nosniff',
        ]);
        $response->setPrivate();
        $response->headers->addCacheControlDirective('no-store');

        return $response;
    }

    public function update(UpdateVideoRequest $request, Video $video, VideoStorage $storage): RedirectResponse
    {
        $description = $request->validated('description');
        $storage->save($request->user(), ['title' => $request->string('title')->toString(), 'description' => is_string($description) ? $description : null], $request->file('video'), $video);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Video updated.']);

        return to_route('admin.videos.index');
    }

    public function destroy(Video $video, VideoStorage $storage): RedirectResponse
    {
        Gate::authorize('delete', $video);
        $storage->delete($video);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Video deleted.']);

        return to_route('admin.videos.index');
    }
}
