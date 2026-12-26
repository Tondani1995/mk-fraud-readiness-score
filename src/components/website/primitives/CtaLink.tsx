import { MkMark } from "@/components/website/marks/MkMark";
import TrackedLink from '@/components/website/TrackedLink';

type Variant = 'primary' | 'secondary' | 'primaryOnDark' | 'secondaryOnDark';

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  ctaName: string;
  placement: string;
  arrow?: boolean;
  className?: string;
};

/**
 * The one button style used for website calls to action. Labels wrap rather than clip on narrow
 * screens, and the minimum height keeps a comfortable touch target.
 */
export function CtaLink({ href, children, variant = 'primary', ctaName, placement, arrow = false, className = '' }: Props) {
  return (
    <TrackedLink
      href={href}
      ctaName={ctaName}
      placement={placement}
      className={`mk-action ${className}`}
      data-tone={variant}
    >
      <span>{children}</span>
      {arrow ? <MkMark name="arrow" className="hidden h-4 w-4 shrink-0 min-[360px]:block" /> : null}
    </TrackedLink>
  );
}
