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
        <div className="space-y-5 p-6">
            <Head title="Access requests" />
            <h1 className="text-xl font-semibold">Access requests</h1>
            <form
                className="flex flex-wrap gap-2"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.get(index.url(), {
                        ...adminVisitErrors,
                        preserveState: true,
                    });
                }}
            >
                <Input
                    className="max-w-72"
                    aria-label="Search customers or videos"
                    placeholder="Search customers or videos"
                    value={form.data.search}
                    onChange={(event) =>
                        form.setData('search', event.target.value)
                    }
                />
                <select
                    aria-label="Request status"
                    className="rounded-md border bg-background px-2"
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
                <Button disabled={form.processing}>
                    {form.processing ? 'Searching…' : 'Filter'}
                </Button>
            </form>
            {requests.data.length ? (
                <div className="overflow-x-auto rounded-md border">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="p-3">Customer</th>
                                <th className="p-3">Video</th>
                                <th className="p-3">Access</th>
                                <th className="p-3">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.data.map((item) => (
                                <tr key={item.id} className="border-b">
                                    <td className="p-3">{item.customer}</td>
                                    <td className="p-3">{item.video}</td>
                                    <td className="p-3">
                                        <AccessStatus access={item} />
                                    </td>
                                    <td className="p-3">
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                        >
                                            <Link href={show(item.id)}>
                                                Details
                                            </Link>
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p>No requests match these filters.</p>
            )}
            <Pagination
                previous={requests.prev_page_url}
                next={requests.next_page_url}
            />
        </div>
    );
}
