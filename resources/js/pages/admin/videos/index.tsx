import { Head, Link } from '@inertiajs/react';
import {
    DeleteConfirmation,
    Pagination,
    Search,
} from '@/components/admin-table-controls';
import { Button } from '@/components/ui/button';
import * as routes from '@/routes/admin/videos';

type Video = {
    id: number;
    title: string;
    original_filename: string;
    file_size: number;
};
type Paginated = {
    data: Video[];
    prev_page_url: string | null;
    next_page_url: string | null;
};
export default function VideoIndex({
    videos,
    search,
}: {
    videos: Paginated;
    search: string;
}) {
    return (
        <div className="space-y-5 p-6">
            <Head title="Videos" />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-semibold">Videos</h1>
                <Button asChild>
                    <Link href={routes.create()}>Upload video</Link>
                </Button>
            </div>
            <Search url={routes.index.url()} search={search} />
            <div className="overflow-x-auto rounded-md border">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b">
                            <th className="p-3">Title</th>
                            <th className="p-3">File</th>
                            <th className="p-3">Size</th>
                            <th className="p-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {videos.data.map((video) => (
                            <tr key={video.id} className="border-b">
                                <td className="p-3">{video.title}</td>
                                <td className="p-3">
                                    {video.original_filename}
                                </td>
                                <td className="p-3">
                                    {(video.file_size / 1048576).toFixed(2)} MiB
                                </td>
                                <td className="flex gap-2 p-3">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={routes.edit(video.id)}>
                                            Edit
                                        </Link>
                                    </Button>
                                    <DeleteConfirmation
                                        url={routes.destroy.url(video.id)}
                                        item={video.title}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {videos.data.length === 0 && (
                    <p className="p-4 text-sm text-muted-foreground">
                        No videos found.
                    </p>
                )}
            </div>
            <Pagination
                previous={videos.prev_page_url}
                next={videos.next_page_url}
            />
        </div>
    );
}
