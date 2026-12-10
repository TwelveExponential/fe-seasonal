import styles from "../styles/Card.module.css";
import Image from "next/image";
import { useRouter } from "next/router";

export default function Card({ currentItem }) {
  const router = useRouter();

  function handleFilterClick(filter, value) {
    router.push({
      pathname: "/results",
      query: { [filter]: value },
    });
  }

  const errorMessage =
    "We don't seem to have that item, if you're expecting something here please check your search term!";

  if (!currentItem) {
    return <p className={styles.errorContainer}>{errorMessage}</p>;
  }

  const filters = [
    { label: "Family", filter: "family", value: currentItem.family },
    { label: "Food Type", filter: "foodType", value: currentItem.foodtype },
    { label: "Used As", filter: "usedAs", value: currentItem.usedas },
    { label: "Allergens", filter: "allergen", value: currentItem.allergens },
  ];

  return (
    <div
      className={styles.container}
      aria-label="Card containing details about the food item"
    >
      <h2 className={styles.header}>{currentItem.name}</h2>
      <ol className={styles.months} data-cy="card-months-container">
        {currentItem.month.map((month) => (
          <li key={month}>
            <button
              type="button"
              onClick={() => handleFilterClick("month", month)}
            >
              {month}
            </button>
          </li>
        ))}
      </ol>
      <ul className={styles.foodTags}>
        {filters.map(({ label, filter, value }) => (
          <li key={filter}>
            <button
              type="button"
              onClick={() => handleFilterClick(filter, value)}
            >
              {label}: {value}
            </button>
          </li>
        ))}
      </ul>
      <Image
        src={currentItem.imageurl}
        alt={currentItem.name}
        width={500}
        height={500}
        className={styles.mainImage}
      />
      <p className={styles.mainDescription}>{currentItem.description}</p>
    </div>
  );
}
