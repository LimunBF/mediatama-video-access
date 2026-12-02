import { Head, Link } from '@inertiajs/react';
import {
    DeleteConfirmation,
    Pagination,
    Search,
} from '@/components/admin-table-controls';
import { EmptyState, PageIntro, TablePanel } from '@/components/workspace-ui';
import { Button } from '@/components/ui/button';
import * as routes from '@/routes/admin/customers';

type Customer = { id: number; name: string; email: string };
type Paginated = {
    data: Customer[];
    prev_page_url: string | null;
    next_page_url: string | null;
};

export default function CustomerIndex({
    customers,
    search,
}: {
    customers: Paginated;
    search: string;
}) {
    return (
        <div className="workspace-page">
            <Head title="Pelanggan" />
            <PageIntro
                title="Pelanggan"
                description="Kelola akun pelanggan dan aksesnya."
                actions={
                    <Button asChild>
                        <Link href={routes.create()}>Tambah pelanggan</Link>
                    </Button>
                }
            />
            <Search
                url={routes.index.url()}
                search={search}
                placeholder="Cari berdasarkan nama atau email"
            />
            {customers.data.length > 0 ? (
                <TablePanel label="Akun pelanggan">
                    <thead>
                        <tr>
                            <th scope="col">Nama</th>
                            <th scope="col">Email</th>
                            <th scope="col">Tindakan</th>
                        </tr>
                    </thead>
                    <tbody>
                        {customers.data.map((customer) => (
                            <tr key={customer.id}>
                                <td className="font-medium wrap-anywhere">
                                    {customer.name}
                                </td>
                                <td className="wrap-anywhere">
                                    {customer.email}
                                </td>
                                <td>
                                    <div className="flex flex-wrap gap-1">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="min-h-10"
                                            asChild
                                        >
                                            <Link
                                                href={routes.show(customer.id)}
                                            >
                                                Lihat
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="min-h-10"
                                            asChild
                                        >
                                            <Link
                                                href={routes.edit(customer.id)}
                                            >
                                                Edit
                                            </Link>
                                        </Button>
                                        <DeleteConfirmation
                                            url={routes.destroy.url(
                                                customer.id,
                                            )}
                                            item={customer.name}
                                        />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </TablePanel>
            ) : (
                <EmptyState title="Tidak ada pelanggan untuk ditampilkan">
                    Coba nama atau email lain, atau tambahkan pelanggan.
                </EmptyState>
            )}
            <Pagination
                previous={customers.prev_page_url}
                next={customers.next_page_url}
            />
        </div>
    );
}
