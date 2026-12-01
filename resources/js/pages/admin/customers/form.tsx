import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { adminVisitErrors } from '@/components/admin-table-controls';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as routes from '@/routes/admin/customers';

type Customer = { id: number; name: string; email: string };
export default function CustomerForm({
    customer,
}: {
    customer: Customer | null;
}) {
    const form = useForm({
        name: customer?.name ?? '',
        email: customer?.email ?? '',
        password: '',
        password_confirmation: '',
    });
    function submit(event: FormEvent) {
        event.preventDefault();
        if (customer)
            form.put(routes.update.url(customer.id), adminVisitErrors);
        else form.post(routes.store.url(), adminVisitErrors);
    }
    return (
        <div className="max-w-xl space-y-5 p-6">
            <Head title={customer ? 'Edit customer' : 'Add customer'} />
            <h1 className="text-xl font-semibold">
                {customer ? 'Edit customer' : 'Add customer'}
            </h1>
            <form onSubmit={submit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                        id="name"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        required
                    />
                    <InputError message={form.errors.name} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        required
                    />
                    <InputError message={form.errors.email} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password">
                        Password{' '}
                        {customer && '(leave blank to keep current password)'}
                    </Label>
                    <Input
                        id="password"
                        type="password"
                        autoComplete="new-password"
                        value={form.data.password}
                        onChange={(e) =>
                            form.setData('password', e.target.value)
                        }
                        required={!customer}
                    />
                    <InputError message={form.errors.password} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password_confirmation">
                        Confirm password
                    </Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        autoComplete="new-password"
                        value={form.data.password_confirmation}
                        onChange={(e) =>
                            form.setData(
                                'password_confirmation',
                                e.target.value,
                            )
                        }
                        required={!customer}
                    />
                </div>
                <div className="flex gap-2">
                    <Button disabled={form.processing}>
                        {form.processing ? 'Saving…' : 'Save'}
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={routes.index()}>Cancel</Link>
                    </Button>
                </div>
            </form>
        </div>
    );
}
