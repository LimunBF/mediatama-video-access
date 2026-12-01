import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { adminVisitErrors } from '@/components/admin-table-controls';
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
        <div className="max-w-xl space-y-5 p-6">
            <Head title={video ? 'Edit video' : 'Upload video'} />
            <h1 className="text-xl font-semibold">
                {video ? 'Edit video' : 'Upload video'}
            </h1>
            {video && (
                <section className="space-y-2">
                    <h2 className="font-medium">Preview</h2>
                    <video
                        controls
                        preload="metadata"
                        className="w-full rounded-md bg-black"
                        src={routes.preview.url(video.id)}
                    >
                        Your browser does not support video playback.
                    </video>
                </section>
            )}
            <form onSubmit={submit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                        id="title"
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        required
                        maxLength={255}
                    />
                    <InputError message={form.errors.title} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <textarea
                        id="description"
                        className="w-full rounded-md border bg-background p-2"
                        rows={4}
                        value={form.data.description}
                        onChange={(e) =>
                            form.setData('description', e.target.value)
                        }
                    />
                    <InputError message={form.errors.description} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="video">
                        {video ? 'Replace file (optional)' : 'Video file'}
                    </Label>
                    <Input
                        id="video"
                        type="file"
                        accept=".mp4,video/mp4"
                        required={!video}
                        onChange={(e) =>
                            form.setData('video', e.target.files?.[0] ?? null)
                        }
                    />
                    <p className="text-sm text-muted-foreground">
                        MP4 only, maximum 100 MiB.
                        {video && (
                            <> Current file: {video.original_filename}.</>
                        )}
                    </p>
                    <InputError message={form.errors.video} />
                </div>
                {form.progress && (
                    <div>
                        <label htmlFor="upload-progress">
                            Uploading: {form.progress.percentage}%
                        </label>
                        <progress
                            id="upload-progress"
                            className="w-full"
                            value={form.progress.percentage}
                            max={100}
                        />
                    </div>
                )}
                <div className="flex gap-2">
                    <Button disabled={form.processing}>
                        {form.processing ? 'Saving…' : 'Save'}
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={routes.index()}>Cancel</Link>
                    </Button>
                </div>
            </form>
        </div>
    );
}
