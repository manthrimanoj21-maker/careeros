import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "../App";

describe("DishaOS Career OS Workspace", () => {
  it("renders immediately without login gate and exposes accessible landmarks", () => {
    render(<App />);

    expect(screen.getByRole("link", { name: /skip to main content/i })).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /aarav sharma's career plan/i }),
    ).toBeInTheDocument();
  });

  it("switches live student demo journey from Class 10 to B.Tech Undergrad", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /ananya reddy/i }));

    expect(
      screen.getByRole("heading", { name: /ananya reddy's career plan/i }),
    ).toBeInTheDocument();
  });

  it("toggles roadmap milestones and updates completion progress", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /career roadmap/i }));

    const progressBar = screen.getByRole("progressbar", {
      name: /career roadmap completion percentage/i,
    });
    expect(progressBar).toHaveAttribute("aria-valuenow", "20");

    const toggleButton = screen.getByRole("button", {
      name: /mark milestone python & git version control fluency as complete/i,
    });
    await user.click(toggleButton);

    expect(progressBar).toHaveAttribute("aria-valuenow", "40");
  });

  it("updates skill verification and filters opportunities by category and pipeline status", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Navigate to Skills & Projects and verify a skill
    await user.click(screen.getByRole("button", { name: /skills & projects/i }));
    const gapButtons = screen.getAllByRole("button", { name: /in gap/i });
    const initialGapCount = gapButtons.length;
    await user.click(gapButtons[0]);
    expect(screen.getAllByRole("button", { name: /in gap/i }).length).toBe(
      initialGapCount - 1,
    );

    // Navigate to Opportunities and filter
    await user.click(screen.getByRole("button", { name: /^opportunities$/i }));
    const searchInput = screen.getByLabelText(/search opportunities/i);
    await user.type(searchInput, "INSPIRE");
    expect(
      screen.getByText(/INSPIRE Awards — MANAK Idea Innovation Challenge/i),
    ).toBeInTheDocument();
  });

  it("opens Personal AI Career Agent drawer with synced context and closes cleanly", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /ask career agent/i }));

    const dialog = screen.getByRole("dialog", { name: /personal ai career agent/i });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/active context:/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: /close career agent panel/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
