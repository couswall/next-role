import {describe, expect, it} from 'vitest';

import {cn} from '@/lib/utils/cn';

describe('cn', () => {
    it('lets consumer classes override conflicting Tailwind defaults', () => {
        expect(cn('px-4 py-2 text-sm', 'px-8')).toBe('py-2 text-sm px-8');
    });

    it('includes conditional classes without dropping variant styles', () => {
        expect(cn('bg-white dark:bg-black', {hidden: false, 'font-medium': true})).toBe(
            'bg-white dark:bg-black font-medium'
        );
    });
});
