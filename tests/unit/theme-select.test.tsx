import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {renderToString} from 'react-dom/server';
import {describe, expect, it} from 'vitest';

import {ThemeProvider} from '@/components/shared/theme-provider';
import {ThemeSelect} from '@/components/shared/theme-select';

describe('theme selection', () => {
    it('renders a disabled system selection on the server', () => {
        const markup = renderToString(
            <ThemeProvider>
                <ThemeSelect />
            </ThemeProvider>
        );

        const container = document.createElement('div');
        container.innerHTML = markup;
        const select = container.querySelector('select');

        expect(select).toBeDisabled();
        expect(select).toHaveValue('system');
    });

    it('switches themes through the provider and persists the user preference', async () => {
        const user = userEvent.setup();
        render(
            <ThemeProvider>
                <ThemeSelect />
            </ThemeProvider>
        );
        const select = screen.getByRole('combobox', {name: 'Theme'});
        await waitFor(() => expect(select).toBeEnabled());

        await user.selectOptions(select, 'dark');
        await waitFor(() => expect(document.documentElement).toHaveClass('dark'));
        expect(localStorage.getItem('next-role-theme')).toBe('dark');

        await user.selectOptions(select, 'light');
        await waitFor(() => expect(document.documentElement).toHaveClass('light'));
        expect(localStorage.getItem('next-role-theme')).toBe('light');

        await user.selectOptions(select, 'system');
        expect(select).toHaveValue('system');
        expect(localStorage.getItem('next-role-theme')).toBe('system');
        // The jsdom system preference is light; live preference changes use E2E.
        await waitFor(() => expect(document.documentElement).toHaveClass('light'));
    });
});
