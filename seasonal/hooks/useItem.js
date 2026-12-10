import { useEffect, useState } from "react";
import { API_BASE_URL } from "../util/constants";

export default function useItem(food, enabled = true) {
  const [result, setResult] = useState(null);
  const currentResult = enabled && result && result.food === food ? result : null;

  useEffect(() => {
    if (!enabled) return;

    let active = true;
    setResult(null);

    const fetchData = async () => {
      const response = await fetch(`${API_BASE_URL}?item=${encodeURIComponent(food)}`);
      if (!response.ok) {
        throw new Error(`Produce lookup failed with status ${response.status}`);
      }
      const data = await response.json();
      if (!Array.isArray(data.payload)) {
        throw new Error("Produce lookup did not return a list of items");
      }
      if (active) setResult({ food, item: data.payload[0] || null, error: null });
    };

    fetchData().catch((error) => {
      console.error(error);
      if (active) setResult({ food, item: null, error });
    });
    return () => {
      active = false;
    };
  }, [enabled, food]);

  return {
    item: currentResult ? currentResult.item : null,
    loading: enabled && !currentResult,
    error: currentResult ? currentResult.error : null,
  };
}
