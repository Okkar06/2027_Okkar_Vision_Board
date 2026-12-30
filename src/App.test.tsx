import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders labeled goals and lets the user add a note", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { name: "2027" })).toBeInTheDocument();
    const english = screen.getByRole("checkbox", { name: "English" });
    expect(english).not.toBeChecked();
    await user.click(english);
    expect(english).toBeChecked();

    const note = screen.getByRole("textbox", { name: "Note for English" });
    await user.type(note, "Practice every day");
    expect(note).toHaveValue("Practice every day");
  });
});
