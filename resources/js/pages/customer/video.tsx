import { Head, Link, router, useForm } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessStatus, type Access } from '@/components/access-status';
import { adminVisitErrors } from '@/components/admin-table-controls';
import InputError from '@/components/input-error';
import { PageIntro } from '@/components/workspace-ui';
import { Button } from '@/components/ui/button';
import { index, requestAccess } from '@/routes/customer/videos';
import { stream } from '@/routes/videos';

type Playback = { access: Access | null; server_time: string };
type Video = { id: number; title: string; description: string | null };

function refreshPlayback() {
    router.reload({ only: ['playback'], ...adminVisitErrors });
}

function clearMedia(player: HTMLVideoElement) {
    player.pause();
    if (player.hasAttribute('src')) {
        player.removeAttribute('src');
        player.load();
    }
}

function formatRemaining(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return [hours, minutes, seconds % 60]
        .map((part) => String(part).padStart(2, '0'))
        .join(':');
}

export default function VideoDetails({
    video,
    playback,
}: {
    video: Video;
    playback: Playback;
}) {
    const player = useRef<HTMLVideoElement>(null);
    const attachPlayer = useCallback(
        (element: HTMLVideoElement | null) => {
            if (!element) return;
            player.current = element;
            element.src = stream.url(video.id);

            return () => {
                clearMedia(element);
                player.current = null;
            };
        },
        [video.id],
    );
    const form = useForm<{ access?: string }>({});
    const [estimatedTime, setEstimatedTime] = useState(0);
    const [mediaError, setMediaError] = useState(false);
    const [ready, setReady] = useState(false);
    const { access, server_time } = playback;
    const status = access?.status;
    const start = access?.starts_at ? Date.parse(access.starts_at) : null;
    const expiry = access?.expires_at ? Date.parse(access.expires_at) : null;
    const serverTime = Date.parse(server_time);
    const now = Math.max(estimatedTime, serverTime);
    const expired = status === 'active' && expiry !== null && now >= expiry;
    const active = status === 'active' && !expired;
    const canRequest =
        expired ||
        !status ||
        ['expired', 'rejected', 'revoked'].includes(status);

    useEffect(() => {
        const receivedAt = performance.now();
        let boundaryChecked = false;
        const tick = (refreshAtBoundary = true) => {
            const time = serverTime + performance.now() - receivedAt;
            setEstimatedTime(time);
            const ended =
                status === 'active' && expiry !== null && time >= expiry;
            const started =
                status === 'scheduled' && start !== null && time >= start;
            if (ended && player.current) {
                clearMedia(player.current);
            }
            if (!boundaryChecked && (ended || started)) {
                boundaryChecked = true;
                if (refreshAtBoundary && document.visibilityState === 'visible')
                    refreshPlayback();
            }
        };

        const interval =
            status === 'active' || status === 'scheduled'
                ? window.setInterval(tick, 250)
                : undefined;
        const onVisibility = () => {
            if (document.visibilityState === 'visible') {
                tick(false);
                refreshPlayback();
            }
        };
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            window.clearInterval(interval);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, [serverTime, status, start, expiry]);

    return (
        <div className="workspace-page max-w-5xl">
            <Head title={video.title} />
            <Button asChild variant="outline">
                <Link href={index()}>Kembali ke katalog</Link>
            </Button>
            <PageIntro title={video.title} />
            {video.description && (
                <p className="break-words whitespace-pre-wrap">
                    {video.description}
                </p>
            )}
            <div className="space-y-3 rounded-xl border bg-card p-4">
                <AccessStatus
                    access={
                        expired && access
                            ? { ...access, status: 'expired' }
                            : access
                    }
                />
                {status === 'scheduled' && (
                    <p className="text-sm">
                        Video dapat diputar saat akses terjadwal dimulai.
                    </p>
                )}
                {(expired || status === 'expired') && (
                    <p role="status" className="text-sm">
                        Akses Anda sudah kedaluwarsa. Anda dapat mengajukan
                        ulang.
                    </p>
                )}
                {status === 'pending' && (
                    <p className="text-sm">
                        Permintaan Anda menunggu persetujuan.
                    </p>
                )}
                {status === 'rejected' && (
                    <p className="text-sm">
                        Permintaan Anda ditolak. Anda dapat mengajukan ulang.
                    </p>
                )}
                {active && expiry !== null && (
                    <p className="text-sm">
                        Sisa waktu{' '}
                        <span className="ml-1 rounded-md bg-primary/10 px-2 py-1 font-mono font-medium text-primary tabular-nums">
                            {formatRemaining(Math.ceil((expiry - now) / 1000))}
                        </span>
                    </p>
                )}
            </div>
            {active && expiry !== null && (
                <>
                    {mediaError ? (
                        <div className="space-y-3 rounded-xl border bg-card p-4">
                            <p role="alert">
                                Video tidak dapat diputar. Coba lagi untuk
                                memeriksa akses dan memuat ulang pemutar.
                            </p>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    router.reload({
                                        only: ['playback'],
                                        ...adminVisitErrors,
                                        onSuccess: () => {
                                            setReady(false);
                                            setMediaError(false);
                                        },
                                    });
                                }}
                            >
                                Coba putar lagi
                            </Button>
                        </div>
                    ) : (
                        <div className="relative overflow-hidden rounded-xl border bg-black">
                            {!ready && (
                                <p
                                    role="status"
                                    className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-black/60 text-sm text-white"
                                >
                                    Memuat video…
                                </p>
                            )}
                            <video
                                ref={attachPlayer}
                                controls
                                aria-label={video.title}
                                playsInline
                                preload="metadata"
                                className="aspect-video w-full rounded-md bg-black"
                                onLoadedMetadata={() => setReady(true)}
                                onError={(event) => {
                                    if (
                                        !event.currentTarget.hasAttribute('src')
                                    )
                                        return;
                                    setMediaError(true);
                                    refreshPlayback();
                                }}
                            >
                                Browser Anda tidak mendukung pemutaran video.
                            </video>
                        </div>
                    )}
                </>
            )}
            {canRequest && (
                <Button
                    disabled={form.processing}
                    onClick={() =>
                        form.post(requestAccess.url(video.id), {
                            ...adminVisitErrors,
                            preserveScroll: true,
                        })
                    }
                >
                    {form.processing
                        ? 'Mengajukan…'
                        : status
                          ? 'Ajukan ulang'
                          : 'Ajukan akses'}
                </Button>
            )}
            <InputError message={form.errors.access} />
        </div>
    );
}
