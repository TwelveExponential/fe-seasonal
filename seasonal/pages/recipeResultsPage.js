import React from "react";
import PageHead from "../components/PageHead.js";
import { NavBar } from "../components/NavBar.js";
import { SearchBar } from "../components/SearchBar.js";
import Recipes from "../components/RecipeResults";
import styles from "../styles/Results.module.css";

const searchString = "https://seasonality-server-new.herokuapp.com/produce";

export default function Results() {
  return (
    <div>
      <PageHead title="Recipes" description="Search by recipe results page" />

      <NavBar aria-label="Navigation" />
      <main>
        <div className={styles.resultsItem}>
          <Recipes />
        </div>
      </main>
      <footer className={styles.footer} aria-label="Search bar">
        <SearchBar />
      </footer>
    </div>
  );
}
