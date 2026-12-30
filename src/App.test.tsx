import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { myatThiri, okkar } from "./data/profiles";
import { matchesPin, saveUnlocked } from "./lib/lock";

vi.mock("./lib/lock", async (original) => ({
  ...(await original<typeof import("./lib/lock")>()),
  matchesPin: vi.fn((pin: string) => Promise.resolve(pin === "1234")),
}));

vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({
    needRefresh: [false, () => undefined],
    updateServiceWorker: () => Promise.resolve(),
  }),
}));

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
    saveUnlocked(myatThiri.id);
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
    // The first page locked the journal again.
    expect(await screen.findByLabelText("PIN")).toHaveFocus();
  });

  it("opens a journal only with its PIN", async () => {
    window.location.hash = "#/okkar/cover";
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    expect(screen.queryByRole("progressbar")).toBeNull();

    await user.type(screen.getByLabelText("PIN"), "99a99{Enter}");
    expect(await screen.findByText(/PIN isn’t right/)).toBeVisible();
    expect(matchesPin).toHaveBeenLastCalledWith("9999", okkar.lock);
    expect(screen.getByLabelText("PIN")).toHaveValue("");
    expect(screen.getByLabelText("PIN")).toHaveFocus();

    await user.type(screen.getByLabelText("PIN"), "1234{Enter}");
    const title = { name: "Okkar’s 2027 vision board" };
    expect(await screen.findByRole("heading", title)).toHaveFocus();

    unmount();
    render(<App />);
    expect(screen.getByRole("heading", title)).toBeInTheDocument();
  });

  it("does not open one journal with the other one unlocked", () => {
    window.location.hash = "#/okkar/goals";
    render(<App />);
    expect(screen.getByLabelText("PIN")).toBeInTheDocument();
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
