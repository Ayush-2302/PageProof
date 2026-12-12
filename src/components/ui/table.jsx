import * as React from 'react';
import { cn } from '@/lib/utils.js';

export const Table = React.forwardRef(function Table(
  { className, ...props },
  ref
) {
  return (
    <div className="relative w-full overflow-x-auto">
      <table
        ref={ref}
        className={cn('w-full caption-bottom text-[12.5px]', className)}
        {...props}
      />
    </div>
  );
});

export const TableHeader = React.forwardRef(function TableHeader(
  { className, ...props },
  ref
) {
  return (
    <thead
      ref={ref}
      className={cn('border-b border-border bg-muted/40 [&_tr]:border-b', className)}
      {...props}
    />
  );
});

export const TableBody = React.forwardRef(function TableBody(
  { className, ...props },
  ref
) {
  return (
    <tbody
      ref={ref}
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  );
});

export const TableRow = React.forwardRef(function TableRow(
  { className, ...props },
  ref
) {
  return (
    <tr
      ref={ref}
      className={cn(
        'border-b border-border/70 transition-colors hover:bg-muted/30',
        className
      )}
      {...props}
    />
  );
});

export const TableHead = React.forwardRef(function TableHead(
  { className, ...props },
  ref
) {
  return (
    <th
      ref={ref}
      className={cn(
        'h-8 px-3 text-left align-middle text-[11px] font-semibold uppercase tracking-wider text-muted-foreground',
        className
      )}
      {...props}
    />
  );
});

export const TableCell = React.forwardRef(function TableCell(
  { className, ...props },
  ref
) {
  return (
    <td
      ref={ref}
      className={cn('px-3 py-2.5 align-middle text-foreground', className)}
      {...props}
    />
  );
});
