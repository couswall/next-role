import {ThemeSelect} from '@/components/shared/theme-select';
import {Button} from '@/components/ui/button';

export default function HomePage() {
    return (
        <div className="mx-auto flex min-h-svh w-full max-w-6xl flex-col px-6 sm:px-10">
            <a
                href="#main-content"
                className="sr-only rounded-md bg-background p-3 text-foreground focus:not-sr-only focus:absolute focus:top-4 focus:z-10 focus:ring-2 focus:ring-ring"
            >
                Skip to content
            </a>
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border py-6">
                <span className="text-lg font-semibold tracking-tight">Next Role</span>
                <ThemeSelect />
            </header>

            <main
                id="main-content"
                tabIndex={-1}
                className="flex flex-1 flex-col justify-center py-20 sm:py-28"
            >
                <p className="mb-6 text-sm font-medium tracking-widest text-muted-foreground uppercase">
                    A little structure. A clearer next step.
                </p>
                <h1 className="max-w-3xl text-5xl leading-tight font-semibold tracking-tight text-balance sm:text-7xl">
                    Your next chapter starts with Next Role.
                </h1>
                <p className="mt-7 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
                    A focused workspace to manage job applications, track recruitment
                    pipelines, schedule interviews, and keep recruiter contacts together.
                    Make room for the work of finding your next role.
                </p>
                <div className="mt-10 flex flex-col items-start gap-3">
                    <Button disabled aria-describedby="dashboard-status">
                        Dashboard — coming soon
                    </Button>
                    <p id="dashboard-status" className="text-sm text-muted-foreground">
                        We’re building the foundations. Dashboard access isn’t available
                        yet.
                    </p>
                </div>
            </main>

            <footer className="border-t border-border py-6 text-sm text-muted-foreground">
                Next Role · A more intentional job search.
            </footer>
        </div>
    );
}
