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
            <Head title={video ? 'Edit video' : 'Upload video'} />
            <PageIntro
                title={video ? 'Edit video' : 'Upload video'}
                description="MP4 files are stored privately. Maximum file size is 100 MiB."
            />
            {video && (
                <section className="space-y-2 rounded-xl border bg-card p-4">
                    <h2 className="font-medium">Admin preview</h2>
                    <video
                        controls
                        preload="metadata"
                        playsInline
                        aria-label="Current video preview"
                        className="aspect-video w-full rounded-md bg-black"
                        src={routes.preview.url(video.id)}
                    >
                        Your browser does not support video playback.
                    </video>
                </section>
            )}
            <form
                onSubmit={submit}
                className="workspace-form"
                aria-busy={form.processing}
            >
                <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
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
                    <Label htmlFor="description">Description</Label>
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
                        {video ? 'Replace file (optional)' : 'Video file'}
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
                                Current file: {video.original_filename}. Leave
                                this empty to keep it.
                            </>
                        ) : (
                            'Choose an MP4 file from your device.'
                        )}
                    </p>
                    <InputError id="video-error" message={form.errors.video} />
                </div>
                {form.progress && (
                    <div className="rounded-lg border bg-muted p-3 text-sm">
                        <label htmlFor="upload-progress">
                            {form.progress.percentage === 100
                                ? 'Upload complete. Saving video…'
                                : 'Uploading: ' +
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
                            ? 'Saving…'
                            : video
                              ? 'Save changes'
                              : 'Upload video'}
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={routes.index()}>Cancel</Link>
                    </Button>
                </div>
            </form>
        </div>
    );
}
