import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import RecipeCard from "../components/RecipeCard.js";

describe("RecipeCard unit tests", () => {
  test("When rendered and receives no results from API, should show a loading message", () => {
    render(<RecipeCard currentItem={[]} />);
    const noResultText = screen.getByText(/loading/i);
    expect(noResultText).toBeVisible();
  });
});
