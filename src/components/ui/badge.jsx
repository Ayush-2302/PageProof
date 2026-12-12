import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils.js';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'border-[#DFDBFE] bg-[#F0EEFF] text-[#384152]',
        secondary: 'border-border bg-[#F6F7FC] text-[#384152]',
        info: 'border-[#D5E6FA] bg-[#EEF6FF] text-[#384152]',
        cyan: 'border-[#CBEBEB] bg-[#EAF8F8] text-[#384152]',
        success: 'border-[#C2E8D2] bg-[#DFF4E8] text-[#1F5E3B]',
        warning: 'border-[#F2DFB6] bg-[#FFF3D9] text-[#7A4E0B]',
        destructive: 'border-[#F4CECE] bg-[#FCE8E8] text-[#8F2D2D]',
        outline: 'border-border bg-white text-muted-foreground',
      },
    },
    defaultVariants: {
      variant: 'secondary',
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
