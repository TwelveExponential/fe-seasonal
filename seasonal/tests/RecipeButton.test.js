import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import RecipeButton from "../components/RecipeButton.js";

describe("RecipeButton unit tests", () => {
  test("When rendered, should link to the recipe and show its title and image", () => {
    const title = "Testing";
    const imageUrl = "Test URL";
    const recipeId = "Test ID";

    const { container } = render(
      <RecipeButton title={title} image={imageUrl} id={recipeId} />,
    );

    const link = screen.getByRole("link", { name: title });
    const image = container.querySelector("img");
    const destination = new URL(link.href);

    expect(link).toBeVisible();
    expect(destination.pathname).toBe("/recipeCardPage");
    expect(destination.searchParams.get("recipe")).toBe(recipeId);
    expect(image).toBeVisible();
    expect(image).toHaveAttribute("src", imageUrl);
    expect(image).toHaveAttribute("alt", "");
  });
});
