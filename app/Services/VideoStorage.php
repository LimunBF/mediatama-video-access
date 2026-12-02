<?php

namespace App\Services;

use App\Models\User;
use App\Models\Video;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class VideoStorage
{
    /** @param array{title: string, description?: string|null} $data */
    public function save(User $user, array $data, ?UploadedFile $file, ?Video $video = null): Video
    {
        $newPath = $file ? 'videos/'.Str::uuid().'.mp4' : null;

        try {
            if ($file && $newPath) {
                if (! Storage::disk('private_videos')->putFileAs('videos', $file, basename($newPath))) {
                    throw new \RuntimeException('Video storage failed.');
                }

                $data['file_path'] = $newPath;
                $data['original_filename'] = mb_substr(basename(str_replace('\\', '/', $file->getClientOriginalName())), 0, 255);
                $data['mime_type'] = 'video/mp4';
                $data['file_size'] = $file->getSize();
            }

            [$saved, $oldPath] = DB::transaction(function () use ($user, $data, $video): array {
                if ($video) {
                    $current = Video::query()->lockForUpdate()->findOrFail($video->id);
                    $oldPath = $current->file_path;
                    $current->update($data);

                    return [$current, $oldPath];
                }

                return [$user->videos()->create($data), null];
            }, 3);
        } catch (Throwable $exception) {
            if ($newPath) {
                $this->cleanup($newPath);
            }
            if ($exception instanceof ModelNotFoundException) {
                throw $exception;
            }
            report($exception);
            throw ValidationException::withMessages(['video' => __('Video could not be saved. Please try again.')]);
        }

        if ($newPath && $oldPath) {
            $this->cleanup($oldPath);
        }

        return $saved;
    }

    public function delete(Video $video): void
    {
        $path = DB::transaction(function () use ($video): string {
            $current = Video::query()->lockForUpdate()->findOrFail($video->id);
            $current->delete();

            return $current->file_path;
        }, 3);
        $this->cleanup($path);
    }

    private function cleanup(string $path): void
    {
        try {
            if (! Storage::disk('private_videos')->delete($path)) {
                Log::warning('Video file cleanup failed.', ['path' => $path]);
            }
        } catch (Throwable $exception) {
            Log::warning('Video file cleanup failed.', ['path' => $path, 'exception' => get_class($exception)]);
        }
    }
}
