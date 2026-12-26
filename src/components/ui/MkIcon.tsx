/**
 * MK line icon family.
 *
 * Every icon is an ordinary business object with one part marked: the approval on a form, the
 * reading that crosses a threshold, the second party in a relationship. The mark is the sage
 * highlight behind the drawing, so the family says what MK does. One 24-unit grid, one 1.25-unit
 * stroke, rounded corners and ends, matching the models. No shields, padlocks or hoods.
 *
 * Icons support a visible label and are hidden from assistive technology.
 */
type Shape = { mark: React.ReactNode; lines: React.ReactNode };

const ICONS = {
  // Capabilities
  assess: { mark: <rect x="7" y="10.25" width="10" height="3.5" rx=".7" />, lines: <path d="M5 3.6Q5 2.5 6.1 2.5L13.9 2.5Q15 2.5 15.78 3.28L18.22 5.72Q19 6.5 19 7.6L19 20.4Q19 21.5 17.9 21.5L6.1 21.5Q5 21.5 5 20.4ZM15 2.5L15 5.4Q15 6.5 16.1 6.5L19 6.5M8 8.5L12 8.5M8 12L16 12M8 15.5L16 15.5M8 19L13 19" /> },
  build: { mark: <rect x="3" y="3" width="18" height="5" rx=".7" />, lines: <path d="M3 4.1Q3 3 4.1 3L19.9 3Q21 3 21 4.1L21 6.9Q21 8 19.9 8L4.1 8Q3 8 3 6.9ZM6 8L6 21M18 8L18 21M6 14.5L18 14.5M2 21L22 21" /> },
  enable: { mark: <circle cx="17" cy="7" r="3.5" />, lines: <><circle cx="7" cy="7" r="3.5" /><circle cx="17" cy="7" r="3.5" /><path d="M1.5 21L1.5 16.1Q1.5 15 2.6 15L11.4 15Q12.5 15 12.5 16.1L12.5 21M12.5 15L21.4 15Q22.5 15 22.5 16.1L22.5 21M10.5 7L13.5 7" /></> },
  monitor: { mark: <rect x="13" y="3.5" width="7" height="6" rx=".7" />, lines: <path d="M3 2.5L3 19.9Q3 21 4.1 21L21.5 21M3 9.5L5.5 9.5M7.5 9.5L10 9.5M12 9.5L14.5 9.5M16.5 9.5L19 9.5M5.5 17L8.72 13.78Q9.5 13 10.42 13.61L11.58 14.39Q12.5 15 12.93 13.99L16.29 6.01Q16.5 5.5 16.89 5.89L20.5 9.5" /> },
  // Assessment areas
  organisation: { mark: <rect x="10" y="16" width="4" height="5" rx=".7" />, lines: <path d="M5 21L5 4.1Q5 3 6.1 3L17.9 3Q19 3 19 4.1L19 21M2 21L22 21M8.5 7L10.5 7M13.5 7L15.5 7M8.5 11.5L10.5 11.5M13.5 11.5L15.5 11.5M10 21L10 17.1Q10 16 11.1 16L12.9 16Q14 16 14 17.1L14 21" /> },
  governance: { mark: <rect x="8.5" y="3" width="7" height="5" rx=".7" />, lines: <path d="M8.5 4.1Q8.5 3 9.6 3L14.4 3Q15.5 3 15.5 4.1L15.5 6.9Q15.5 8 14.4 8L9.6 8Q8.5 8 8.5 6.9ZM12 8L12 12M5 16L5 13.1Q5 12 6.1 12L17.9 12Q19 12 19 13.1L19 16M12 12L12 16M2 17.1Q2 16 3.1 16L6.9 16Q8 16 8 17.1L8 19.9Q8 21 6.9 21L3.1 21Q2 21 2 19.9ZM9 17.1Q9 16 10.1 16L13.9 16Q15 16 15 17.1L15 19.9Q15 21 13.9 21L10.1 21Q9 21 9 19.9ZM16 17.1Q16 16 17.1 16L20.9 16Q22 16 22 17.1L22 19.9Q22 21 20.9 21L17.1 21Q16 21 16 19.9Z" /> },
  identification: { mark: <rect x="7.5" y="7.5" width="5" height="5" rx=".7" />, lines: <><circle cx="10" cy="10" r="7" /><path d="M15 15L21.5 21.5M7.5 8.6Q7.5 7.5 8.6 7.5L11.4 7.5Q12.5 7.5 12.5 8.6L12.5 11.4Q12.5 12.5 11.4 12.5L8.6 12.5Q7.5 12.5 7.5 11.4Z" /></> },
  controls: { mark: <rect x="9" y="4" width="6" height="16" rx=".7" />, lines: <path d="M1.5 12L9 12M15 12L22.5 12M9 5.1Q9 4 10.1 4L13.9 4Q15 4 15 5.1L15 18.9Q15 20 13.9 20L10.1 20Q9 20 9 18.9ZM5.5 9L7.72 11.22Q8.5 12 7.72 12.78L5.5 15M12 9.5L12 14.5" /> },
  detection: { mark: <rect x="8" y="8" width="8" height="8" rx=".7" />, lines: <path d="M3 3L6 3M10.5 3L13.5 3M18 3L21 3M3 12L6 12M18 12L21 12M3 21L6 21M10.5 21L13.5 21M18 21L21 21M8 9.1Q8 8 9.1 8L14.9 8Q16 8 16 9.1L16 14.9Q16 16 14.9 16L9.1 16Q8 16 8 14.9ZM12 10.5L12 13.5" /> },
  response: { mark: <circle cx="7.5" cy="12" r="3" />, lines: <><path d="M1.5 12L4.5 12M9.7 10L12.97 6.32Q13.7 5.5 14.8 5.5L22 5.5M9.7 14L12.97 17.68Q13.7 18.5 14.8 18.5L22 18.5M19 2.5L21.22 4.72Q22 5.5 21.22 6.28L19 8.5M19 15.5L21.22 17.72Q22 18.5 21.22 19.28L19 21.5" /><circle cx="7.5" cy="12" r="3" /></> },
  reporting: { mark: <rect x="6.5" y="10" width="7" height="3.5" rx=".7" />, lines: <path d="M3 4.6Q3 3.5 4.1 3.5L19.9 3.5Q21 3.5 21 4.6L21 15.4Q21 16.5 19.9 16.5L13.1 16.5Q12 16.5 11.18 17.24L7.41 20.63Q7 21 7 20.45L7 17.6Q7 16.5 5.9 16.5L4.1 16.5Q3 16.5 3 15.4ZM7 8L17 8M7 11.75L13 11.75" /> },
  thirdParty: { mark: <rect x="14" y="7.5" width="8" height="9" rx=".7" />, lines: <path d="M2 8.6Q2 7.5 3.1 7.5L8.9 7.5Q10 7.5 10 8.6L10 15.4Q10 16.5 8.9 16.5L3.1 16.5Q2 16.5 2 15.4ZM14 8.6Q14 7.5 15.1 7.5L20.9 7.5Q22 7.5 22 8.6L22 15.4Q22 16.5 20.9 16.5L15.1 16.5Q14 16.5 14 15.4ZM10 12L14 12M4.5 10.5L7.5 10.5M4.5 13.5L7.5 13.5M16.5 10.5L19.5 10.5M16.5 13.5L19.5 13.5" /> },
  digital: { mark: <circle cx="8.5" cy="9.25" r="2.25" />, lines: <><path d="M2 4.6Q2 3.5 3.1 3.5L20.9 3.5Q22 3.5 22 4.6L22 16.4Q22 17.5 20.9 17.5L3.1 17.5Q2 17.5 2 16.4ZM12 17.5L12 21M7.5 21L16.5 21M5 14.5c.6-1.6 1.8-2.4 3.5-2.4s2.9.8 3.5 2.4M15 8L19 8M15 11.5L19 11.5" /><circle cx="8.5" cy="9.25" r="2.25" /></> },
  culture: { mark: <path d="M11.72 9.97Q12 9.5 12.28 9.97L14.72 14.13Q15 14.6 14.45 14.6L9.55 14.6Q9 14.6 9.28 14.13Z" />, lines: <><circle cx="12" cy="8" r="5" /><circle cx="7.8" cy="15.2" r="5" /><circle cx="16.2" cy="15.2" r="5" /></> },
  people: { mark: <circle cx="12" cy="7" r="4" />, lines: <><circle cx="12" cy="7" r="4" /><path d="M3.5 21.5L3.5 18.6Q3.5 17.5 4.33 16.78L6.67 14.72Q7.5 14 8.6 14L15.4 14Q16.5 14 17.33 14.72L19.67 16.78Q20.5 17.5 20.5 18.6L20.5 21.5M9 18L15 18" /></> },
  improvement: { mark: <rect x="15" y="6" width="6" height="15" rx=".7" />, lines: <path d="M3 17.1Q3 16 4.1 16L7.9 16Q9 16 9 17.1L9 19.9Q9 21 7.9 21L4.1 21Q3 21 3 19.9ZM9 12.1Q9 11 10.1 11L13.9 11Q15 11 15 12.1L15 19.9Q15 21 13.9 21L10.1 21Q9 21 9 19.9ZM15 7.1Q15 6 16.1 6L19.9 6Q21 6 21 7.1L21 19.9Q21 21 19.9 21L16.1 21Q15 21 15 19.9ZM3 11L9 5M6 4.5L8.4 4.5Q9.5 4.5 9.5 5.6L9.5 8" /> },
  // Objects and states
  document: { mark: <rect x="7" y="15.5" width="7" height="3" rx=".7" />, lines: <path d="M5 3.6Q5 2.5 6.1 2.5L13.9 2.5Q15 2.5 15.78 3.28L18.22 5.72Q19 6.5 19 7.6L19 20.4Q19 21.5 17.9 21.5L6.1 21.5Q5 21.5 5 20.4ZM15 2.5L15 5.4Q15 6.5 16.1 6.5L19 6.5M8 10L16 10M8 13.5L16 13.5M8 17L13 17" /> },
  snapshot: { mark: <rect x="7" y="11" width="5.5" height="3" rx=".7" />, lines: <path d="M3.5 3.6Q3.5 2.5 4.6 2.5L19.4 2.5Q20.5 2.5 20.5 3.6L20.5 20.4Q20.5 21.5 19.4 21.5L4.6 21.5Q3.5 21.5 3.5 20.4ZM7 7L13 7M7 11L7 14M7 12.5L17 12.5M12.5 11L12.5 14M7 17L7 19M7 18L17 18M15 17L15 19" /> },
  payment: { mark: <rect x="13.5" y="12" width="5" height="3" rx=".7" />, lines: <path d="M2 6.1Q2 5 3.1 5L20.9 5Q22 5 22 6.1L22 17.9Q22 19 20.9 19L3.1 19Q2 19 2 17.9ZM2 9L22 9M5.5 13.5L10 13.5M13.5 13.1Q13.5 12 14.6 12L17.4 12Q18.5 12 18.5 13.1L18.5 13.9Q18.5 15 17.4 15L14.6 15Q13.5 15 13.5 13.9Z" /> },
  network: { mark: <circle cx="18.5" cy="6" r="3" />, lines: <><circle cx="5" cy="12" r="3" /><circle cx="18.5" cy="6" r="3" /><circle cx="17" cy="18.5" r="3" /><path d="M7.8 10.8L15.7 7.3M7.6 13.4L14.4 17.2M18.1 9L17.5 15.5" /></> },
  privateLink: { mark: <rect x="9" y="9.5" width="6" height="5" rx=".7" />, lines: <path d="M2.5 6.1Q2.5 5 3.6 5L20.4 5Q21.5 5 21.5 6.1L21.5 17.9Q21.5 19 20.4 19L3.6 19Q2.5 19 2.5 17.9ZM2.5 5L11.14 11.82Q12 12.5 12.86 11.82L21.5 5" /> },
  clock: { mark: <path d="M12 12V3.5A8.5 8.5 0 0 1 20.5 12z" />, lines: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7L12 10.9Q12 12 13.1 12L16.5 12" /></> },
  unknown: { mark: <rect x="10.5" y="15.5" width="3" height="3" rx=".7" />, lines: <path d="M3.5 4.6Q3.5 3.5 4.6 3.5L19.4 3.5Q20.5 3.5 20.5 4.6L20.5 19.4Q20.5 20.5 19.4 20.5L4.6 20.5Q3.5 20.5 3.5 19.4ZM9 9.5c0-1.7 1.2-2.8 3-2.8s3 1 3 2.6c0 2.2-3 2.3-3 4.7M12 16.2L12 18" /> },
  attention: { mark: <path d="M11.79 9.51Q12 9 12.21 9.51L15.29 16.99Q15.5 17.5 14.95 17.5L9.05 17.5Q8.5 17.5 8.71 16.99Z" />, lines: <path d="M11.73 3.48Q12 3 12.27 3.48L21.73 20.02Q22 20.5 21.45 20.5L2.55 20.5Q2 20.5 2.27 20.02ZM12 9.5L12 14.5M12 16.5L12 18" /> },
  recorded: { mark: <rect x="4" y="4" width="16" height="16" rx=".7" />, lines: <path d="M4 5.1Q4 4 5.1 4L18.9 4Q20 4 20 5.1L20 18.9Q20 20 18.9 20L5.1 20Q4 20 4 18.9ZM8 12L10.22 14.22Q11 15 11.71 14.16L16.5 8.5" /> },
  industrial: { mark: <rect x="15" y="15" width="4" height="3" rx=".7" />, lines: <path d="M3.6 21Q2.5 21 2.5 19.9L2.5 11.05Q2.5 10.5 2.96 10.81L8.04 14.19Q8.5 14.5 8.5 13.95L8.5 11.05Q8.5 10.5 8.96 10.81L14.04 14.19Q14.5 14.5 14.5 13.95L14.5 4.1Q14.5 3 15.6 3L17.9 3Q19 3 19 4.1L19 19.9Q19 21 17.9 21ZM5.5 18L8 18M10 18L12.5 18M15 16.1Q15 15 16.1 15L17.9 15Q19 15 19 16.1L19 16.9Q19 18 17.9 18L16.1 18Q15 18 15 16.9Z" /> },
  retail: { mark: <rect x="8" y="13.5" width="8" height="3" rx=".7" />, lines: <path d="M5 3.05Q5 2.5 5.42 2.86L6.47 3.78Q7.3 4.5 8.15 3.8L8.85 3.2Q9.7 2.5 10.53 3.22L11.17 3.78Q12 4.5 12.83 3.78L13.47 3.22Q14.3 2.5 15.15 3.2L15.85 3.8Q16.7 4.5 17.53 3.78L18.58 2.86Q19 2.5 19 3.05L19 20.95Q19 21.5 18.58 21.14L17.53 20.22Q16.7 19.5 15.85 20.2L15.15 20.8Q14.3 21.5 13.47 20.78L12.83 20.22Q12 19.5 11.17 20.22L10.53 20.78Q9.7 21.5 8.85 20.8L8.15 20.2Q7.3 19.5 6.47 20.22L5.42 21.14Q5 21.5 5 20.95ZM8.5 9L15.5 9M8.5 12L15.5 12M8.5 15L12.5 15" /> },
  insurance: { mark: <rect x="12.5" y="12.5" width="6" height="6" rx=".7" />, lines: <path d="M3 3L14.9 3Q16 3 16 4.1L16 8M3 3L3 19.9Q3 21 4.1 21L11 21M6.5 7.5L12 7.5M6.5 11L10 11M11 12.1Q11 11 12.1 11L20.4 11Q21.5 11 21.5 12.1L21.5 20.4Q21.5 21.5 20.4 21.5L12.1 21.5Q11 21.5 11 20.4ZM14 16L15.04 17.04Q15.8 17.8 16.52 17.01L18.8 14.5" /> },
} satisfies Record<string, Shape>;

export type MkIconName = keyof typeof ICONS;

export function MkIcon({ name, className = '' }: { name: MkIconName; className?: string }) {
  const icon = ICONS[name];
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" data-mk-icon={name} className={`mk-icon ${className}`}>
      <g className="mk-icon-mark">{icon.mark}</g>
      <g stroke="currentColor" strokeWidth={1.25}>{icon.lines}</g>
    </svg>
  );
}

/** Presentation lookup only: area names come from the methodology and are never changed here. */
const AREA_ICONS: readonly (readonly [RegExp, MkIconName])[] = [
  [/^profile/i, 'organisation'],
  [/about (the|your) organisation/i, 'organisation'],
  [/ethics|anti-corruption/i, 'culture'],
  [/finance|banking/i, 'payment'],
  [/customers|revenue/i, 'retail'],
  [/assets|inventory/i, 'industrial'],
  [/^detection/i, 'detection'],
  [/governance|leadership|oversight/i, 'governance'],
  [/third[- ]party|supply|supplier|procurement/i, 'thirdParty'],
  [/digital|identity|cyber/i, 'digital'],
  [/whistle|reporting culture|speak/i, 'reporting'],
  [/improve|learning/i, 'improvement'],
  [/detect|monitor/i, 'detection'],
  [/respon|incident|investigat/i, 'response'],
  [/identif|risk assessment/i, 'identification'],
  [/people|conduct|employee/i, 'people'],
  [/culture|awareness|training/i, 'culture'],
  [/control|operational/i, 'controls'],
  [/organisation/i, 'organisation'],
];

export function areaIcon(name: string): MkIconName {
  return AREA_ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? 'document';
}
