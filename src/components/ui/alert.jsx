import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils.js';

const alertVariants = cva(
  'relative w-full rounded-lg border px-3.5 py-2.5 text-[12.5px]',
  {
    variants: {
      variant: {
        default: 'border-border bg-white text-foreground',
        info: 'border-[#DFDBFE] bg-[#F0EEFF] text-[#384152]',
        success: 'border-[#C2E8D2] bg-[#DFF4E8] text-[#1F5E3B]',
        warning: 'border-[#F2DFB6] bg-[#FFF3D9] text-[#7A4E0B]',
        destructive: 'border-[#F4CECE] bg-[#FCE8E8] text-[#8F2D2D]',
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
