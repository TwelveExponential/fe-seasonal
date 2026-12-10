import styles from "../styles/RecipeCard.module.css";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import parseInstructions from "../util/parseInstructions";

const searchString = `https://www.themealdb.com/api/json/v1/1/lookup.php`;

function getRecipeValues(recipe, fieldName) {
  return Array.from({ length: 20 }, (_, index) => {
    const value = recipe[`${fieldName}${index + 1}`];
    return typeof value === "string" ? value.trim() : "";
  });
}

export function getCombinedIngredients(recipe) {
  const ingredients = getRecipeValues(recipe, "strIngredient");
  const quantities = getRecipeValues(recipe, "strMeasure");

  return ingredients
    .map((ingredient, index) => {
      if (!ingredient) return "";
      const quantity = quantities[index];
      return quantity ? `${quantity} ${ingredient}` : ingredient;
    })
    .filter(Boolean);
}

export default function Card() {
  const router = useRouter();
  const [recipe, setRecipe] = useState(null);
  const recipeId = router.query?.recipe;

  useEffect(() => {
    if (!router.isReady || !recipeId) return;

    const fetchRecipe = async () => {
      const data = await fetch(`${searchString}?i=${recipeId}`);
      const result = await data.json();
      setRecipe(result.meals?.[0] ?? null);
    };

    fetchRecipe().catch(console.error);
  }, [router.isReady, recipeId]);

  if (!recipe) {
    return <p>Loading</p>;
  }

  const combinedIngredients = getCombinedIngredients(recipe);
  const instructions = parseInstructions(recipe.strInstructions);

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
        <img
          src={recipe.strMealThumb}
          alt={recipe.strMeal}
          className={styles.recipeImage}
        />
        <h4 className={styles.smallHeader}>Ingredients</h4>
        <ul className={styles.ingredients}>
          {combinedIngredients.map((ingredient, index) => (
            <li key={index}>{ingredient}</li>
          ))}
        </ul>
      </div>
      <h4 className={styles.smallHeader}>Method</h4>
      <ol className={styles.instructions}>
        {instructions.map((step, index) => (
          <li key={index}>{step}</li>
        ))}
      </ol>
    </div>
  );
}
