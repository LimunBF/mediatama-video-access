import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';

export default function Dashboard({ role }: { role: 'admin' | 'customer' }) {
    return (
        <>
            <Head title="Dashboard" />
            <div className="p-6">
                <h1 className="text-xl font-semibold">
                    Dashboard {role === 'admin' ? 'Admin' : 'Customer'}
                </h1>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
