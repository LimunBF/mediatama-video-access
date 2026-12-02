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
            <Head title="Permintaan akses" />
            <PageIntro
                title="Permintaan akses"
                description="Tinjau permintaan pelanggan beserta periode aksesnya."
            />
            <form
                className="grid gap-2 sm:grid-cols-[minmax(12rem,19rem)_auto_auto] sm:justify-start"
                aria-label="Filter permintaan akses"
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
                    aria-label="Cari pelanggan atau video"
                    placeholder="Cari pelanggan atau video"
                    value={form.data.search}
                    onChange={(event) =>
                        form.setData('search', event.target.value)
                    }
                />
                <select
                    aria-label="Status permintaan"
                    className="h-10 rounded-md border border-input bg-card px-3 text-sm"
                    value={form.data.status}
                    onChange={(event) =>
                        form.setData('status', event.target.value)
                    }
                >
                    <option value="">Semua permintaan</option>
                    <option value="pending">Menunggu persetujuan</option>
                    <option value="approved">Disetujui</option>
                    <option value="rejected">Ditolak</option>
                </select>
                <Button className="min-h-10" disabled={form.processing}>
                    {form.processing ? 'Mencari…' : 'Filter'}
                </Button>
            </form>
            {requests.data.length ? (
                <TablePanel label="Permintaan akses">
                    <thead>
                        <tr>
                            <th scope="col">Pelanggan</th>
                            <th scope="col">Video</th>
                            <th scope="col">Akses</th>
                            <th scope="col">Tindakan</th>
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
                                        <Link href={show(item.id)}>Detail</Link>
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </TablePanel>
            ) : (
                <EmptyState title="Tidak ada permintaan akses yang cocok">
                    Coba kata kunci atau filter status lain.
                </EmptyState>
            )}
            <Pagination
                previous={requests.prev_page_url}
                next={requests.next_page_url}
            />
        </div>
    );
}
