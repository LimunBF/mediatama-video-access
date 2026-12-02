<?php

use App\Models\AccessRequest;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Services\VideoStorage;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function fakeMp4(string $name = 'movie.mp4', int $kilobytes = 10): UploadedFile
{
    return UploadedFile::fake()->create($name, $kilobytes, 'video/mp4');
}

test('admin uploads, searches, updates, replaces and deletes a private video', function () {
    Storage::fake('private_videos');
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->post(route('admin.videos.store'), ['title' => 'Synthetic Video', 'description' => 'Description', 'video' => fakeMp4()])->assertRedirect(route('admin.videos.index'));
    $video = Video::where('title', 'Synthetic Video')->firstOrFail();
    $original = $video->file_path;
    Storage::disk('private_videos')->assertExists($original);
    expect($original)->toStartWith('videos/')->not->toContain('movie.mp4');
    $this->get(route('admin.videos.index', ['search' => 'Synthetic']))->assertInertia(fn (Assert $page) => $page->has('videos.data', 1)->missing('videos.data.0.file_path'));
    $this->get(route('admin.videos.edit', $video))->assertOk()->assertInertia(fn (Assert $page) => $page->missing('video.file_path'));
    $this->put(route('admin.videos.update', $video), ['title' => 'Edited', 'description' => 'Changed'])->assertRedirect();
    Storage::disk('private_videos')->assertExists($original);
    $this->put(route('admin.videos.update', $video), ['title' => 'Replaced', 'video' => fakeMp4('new.mp4')])->assertRedirect();
    $replacement = $video->fresh()->file_path;
    expect($replacement)->not->toBe($original);
    Storage::disk('private_videos')->assertMissing($original)->assertExists($replacement);

    $request = AccessRequest::factory()->for($video)->create();
    $grant = VideoAccess::factory()->for($request)->create();
    $this->delete(route('admin.videos.destroy', $video))->assertRedirect(route('admin.videos.index'));
    Storage::disk('private_videos')->assertMissing($replacement);
    $this->assertDatabaseMissing('videos', ['id' => $video->id]);
    $this->assertDatabaseMissing('video_accesses', ['id' => $grant->id]);
});

test('video upload rejects invalid content, extensions and oversized files', function () {
    Storage::fake('private_videos');
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->post(route('admin.videos.store'), [])->assertSessionHasErrors(['title', 'video']);
    $this->post(route('admin.videos.store'), ['title' => 'Bad', 'video' => UploadedFile::fake()->create('bad.txt', 1, 'text/plain')])->assertSessionHasErrors('video');
    $this->post(route('admin.videos.store'), ['title' => 'Bad', 'video' => fakeMp4('wrong.txt')])->assertSessionHasErrors('video');
    $this->post(route('admin.videos.store'), ['title' => 'Large', 'video' => fakeMp4('large.mp4', 102401)])->assertSessionHasErrors('video');
    expect(Storage::disk('private_videos')->allFiles())->toBeEmpty();
});

test('the maximum allowed video size is accepted', function () {
    Storage::fake('private_videos');
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->post(route('admin.videos.store'), [
        'title' => 'Maximum size', 'video' => fakeMp4('maximum.mp4', 102400),
    ])->assertSessionHasNoErrors()->assertRedirect(route('admin.videos.index'));
    $this->assertDatabaseHas('videos', ['title' => 'Maximum size']);
});

test('guests and customers cannot manage video records', function () {
    $video = Video::factory()->create();
    $this->get(route('admin.videos.index'))->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create())->get(route('admin.videos.index'))->assertForbidden();
    $this->post(route('admin.videos.store'), [])->assertForbidden();
    $this->put(route('admin.videos.update', $video), [])->assertForbidden();
    $this->delete(route('admin.videos.destroy', $video))->assertForbidden();
});

test('only an administrator can preview an existing private video', function () {
    Storage::fake('private_videos');
    $video = Video::factory()->create();
    Storage::disk('private_videos')->put($video->file_path, 'synthetic video');

    $this->get(route('admin.videos.preview', $video))->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create())->get(route('admin.videos.preview', $video))->assertForbidden();
    $this->actingAs(User::factory()->admin()->create())->get(route('admin.videos.preview', $video))
        ->assertOk()->assertHeader('Content-Type', 'video/mp4')->assertHeader('Cache-Control', 'no-store, private');
    $this->withHeader('Range', 'bytes=0-3')->get(route('admin.videos.preview', $video))
        ->assertStatus(206)->assertHeader('Content-Range', 'bytes 0-3/15');
    $this->withHeader('Range', 'bytes=999-1000')->get(route('admin.videos.preview', $video))->assertStatus(416);
    Storage::disk('private_videos')->delete($video->file_path);
    $this->get(route('admin.videos.preview', $video))->assertNotFound();
});

test('database failure removes the newly uploaded file', function () {
    Storage::fake('private_videos');
    $admin = User::factory()->admin()->create();
    Video::creating(fn () => throw new RuntimeException('Simulated database failure'));
    $this->actingAs($admin)->post(route('admin.videos.store'), ['title' => 'Broken', 'video' => fakeMp4()])->assertSessionHasErrors('video');
    expect(Storage::disk('private_videos')->allFiles())->toBeEmpty();
    $this->assertDatabaseMissing('videos', ['title' => 'Broken']);
});

test('failed replacement preserves the existing file and record', function () {
    Storage::fake('private_videos');
    $admin = User::factory()->admin()->create();
    $video = Video::factory()->create(['title' => 'Original']);
    Storage::disk('private_videos')->put($video->file_path, 'old file');
    Video::updating(fn () => throw new RuntimeException('Simulated database failure'));
    $this->actingAs($admin)->put(route('admin.videos.update', $video), ['title' => 'Changed', 'video' => fakeMp4()])->assertSessionHasErrors('video');
    expect($video->fresh()->title)->toBe('Original');
    Storage::disk('private_videos')->assertExists($video->file_path);
    expect(Storage::disk('private_videos')->allFiles())->toHaveCount(1);
});

test('stale video instances clean up the last committed replacement and delete the current file', function () {
    $disk = Storage::fake('private_videos');
    $admin = User::factory()->admin()->create();
    $original = Video::factory()->create();
    $stale = $original->fresh();
    $disk->put($original->file_path, 'original');
    $storage = app(VideoStorage::class);

    $first = $storage->save($admin, ['title' => 'First upload'], fakeMp4(), $original);
    $second = $storage->save($admin, ['title' => 'Second upload'], fakeMp4(), $stale);

    $disk->assertMissing([$original->file_path, $first->file_path]);
    $disk->assertExists($second->file_path);

    $storage->delete($stale);
    $disk->assertMissing($second->file_path);
    $this->assertModelMissing($original);
});

test('failed filesystem writes do not create a video record', function () {
    $admin = User::factory()->admin()->create();
    $disk = Mockery::mock(FilesystemAdapter::class);
    $disk->shouldReceive('putFileAs')->once()->andReturn(false);
    $disk->shouldReceive('delete')->once()->andReturn(true);
    Storage::shouldReceive('disk')->with('private_videos')->andReturn($disk);
    $this->actingAs($admin)->post(route('admin.videos.store'), ['title' => 'Write failed', 'video' => fakeMp4()])->assertSessionHasErrors('video');
    $this->assertDatabaseMissing('videos', ['title' => 'Write failed']);
});

test('an mp4 extension and client MIME cannot disguise non-video content', function () {
    Storage::fake('private_videos');
    $admin = User::factory()->admin()->create();
    $temporary = tmpfile();
    fwrite($temporary, 'This is not a video.');
    $upload = new UploadedFile(stream_get_meta_data($temporary)['uri'], 'spoof.mp4', 'video/mp4', null, true);
    $this->actingAs($admin)->post(route('admin.videos.store'), ['title' => 'Spoof', 'video' => $upload])->assertSessionHasErrors('video');
    expect(Storage::disk('private_videos')->allFiles())->toBeEmpty();
    fclose($temporary);
});

test('a database deletion failure preserves the video file', function () {
    Storage::fake('private_videos');
    $admin = User::factory()->admin()->create();
    $video = Video::factory()->create();
    Storage::disk('private_videos')->put($video->file_path, 'old file');
    Video::deleting(fn () => throw new RuntimeException('Simulated database failure'));
    $this->actingAs($admin)->delete(route('admin.videos.destroy', $video))->assertServerError();
    $this->assertDatabaseHas('videos', ['id' => $video->id]);
    Storage::disk('private_videos')->assertExists($video->file_path);
});

test('a file deletion failure is logged after the video record is deleted', function () {
    $admin = User::factory()->admin()->create();
    $video = Video::factory()->create();
    $disk = Mockery::mock(FilesystemAdapter::class);
    $disk->shouldReceive('delete')->once()->andThrow(new RuntimeException('Simulated storage failure'));
    Storage::shouldReceive('disk')->with('private_videos')->andReturn($disk);
    Log::shouldReceive('warning')->once()->with('Video file cleanup failed.', Mockery::type('array'));
    $this->actingAs($admin)->delete(route('admin.videos.destroy', $video))->assertRedirect();
    $this->assertDatabaseMissing('videos', ['id' => $video->id]);
});

test('video listing is paginated', function () {
    $admin = User::factory()->admin()->create();
    Video::factory()->count(12)->recycle($admin)->create();
    $this->actingAs($admin)->get(route('admin.videos.index'))->assertInertia(fn (Assert $page) => $page->has('videos.data', 10)->where('videos.total', 12));
});
