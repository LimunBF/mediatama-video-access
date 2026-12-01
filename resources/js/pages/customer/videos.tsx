import { Head, useForm } from '@inertiajs/react';
import {
    AccessStatus,
    type Access,
    type PageList,
} from '@/components/access-status';
import {
    Search,
    Pagination,
    adminVisitErrors,
} from '@/components/admin-table-controls';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { index, requestAccess } from '@/routes/customer/videos';

type Video = {
    id: number;
    title: string;
    description: string | null;
    access: Access | null;
};

function VideoCard({ video }: { video: Video }) {
    const form = useForm<{ access?: string }>({});
    const status = video.access?.status;
    const canRequest =
        !status || ['expired', 'rejected', 'revoked'].includes(status);
    return (
        <Card>
            <CardHeader>
                <CardTitle>{video.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {video.description && (
                    <p className="break-words whitespace-pre-wrap">
                        {video.description}
                    </p>
                )}
                <AccessStatus access={video.access} />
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
                            ? 'Requesting…'
                            : status
                              ? 'Request again'
                              : 'Request access'}
                    </Button>
                )}
                <InputError message={form.errors.access} />
            </CardContent>
        </Card>
    );
}

export default function Catalog({
    videos,
    search,
}: {
    videos: PageList<Video>;
    search: string;
}) {
    return (
        <div className="space-y-5 p-6">
            <Head title="Video catalog" />
            <h1 className="text-xl font-semibold">Video catalog</h1>
            <Search url={index.url()} search={search} />
            {videos.data.length ? (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {videos.data.map((video) => (
                        <VideoCard key={video.id} video={video} />
                    ))}
                </div>
            ) : (
                <p>No videos found.</p>
            )}
            <Pagination
                previous={videos.prev_page_url}
                next={videos.next_page_url}
            />
        </div>
    );
}
