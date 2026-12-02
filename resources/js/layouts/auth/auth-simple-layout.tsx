import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
} from '@/components/ui/card';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <main className="grid min-h-svh place-items-center bg-background px-4 py-8 sm:px-8">
            <div className="w-full max-w-md space-y-6">
                <Link
                    href={home()}
                    className="mx-auto flex w-fit items-center gap-3 rounded-md"
                >
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                        <AppLogoIcon className="size-6" />
                    </span>
                    <span>
                        <span className="block text-lg leading-tight font-semibold tracking-tight">
                            VideoAccess
                        </span>
                        <span className="block text-sm text-muted-foreground">
                            Video Access Management System
                        </span>
                    </span>
                </Link>
                <Card className="gap-5 shadow-sm">
                    <CardHeader>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            {title}
                        </h1>
                        <CardDescription>{description}</CardDescription>
                    </CardHeader>
                    <CardContent>{children}</CardContent>
                </Card>
            </div>
        </main>
    );
}
