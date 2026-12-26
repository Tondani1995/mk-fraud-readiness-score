import {
  cloneElement,
  isValidElement,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode
} from 'react';
import { cn } from '@/lib/utils/cn';

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: 'primary' | 'secondary' | 'ghost';
  asChild?: boolean;
  children: ReactNode;
};

export function Button({ className, variant = 'primary', asChild, children, ...props }: ButtonProps) {
  const classes = cn(
    variant === 'ghost' ? 'mk-link' : 'mk-action',
    'disabled:cursor-not-allowed disabled:opacity-50',
    className
  );
  const tone = variant === 'ghost' ? undefined : variant;

  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ className?: string; 'data-tone'?: string }>;
    return cloneElement(child, { className: cn(classes, child.props.className), 'data-tone': tone });
  }

  return (
    <button className={classes} data-tone={tone} {...props}>
      {children}
    </button>
  );
}
