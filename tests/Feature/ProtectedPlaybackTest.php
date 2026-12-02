<?php

use App\Models\AccessRequest;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

function playbackGrant(User $customer, Video $video, array $dates = [], string $status = AccessRequest::APPROVED): VideoAccess
{
    $item = AccessRequest::factory()->for($customer, 'customer')->for($video)->create(['status' => $status]);

    return VideoAccess::factory()->for($item)->create($dates);
}

test('customer detail contains their grant status and server time without private metadata', function () {
    $this->travelTo(Carbon::parse('2026-12-02 03:00:00 UTC'));
    $customer = User::factory()->create();
    $video = Video::factory()->create();
    playbackGrant(User::factory()->create(), $video);
    $this->actingAs($customer)->get(route('customer.videos.show', $video))
        ->assertInertia(fn (Assert $page) => $page->component('customer/video')
            ->where('playback.access', null)->where('playback.server_time', '2026-12-02T03:00:00.000000Z')
            ->missing('video.file_path')->missing('video.original_filename'));

    playbackGrant($customer, $video, ['starts_at' => now()->addHour(), 'expires_at' => now()->addHours(2)]);
    $this->get(route('customer.videos.show', $video))->assertInertia(fn (Assert $page) => $page
        ->where('playback.access.status', 'scheduled')->where('playback.access.starts_at', '2026-12-02T04:00:00+00:00'));
});

test('active access returns an inline private MP4 with full and partial byte responses', function () {
    $this->freezeSecond();
    Storage::fake('private_videos');
    $customer = User::factory()->create();
    $video = Video::factory()->create();
    Storage::disk('private_videos')->put($video->file_path, '0123456789');
    playbackGrant($customer, $video, ['starts_at' => now(), 'expires_at' => now()->addMinute()]);
    $url = route('videos.stream', $video);
    $this->actingAs($customer);

    $this->get($url)->assertOk()->assertHeader('Content-Type', 'video/mp4')
        ->assertHeader('Content-Disposition', 'inline')->assertHeader('Cache-Control', 'no-store, private')
        ->assertHeader('Content-Length', '10')->assertHeader('Accept-Ranges', 'bytes')
        ->assertHeader('X-Content-Type-Options', 'nosniff');
    $this->head($url)->assertOk()->assertHeader('Content-Length', '10');

    foreach ([
        ['bytes=2-4', 'bytes 2-4/10', '234'],
        ['bytes=-3', 'bytes 7-9/10', '789'],
        ['bytes=5-', 'bytes 5-9/10', '56789'],
    ] as [$range, $expectedRange, $expectedBody]) {
        $response = $this->get($url, ['Range' => $range])->assertStatus(206)
            ->assertHeader('Content-Range', $expectedRange)->assertHeader('Content-Length', (string) strlen($expectedBody));
        expect($response->baseResponse)->toBeInstanceOf(BinaryFileResponse::class);
        ob_start();
        $response->baseResponse->sendContent();
        expect(ob_get_clean())->toBe($expectedBody);
    }
    foreach (['bytes=20-25', 'bytes=20-', 'bytes=-0'] as $range) {
        $this->get($url, ['Range' => $range])->assertStatus(416)
            ->assertHeader('Content-Range', 'bytes */10')->assertHeader('Content-Length', '0');
    }
});

test('scheduled access opens at the exact start and consecutive range requests are denied at expiry', function () {
    $start = Carbon::parse('2026-12-02 03:00:00 UTC');
    $this->travelTo($start->copy()->subSecond());
    Storage::fake('private_videos');
    $customer = User::factory()->create();
    $video = Video::factory()->create();
    Storage::disk('private_videos')->put($video->file_path, '0123456789');
    $expiredAt = $start->copy()->addMinute();
    playbackGrant($customer, $video, ['starts_at' => $start, 'expires_at' => $expiredAt]);
    $url = route('videos.stream', $video);
    $this->actingAs($customer)->get($url, ['Range' => 'bytes=99-100'])->assertForbidden()->assertHeaderMissing('Content-Range');
    $this->travelTo($start);
    $this->get($url, ['Range' => 'bytes=0-1'])->assertStatus(206);
    $this->travelTo($expiredAt->copy()->subSecond());
    $this->get($url, ['Range' => 'bytes=2-3'])->assertStatus(206);
    $this->travelTo($expiredAt);
    $this->get($url, ['Range' => 'bytes=4-5'])->assertForbidden()->assertHeaderMissing('Content-Range');
    $this->head($url)->assertForbidden();
    $this->post(route('customer.videos.request-access', $video))->assertSessionHasNoErrors();
});

test('guests, other customers, wrong video and wrong role cannot read media', function () {
    $this->freezeSecond();
    Storage::fake('private_videos');
    $customer = User::factory()->create();
    $video = Video::factory()->create();
    $otherVideo = Video::factory()->create();
    Storage::disk('private_videos')->put($video->file_path, '0123456789');
    playbackGrant($customer, $video);
    $url = route('videos.stream', $video);
    $headers = ['Range' => 'bytes=0-1'];
    $this->get($url, $headers)->assertRedirect(route('login'))->assertHeaderMissing('Content-Range');
    $this->actingAs(User::factory()->create())->get($url, $headers)->assertForbidden()->assertHeaderMissing('Content-Range');
    $this->actingAs($customer)->get(route('videos.stream', $otherVideo), $headers)->assertForbidden();
    $this->get(route('admin.videos.preview', $video), $headers)->assertForbidden();
    $this->actingAs(User::factory()->admin()->create())->get($url, $headers)->assertForbidden();
    $this->get(route('admin.videos.preview', $video), $headers)->assertStatus(206)->assertHeader('Cache-Control', 'no-store, private');
});

test('pending rejected and revoked access never delivers media', function (string $status, bool $revoked) {
    $this->freezeSecond();
    Storage::fake('private_videos');
    $customer = User::factory()->create();
    $video = Video::factory()->create();
    Storage::disk('private_videos')->put($video->file_path, '0123456789');
    playbackGrant($customer, $video, ['revoked_at' => $revoked ? now() : null], $status);
    $this->actingAs($customer)->get(route('videos.stream', $video))->assertForbidden();
})->with([['pending', false], ['rejected', false], ['approved', true]]);

test('missing and unexpected stored media paths are safely rejected', function () {
    $this->freezeSecond();
    Storage::fake('private_videos');
    $customer = User::factory()->create();
    $video = Video::factory()->create();
    playbackGrant($customer, $video);
    $this->actingAs($customer)->get(route('videos.stream', $video))->assertNotFound();
    Storage::disk('private_videos')->put('outside.mp4', 'outside');
    $video->update(['file_path' => 'videos/../outside.mp4']);
    $this->get(route('videos.stream', $video))->assertNotFound();
    $this->get(route('videos.stream', $video->id + 1000))->assertNotFound();
});
