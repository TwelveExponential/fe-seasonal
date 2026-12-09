import { act, renderHook, waitFor } from "@testing-library/react";
import useItem from "../hooks/useItem";

test("waits until enabled and exposes loading and the returned item", async () => {
  const originalFetch = global.fetch;
  const item = { name: "Kale" };
  let resolveFetch;
  global.fetch = jest.fn(() => new Promise((resolve) => { resolveFetch = resolve; }));

  try {
    const { result, rerender } = renderHook(
      ({ enabled }) => useItem("kale", enabled),
      { initialProps: { enabled: false } }
    );
    expect(result.current).toEqual({ item: null, loading: false, error: null });
    expect(global.fetch).not.toHaveBeenCalled();

    rerender({ enabled: true });
    expect(result.current).toEqual({ item: null, loading: true, error: null });
    await act(async () => resolveFetch({ ok: true, json: async () => ({ payload: [item] }) }));
    expect(result.current).toEqual({ item, loading: false, error: null });
    expect(global.fetch).toHaveBeenCalledTimes(1);
  } finally {
    global.fetch = originalFetch;
  }
});

test("exposes a request error separately from an empty result", async () => {
  const originalFetch = global.fetch;
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  const error = new Error("Network error");
  global.fetch = jest.fn().mockRejectedValue(error);

  try {
    const { result } = renderHook(() => useItem("kale"));
    await waitFor(() => expect(result.current.error).toBe(error));
    expect(result.current).toEqual({ item: null, loading: false, error });
    expect(log).toHaveBeenCalledWith(error);
  } finally {
    global.fetch = originalFetch;
    log.mockRestore();
  }
});
