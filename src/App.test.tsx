import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({
    needRefresh: [false, () => undefined],
    updateServiceWorker: () => Promise.resolve(),
  }),
}));

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = "#/goals";
    window.scrollTo = () => undefined;
  });

  it("ticks a goal, announces it and lets the user add a note", async () => {
    const user = userEvent.setup();
    render(<App />);

    const english = await screen.findByRole("checkbox", { name: "English" });
    expect(english).not.toBeChecked();
    await user.click(english);
    expect(english).toBeChecked();
    expect(screen.getByText("English, done. 1 left in Skills.")).toBeVisible();

    await user.click(
      screen.getByRole("button", { name: "Add note for English" }),
    );
    const note = screen.getByRole("textbox", { name: "Note for English" });
    await user.type(note, "Practice every day");
    expect(note).toHaveValue("Practice every day");
  });

  it("announces a finished category", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("checkbox", { name: "English" }));
    await user.click(screen.getByRole("checkbox", { name: "Public speaking" }));
    expect(
      screen.getByText("Public speaking, done. Skills is complete. Hooray!"),
    ).toBeVisible();
  });

  it("deletes a goal in edit mode and brings it back with Undo", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Edit board" }));
    const studies = screen.getByRole("region", { name: "Edit Studies" });
    await user.click(
      within(studies).getByRole("button", { name: "Move or delete CCNA" }),
    );
    await user.click(
      within(studies).getByRole("button", { name: "Delete CCNA" }),
    );
    expect(within(studies).queryByLabelText("Goal: CCNA")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(within(studies).getByLabelText("Goal: CCNA")).toBeInTheDocument();
  });

  it("asks whose journal to open first", async () => {
    window.location.hash = "";
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(
      ["Okkar", "Myat Thiri"],
    );
    await user.click(screen.getByRole("link", { name: "Myat Thiri" }));
    expect(
      await screen.findByRole("heading", {
        name: "Myat Thiri’s 2027 vision board",
      }),
    ).toBeInTheDocument();
  });

  it("shows the cover with overall progress", () => {
    window.location.hash = "#/cover";
    render(<App />);
    expect(
      screen.getByRole("heading", { name: "Myat Thiri’s 2027 vision board" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "Overall progress" }),
    ).toHaveAttribute("aria-valuetext", "7%, 2 of 30 goals done");
  });
});
