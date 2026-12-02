import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarClock,
    ClipboardList,
    Film,
    KeyRound,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
    AccessStatus,
    formatAccessDate,
    type Access,
} from '@/components/access-status';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { dashboard } from '@/routes';
import * as requests from '@/routes/admin/access-requests';
import * as customers from '@/routes/admin/customers';
import * as videos from '@/routes/admin/videos';
import * as history from '@/routes/customer/requests';
import * as catalog from '@/routes/customer/videos';

type AdminRequest = {
    id: number;
    title: string;
    customer: string;
    requested_at: string;
    access: Access;
};
type CustomerVideo = { id: number; title: string; access: Access | null };
type Props =
    | {
          role: 'admin';
          stats: {
              customers: number;
              videos: number;
              pending: number;
              active: number;
          };
          recent: AdminRequest[];
      }
    | {
          role: 'customer';
          stats: {
              videos: number;
              active: number;
              pending: number;
              scheduled: number;
          };
          recent: CustomerVideo[];
      };

type Metric = { label: string; count: number; icon: LucideIcon; href: string };

export default function Dashboard(props: Props) {
    const admin = props.role === 'admin';
    const permissions = history.index.url({ query: { current: 1 } });
    const metrics: Metric[] =
        props.role === 'admin'
            ? [
                  {
                      label: 'Total pelanggan',
                      count: props.stats.customers,
                      icon: Users,
                      href: customers.index.url(),
                  },
                  {
                      label: 'Total video',
                      count: props.stats.videos,
                      icon: Film,
                      href: videos.index.url(),
                  },
                  {
                      label: 'Permintaan menunggu persetujuan',
                      count: props.stats.pending,
                      icon: ClipboardList,
                      href: requests.index.url({
                          query: { status: 'pending' },
                      }),
                  },
                  {
                      label: 'Akses aktif',
                      count: props.stats.active,
                      icon: KeyRound,
                      href: requests.index.url({
                          query: { status: 'approved' },
                      }),
                  },
              ]
            : [
                  {
                      label: 'Video tersedia',
                      count: props.stats.videos,
                      icon: Film,
                      href: catalog.index.url(),
                  },
                  {
                      label: 'Akses aktif',
                      count: props.stats.active,
                      icon: KeyRound,
                      href: permissions,
                  },
                  {
                      label: 'Permintaan menunggu persetujuan',
                      count: props.stats.pending,
                      icon: ClipboardList,
                      href: history.index.url(),
                  },
                  {
                      label: 'Akses terjadwal',
                      count: props.stats.scheduled,
                      icon: CalendarClock,
                      href: permissions,
                  },
              ];
    return (
        <div className="workspace-page">
            <Head title="Dashboard" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                        {admin ? 'Dashboard admin' : 'Ruang video Anda'}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {admin
                            ? 'Kelola koleksi video dan tinjau akses pelanggan.'
                            : 'Temukan video, cek akses, dan pantau permintaan Anda.'}
                    </p>
                </div>
                <Button asChild>
                    <Link href={admin ? videos.create() : catalog.index()}>
                        {admin ? 'Unggah video' : 'Jelajahi katalog'}
                    </Link>
                </Button>
            </div>
            <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {metrics.map(({ label, count, icon: Icon, href }) => (
                    <li key={label} className="min-w-0">
                        <Link
                            className="group flex h-full flex-col gap-3 rounded-xl border bg-card p-3 text-card-foreground shadow-xs hover:border-primary/50 sm:p-4"
                            href={href}
                        >
                            <span className="flex items-start justify-between gap-1">
                                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                                    <Icon
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <ArrowRight
                                    className="size-4 text-muted-foreground group-hover:text-primary"
                                    aria-hidden="true"
                                />
                            </span>
                            <span>
                                <span className="block text-2xl font-semibold tabular-nums">
                                    {count.toLocaleString('id-ID')}
                                </span>
                                <span className="block text-sm text-muted-foreground">
                                    {label}
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            <Card className="gap-4">
                <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                        <CardTitle className="text-lg">
                            {admin
                                ? 'Permintaan akses terbaru'
                                : 'Video terbaru'}
                        </CardTitle>
                        <CardDescription>
                            {admin
                                ? 'Lihat permintaan terbaru dari pelanggan beserta statusnya.'
                                : 'Buka video untuk melihat akses atau mulai menonton.'}
                        </CardDescription>
                    </div>
                    <Button asChild variant="outline" size="sm">
                        <Link href={admin ? requests.index() : history.index()}>
                            {admin ? 'Semua permintaan' : 'Riwayat permintaan'}
                        </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {props.recent.length === 0 ? (
                        <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
                            {admin
                                ? 'Belum ada permintaan akses.'
                                : 'Video yang baru ditambahkan ke katalog akan tampil di sini.'}
                        </p>
                    ) : (
                        <ul className="divide-y">
                            {props.role === 'admin'
                                ? props.recent.map((item) => (
                                      <li
                                          key={item.id}
                                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                                      >
                                          <div className="min-w-0">
                                              <Link
                                                  className="rounded-sm font-medium break-words hover:underline"
                                                  href={requests.show(item.id)}
                                              >
                                                  {item.title}
                                              </Link>
                                              <p className="text-sm break-words text-muted-foreground">
                                                  {item.customer} ·{' '}
                                                  {formatAccessDate(
                                                      item.requested_at,
                                                  )}
                                              </p>
                                          </div>
                                          <AccessStatus access={item.access} />
                                      </li>
                                  ))
                                : props.recent.map((item) => (
                                      <li
                                          key={item.id}
                                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                                      >
                                          <div className="flex min-w-0 items-start gap-3">
                                              <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                                                  <Film
                                                      className="size-5"
                                                      aria-hidden="true"
                                                  />
                                              </div>
                                              <div className="min-w-0 space-y-1">
                                                  <p className="font-medium wrap-anywhere">
                                                      {item.title}
                                                  </p>
                                                  <AccessStatus
                                                      access={item.access}
                                                  />
                                              </div>
                                          </div>
                                          <Button
                                              asChild
                                              variant="outline"
                                              size="sm"
                                          >
                                              <Link
                                                  href={catalog.show(item.id)}
                                              >
                                                  {item.access?.status ===
                                                  'active'
                                                      ? 'Tonton video'
                                                      : item.access?.status ===
                                                          'scheduled'
                                                        ? 'Lihat jadwal'
                                                        : 'Lihat detail'}
                                                  <span className="sr-only">
                                                      {' '}
                                                      — {item.title}
                                                  </span>
                                              </Link>
                                          </Button>
                                      </li>
                                  ))}
                        </ul>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

Dashboard.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }] };
