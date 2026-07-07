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
  const now = new Date();
  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();

  return events.filter((event) => {
    const matchesQuery =
      normalizedQuery.length === 0 ||
      event.title.toLowerCase().includes(normalizedQuery) ||
      event.description.toLowerCase().includes(normalizedQuery);

    const matchesCategory =
      filters.category === "all" || event.category === filters.category;

    const matchesDate =
      filters.dateMode === "all" ||
      new Date(event.date).getTime() >= today;

    return matchesQuery && matchesCategory && matchesDate;
  });
}
