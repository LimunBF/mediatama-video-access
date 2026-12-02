import { Link, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { Search as SearchIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';

export const adminVisitErrors = {
    onHttpException: () => {
        toast.error('The request could not be completed. Please try again.');
        return false as const;
    },
    onNetworkError: () => {
        toast.error('The connection failed. Please try again.');
    },
};

export function Search({
    url,
    search,
    placeholder = 'Search by title',
}: {
    url: string;
    search: string;
    placeholder?: string;
}) {
    const [value, setValue] = useState(search);
    const [loading, setLoading] = useState(false);
    function submit(event: FormEvent) {
        event.preventDefault();
        router.get(
            url,
            { search: value },
            {
                ...adminVisitErrors,
                preserveState: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    }
    return (
        <form
            onSubmit={submit}
            className="flex w-full max-w-lg gap-2"
            aria-label="Search results"
            aria-busy={loading}
        >
            <div className="relative min-w-0 flex-1">
                <SearchIcon
                    className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground"
                    aria-hidden="true"
                />
                <Input
                    className="h-10 pl-9"
                    type="search"
                    aria-label={placeholder}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder={placeholder}
                />
            </div>
            <Button className="min-h-10" disabled={loading}>
                {loading ? 'Searching…' : 'Search'}
            </Button>
        </form>
    );
}

export function Pagination({
    previous,
    next,
}: {
    previous: string | null;
    next: string | null;
}) {
    if (!previous && !next) return null;
    return (
        <nav aria-label="Pagination" className="flex justify-end gap-2">
            {previous && (
                <Button variant="outline" asChild>
                    <Link className="min-h-10" href={previous}>
                        <ChevronLeft aria-hidden="true" />
                        Previous
                    </Link>
                </Button>
            )}
            {next && (
                <Button variant="outline" asChild>
                    <Link className="min-h-10" href={next}>
                        Next
                        <ChevronRight aria-hidden="true" />
                    </Link>
                </Button>
            )}
        </nav>
    );
}

export function DeleteConfirmation({
    url,
    item,
}: {
    url: string;
    item: string;
}) {
    const [open, setOpen] = useState(false);
    const form = useForm({});
    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!form.processing) setOpen(next);
            }}
        >
            <DialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className="min-h-10 text-rose-700 hover:text-rose-800 dark:text-rose-300 dark:hover:text-rose-200"
                    aria-label={'Delete ' + item}
                >
                    Delete
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-card">
                <DialogTitle className="pr-10 wrap-anywhere">
                    Delete {item}?
                </DialogTitle>
                <DialogDescription>
                    This permanently deletes the record and related access
                    history.
                </DialogDescription>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => setOpen(false)}
                        disabled={form.processing}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        disabled={form.processing}
                        onClick={() =>
                            form.delete(url, {
                                ...adminVisitErrors,
                                onSuccess: () => setOpen(false),
                            })
                        }
                    >
                        {form.processing ? 'Deleting…' : 'Delete permanently'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
