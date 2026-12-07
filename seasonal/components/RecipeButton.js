import React from "react";
import Link from "next/link";
import styles from "../styles/Button.module.css";

export default function RecipeButton({ title, image, id }) {
  return (
    <Link
      href={{ pathname: "/recipeCardPage", query: { recipe: id } }}
      className={styles.link}
    >
      <div className={styles.buttonbox}>
        <img src={image} alt="" className={styles.buttonimage} />
        <div className={styles.recipeButton} id={id}>
          {title}
        </div>
      </div>
    </Link>
  );
}
