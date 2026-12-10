import { act, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import initHeadManager from "next/dist/client/head-manager";
import { HeadManagerContext } from "next/dist/shared/lib/head-manager-context.shared-runtime";
import * as nextRouter from "next/router";
import RecipeCardPage from "../pages/recipeCardPage.js";

jest.mock("../components/NavBar.js", () => ({ NavBar: () => null }));
jest.mock("../components/SearchBar.js", () => ({ SearchBar: () => null }));

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

function makeRecipe(name) {
  return {
    strMeal: name,
    strMealThumb: "/image.png",
    strIngredient1: "Kale",
    strMeasure1: "1 cup",
  };
}

function apiResponse(meals) {
  return { json: async () => ({ meals }) };
}

function recipeResponse(name) {
  return apiResponse([makeRecipe(name)]);
}

function deferred() {
  let resolve;
  const promise = new Promise((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
}

function mockRouter(recipeId) {
  const router = { isReady: true, query: { recipe: recipeId } };
  nextRouter.useRouter = jest.fn(() => router);
  return router;
}

function recipeCardPage(headManager) {
  return (
    <HeadManagerContext.Provider value={headManager}>
      <RecipeCardPage />
    </HeadManagerContext.Provider>
  );
}

test("uses the displayed recipe title and ingredients", async () => {
  mockRouter("1");
  global.fetch = jest.fn().mockResolvedValue(recipeResponse("Kale Soup"));

  render(recipeCardPage(initHeadManager()));

  expect(await screen.findByRole("heading", { name: "Kale Soup" })).toBeVisible();
  expect(screen.getByText("1 cup Kale")).toBeVisible();
  await waitFor(() => expect(document.title).toBe("Seasonal - Kale Soup"));
});

test("clears the title while loading another recipe", async () => {
  const router = mockRouter("1");
  const pendingLookup = deferred();
  global.fetch = jest
    .fn()
    .mockResolvedValueOnce(recipeResponse("Kale Soup"))
    .mockReturnValueOnce(pendingLookup.promise);

  const headManager = initHeadManager();
  const renderPage = () => recipeCardPage(headManager);
  const { rerender } = render(renderPage());

  expect(await screen.findByRole("heading", { name: "Kale Soup" })).toBeVisible();
  await waitFor(() => expect(document.title).toBe("Seasonal - Kale Soup"));

  router.query = { recipe: "2" };
  rerender(renderPage());
  expect(document.title).toBe("Seasonal");
  expect(screen.getByText("Loading")).toBeVisible();

  await act(async () => pendingLookup.resolve(recipeResponse("Carrot Soup")));
  expect(await screen.findByRole("heading", { name: "Carrot Soup" })).toBeVisible();
  expect(document.title).toBe("Seasonal - Carrot Soup");
});

test("ignores a stale response after navigating to another recipe", async () => {
  const router = mockRouter("1");
  const pendingLookup = deferred();
  global.fetch = jest
    .fn()
    .mockReturnValueOnce(pendingLookup.promise)
    .mockResolvedValueOnce(recipeResponse("Carrot Soup"));

  const headManager = initHeadManager();
  const renderPage = () => recipeCardPage(headManager);
  const { rerender } = render(renderPage());

  router.query = { recipe: "2" };
  rerender(renderPage());
  expect(await screen.findByRole("heading", { name: "Carrot Soup" })).toBeVisible();
  await waitFor(() => expect(document.title).toBe("Seasonal - Carrot Soup"));

  await act(async () => pendingLookup.resolve(recipeResponse("Kale Soup")));
  expect(document.title).toBe("Seasonal - Carrot Soup");
  expect(screen.getByRole("heading", { name: "Carrot Soup" })).toBeVisible();
});
