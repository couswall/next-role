import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';

import HomePage from '@/app/page';
import {ThemeProvider} from '@/components/shared/theme-provider';

describe('homepage', () => {
    it('introduces the product with an accessible page structure', () => {
        render(<HomePage />, {wrapper: ThemeProvider});

        expect(
            screen.getByRole('heading', {level: 1, name: /next role/i})
        ).toBeInTheDocument();
        expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
        expect(screen.getByText(/manage job applications/i)).toBeInTheDocument();
        expect(screen.getByRole('link', {name: 'Skip to content'})).toHaveAttribute(
            'href',
            '#main-content'
        );
    });

    it('makes dashboard unavailability explicit and prevents navigation', async () => {
        const user = userEvent.setup();
        render(<HomePage />, {wrapper: ThemeProvider});
        const dashboard = screen.getByRole('button', {
            name: /dashboard.*coming soon/i,
        });
        const initialUrl = window.location.href;

        expect(dashboard).toBeDisabled();
        expect(dashboard).toHaveAccessibleDescription(/isn’t available yet/i);
        expect(screen.queryByRole('link', {name: /dashboard/i})).not.toBeInTheDocument();

        await user.click(dashboard);

        expect(window.location.href).toBe(initialUrl);
    });
});
