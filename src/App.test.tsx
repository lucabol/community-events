import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "./App";

describe("App", () => {
  it("renders the event discovery heading", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /find your next community event/i })
    ).toBeInTheDocument();
  });

  it("filters events by title", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole("searchbox", { name: /search/i }), "garden");

    expect(screen.getByText("Garden Volunteer Morning")).toBeInTheDocument();
    expect(screen.queryByText("Makers' Repair Cafe")).not.toBeInTheDocument();
  });
});
