<?php

namespace App\Services;

use App\Models\Video;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Request;

class PrivateVideoResponse
{
    public function forVideo(Video $video): BinaryFileResponse
    {
        abort_unless(preg_match('/\Avideos\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.mp4\z/i', $video->file_path) === 1, 404);

        $disk = Storage::disk('private_videos');
        $root = realpath($disk->path(''));
        $path = realpath($disk->path($video->file_path));

        abort_unless($root !== false && $path !== false
            && $path === $root.DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, $video->file_path)
            && is_file($path) && is_readable($path), 404);

        $response = new class($path, 200, ['Content-Type' => 'video/mp4', 'Content-Disposition' => 'inline', 'X-Content-Type-Options' => 'nosniff'], false) extends BinaryFileResponse
        {
            public function prepare(Request $request): static
            {
                parent::prepare($request);

                // Symfony can fall back to a full response for an unsatisfiable open-ended range.
                $range = $request->headers->get('Range', '');
                $ifRange = $request->headers->get('If-Range');
                $size = $this->getFile()->getSize();
                if ($this->getStatusCode() === 200 && $request->isMethod('GET')
                    && ($ifRange === null || $ifRange === $this->headers->get('Last-Modified'))
                    && ((preg_match('/^bytes=(\d+)-$/iD', $range, $matches) === 1 && (int) $matches[1] >= $size)
                        || preg_match('/^bytes=-0+$/iD', $range) === 1)) {
                    $this->setStatusCode(416);
                    $this->headers->set('Content-Range', 'bytes */'.$size);
                }

                if ($this->getStatusCode() === 416) {
                    $this->headers->set('Content-Length', '0');
                }

                return $this;
            }
        };
        $response->headers->addCacheControlDirective('no-store');

        return $response;
    }
}
