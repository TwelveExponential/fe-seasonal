import React from "react";
import Link from "next/link";
import styles from "../styles/MoreButton.module.css";

const linkText = "More in Season";

export default function MoreButton({ text }) {
  return (
    <Link
      href={{ pathname: "/results", query: { month: text } }}
      className={styles.morebutton}
    >
      {linkText}
    </Link>
  );
}
