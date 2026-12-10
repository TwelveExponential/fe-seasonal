import styles from "../styles/RecipeCard.module.css";
import Image from "next/image";

// TheMealDB recipes expose paired ingredient and measure fields numbered 1–20:
// https://www.themealdb.com/SKILL.md#retrieve-a-recipe
const INGREDIENT_FIELD_COUNT = 20;

function getIngredients(recipe) {
  const ingredients = [];

  for (let i = 1; i <= INGREDIENT_FIELD_COUNT; i += 1) {
    const ingredient = recipe[`strIngredient${i}`]?.trim();
    const quantity = recipe[`strMeasure${i}`]?.trim();

    if (ingredient) {
      ingredients.push(quantity ? `${quantity} ${ingredient}` : ingredient);
    }
  }

  return ingredients;
}

export default function RecipeCard({ currentItem }) {
  if (!currentItem?.length) {
    return <p>Loading</p>;
  }

  const recipe = currentItem[0];
  const ingredients = getIngredients(recipe);

  return (
    <div
      className={styles.container}
      aria-label="Card containing details about the food item"
    >
      <h2 className={styles.header}>{recipe.strMeal}</h2>
      <h3>
        <i>{recipe.strCategory}</i>
      </h3>
      <div className={styles.imgIngredients}>
        <Image
          src={recipe.strMealThumb}
          alt={recipe.strMeal}
          width={500}
          height={500}
          className={styles.recipeImage}
        />
        <h4 className={styles.smallHeader}>Ingredients</h4>
        <ul className={styles.ingredients}>
          {ingredients.map((ingredient) => (
            <li key={ingredient}>{ingredient}</li>
          ))}
        </ul>
      </div>
      <h4 className={styles.smallHeader}>Method</h4>
      <p className={styles.mainDescription}>{recipe.strInstructions}</p>
    </div>
  );
}
