import { Badge } from '@/components/ui/badge';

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

const jakartaDate = new Intl.DateTimeFormat('en-GB', {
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
            <Badge
                className="capitalize"
                variant={status === 'active' ? 'default' : 'secondary'}
            >
                {status}
            </Badge>
            {access?.starts_at && (
                <div className="text-sm text-muted-foreground">
                    <p>Starts {formatAccessDate(access.starts_at)}</p>
                    <p>Expires {formatAccessDate(access.expires_at)}</p>
                </div>
            )}
        </div>
    );
}
