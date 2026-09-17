'use client';

import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils'; // Assumindo que você tenha o utilitário cn configurado, padrão na nossa stack

export interface CardProps extends HTMLAttributes<HTMLDivElement> {}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "w-full rounded-2xl border bg-[#0d111a] border-[#1e293b] p-6 shadow-xl md:p-8",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';