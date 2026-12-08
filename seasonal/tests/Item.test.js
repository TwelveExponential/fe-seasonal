import { act, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import initHeadManager from "next/dist/client/head-manager";
import { HeadManagerContext } from "next/dist/shared/lib/head-manager-context.shared-runtime";
import * as nextRouter from "next/router";
import Item from "../pages/item.js";

jest.mock("../components/NavBar.js", () => ({ NavBar: () => null }));
jest.mock("../components/SearchBar.js", () => ({ SearchBar: () => null }));
jest.mock("../components/RecipeResults.js", () => () => null);

function produce(name) {
  return { payload: [{ name, month: [], imageurl: "/image.png" }] };
}

test("uses the displayed produce name for the title and resets it for missing results", async () => {
  const router = { isReady: true, query: { food: "kale" } };
  nextRouter.useRouter = jest.fn(() => router);
  const originalFetch = global.fetch;
  let resolveMissing;
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => produce("Kale") })
    .mockImplementationOnce(() => new Promise((resolve) => { resolveMissing = resolve; }));

  try {
    const headManager = initHeadManager();
    const renderPage = () => (
      <HeadManagerContext.Provider value={headManager}>
        <Item />
      </HeadManagerContext.Provider>
    );
    const { rerender } = render(renderPage());
    expect(await screen.findByRole("heading", { name: "Kale" })).toBeVisible();
    await waitFor(() => expect(document.title).toBe("Seasonal - Kale"));
    expect(global.fetch).toHaveBeenCalledTimes(1);

    router.query = { food: "unknown" };
    rerender(renderPage());
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(document.title).toBe("Seasonal"));
    expect(screen.getByText(/please check your search term/i)).toBeVisible();
    await act(async () => resolveMissing({ ok: true, json: async () => ({ payload: [] }) }));
    expect(document.title).toBe("Seasonal");
    expect(screen.getByText(/please check your search term/i)).toBeVisible();
  } finally {
    global.fetch = originalFetch;
  }
});

test("ignores an earlier response after navigating to another produce item", async () => {
  const router = { isReady: true, query: { food: "kale" } };
  nextRouter.useRouter = jest.fn(() => router);
  const originalFetch = global.fetch;
  let resolveKale;
  global.fetch = jest.fn()
    .mockImplementationOnce(() => new Promise((resolve) => { resolveKale = resolve; }))
    .mockResolvedValueOnce({ ok: true, json: async () => produce("Carrot") });

  try {
    const headManager = initHeadManager();
    const renderPage = () => (
      <HeadManagerContext.Provider value={headManager}>
        <Item />
      </HeadManagerContext.Provider>
    );
    const { rerender } = render(renderPage());
    router.query = { food: "carrot" };
    rerender(renderPage());
    expect(await screen.findByRole("heading", { name: "Carrot" })).toBeVisible();
    await waitFor(() => expect(document.title).toBe("Seasonal - Carrot"));

    await act(async () => resolveKale({ ok: true, json: async () => produce("Kale") }));
    expect(document.title).toBe("Seasonal - Carrot");
    expect(screen.getByRole("heading", { name: "Carrot" })).toBeVisible();
  } finally {
    global.fetch = originalFetch;
  }
});

test.each([
  ["HTTP failure", () => Promise.resolve({ ok: false, status: 503 })],
  ["network failure", () => Promise.reject(new Error("Network error"))],
  ["invalid response", () => Promise.resolve({ ok: true, json: async () => ({}) })],
])("logs %s and keeps the existing no-item message", async (_, fetchResponse) => {
  nextRouter.useRouter = jest.fn(() => ({ isReady: true, query: { food: "kale" } }));
  const originalFetch = global.fetch;
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  global.fetch = jest.fn(fetchResponse);

  try {
    render(
      <HeadManagerContext.Provider value={initHeadManager()}>
        <Item />
      </HeadManagerContext.Provider>
    );
    await waitFor(() => expect(log).toHaveBeenCalled());
    expect(screen.getByText(/please check your search term/i)).toBeVisible();
  } finally {
    global.fetch = originalFetch;
    log.mockRestore();
  }
});
