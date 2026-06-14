import { useMemo, useState } from "react";
import { events, type CommunityEvent, type EventCategory } from "./events";
import { filterEvents } from "./filterEvents";

const categories: Array<"all" | EventCategory> = [
  "all",
  "arts",
  "food",
  "outdoors",
  "learning"
];

function EventCard({ event }: { event: CommunityEvent }) {
  const seatsLeft = event.capacity - event.registered;

  return (
    <article
      className="event-card"
      onClick={() => window.alert(`Opening ${event.title}`)}
    >
      <p className="event-category">{event.category}</p>
      <h2>{event.title}</h2>
      <p>{event.description}</p>
      <dl>
        <div>
          <dt>Date</dt>
          <dd>{new Date(event.date).toLocaleDateString()}</dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{event.location}</dd>
        </div>
        <div>
          <dt>Seats left</dt>
          <dd>{seatsLeft}</dd>
        </div>
      </dl>
    </article>
  );
}

export function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | EventCategory>("all");
  const [dateMode, setDateMode] = useState<"all" | "upcoming">("all");

  const filteredEvents = useMemo(
    () => filterEvents(events, { query, category, dateMode }),
    [query, category, dateMode]
  );

  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">Neighborhood calendar</p>
        <h1>Find your next community event</h1>
        <p>
          Browse workshops, volunteer opportunities, and meetups happening
          nearby.
        </p>
      </section>

      <section className="filters" aria-label="Event filters">
        <label>
          Search
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try garden or library"
          />
        </label>

        <label>
          Category
          <select
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as "all" | EventCategory)
            }
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label>
          Dates
          <select
            value={dateMode}
            onChange={(event) =>
              setDateMode(event.target.value as "all" | "upcoming")
            }
          >
            <option value="all">All events</option>
            <option value="upcoming">Upcoming only</option>
          </select>
        </label>
      </section>

      <section className="event-grid" aria-label="Events">
        {filteredEvents.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </section>
    </main>
  );
}
