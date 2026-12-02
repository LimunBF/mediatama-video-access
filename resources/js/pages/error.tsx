import { Head, Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { home } from '@/routes';

const messages: Record<number, string> = {
    403: 'Anda tidak memiliki izin untuk membuka halaman ini.',
    404: 'Halaman tidak ditemukan.',
    413: 'Ukuran unggahan melebihi batas server.',
    419: 'Sesi Anda telah berakhir. Muat ulang halaman untuk melanjutkan.',
    429: 'Terlalu banyak percobaan. Coba lagi sebentar.',
    500: 'Terjadi kesalahan pada server.',
    503: 'Layanan sedang tidak tersedia. Coba lagi nanti.',
};

export default function ErrorPage({ status }: { status: number }) {
    const message = messages[status] ?? 'Halaman tidak dapat dibuka.';

    return (
        <main className="mx-auto flex min-h-screen max-w-md flex-col items-start justify-center gap-4 p-6">
            <Head title={message} />
            <AppLogoIcon className="size-8" />
            <p className="text-sm text-muted-foreground">{status}</p>
            <h1 className="text-2xl font-semibold">{message}</h1>
            <Button asChild>
                <Link href={home()}>Kembali ke beranda</Link>
            </Button>
        </main>
    );
}
