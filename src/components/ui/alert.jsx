import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils.js';

const alertVariants = cva(
  'relative w-full rounded-lg border px-3.5 py-2.5 text-[12.5px]',
  {
    variants: {
      variant: {
        default: 'border-border bg-white text-foreground',
        info: 'border-indigo-200 bg-indigo-50/70 text-indigo-950',
        success: 'border-emerald-200 bg-emerald-50/80 text-emerald-950',
        warning: 'border-amber-200 bg-amber-50/80 text-amber-950',
        destructive: 'border-red-200 bg-red-50/80 text-red-900',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export function Alert({ className, variant, ...props }) {
  return (
    <div role="alert" className={cn(alertVariants({ variant }), className)} {...props} />
  );
}
