import { Film, Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

export function fieldError(id: string, error?: string, hint?: string) {
    return {
        'aria-invalid': !!error,
        'aria-describedby':
            [hint, error && id + '-error'].filter(Boolean).join(' ') ||
            undefined,
    };
}

export function PageIntro({
    title,
    description,
    actions,
}: {
    title: string;
    description?: string;
    actions?: ReactNode;
}) {
    return (
        <header className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0 space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere sm:text-3xl">
                    {title}
                </h1>
                {description && (
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </header>
    );
}

export function EmptyState({
    title,
    children,
    action,
}: {
    title: string;
    children?: ReactNode;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-card px-5 py-9 text-center">
            <Inbox
                className="mb-1 size-6 text-muted-foreground"
                aria-hidden="true"
            />
            <p className="font-medium">{title}</p>
            {children && (
                <p className="max-w-sm text-sm text-muted-foreground">
                    {children}
                </p>
            )}
            {action && <div className="mt-2">{action}</div>}
        </div>
    );
}

export function TablePanel({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div
            role="region"
            aria-label={label}
            tabIndex={0}
            className="overflow-x-auto rounded-xl border bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
            <table className="workspace-table">{children}</table>
        </div>
    );
}

export function VideoPlaceholder() {
    return (
        <div
            aria-hidden="true"
            className="grid aspect-[3/1] place-items-center border-b bg-muted text-muted-foreground"
        >
            <Film className="size-7" />
        </div>
    );
}
