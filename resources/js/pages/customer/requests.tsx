import { Head, Link } from '@inertiajs/react';
import {
    AccessStatus,
    formatAccessDate,
    type Access,
    type PageList,
} from '@/components/access-status';
import { Pagination } from '@/components/admin-table-controls';
import { Button } from '@/components/ui/button';
import { index } from '@/routes/customer/requests';

type Item = Access & { id: number; video: string; requested_at: string };
export default function History({
    requests,
    current,
}: {
    requests: PageList<Item>;
    current: boolean;
}) {
    const title = current ? 'Current permissions' : 'Request history';
    return (
        <div className="space-y-5 p-6">
            <Head title={title} />
            <h1 className="text-xl font-semibold">{title}</h1>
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
                <ul className="divide-y rounded-md border">
                    {requests.data.map((item) => (
                        <li
                            key={item.id}
                            className="flex flex-wrap items-start justify-between gap-3 p-4"
                        >
                            <div>
                                <p className="font-medium">{item.video}</p>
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
                <p>
                    {current
                        ? 'No active or scheduled permissions.'
                        : 'No access requests yet.'}
                </p>
            )}
            <Pagination
                previous={requests.prev_page_url}
                next={requests.next_page_url}
            />
        </div>
    );
}
