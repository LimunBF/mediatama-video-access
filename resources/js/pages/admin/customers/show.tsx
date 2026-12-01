import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import * as routes from '@/routes/admin/customers';

type Customer = { id: number; name: string; email: string; created_at: string };
export default function CustomerShow({ customer }: { customer: Customer }) {
    return (
        <div className="space-y-4 p-6">
            <Head title="Customer" />
            <h1 className="text-xl font-semibold">{customer.name}</h1>
            <p>{customer.email}</p>
            <p className="text-sm text-muted-foreground">
                Created: {new Date(customer.created_at).toLocaleDateString()}
            </p>
            <div className="flex gap-2">
                <Button asChild>
                    <Link href={routes.edit(customer.id)}>Edit</Link>
                </Button>
                <Button variant="outline" asChild>
                    <Link href={routes.index()}>Back</Link>
                </Button>
            </div>
        </div>
    );
}
