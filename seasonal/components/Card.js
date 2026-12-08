import styles from "../styles/Card.module.css";
import { useRouter } from "next/router";

export default function Card({ currentItem }) {
  const router = useRouter();

  function handleMonthClick(individualMonth) {
    router.push({ pathname: "/results", query: { month: individualMonth } });
  }

  function handleAllergenClick(searchedAllergen) {
    router.push({
      pathname: "/results",
      query: { allergen: searchedAllergen },
    });
  }

  function handleFamilyClick(searchedFamily) {
    router.push({ pathname: "/results", query: { family: searchedFamily } });
  }

  function handleUsedAsClick(searchedUsedAs) {
    router.push({ pathname: "/results", query: { usedAs: searchedUsedAs } });
  }

  function handleFoodTypeClick(searchedFoodType) {
    router.push({
      pathname: "/results",
      query: { foodType: searchedFoodType },
    });
  }

  if (currentItem) {
    return (
      <div
        className={styles.container}
        aria-label="Card containing details about the food item"
      >
        <h2 className={styles.header}>{currentItem.name}</h2>
        <ol className={styles.months} data-cy="card-months-container">
          {currentItem.month.map((individualMonth, index) => {
            return (
              <li
                key={index}
                onClick={() => {
                  handleMonthClick(individualMonth);
                }}
              >
                {individualMonth}
              </li>
            );
          })}
        </ol>
        <ul className={styles.foodTags}>
          <li
            onClick={() => {
              handleFamilyClick(currentItem.family);
            }}
          >
            Family: {currentItem.family}
          </li>
          <li
            onClick={() => {
              handleFoodTypeClick(currentItem.foodtype);
            }}
          >
            Food Type: {currentItem.foodtype}
          </li>
          <li
            onClick={() => {
              handleUsedAsClick(currentItem.usedas);
            }}
          >
            Used As: {currentItem.usedas}
          </li>
          <li
            onClick={() => {
              handleAllergenClick(currentItem.allergens);
            }}
          >
            Allergens: {currentItem.allergens}
          </li>
        </ul>
        <img
          src={currentItem.imageurl}
          alt={currentItem.name}
          className={styles.mainImage}
        />
        <p className={styles.mainDescription}>
          {currentItem.description}
        </p>
      </div>
    );
  } else {
    // this is an error message if we don't have a match for the search query
    return (
      <p className={styles.errorContainer}>
        We don&apos;t seem to have that item, if you&apos;re expecting something
        here please check your search term!
      </p>
    );
  }
}
