import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
export function Badge({children,className}:{children:ReactNode;className?:string}){return <span className={cn('mk-label inline-flex items-center',className)}>{children}</span>;}
