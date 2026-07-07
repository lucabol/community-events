import type { CommunityEvent, EventCategory } from "./events";

const DEFAULT_API_BASE_URL = "http://localhost:3000";

interface EventVenue {
  id: string;
  name: string;
  address: string;
}

export interface EventSummary {
  id: string;
  title: string;
  category: EventCategory;
  description: string;
  startsAt: string;
  capacity: number;
  registeredCount: number;
  checkedInCount: number;
  seatsRemaining: number;
  venue: EventVenue;
}

interface EventsResponse {
  data: EventSummary[];
}

export interface RsvpRequest {
  eventId: string;
  name: string;
  email: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getApiBaseUrl(): string {
  const configuredUrl = import.meta.env.VITE_API_BASE_URL?.trim();

  return (configuredUrl && configuredUrl.length > 0
    ? configuredUrl
    : DEFAULT_API_BASE_URL
  ).replace(/\/+$/, "");
}

function apiUrl(path: string): string {
  return `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

async function readErrorMessage(response: Response): Promise<string> {
  const fallback = `Request failed with status ${response.status}`;
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const body = (await response.json()) as {
      error?: unknown;
      message?: unknown;
    };

    if (typeof body.message === "string" && body.message.trim().length > 0) {
      return body.message;
    }

    if (typeof body.error === "string" && body.error.trim().length > 0) {
      return body.error;
    }

    return fallback;
  }

  const body = await response.text();

  return body.trim() || fallback;
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);

  headers.set("Accept", "application/json");

  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(apiUrl(path), {
    ...init,
    headers
  });

  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), response.status);
  }

  return (await response.json()) as T;
}

function mapEventSummary(event: EventSummary): CommunityEvent {
  const location = [event.venue.name, event.venue.address]
    .filter((part) => part.trim().length > 0)
    .join(", ");

  return {
    id: event.id,
    title: event.title,
    category: event.category,
    date: event.startsAt,
    location,
    description: event.description,
    capacity: event.capacity,
    registered: event.registeredCount,
    seatsRemaining: event.seatsRemaining
  };
}

export async function fetchEvents(): Promise<CommunityEvent[]> {
  const response = await requestJson<EventsResponse>("/events");

  return response.data.map(mapEventSummary);
}

export async function createRsvp(request: RsvpRequest): Promise<void> {
  await requestJson<unknown>("/rsvps", {
    method: "POST",
    body: JSON.stringify(request)
  });
}
