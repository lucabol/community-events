import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

const apiEvents = [
  {
    id: "evt-101",
    title: "Garden Volunteer Morning",
    category: "outdoors",
    description: "Help plant herbs, repair beds, and share gardening tips.",
    startsAt: "2099-07-04T09:00:00.000Z",
    capacity: 40,
    registeredCount: 30,
    checkedInCount: 0,
    seatsRemaining: 10,
    venue: {
      id: "ven-1",
      name: "Riverside Community Garden",
      address: "10 River Road"
    }
  },
  {
    id: "evt-102",
    title: "Makers' Repair Cafe",
    category: "learning",
    description: "Bring small appliances and learn how to repair them safely.",
    startsAt: "2099-08-09T13:30:00.000Z",
    capacity: 30,
    registeredCount: 18,
    checkedInCount: 0,
    seatsRemaining: 12,
    venue: {
      id: "ven-2",
      name: "North Library",
      address: "22 Library Lane"
    }
  }
];

let fetchMock: ReturnType<typeof vi.fn>;

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json"
    }
  });
}

function mockEventsResponse(events = apiEvents) {
  fetchMock.mockResolvedValueOnce(jsonResponse({ data: events }));
}

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("App", () => {
  it("loads and renders events from the API", async () => {
    mockEventsResponse();
    render(<App />);

    expect(screen.getByRole("status")).toHaveTextContent(/loading events/i);
    expect(
      screen.getByRole("heading", { name: /find your next community event/i })
    ).toBeInTheDocument();
    expect(await screen.findByText("Garden Volunteer Morning")).toBeInTheDocument();
    expect(
      screen.getByText("Riverside Community Garden, 10 River Road")
    ).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
  });

  it("filters API events by title", async () => {
    const user = userEvent.setup();
    mockEventsResponse();
    render(<App />);

    expect(await screen.findByText("Garden Volunteer Morning")).toBeInTheDocument();
    await user.type(screen.getByRole("searchbox", { name: /search/i }), "garden");

    expect(screen.getByText("Garden Volunteer Morning")).toBeInTheDocument();
    expect(screen.queryByText("Makers' Repair Cafe")).not.toBeInTheDocument();
  });

  it("submits an RSVP and refetches events", async () => {
    const user = userEvent.setup();
    const updatedEvents = [
      {
        ...apiEvents[0],
        registeredCount: 31,
        seatsRemaining: 9
      },
      apiEvents[1]
    ];

    fetchMock
      .mockResolvedValueOnce(jsonResponse({ data: apiEvents }))
      .mockResolvedValueOnce(jsonResponse({ id: "rsvp-1" }, 201))
      .mockResolvedValueOnce(jsonResponse({ data: updatedEvents }));

    render(<App />);

    expect(await screen.findByText("Garden Volunteer Morning")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: /rsvp for garden volunteer morning/i })
    );
    await user.type(screen.getByLabelText(/^name$/i), "Alex");
    await user.type(screen.getByLabelText(/^email$/i), "alex@example.com");
    await user.click(screen.getByRole("button", { name: /confirm rsvp/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    expect(fetchMock.mock.calls[1][0]).toBe("http://localhost:3000/rsvps");

    const request = fetchMock.mock.calls[1][1] as RequestInit;

    expect(request.method).toBe("POST");
    expect(JSON.parse(request.body as string)).toEqual({
      eventId: "evt-101",
      name: "Alex",
      email: "alex@example.com"
    });
    expect(await screen.findByText("9")).toBeInTheDocument();
  });

  it("shows a capacity error when an RSVP is rejected", async () => {
    const user = userEvent.setup();

    fetchMock
      .mockResolvedValueOnce(jsonResponse({ data: apiEvents }))
      .mockResolvedValueOnce(jsonResponse({ message: "Full" }, 409));

    render(<App />);

    expect(await screen.findByText("Garden Volunteer Morning")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: /rsvp for garden volunteer morning/i })
    );
    await user.type(screen.getByLabelText(/^name$/i), "Alex");
    await user.type(screen.getByLabelText(/^email$/i), "alex@example.com");
    await user.click(screen.getByRole("button", { name: /confirm rsvp/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/capacity/i);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
