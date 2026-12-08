import React from "react";
import PageHead from "../components/PageHead.js";
import { NavBar } from "../components/NavBar.js";
import { SearchBar } from "../components/SearchBar.js";
import { ResultsItem } from "../components/ResultsItem.js";
import styles from "../styles/Results.module.css";

export default function Results() {
  return (
    <div>
      <PageHead title="Produce" description="Search by months results page" />

      <NavBar aria-label="Navigation" />
      <main>
        <div className={styles.resultsItem}>
          <ResultsItem aria-label="A list of food items in season as a result of the search filter" />
        </div>
      </main>
      <footer className={styles.footer} aria-label="Search bar">
        <SearchBar />
      </footer>
    </div>
  );
}
