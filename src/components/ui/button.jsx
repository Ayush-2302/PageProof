import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils.js';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'bg-[#8B83F6] text-[#1F2430] border border-[#7D75EC]/40 hover:bg-[#7E76F0]',
        destructive:
          'bg-[#FCE8E8] text-[#8F2D2D] border border-[#F3CACA] hover:bg-[#F8D8D8]',
        outline:
          'border border-border bg-white text-foreground hover:bg-secondary',
        secondary:
          'bg-[#F0EEFF] text-foreground border border-[#DFDBFE] hover:bg-[#E7E3FE]',
        ghost:
          'text-muted-foreground hover:bg-secondary hover:text-foreground',
        link: 'text-foreground underline decoration-[#8B83F6] underline-offset-4 hover:text-[#1F2430]',
      },
      size: {
        default: 'h-8 px-3 py-1.5',
        sm: 'h-7 rounded px-2.5 text-[12px]',
        lg: 'h-9 rounded-md px-4 text-[13px]',
        icon: 'h-8 w-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export const Button = React.forwardRef(function Button(
  { className, variant, size, asChild = false, ...props },
  ref
) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  );
});

export { buttonVariants };
