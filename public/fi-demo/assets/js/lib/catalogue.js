// Pure bounded catalogue paging; no scenario data or policy changes.
export const PAGE_SIZE = 6;
export function cataloguePage(rows, requestedPage = 0) {
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.max(0, Math.min(pages - 1, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 0));
  return { page, pages, rows: rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE) };
}
