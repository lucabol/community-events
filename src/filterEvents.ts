import type { CommunityEvent, EventCategory } from "./events";

export interface EventFilters {
  query: string;
  category: "all" | EventCategory;
  dateMode: "all" | "upcoming";
}

export function filterEvents(
  events: CommunityEvent[],
  filters: EventFilters
): CommunityEvent[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  return events.filter((event) => {
    const matchesQuery =
      normalizedQuery.length === 0 ||
      event.title.toLowerCase().includes(normalizedQuery) ||
      event.description.toLowerCase().includes(normalizedQuery);

    const matchesCategory =
      filters.category === "all" || event.category === filters.category;

    const matchesDate =
      filters.dateMode === "all" ||
      new Date(event.date).getDate() >= new Date().getDate();

    return matchesQuery && matchesCategory && matchesDate;
  });
}
