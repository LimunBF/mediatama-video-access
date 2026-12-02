import { Head, Link, useForm } from '@inertiajs/react';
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
import {
    EmptyState,
    PageIntro,
    VideoPlaceholder,
} from '@/components/workspace-ui';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { index, requestAccess, show } from '@/routes/customer/videos';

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
        <Card className="overflow-hidden py-0">
            <VideoPlaceholder />
            <CardHeader className="min-w-0 px-4 sm:px-5">
                <CardTitle className="text-lg leading-snug wrap-anywhere">
                    {video.title}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-4 pb-4 sm:px-5">
                {video.description && (
                    <p className="break-words whitespace-pre-wrap">
                        {video.description}
                    </p>
                )}
                <AccessStatus access={video.access} />
                <div className="flex flex-wrap gap-2">
                    <Button
                        asChild
                        variant={status === 'active' ? 'default' : 'outline'}
                        className="min-h-10"
                    >
                        <Link href={show(video.id)}>
                            {status === 'active'
                                ? 'Watch video'
                                : status === 'scheduled'
                                  ? 'View schedule'
                                  : status === 'pending'
                                    ? 'View request status'
                                    : 'Video details'}
                        </Link>
                    </Button>
                    {canRequest && (
                        <Button
                            className="min-h-10"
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
                </div>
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
        <div className="workspace-page">
            <Head title="Video catalog" />
            <PageIntro
                title="Video catalog"
                description="Browse the library and check access for each video."
            />
            <Search url={index.url()} search={search} />
            {videos.data.length ? (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {videos.data.map((video) => (
                        <VideoCard key={video.id} video={video} />
                    ))}
                </div>
            ) : (
                <EmptyState title="No videos to show">
                    {search
                        ? 'Try a different title.'
                        : 'Videos will appear here when they are added to the library.'}
                </EmptyState>
            )}
            <Pagination
                previous={videos.prev_page_url}
                next={videos.next_page_url}
            />
        </div>
    );
}
