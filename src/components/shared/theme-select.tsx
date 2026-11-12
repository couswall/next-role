'use client';

import {useTheme} from 'next-themes';
import {useSyncExternalStore} from 'react';

// The server cannot read localStorage or the user's system preference.
// React uses the server snapshot during hydration, then the client snapshot.
const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeSelect() {
    const {theme, setTheme} = useTheme();
    const hydrated = useSyncExternalStore(
        subscribe,
        getClientSnapshot,
        getServerSnapshot
    );

    return (
        <div className="flex items-center gap-3 text-sm">
            <label htmlFor="theme" className="text-muted-foreground">
                Theme
            </label>
            <select
                id="theme"
                value={hydrated ? (theme ?? 'system') : 'system'}
                disabled={!hydrated}
                onChange={(event) => setTheme(event.target.value)}
                className="min-h-11 rounded-md border border-input bg-background px-3 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
            </select>
        </div>
    );
}
