'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

// This page is a redirect to the main companies page where admin controls are now located.
export default function AdminRedirectPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/companies');
    }, [router]);

    return (
        <div className="container mx-auto px-4 py-8 h-full">
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <div>
                    <h1 className="text-xl font-semibold">Redirecting...</h1>
                    <p className="text-muted-foreground">
                        The admin dashboard has been moved. You are being redirected to the Companies page.
                    </p>
                </div>
            </div>
        </div>
    );
}
