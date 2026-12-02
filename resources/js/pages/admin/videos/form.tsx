import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { adminVisitErrors } from '@/components/admin-table-controls';
import { fieldError, PageIntro } from '@/components/workspace-ui';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as routes from '@/routes/admin/videos';

type Video = {
    id: number;
    title: string;
    description: string | null;
    original_filename: string;
};
export default function VideoForm({ video }: { video: Video | null }) {
    const form = useForm<{
        title: string;
        description: string;
        video: File | null;
    }>({
        title: video?.title ?? '',
        description: video?.description ?? '',
        video: null,
    });
    function submit(event: FormEvent) {
        event.preventDefault();
        if (video) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(routes.update.url(video.id), {
                ...adminVisitErrors,
                forceFormData: true,
            });
        } else
            form.post(routes.store.url(), {
                ...adminVisitErrors,
                forceFormData: true,
            });
    }
    return (
        <div className="workspace-page max-w-xl">
            <Head title={video ? 'Edit video' : 'Unggah video'} />
            <PageIntro
                title={video ? 'Edit video' : 'Unggah video'}
                description="File MP4 disimpan secara privat. Ukuran maksimal 100 MiB."
            />
            {video && (
                <section className="space-y-2 rounded-xl border bg-card p-4">
                    <h2 className="font-medium">Pratinjau admin</h2>
                    <video
                        controls
                        preload="metadata"
                        playsInline
                        aria-label="Pratinjau video saat ini"
                        className="aspect-video w-full rounded-md bg-black"
                        src={routes.preview.url(video.id)}
                    >
                        Browser Anda tidak mendukung pemutaran video.
                    </video>
                </section>
            )}
            <form
                onSubmit={submit}
                className="workspace-form"
                aria-busy={form.processing}
            >
                <div className="space-y-2">
                    <Label htmlFor="title">Judul</Label>
                    <Input
                        id="title"
                        {...fieldError('title', form.errors.title)}
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        required
                        maxLength={255}
                    />
                    <InputError id="title-error" message={form.errors.title} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="description">Deskripsi</Label>
                    <textarea
                        id="description"
                        {...fieldError('description', form.errors.description)}
                        className="w-full rounded-md border border-input bg-card p-2"
                        rows={4}
                        value={form.data.description}
                        onChange={(e) =>
                            form.setData('description', e.target.value)
                        }
                    />
                    <InputError
                        id="description-error"
                        message={form.errors.description}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="video">
                        {video ? 'Ganti file (opsional)' : 'File video'}
                    </Label>
                    <Input
                        id="video"
                        {...fieldError(
                            'video',
                            form.errors.video,
                            'video-hint',
                        )}
                        className="h-11 file:mr-3"
                        type="file"
                        accept=".mp4,video/mp4"
                        required={!video}
                        onChange={(e) =>
                            form.setData('video', e.target.files?.[0] ?? null)
                        }
                    />
                    <p
                        id="video-hint"
                        className="text-sm wrap-anywhere text-muted-foreground"
                    >
                        {video ? (
                            <>
                                File saat ini: {video.original_filename}.
                                Kosongkan kolom ini untuk mempertahankan file
                                tersebut.
                            </>
                        ) : (
                            'Pilih file MP4 dari perangkat Anda.'
                        )}
                    </p>
                    <InputError id="video-error" message={form.errors.video} />
                </div>
                {form.progress && (
                    <div className="rounded-lg border bg-muted p-3 text-sm">
                        <label htmlFor="upload-progress">
                            {form.progress.percentage === 100
                                ? 'Unggahan selesai. Menyimpan video…'
                                : 'Mengunggah: ' +
                                  (form.progress.percentage ?? 0) +
                                  '%'}
                        </label>
                        <progress
                            id="upload-progress"
                            className="w-full accent-primary"
                            value={form.progress.percentage}
                            max={100}
                        />
                    </div>
                )}
                <div className="flex gap-2">
                    <Button disabled={form.processing}>
                        {form.processing
                            ? 'Menyimpan…'
                            : video
                              ? 'Simpan perubahan'
                              : 'Unggah video'}
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={routes.index()}>Batal</Link>
                    </Button>
                </div>
            </form>
        </div>
    );
}
