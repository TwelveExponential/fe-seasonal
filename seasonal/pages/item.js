import Card from "../components/Card.js";
import Recipes from "../components/RecipeResults.js";
import { NavBar } from "../components/NavBar.js";
import { SearchBar } from "../components/SearchBar.js";
import styles from "../styles/Card.module.css";
import PageHead from "../components/PageHead.js";
import { useRouter } from "next/router";
import useItem from "../hooks/useItem";

export default function Item() {
  const router = useRouter();
  const { item } = useItem(router.query.food, !!router.isReady);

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
