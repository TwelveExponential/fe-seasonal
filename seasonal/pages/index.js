import PageHead from "../components/PageHead.js";
import styles from "../styles/Home.module.css";
import { NavBar } from "../components/NavBar.js";
import { SearchBar } from "../components/SearchBar.js";
import { RandomFiveArray } from "../components/RandomFiveArray.js";
import { useEffect, useState } from "react";
import MoreButton from "../components/MoreButton";

export default function Home() {
  const [timeStamp, setTimeStamp] = useState("");

  function getMonth() {
    const today = new Date();
    let longMonth = today.toLocaleString("default", { month: "long" });
    setTimeStamp(longMonth);
  }

  useEffect(() => {
    getMonth();
  }, []);

  return (
    <div className={styles.container}>
      <PageHead description="An app that helps people find what food is in season in the UK" />
      <NavBar aria-label="Navigation" role="navigation bar" />
      <main className={styles.main} role="main">
        <h2 className={styles.title}>It&apos;s {timeStamp}!</h2>
        <h3 className={styles.titleh3}>Some things in season...</h3>
        <div
          className={styles.randomarray}
          data-cy="random-five-array-container"
        >
          <RandomFiveArray timeStamp={timeStamp} getMonth={getMonth} />
        </div>
        <MoreButton text={timeStamp} />
      </main>
      <footer className={styles.footer} aria-label="Search bar" role="search">
        <SearchBar />
      </footer>
    </div>
  );
}
