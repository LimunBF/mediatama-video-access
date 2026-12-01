import { Head, Link } from '@inertiajs/react';
import {
    DeleteConfirmation,
    Pagination,
    Search,
} from '@/components/admin-table-controls';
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
        <div className="space-y-5 p-6">
            <Head title="Customers" />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-semibold">Customers</h1>
                <Button asChild>
                    <Link href={routes.create()}>Add customer</Link>
                </Button>
            </div>
            <Search url={routes.index.url()} search={search} />
            <div className="overflow-x-auto rounded-md border">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b">
                            <th className="p-3">Name</th>
                            <th className="p-3">Email</th>
                            <th className="p-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {customers.data.map((customer) => (
                            <tr key={customer.id} className="border-b">
                                <td className="p-3">{customer.name}</td>
                                <td className="p-3">{customer.email}</td>
                                <td className="flex flex-wrap gap-2 p-3">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={routes.show(customer.id)}>
                                            View
                                        </Link>
                                    </Button>
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={routes.edit(customer.id)}>
                                            Edit
                                        </Link>
                                    </Button>
                                    <DeleteConfirmation
                                        url={routes.destroy.url(customer.id)}
                                        item={customer.name}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {customers.data.length === 0 && (
                    <p className="p-4 text-sm text-muted-foreground">
                        No customers found.
                    </p>
                )}
            </div>
            <Pagination
                previous={customers.prev_page_url}
                next={customers.next_page_url}
            />
        </div>
    );
}
