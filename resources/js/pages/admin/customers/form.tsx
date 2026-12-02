import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { adminVisitErrors } from '@/components/admin-table-controls';
import { fieldError, PageIntro } from '@/components/workspace-ui';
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
        <div className="workspace-page max-w-xl">
            <Head title={customer ? 'Edit pelanggan' : 'Tambah pelanggan'} />
            <PageIntro
                title={customer ? 'Edit pelanggan' : 'Tambah pelanggan'}
                description={
                    customer
                        ? 'Perbarui detail akun atau atur kata sandi baru.'
                        : 'Buat akun agar pelanggan dapat masuk dan mengajukan akses video.'
                }
            />
            <form
                onSubmit={submit}
                className="workspace-form"
                aria-busy={form.processing}
            >
                <div className="space-y-2">
                    <Label htmlFor="name">Nama</Label>
                    <Input
                        id="name"
                        autoComplete="name"
                        {...fieldError('name', form.errors.name)}
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        required
                    />
                    <InputError id="name-error" message={form.errors.name} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        autoComplete="email"
                        {...fieldError('email', form.errors.email)}
                        type="email"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        required
                    />
                    <InputError id="email-error" message={form.errors.email} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password">
                        {customer ? 'Kata sandi baru (opsional)' : 'Kata sandi'}
                    </Label>
                    <Input
                        id="password"
                        {...fieldError(
                            'password',
                            form.errors.password,
                            customer ? 'password-hint' : undefined,
                        )}
                        type="password"
                        autoComplete="new-password"
                        value={form.data.password}
                        onChange={(e) =>
                            form.setData('password', e.target.value)
                        }
                        required={!customer}
                    />
                    {customer && (
                        <p
                            id="password-hint"
                            className="text-sm text-muted-foreground"
                        >
                            Kosongkan kedua kolom kata sandi untuk
                            mempertahankan kata sandi saat ini.
                        </p>
                    )}
                    <InputError
                        id="password-error"
                        message={form.errors.password}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password_confirmation">
                        Konfirmasi kata sandi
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
                        {form.processing
                            ? 'Menyimpan…'
                            : customer
                              ? 'Simpan perubahan'
                              : 'Buat akun pelanggan'}
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={routes.index()}>Batal</Link>
                    </Button>
                </div>
            </form>
        </div>
    );
}
