import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    AccessStatus,
    formatAccessDate,
    type Access,
} from '@/components/access-status';
import { adminVisitErrors } from '@/components/admin-table-controls';
import { fieldError, PageIntro } from '@/components/workspace-ui';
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
    const action = rejection ? 'Tolak' : 'Setujui';
    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!form.processing) setOpen(next);
            }}
        >
            <DialogTrigger asChild>
                <Button variant={rejection ? 'destructive' : 'default'}>
                    {action}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-card">
                <DialogTitle className="pr-10">
                    {action} permintaan akses
                </DialogTitle>
                <DialogDescription>
                    {rejection
                        ? 'Pelanggan dapat mengajukan ulang setelah permintaan ditolak.'
                        : 'Pilih akses berdasarkan durasi atau tentukan rentang waktu.'}
                </DialogDescription>
                <form
                    className="space-y-4"
                    aria-busy={form.processing}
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
                                    Metode persetujuan
                                </Label>
                                <select
                                    id="approval-method"
                                    className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm"
                                    {...fieldError(
                                        'approval-method',
                                        form.errors.method,
                                    )}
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
                                        Berdasarkan durasi
                                    </option>
                                    <option value="schedule">
                                        Rentang waktu
                                    </option>
                                </select>
                                <InputError
                                    id="approval-method-error"
                                    message={form.errors.method}
                                />
                            </div>
                            {form.data.method === 'duration' ? (
                                <div className="grid gap-2">
                                    <Label htmlFor="duration">
                                        Durasi (maksimal 7 hari)
                                    </Label>
                                    <Input
                                        id="duration"
                                        {...fieldError(
                                            'duration',
                                            form.errors.duration,
                                            'duration-hint',
                                        )}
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
                                        aria-label="Satuan durasi"
                                        className="h-10 rounded-md border border-input bg-card px-3 text-sm"
                                        {...fieldError(
                                            'duration-unit',
                                            form.errors.unit,
                                        )}
                                        value={form.data.unit}
                                        onChange={(event) =>
                                            form.setData(
                                                'unit',
                                                event.target.value,
                                            )
                                        }
                                    >
                                        <option value="minutes">Menit</option>
                                        <option value="hours">Jam</option>
                                        <option value="days">Hari</option>
                                    </select>
                                    <p
                                        id="duration-hint"
                                        className="text-sm text-muted-foreground"
                                    >
                                        Akses dimulai saat permintaan disetujui
                                        dan berlaku selama durasi yang dipilih.
                                    </p>
                                    <InputError
                                        id="duration-error"
                                        message={form.errors.duration}
                                    />
                                    <InputError
                                        id="duration-unit-error"
                                        message={form.errors.unit}
                                    />
                                </div>
                            ) : (
                                <div className="grid min-w-0 gap-2">
                                    <p
                                        id="schedule-hint"
                                        className="rounded-lg border bg-muted p-3 text-sm"
                                    >
                                        Masukkan waktu mulai dan berakhir dalam
                                        zona Asia/Jakarta (WIB, UTC+7). Akses
                                        berakhir pada waktu yang ditentukan.
                                    </p>
                                    <Label htmlFor="starts-at">
                                        Mulai (WIB)
                                    </Label>
                                    <Input
                                        id="starts-at"
                                        className="min-w-0"
                                        {...fieldError(
                                            'starts-at',
                                            form.errors.starts_at,
                                            'schedule-hint',
                                        )}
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
                                        id="starts-at-error"
                                        message={form.errors.starts_at}
                                    />
                                    <Label htmlFor="expires-at">
                                        Berakhir (WIB)
                                    </Label>
                                    <Input
                                        id="expires-at"
                                        className="min-w-0"
                                        {...fieldError(
                                            'expires-at',
                                            form.errors.expires_at,
                                            'schedule-hint',
                                        )}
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
                                        id="expires-at-error"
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
                            Batal
                        </Button>
                        <Button
                            disabled={form.processing}
                            variant={rejection ? 'destructive' : 'default'}
                        >
                            {form.processing ? 'Menyimpan…' : action}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function RequestDetails({ item }: { item: Item }) {
    return (
        <div className="workspace-page">
            <Head title="Detail permintaan akses" />
            <PageIntro
                title={item.video}
                description="Detail permintaan akses"
            />
            <dl className="grid gap-5 rounded-xl border bg-card p-4 sm:grid-cols-2 sm:p-6">
                <div>
                    <dt className="text-sm text-muted-foreground">Pelanggan</dt>
                    <dd className="font-medium wrap-anywhere">
                        {item.customer}
                    </dd>
                    <dd className="text-sm wrap-anywhere">{item.email}</dd>
                </div>
                <div>
                    <dt className="text-sm text-muted-foreground">Diajukan</dt>
                    <dd>{formatAccessDate(item.requested_at)}</dd>
                </div>
                <div>
                    <dt className="mb-1 text-sm text-muted-foreground">
                        Periode akses
                    </dt>
                    <dd>
                        <AccessStatus access={item} />
                    </dd>
                </div>
                {item.reviewed_at && (
                    <div>
                        <dt className="text-sm text-muted-foreground">
                            Ditinjau
                        </dt>
                        <dd>{item.reviewer ?? 'Admin'}</dd>
                        <dd className="text-sm">
                            {formatAccessDate(item.reviewed_at)}
                        </dd>
                    </div>
                )}
            </dl>
            <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline">
                    <Link href={index()}>Kembali ke permintaan</Link>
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
