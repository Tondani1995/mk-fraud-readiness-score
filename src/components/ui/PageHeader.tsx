import { Badge } from './Badge';

export function PageHeader({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return (
    <div className="mb-10 max-w-3xl">
      {eyebrow ? <Badge>{eyebrow}</Badge> : null}
      <h1 className="mk-heading mt-3 text-mk-navy">{title}</h1>
      {description ? <p className="mk-lede mt-4">{description}</p> : null}
    </div>
  );
}
