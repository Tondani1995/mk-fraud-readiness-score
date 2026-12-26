import type { ReactNode, ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/utils/cn';

export function Card({ children, className, ...props }: ComponentPropsWithoutRef<'section'>) {
  return (
    <section
      {...props}
      className={cn(
        'rounded-panel border border-mk-rule bg-white',
        className
      )}
    >
      {children}
    </section>
  );
}

export function CardHeader({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('px-5 pb-2 pt-6 sm:px-8 sm:pt-8', className)}>{children}</div>;
}

export function CardTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn('text-[1.375rem] leading-snug text-mk-navy', className)}>{children}</h2>;
}

export function CardContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('px-5 pb-6 pt-4 sm:px-8 sm:pb-8', className)}>{children}</div>;
}
