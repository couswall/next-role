import type {Metadata} from 'next';
import type {ReactNode} from 'react';

import {ThemeProvider} from '@/components/shared/theme-provider';
import '@/styles/globals.css';

export const metadata: Metadata = {
    title: 'Next Role | Your next chapter, organized',
    description:
        'A focused workspace for job applications, recruitment pipelines, interviews, and recruiter contacts.',
};

export default function RootLayout({children}: {children: ReactNode}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body>
                <ThemeProvider>{children}</ThemeProvider>
            </body>
        </html>
    );
}
