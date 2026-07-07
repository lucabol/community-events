import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode
} from "react";
import { ApiError, createRsvp, fetchEvents } from "./api";
import type { CommunityEvent, EventCategory } from "./events";
import { filterEvents } from "./filterEvents";

const categories: Array<"all" | EventCategory> = [
  "all",
  "arts",
  "food",
  "outdoors",
  "learning"
];

function EventCard({
  children,
  event,
  onStartRsvp
}: {
  children?: ReactNode;
  event: CommunityEvent;
  onStartRsvp: (eventId: string) => void;
}) {
  const isFull = event.seatsRemaining <= 0;

  return (
    <article className="event-card">
      <p className="event-category">{event.category}</p>
      <h2>{event.title}</h2>
      <p>{event.description}</p>
      <dl>
        <div>
          <dt>Date</dt>
          <dd>
            {new Date(event.date).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short"
            })}
          </dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{event.location}</dd>
        </div>
        <div>
          <dt>Seats left</dt>
          <dd>{event.seatsRemaining}</dd>
        </div>
      </dl>
      <div className="event-actions">
        <button
          type="button"
          onClick={() => onStartRsvp(event.id)}
          disabled={isFull}
          aria-label={
            isFull ? `${event.title} is at capacity` : `RSVP for ${event.title}`
          }
        >
          {isFull ? "At capacity" : "RSVP"}
        </button>
      </div>
      {isFull && (
        <p className="availability-note">This event is currently full.</p>
      )}
      {children}
    </article>
  );
}

function RsvpForm({
  email,
  error,
  eventTitle,
  isSubmitting,
  name,
  onCancel,
  onEmailChange,
  onNameChange,
  onSubmit
}: {
  email: string;
  error: string | null;
  eventTitle: string;
  isSubmitting: boolean;
  name: string;
  onCancel: () => void;
  onEmailChange: (value: string) => void;
  onNameChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form
      className="rsvp-form"
      onSubmit={onSubmit}
      aria-label={`RSVP for ${eventTitle}`}
    >
      <h3>RSVP for {eventTitle}</h3>
      <label>
        Name
        <input
          type="text"
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          required
        />
      </label>
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          required
        />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="button" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Confirm RSVP"}
        </button>
      </div>
    </form>
  );
}

function getLoadErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Events could not be loaded.";
}

function getRsvpErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 409) {
      return "This event is at capacity. Please choose another event.";
    }

    if (error.status === 400) {
      return "Please enter a name and email address.";
    }

    if (error.status === 404) {
      return "That event is no longer available.";
    }

    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "We could not submit your RSVP. Please try again.";
}

export function App() {
  const [eventList, setEventList] = useState<CommunityEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | EventCategory>("all");
  const [dateMode, setDateMode] = useState<"all" | "upcoming">("all");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpEmail, setRsvpEmail] = useState("");
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [isSubmittingRsvp, setIsSubmittingRsvp] = useState(false);

  const loadEvents = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      setEventList(await fetchEvents());
    } catch (error) {
      setLoadError(getLoadErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const filteredEvents = useMemo(
    () => filterEvents(eventList, { query, category, dateMode }),
    [eventList, query, category, dateMode]
  );

  function handleStartRsvp(eventId: string) {
    setSelectedEventId(eventId);
    setRsvpName("");
    setRsvpEmail("");
    setRsvpError(null);
  }

  function handleCancelRsvp() {
    setSelectedEventId(null);
    setRsvpName("");
    setRsvpEmail("");
    setRsvpError(null);
  }

  async function handleSubmitRsvp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (selectedEventId === null) {
      setRsvpError("Choose an event before submitting an RSVP.");
      return;
    }

    setIsSubmittingRsvp(true);
    setRsvpError(null);

    try {
      await createRsvp({
        eventId: selectedEventId,
        name: rsvpName,
        email: rsvpEmail
      });
      handleCancelRsvp();
      await loadEvents();
    } catch (error) {
      setRsvpError(getRsvpErrorMessage(error));
    } finally {
      setIsSubmittingRsvp(false);
    }
  }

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

      {isLoading && (
        <p className="status-card" role="status">
          Loading events...
        </p>
      )}

      {!isLoading && loadError && (
        <section className="status-card status-card-error" role="alert">
          <h2>Events could not be loaded</h2>
          <p>{loadError}</p>
          <p>
            Make sure neighborhood-api is running and VITE_API_BASE_URL points
            to it.
          </p>
          <button type="button" onClick={loadEvents}>
            Try again
          </button>
        </section>
      )}

      {!isLoading && !loadError && filteredEvents.length === 0 && (
        <p className="status-card" role="status">
          No events match your filters.
        </p>
      )}

      {!isLoading && !loadError && filteredEvents.length > 0 && (
        <section className="event-grid" aria-label="Events">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onStartRsvp={handleStartRsvp}
            >
              {selectedEventId === event.id && (
                <RsvpForm
                  email={rsvpEmail}
                  error={rsvpError}
                  eventTitle={event.title}
                  isSubmitting={isSubmittingRsvp}
                  name={rsvpName}
                  onCancel={handleCancelRsvp}
                  onEmailChange={setRsvpEmail}
                  onNameChange={setRsvpName}
                  onSubmit={handleSubmitRsvp}
                />
              )}
            </EventCard>
          ))}
        </section>
      )}
    </main>
  );
}
