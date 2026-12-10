import { act, renderHook, waitFor } from "@testing-library/react";
import useItem from "../hooks/useItem";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});

function jsonResponse(payload) {
  return { ok: true, json: async () => payload };
}

function deferred() {
  let resolve;
  const promise = new Promise((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
}

test("does not fetch while disabled, then returns the item when enabled", async () => {
  const item = { name: "Kale" };
  const pendingRequest = deferred();
  global.fetch = jest.fn(() => pendingRequest.promise);

  const { result, rerender } = renderHook(
    ({ enabled }) => useItem("kale", enabled),
    { initialProps: { enabled: false } },
  );
  expect(result.current).toEqual({ item: null, loading: false, error: null });
  expect(global.fetch).not.toHaveBeenCalled();

  rerender({ enabled: true });
  expect(result.current).toEqual({ item: null, loading: true, error: null });

  await act(async () =>
    pendingRequest.resolve(jsonResponse({ payload: [item] })),
  );
  expect(result.current).toEqual({ item, loading: false, error: null });
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test("stores and logs an error when the request fails", async () => {
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  const error = new Error("Network error");
  global.fetch = jest.fn().mockRejectedValue(error);

  const { result } = renderHook(() => useItem("kale"));
  await waitFor(() => {
    expect(result.current).toEqual({ item: null, loading: false, error });
  });
  expect(log).toHaveBeenCalledWith(error);
});
