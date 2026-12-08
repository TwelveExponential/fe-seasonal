import styles from "../styles/RecipeCard.module.css";

function getIngredients(recipe) {
  let ingredientsArray = [];
  for (const [key, value] of Object.entries(recipe)) {
    if (key.includes("strIngredient")) {
      if (Boolean(value) !== false) {
        ingredientsArray.push(value);
      }
    }
  }

  return ingredientsArray;
}
function getQuantities(recipe) {
  let quantityArray = [];
  for (const [key, value] of Object.entries(recipe)) {
    if (key.includes("strMeasure")) {
      if (Boolean(value) !== false) {
        quantityArray.push(value);
      }
    }
  }
  return quantityArray;
}

export default function Card({ currentItem }) {
  if (currentItem.length > 0) {
    const ingredientsArray = getIngredients(currentItem[0]);
    const quantityArray = getQuantities(currentItem[0]);
    const combinedArray = ingredientsArray.map(
      (ingredient, index) => `${quantityArray[index]} ${ingredient}`
    );
    return (
      <div
        className={styles.container}
        aria-label="Card containing details about the food item"
      >
        <h2 className={styles.header}>{currentItem[0].strMeal}</h2>
        <h3>
          <i>{currentItem[0].strCategory}</i>
        </h3>
        <div className={styles.imgIngredients}>
          <img
            src={currentItem[0].strMealThumb}
            alt={currentItem[0].strMeal}
            className={styles.recipeImage}
          />
          <h4 className={styles.smallHeader}>Ingredients</h4>
          <ul className={styles.ingredients}>
            {combinedArray.map((ingredient, index) => {
              return <li key={index}>{ingredient}</li>;
            })}
          </ul>
        </div>
        <h4 className={styles.smallHeader}>Method</h4>
        <p className={styles.mainDescription}>
          {currentItem[0].strInstructions}
        </p>
      </div>
    );
  }
  else {
    return <p>Loading</p>;
  }
}
