import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import * as nextRouter from "next/router";
import Card from "../components/Card.js";

describe("Card unit tests", () => {
  test("When rendered and receives no results from API, should show a message confirming that", () => {
    nextRouter.useRouter = jest.fn();
    nextRouter.useRouter.mockImplementation(() => ({ isReady: false }));

    render(<Card currentItem={null} />);

    const noResultText = screen.getByText(/please check your search term/i);
    expect(noResultText).toBeVisible();
  });

  test("renders an item and navigates using its family", async () => {
    const user = userEvent.setup();
    const push = jest.fn();

    nextRouter.useRouter = jest.fn(() => ({ push }));

    render(
      <Card
        currentItem={{
          name: "Kale",
          month: ["January"],
          family: "Brassica",
          foodtype: "Vegetable",
          usedas: "Vegetable",
          allergens: "None",
          imageurl: "/kale.png",
          description: "Leafy greens",
        }}
      />,
    );

    expect(screen.getByRole("heading", { name: "Kale" })).toBeVisible();
    expect(screen.getByText("Leafy greens")).toBeVisible();

    await user.click(screen.getByText("Family: Brassica"));

    expect(push).toHaveBeenCalledWith({
      pathname: "/results",
      query: { family: "Brassica" },
    });
  });
});
