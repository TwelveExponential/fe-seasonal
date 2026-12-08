import { act, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import initHeadManager from "next/dist/client/head-manager";
import { HeadManagerContext } from "next/dist/shared/lib/head-manager-context.shared-runtime";
import * as nextRouter from "next/router";
import RecipeCardPage from "../pages/recipeCardPage.js";

jest.mock("../components/NavBar.js", () => ({ NavBar: () => null }));
jest.mock("../components/SearchBar.js", () => ({ SearchBar: () => null }));

function meal(name) {
  return {
    meals: [{
      strMeal: name,
      strMealThumb: "/image.png",
      strIngredient1: "Kale",
      strMeasure1: "1 cup",
    }],
  };
}

test("uses the displayed recipe title and resets it while another recipe loads", async () => {
  const router = { isReady: true, query: { recipe: "1" } };
  nextRouter.useRouter = jest.fn(() => router);
  const originalFetch = global.fetch;
  let resolveNext;
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ json: async () => meal("Kale Soup") })
    .mockImplementationOnce(() => new Promise((resolve) => { resolveNext = resolve; }));

  try {
    const headManager = initHeadManager();
    const page = () => (
      <HeadManagerContext.Provider value={headManager}>
        <RecipeCardPage />
      </HeadManagerContext.Provider>
    );
    const { rerender } = render(page());
    expect(await screen.findByRole("heading", { name: "Kale Soup" })).toBeVisible();
    expect(screen.getByText("1 cup Kale")).toBeVisible();
    await waitFor(() => expect(document.title).toBe("Seasonal - Kale Soup"));

    router.query = { recipe: "2" };
    rerender(page());
    expect(document.title).toBe("Seasonal");
    expect(screen.getByText("Loading")).toBeVisible();
    await act(async () => resolveNext({ json: async () => meal("Carrot Soup") }));
    expect(screen.getByRole("heading", { name: "Carrot Soup" })).toBeVisible();
    expect(document.title).toBe("Seasonal - Carrot Soup");
  } finally {
    global.fetch = originalFetch;
  }
});

test("ignores a stale response after navigating to another recipe", async () => {
  const router = { isReady: true, query: { recipe: "1" } };
  nextRouter.useRouter = jest.fn(() => router);
  const originalFetch = global.fetch;
  let resolveFirst;
  global.fetch = jest.fn()
    .mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve; }))
    .mockResolvedValueOnce({ json: async () => meal("Carrot Soup") });

  try {
    const headManager = initHeadManager();
    const page = () => (
      <HeadManagerContext.Provider value={headManager}>
        <RecipeCardPage />
      </HeadManagerContext.Provider>
    );
    const { rerender } = render(page());
    router.query = { recipe: "2" };
    rerender(page());
    expect(await screen.findByRole("heading", { name: "Carrot Soup" })).toBeVisible();
    await act(async () => resolveFirst({ json: async () => meal("Kale Soup") }));
    expect(document.title).toBe("Seasonal - Carrot Soup");
    expect(screen.getByRole("heading", { name: "Carrot Soup" })).toBeVisible();
  } finally {
    global.fetch = originalFetch;
  }
});
