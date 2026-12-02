import { Head, Link } from '@inertiajs/react';
import {
    AccessStatus,
    formatAccessDate,
    type Access,
    type PageList,
} from '@/components/access-status';
import { Pagination } from '@/components/admin-table-controls';
import { Button } from '@/components/ui/button';
import { EmptyState, PageIntro } from '@/components/workspace-ui';
import { index } from '@/routes/customer/requests';
import { index as catalog, show } from '@/routes/customer/videos';

type Item = Access & {
    id: number;
    video: string;
    video_id: number;
    requested_at: string;
};
export default function History({
    requests,
    current,
}: {
    requests: PageList<Item>;
    current: boolean;
}) {
    const title = current ? 'Akses saat ini' : 'Riwayat permintaan';
    return (
        <div className="workspace-page">
            <Head title={title} />
            <PageIntro
                title={title}
                description={
                    current
                        ? 'Lihat periode akses aktif dan terjadwal.'
                        : 'Pantau hasil permintaan dan lihat riwayat periode akses.'
                }
            />
            <nav aria-label="Permintaan akses" className="flex flex-wrap gap-2">
                <Button asChild variant={current ? 'outline' : 'default'}>
                    <Link
                        href={index()}
                        aria-current={current ? undefined : 'page'}
                    >
                        Semua permintaan
                    </Link>
                </Button>
                <Button asChild variant={current ? 'default' : 'outline'}>
                    <Link
                        href={index({ query: { current: 1 } })}
                        aria-current={current ? 'page' : undefined}
                    >
                        Akses saat ini
                    </Link>
                </Button>
            </nav>
            {requests.data.length ? (
                <ul className="divide-y rounded-xl border bg-card">
                    {requests.data.map((item) => (
                        <li
                            key={item.id}
                            className="flex flex-wrap items-start justify-between gap-3 p-4"
                        >
                            <div className="min-w-0">
                                <Link
                                    className="font-medium wrap-anywhere underline-offset-4 hover:underline"
                                    href={show(item.video_id)}
                                >
                                    {item.video}
                                </Link>
                                <p className="text-sm text-muted-foreground">
                                    Diajukan{' '}
                                    {formatAccessDate(item.requested_at)}
                                </p>
                            </div>
                            <AccessStatus access={item} />
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState
                    title={
                        current
                            ? 'Tidak ada akses aktif atau terjadwal'
                            : 'Belum ada permintaan akses'
                    }
                    action={
                        <Button asChild variant="outline">
                            <Link href={catalog()}>Jelajahi katalog</Link>
                        </Button>
                    }
                >
                    {current
                        ? 'Video yang sudah disetujui tampil di sini hingga akses berakhir.'
                        : 'Ajukan akses dari halaman video di katalog.'}
                </EmptyState>
            )}
            <Pagination
                previous={requests.prev_page_url}
                next={requests.next_page_url}
            />
        </div>
    );
}
