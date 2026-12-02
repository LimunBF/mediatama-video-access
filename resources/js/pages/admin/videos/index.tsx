import { Head, Link } from '@inertiajs/react';
import {
    DeleteConfirmation,
    Pagination,
    Search,
} from '@/components/admin-table-controls';
import { EmptyState, PageIntro, TablePanel } from '@/components/workspace-ui';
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
        <div className="workspace-page">
            <Head title="Videos" />
            <PageIntro
                title="Videos"
                description="Manage privately stored videos and preview uploads."
                actions={
                    <Button asChild>
                        <Link href={routes.create()}>Upload video</Link>
                    </Button>
                }
            />
            <Search url={routes.index.url()} search={search} />
            {videos.data.length > 0 ? (
                <TablePanel label="Video library">
                    <thead>
                        <tr>
                            <th scope="col">Title</th>
                            <th scope="col">File</th>
                            <th scope="col">Size</th>
                            <th scope="col">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {videos.data.map((video) => (
                            <tr key={video.id}>
                                <td className="font-medium wrap-anywhere">
                                    {video.title}
                                </td>
                                <td className="wrap-anywhere">
                                    {video.original_filename}
                                </td>
                                <td className="wrap-anywhere">
                                    {(video.file_size / 1048576).toFixed(2)} MiB
                                </td>
                                <td>
                                    <div className="flex flex-wrap gap-1">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="min-h-10"
                                            asChild
                                        >
                                            <Link href={routes.edit(video.id)}>
                                                Edit
                                            </Link>
                                        </Button>
                                        <DeleteConfirmation
                                            url={routes.destroy.url(video.id)}
                                            item={video.title}
                                        />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </TablePanel>
            ) : (
                <EmptyState title="No videos to show">
                    Try a different title, or upload an MP4 to start your
                    library.
                </EmptyState>
            )}
            <Pagination
                previous={videos.prev_page_url}
                next={videos.next_page_url}
            />
        </div>
    );
}
