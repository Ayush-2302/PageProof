import * as React from 'react';
import { cn } from '@/lib/utils.js';

export const Card = React.forwardRef(function Card({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-lg border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(16,24,40,0.04)]',
        className
      )}
      {...props}
    />
  );
});

export const CardHeader = React.forwardRef(function CardHeader(
  { className, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1 px-4 py-3.5 border-b border-border/70', className)}
      {...props}
    />
  );
});

export const CardTitle = React.forwardRef(function CardTitle(
  { className, ...props },
  ref
) {
  return (
    <h3
      ref={ref}
      className={cn('text-[14px] font-semibold leading-tight tracking-tight text-foreground', className)}
      {...props}
    />
  );
});

export const CardDescription = React.forwardRef(function CardDescription(
  { className, ...props },
  ref
) {
  return (
    <p
      ref={ref}
      className={cn('text-[12px] text-muted-foreground', className)}
      {...props}
    />
  );
});

export const CardContent = React.forwardRef(function CardContent(
  { className, ...props },
  ref
) {
  return <div ref={ref} className={cn('p-4', className)} {...props} />;
});
