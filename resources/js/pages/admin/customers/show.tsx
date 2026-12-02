import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { formatAccessDate } from '@/components/access-status';
import { PageIntro } from '@/components/workspace-ui';
import * as routes from '@/routes/admin/customers';

type Customer = { id: number; name: string; email: string; created_at: string };
export default function CustomerShow({ customer }: { customer: Customer }) {
    return (
        <div className="workspace-page">
            <Head title="Pelanggan" />
            <PageIntro
                title={customer.name}
                description="Detail akun pelanggan"
            />
            <dl className="grid max-w-2xl gap-5 rounded-xl border bg-card p-4 sm:grid-cols-2 sm:p-6">
                <div>
                    <dt className="text-sm text-muted-foreground">
                        Alamat email
                    </dt>
                    <dd className="font-medium wrap-anywhere">
                        {customer.email}
                    </dd>
                </div>
                <div>
                    <dt className="text-sm text-muted-foreground">
                        Akun dibuat
                    </dt>
                    <dd>{formatAccessDate(customer.created_at)}</dd>
                </div>
            </dl>
            <div className="flex gap-2">
                <Button asChild>
                    <Link href={routes.edit(customer.id)}>Edit</Link>
                </Button>
                <Button variant="outline" asChild>
                    <Link href={routes.index()}>Kembali</Link>
                </Button>
            </div>
        </div>
    );
}
