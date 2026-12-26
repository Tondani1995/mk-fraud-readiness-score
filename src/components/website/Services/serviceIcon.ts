import type { MkIconName } from '@/components/ui/MkIcon';

/** Presentation lookup only: service names come from the public portfolio and are never changed here. */
const SERVICE_ICONS: readonly (readonly [RegExp, MkIconName])[] = [
  [/readiness assessment/i, 'snapshot'],
  [/health check/i, 'identification'],
  [/AI-enabled fraud readiness/i, 'digital'],
  [/AI-enabled fraud awareness/i, 'attention'],
  [/internal|employee/i, 'people'],
  [/supplier|procurement/i, 'thirdParty'],
  [/digital|identity/i, 'digital'],
  [/strategy/i, 'improvement'],
  [/governance|operating model/i, 'governance'],
  [/awareness/i, 'culture'],
  [/playbook|role-based/i, 'document'],
  [/executive|board/i, 'organisation'],
  [/risk intelligence/i, 'network'],
  [/detection/i, 'detection'],
  [/threat/i, 'monitor'],
  [/management information|indicator/i, 'reporting'],
];

export function serviceIcon(name: string): MkIconName {
  return SERVICE_ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? 'document';
}
