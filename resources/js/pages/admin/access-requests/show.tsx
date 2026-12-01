import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    AccessStatus,
    formatAccessDate,
    type Access,
} from '@/components/access-status';
import { adminVisitErrors } from '@/components/admin-table-controls';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { approve, index, reject } from '@/routes/admin/access-requests';

type Item = Access & {
    id: number;
    customer: string;
    email: string;
    video: string;
    requested_at: string;
    reviewed_at: string | null;
    reviewer: string | null;
};

function ReviewDialog({
    id,
    rejection = false,
}: {
    id: number;
    rejection?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const form = useForm<{
        method: string;
        duration: string;
        unit: string;
        starts_at: string;
        expires_at: string;
        access?: string;
    }>({
        method: 'duration',
        duration: '60',
        unit: 'minutes',
        starts_at: '',
        expires_at: '',
    });
    const action = rejection ? 'Reject' : 'Approve';
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant={rejection ? 'destructive' : 'default'}>
                    {action}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>{action} access request</DialogTitle>
                <DialogDescription>
                    {rejection
                        ? 'The customer can request access again after rejection.'
                        : 'Choose immediate access or schedule a date range.'}
                </DialogDescription>
                <form
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(
                            rejection ? reject.url(id) : approve.url(id),
                            {
                                ...adminVisitErrors,
                                onSuccess: () => setOpen(false),
                            },
                        );
                    }}
                >
                    {!rejection && (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="approval-method">
                                    Approval method
                                </Label>
                                <select
                                    id="approval-method"
                                    className="rounded-md border bg-background p-2"
                                    value={form.data.method}
                                    onChange={(event) => {
                                        form.setData(
                                            'method',
                                            event.target.value,
                                        );
                                        form.clearErrors();
                                    }}
                                >
                                    <option value="duration">
                                        Start immediately
                                    </option>
                                    <option value="schedule">
                                        Schedule dates
                                    </option>
                                </select>
                                <InputError message={form.errors.method} />
                            </div>
                            {form.data.method === 'duration' ? (
                                <div className="grid gap-2">
                                    <Label htmlFor="duration">
                                        Duration (maximum 7 days)
                                    </Label>
                                    <Input
                                        id="duration"
                                        required
                                        type="number"
                                        min={1}
                                        value={form.data.duration}
                                        onChange={(event) =>
                                            form.setData(
                                                'duration',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <select
                                        aria-label="Duration unit"
                                        className="rounded-md border bg-background p-2"
                                        value={form.data.unit}
                                        onChange={(event) =>
                                            form.setData(
                                                'unit',
                                                event.target.value,
                                            )
                                        }
                                    >
                                        <option value="minutes">Minutes</option>
                                        <option value="hours">Hours</option>
                                        <option value="days">Days</option>
                                    </select>
                                    <InputError
                                        message={
                                            form.errors.duration ??
                                            form.errors.unit
                                        }
                                    />
                                </div>
                            ) : (
                                <div className="grid gap-2">
                                    <Label htmlFor="starts-at">
                                        Start (WIB)
                                    </Label>
                                    <Input
                                        id="starts-at"
                                        required
                                        type="datetime-local"
                                        value={form.data.starts_at}
                                        onChange={(event) =>
                                            form.setData(
                                                'starts_at',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.starts_at}
                                    />
                                    <Label htmlFor="expires-at">
                                        Expiration (WIB)
                                    </Label>
                                    <Input
                                        id="expires-at"
                                        required
                                        type="datetime-local"
                                        value={form.data.expires_at}
                                        onChange={(event) =>
                                            form.setData(
                                                'expires_at',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.expires_at}
                                    />
                                </div>
                            )}
                        </>
                    )}
                    <InputError message={form.errors.access} />
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={form.processing}
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            disabled={form.processing}
                            variant={rejection ? 'destructive' : 'default'}
                        >
                            {form.processing ? 'Saving…' : action}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function RequestDetails({ item }: { item: Item }) {
    return (
        <div className="space-y-5 p-6">
            <Head title="Access request details" />
            <h1 className="text-xl font-semibold">{item.video}</h1>
            <div>
                <p>{item.customer}</p>
                <p>{item.email}</p>
            </div>
            <p>Requested {formatAccessDate(item.requested_at)}</p>
            {item.reviewed_at && (
                <p>
                    Reviewed by {item.reviewer ?? 'Administrator'} on{' '}
                    {formatAccessDate(item.reviewed_at)}
                </p>
            )}
            <AccessStatus access={item} />
            <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline">
                    <Link href={index()}>Back to requests</Link>
                </Button>
                {item.status === 'pending' && (
                    <>
                        <ReviewDialog id={item.id} />
                        <ReviewDialog id={item.id} rejection />
                    </>
                )}
            </div>
        </div>
    );
}
