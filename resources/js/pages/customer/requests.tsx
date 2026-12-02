import { Head, Link } from '@inertiajs/react';
import {
    AccessStatus,
    formatAccessDate,
    type Access,
    type PageList,
} from '@/components/access-status';
import { Pagination } from '@/components/admin-table-controls';
import { Button } from '@/components/ui/button';
import { EmptyState, PageIntro } from '@/components/workspace-ui';
import { index } from '@/routes/customer/requests';
import { index as catalog, show } from '@/routes/customer/videos';

type Item = Access & {
    id: number;
    video: string;
    video_id: number;
    requested_at: string;
};
export default function History({
    requests,
    current,
}: {
    requests: PageList<Item>;
    current: boolean;
}) {
    const title = current ? 'Current permissions' : 'Request history';
    return (
        <div className="workspace-page">
            <Head title={title} />
            <PageIntro
                title={title}
                description={
                    current
                        ? 'Your active and scheduled access windows.'
                        : 'Track decisions and find past access windows.'
                }
            />
            <nav aria-label="Access requests" className="flex flex-wrap gap-2">
                <Button asChild variant={current ? 'outline' : 'default'}>
                    <Link
                        href={index()}
                        aria-current={current ? undefined : 'page'}
                    >
                        All requests
                    </Link>
                </Button>
                <Button asChild variant={current ? 'default' : 'outline'}>
                    <Link
                        href={index({ query: { current: 1 } })}
                        aria-current={current ? 'page' : undefined}
                    >
                        Current permissions
                    </Link>
                </Button>
            </nav>
            {requests.data.length ? (
                <ul className="divide-y rounded-xl border bg-card">
                    {requests.data.map((item) => (
                        <li
                            key={item.id}
                            className="flex flex-wrap items-start justify-between gap-3 p-4"
                        >
                            <div className="min-w-0">
                                <Link
                                    className="font-medium wrap-anywhere underline-offset-4 hover:underline"
                                    href={show(item.video_id)}
                                >
                                    {item.video}
                                </Link>
                                <p className="text-sm text-muted-foreground">
                                    Requested{' '}
                                    {formatAccessDate(item.requested_at)}
                                </p>
                            </div>
                            <AccessStatus access={item} />
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState
                    title={
                        current
                            ? 'No active or scheduled access'
                            : 'No access requests yet'
                    }
                    action={
                        <Button asChild variant="outline">
                            <Link href={catalog()}>Browse catalog</Link>
                        </Button>
                    }
                >
                    {current
                        ? 'Approved videos appear here until their access windows end.'
                        : 'Request access from a video in the catalog.'}
                </EmptyState>
            )}
            <Pagination
                previous={requests.prev_page_url}
                next={requests.next_page_url}
            />
        </div>
    );
}
