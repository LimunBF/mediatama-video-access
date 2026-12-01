import { Link, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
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

export function Search({ url, search }: { url: string; search: string }) {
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
        <form onSubmit={submit} className="flex max-w-md gap-2">
            <Input
                aria-label="Search"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Search"
            />
            <Button disabled={loading}>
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
    return (
        <nav aria-label="Pagination" className="flex gap-2">
            {previous && (
                <Button variant="outline" asChild>
                    <Link href={previous}>Previous</Link>
                </Button>
            )}
            {next && (
                <Button variant="outline" asChild>
                    <Link href={next}>Next</Link>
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
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="destructive" size="sm">
                    Delete
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>Delete {item}?</DialogTitle>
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
                        {form.processing ? 'Deleting…' : 'Delete'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
