type Dated = { title: string; tags?: string[]; status?: string; createdAt?: string; updatedAt?: string };

export function newestInsightsFirst<T extends Dated>(items: readonly T[]): T[] {
  const time = (item: Dated) => new Date(item.updatedAt || item.createdAt || 0).getTime();
  return items.filter((item) => !item.status || item.status === 'published').sort((a, b) => time(b) - time(a));
}

export function formatInsightDate(iso?: string): string {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  // A fixed zone, so the server and the reader's browser print the same day.
  return date.toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Africa/Johannesburg' });
}

/** True of every article, so choosing one of these would not narrow anything. */
const NOT_A_TOPIC = new Set(['mk fraud insights', 'south africa']);

/** Topics that lead to at least two articles, the most used first. A tag on a single article is not a way to browse. */
export function insightTopics(items: readonly Dated[]): { id: string; label: string; count: number }[] {
  const topics = new Map<string, { id: string; label: string; count: number }>();
  for (const item of items) {
    for (const tag of new Map((item.tags ?? []).map((t) => [t.toLowerCase(), t])).values()) {
      const id = tag.toLowerCase();
      if (NOT_A_TOPIC.has(id)) continue;
      const known = topics.get(id);
      if (known) known.count += 1;
      else topics.set(id, { id, label: tag.charAt(0).toUpperCase() + tag.slice(1), count: 1 });
    }
  }
  return [...topics.values()].filter((topic) => topic.count > 1).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)).slice(0, 8);
}
