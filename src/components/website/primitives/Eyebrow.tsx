type Props = { children: React.ReactNode; tone?: 'light' | 'dark'; className?: string };

/** Small section label shared by the public website. */
export function Eyebrow({ children, tone = 'light', className = '' }: Props) {
  return (
    <p
      className={`text-[13px] font-medium leading-normal ${tone === 'dark' ? 'text-white/75' : 'text-mk-muted'} ${className}`}
    >
      {children}
    </p>
  );
}
