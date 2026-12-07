import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import MoreButton from "../components/MoreButton.js";

describe("MoreButton unit tests", () => {
  test("shows a keyboard-accessible link to the selected month", async () => {
    const month = "January";
    const user = userEvent.setup();
    render(<MoreButton text={month} />);

    const link = screen.getByRole("link", {
      name: /more in season/i,
    });
    const destination = new URL(link.href);
    expect(link).toBeVisible();
    expect(destination.pathname).toBe("/results");
    expect(destination.searchParams.get("month")).toBe(month);

    await user.tab();
    expect(link).toHaveFocus();
  });
});
