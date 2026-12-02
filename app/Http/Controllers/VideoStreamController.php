<?php

namespace App\Http\Controllers;

use App\Models\Video;
use App\Services\PrivateVideoResponse;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class VideoStreamController extends Controller
{
    public function __invoke(Video $video, PrivateVideoResponse $media): BinaryFileResponse
    {
        Gate::authorize('watch', $video);

        return $media->forVideo($video);
    }
}
