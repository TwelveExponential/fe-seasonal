import Card from "../components/RecipeCard.js";
import { NavBar } from "../components/NavBar.js";
import { SearchBar } from "../components/SearchBar.js";
import styles from "../styles/RecipeCard.module.css";
import PageHead from "../components/PageHead.js";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";

const searchString = "https://www.themealdb.com/api/json/v1/1/lookup.php";

export default function RecipeCardPage() {
  const router = useRouter();
  const [result, setResult] = useState(null);
  const recipe = router.query.recipe;
  const currentItem = result && result.recipe === recipe ? result.meals : [];

  useEffect(() => {
    if (!router.isReady) return;

    let active = true;
    const fetchData = async () => {
      const data = await fetch(`${searchString}?i=${recipe}`);
      const result = await data.json();
      if (!Array.isArray(result.meals)) {
        throw new Error("Recipe lookup did not return a list of meals");
      }
      if (active) setResult({ recipe, meals: result.meals });
    };

    fetchData().catch(console.error);
    return () => {
      active = false;
    };
  }, [router.isReady, recipe]);

  return (
    <div className={styles.pagecontainer}>
      <PageHead
        title={currentItem[0]?.strMeal}
        description="Individual recipe page"
      />
      <NavBar aria-label="Navigation" />
      <main>
        <Card currentItem={currentItem} />
      </main>
      <footer className={styles.footer} aria-label="Search bar">
        <SearchBar />
      </footer>
    </div>
  );
}
