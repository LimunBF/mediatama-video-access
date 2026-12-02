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
            <Head title="Customers" />
            <PageIntro
                title="Customers"
                description="Manage customer accounts and their access."
                actions={
                    <Button asChild>
                        <Link href={routes.create()}>Add customer</Link>
                    </Button>
                }
            />
            <Search
                url={routes.index.url()}
                search={search}
                placeholder="Search by name or email"
            />
            {customers.data.length > 0 ? (
                <TablePanel label="Customer accounts">
                    <thead>
                        <tr>
                            <th scope="col">Name</th>
                            <th scope="col">Email</th>
                            <th scope="col">Actions</th>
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
                                                View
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
                <EmptyState title="No customers to show">
                    Try a different name or email, or add a customer.
                </EmptyState>
            )}
            <Pagination
                previous={customers.prev_page_url}
                next={customers.next_page_url}
            />
        </div>
    );
}
