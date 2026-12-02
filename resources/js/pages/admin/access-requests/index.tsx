import { Head, Link, useForm } from '@inertiajs/react';
import {
    AccessStatus,
    type Access,
    type PageList,
} from '@/components/access-status';
import {
    Pagination,
    adminVisitErrors,
} from '@/components/admin-table-controls';
import { EmptyState, PageIntro, TablePanel } from '@/components/workspace-ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { index, show } from '@/routes/admin/access-requests';

type Item = Access & { id: number; customer: string; video: string };
export default function Requests({
    requests,
    search,
    status,
}: {
    requests: PageList<Item>;
    search: string;
    status: string;
}) {
    const form = useForm({ search, status });
    return (
        <div className="workspace-page">
            <Head title="Access requests" />
            <PageIntro
                title="Access requests"
                description="Review customer requests and access windows."
            />
            <form
                className="grid gap-2 sm:grid-cols-[minmax(12rem,19rem)_auto_auto] sm:justify-start"
                aria-label="Filter access requests"
                aria-busy={form.processing}
                onSubmit={(event) => {
                    event.preventDefault();
                    form.get(index.url(), {
                        ...adminVisitErrors,
                        preserveState: true,
                    });
                }}
            >
                <Input
                    className="h-10"
                    type="search"
                    aria-label="Search customers or videos"
                    placeholder="Search customers or videos"
                    value={form.data.search}
                    onChange={(event) =>
                        form.setData('search', event.target.value)
                    }
                />
                <select
                    aria-label="Request status"
                    className="h-10 rounded-md border border-input bg-card px-3 text-sm"
                    value={form.data.status}
                    onChange={(event) =>
                        form.setData('status', event.target.value)
                    }
                >
                    <option value="">All requests</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>
                <Button className="min-h-10" disabled={form.processing}>
                    {form.processing ? 'Searching…' : 'Filter'}
                </Button>
            </form>
            {requests.data.length ? (
                <TablePanel label="Access requests">
                    <thead>
                        <tr>
                            <th scope="col">Customer</th>
                            <th scope="col">Video</th>
                            <th scope="col">Access</th>
                            <th scope="col">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {requests.data.map((item) => (
                            <tr key={item.id}>
                                <td className="font-medium wrap-anywhere">
                                    {item.customer}
                                </td>
                                <td className="wrap-anywhere">{item.video}</td>
                                <td className="wrap-anywhere">
                                    <AccessStatus access={item} />
                                </td>
                                <td className="wrap-anywhere">
                                    <Button asChild variant="outline" size="sm">
                                        <Link href={show(item.id)}>
                                            Details
                                        </Link>
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </TablePanel>
            ) : (
                <EmptyState title="No matching access requests">
                    Try another search or status filter.
                </EmptyState>
            )}
            <Pagination
                previous={requests.prev_page_url}
                next={requests.next_page_url}
            />
        </div>
    );
}
