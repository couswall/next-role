import {Slot} from '@radix-ui/react-slot';
import {cva, type VariantProps} from 'class-variance-authority';
import type {ComponentProps} from 'react';

import {cn} from '@/lib/utils/cn';

const buttonVariants = cva(
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50',
    {
        variants: {
            variant: {
                default: 'bg-primary text-primary-foreground hover:bg-primary/90',
                outline: 'border border-input bg-background hover:bg-accent',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    }
);

// Adapted from shadcn/ui's New York Button; source is owned by this project.
export function Button({
    className,
    variant,
    asChild = false,
    type,
    ...props
}: ComponentProps<'button'> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean;
    }) {
    const Component = asChild ? Slot : 'button';

    return (
        <Component
            data-slot="button"
            type={asChild ? type : (type ?? 'button')}
            className={cn(buttonVariants({variant, className}))}
            {...props}
        />
    );
}
