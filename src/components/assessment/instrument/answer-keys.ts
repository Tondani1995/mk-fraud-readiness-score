/**
 * Number keys for choosing an answer. They work only while focus is inside the question (its heading, or one of its
 * answers), never elsewhere on the page, so a single character cannot trigger anything from the browser, a dialog, a
 * disclosure, a text field or an assistive-technology command made outside the question.
 */
export type AnswerKeyEvent = {
  key: string; defaultPrevented?: boolean; repeat?: boolean; isComposing?: boolean;
  metaKey?: boolean; ctrlKey?: boolean; altKey?: boolean; shiftKey?: boolean;
  getModifierState?: (key: string) => boolean; target: unknown;
};

const TEXT_ENTRY = 'textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="combobox"], [role="searchbox"], [role="spinbutton"]';

/** True where typing a character means entering it. Radio buttons and checkboxes are not text entry. */
export function isTextEntry(target: unknown): boolean {
  const el = target as { tagName?: string; type?: string; isContentEditable?: boolean; closest?: (s: string) => unknown } | null;
  if (!el || typeof el.tagName !== 'string') return false;
  if (el.isContentEditable) return true;
  if (el.tagName.toUpperCase() === 'INPUT') return el.type !== 'radio' && el.type !== 'checkbox';
  return Boolean(el.closest?.(TEXT_ENTRY));
}

/** The zero-based answer a key press chooses, or null when it must be left alone. */
export function answerIndexFromKey(event: AnswerKeyEvent, count: number): number | null {
  if (event.defaultPrevented || event.repeat || event.isComposing) return null;
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.getModifierState?.('AltGraph')) return null;
  if (!/^[1-9]$/.test(event.key) || Number(event.key) > count || isTextEntry(event.target)) return null;
  return Number(event.key) - 1;
}
