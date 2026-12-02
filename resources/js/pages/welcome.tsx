import { Head, Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { dashboard, login } from '@/routes';

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <main className="grid min-h-svh place-items-center px-4 py-8">
            <Head title="Selamat datang" />
            <section className="w-full max-w-lg space-y-5 rounded-xl border bg-card p-6 shadow-sm sm:p-10">
                <div className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
                    <AppLogoIcon className="size-7" />
                </div>
                <div className="space-y-1">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        VideoAccess
                    </h1>
                    <p className="text-muted-foreground">
                        Sistem Pengelolaan Akses Video
                    </p>
                </div>
                <Button asChild>
                    <Link href={auth.user ? dashboard() : login()}>
                        {auth.user ? 'Buka ruang kerja' : 'Masuk'}
                    </Link>
                </Button>
            </section>
        </main>
    );
}
