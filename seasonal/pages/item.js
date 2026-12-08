import Card from "../components/Card.js";
import Recipes from "../components/RecipeResults.js";
import { NavBar } from "../components/NavBar.js";
import { SearchBar } from "../components/SearchBar.js";
import styles from "../styles/Card.module.css";
import PageHead from "../components/PageHead.js";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { API_BASE_URL } from "../util/constants";

export default function Item() {
  const router = useRouter();
  const food = router.query.food;
  const [result, setResult] = useState(null);
  const item = router.isReady && result && result.food === food ? result.item : null;

  useEffect(() => {
    if (!router.isReady) return;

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
      if (active) setResult({ food, item: data.payload[0] || null });
    };

    fetchData().catch(console.error);
    return () => {
      active = false;
    };
  }, [router.isReady, food]);

  return (
    <div className={styles.pagecontainer}>
      <PageHead
        title={item?.name}
        description="Individual item page"
      />
      <NavBar aria-label="Navigation" />
      <Card currentItem={item} />
      <div className={styles.recipeSection}>
        <Recipes />
      </div>
      <footer className={styles.footer} aria-label="Search bar">
        <SearchBar />
      </footer>
    </div>
  );
}
