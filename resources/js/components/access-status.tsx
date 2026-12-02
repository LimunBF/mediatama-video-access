import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    pending:
        'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200',
    scheduled: 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200',
    rejected: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200',
    expired:
        'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
};

const statusLabels: Record<string, string> = {
    pending: 'Menunggu persetujuan',
    approved: 'Disetujui',
    rejected: 'Ditolak',
    scheduled: 'Terjadwal',
    active: 'Aktif',
    expired: 'Kedaluwarsa',
    revoked: 'Dicabut',
};

export type Access = {
    status: string;
    starts_at: string | null;
    expires_at: string | null;
};
export type PageList<T> = {
    data: T[];
    prev_page_url: string | null;
    next_page_url: string | null;
};

const jakartaDate = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
});

export function formatAccessDate(value: string | null) {
    return value ? jakartaDate.format(new Date(value)) + ' WIB' : '—';
}

export function AccessStatus({ access }: { access: Access | null }) {
    const status = access?.status ?? 'not requested';
    return (
        <div className="space-y-1">
            <Badge className={cn(statusColors[status])} variant="secondary">
                {statusLabels[status] ?? 'Belum diajukan'}
            </Badge>
            {access?.starts_at && (
                <div className="text-sm text-muted-foreground">
                    <p>
                        Mulai{' '}
                        <time dateTime={access.starts_at}>
                            {formatAccessDate(access.starts_at)}
                        </time>
                    </p>
                    {access.expires_at && (
                        <p>
                            Berakhir{' '}
                            <time dateTime={access.expires_at}>
                                {formatAccessDate(access.expires_at)}
                            </time>
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
