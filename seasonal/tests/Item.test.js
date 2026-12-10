import { act, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import initHeadManager from "next/dist/client/head-manager";
import { HeadManagerContext } from "next/dist/shared/lib/head-manager-context.shared-runtime";
import * as nextRouter from "next/router";
import Item from "../pages/item.js";

jest.mock("../components/NavBar.js", () => ({
  NavBar: () => null,
}));

jest.mock("../components/SearchBar.js", () => ({
  SearchBar: () => null,
}));

jest.mock("../components/RecipeResults.js", () => ({
  RecipeResults: () => null,
}));

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

function makeItem(name) {
  return { name, month: [], imageurl: "/image.png" };
}

function apiResponse(payload) {
  return { ok: true, json: async () => payload };
}

function itemResponse(name) {
  return apiResponse({ payload: [makeItem(name)] });
}

function deferred() {
  let resolve;
  const promise = new Promise((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
}

function mockRouter(food) {
  const router = { isReady: true, query: { food } };
  nextRouter.useRouter = jest.fn(() => router);
  return router;
}

function itemPage(headManager) {
  return (
    <HeadManagerContext.Provider value={headManager}>
      <Item />
    </HeadManagerContext.Provider>
  );
}

test("sets the title from the loaded produce", async () => {
  mockRouter("kale");
  global.fetch = jest.fn().mockResolvedValue(itemResponse("Kale"));

  render(itemPage(initHeadManager()));

  expect(await screen.findByRole("heading", { name: "Kale" })).toBeVisible();
  await waitFor(() => expect(document.title).toBe("Seasonal - Kale"));
});

test("clears the title and shows the no-item message when the next lookup is empty", async () => {
  const router = mockRouter("kale");
  const pendingLookup = deferred();
  global.fetch = jest
    .fn()
    .mockResolvedValueOnce(itemResponse("Kale"))
    .mockReturnValueOnce(pendingLookup.promise);

  const headManager = initHeadManager();
  const renderPage = () => itemPage(headManager);
  const { rerender } = render(renderPage());

  expect(await screen.findByRole("heading", { name: "Kale" })).toBeVisible();
  await waitFor(() => expect(document.title).toBe("Seasonal - Kale"));

  router.query = { food: "unknown" };
  rerender(renderPage());
  await waitFor(() => expect(document.title).toBe("Seasonal"));

  await act(async () => pendingLookup.resolve(apiResponse({ payload: [] })));
  expect(screen.getByText(/please check your search term/i)).toBeVisible();
});

test("ignores an earlier response after navigating to another produce item", async () => {
  const router = mockRouter("kale");
  const pendingLookup = deferred();
  global.fetch = jest
    .fn()
    .mockReturnValueOnce(pendingLookup.promise)
    .mockResolvedValueOnce(itemResponse("Carrot"));

  const headManager = initHeadManager();
  const renderPage = () => itemPage(headManager);
  const { rerender } = render(renderPage());

  router.query = { food: "carrot" };
  rerender(renderPage());
  expect(await screen.findByRole("heading", { name: "Carrot" })).toBeVisible();
  await waitFor(() => expect(document.title).toBe("Seasonal - Carrot"));

  await act(async () => pendingLookup.resolve(itemResponse("Kale")));
  expect(document.title).toBe("Seasonal - Carrot");
  expect(screen.getByRole("heading", { name: "Carrot" })).toBeVisible();
});
