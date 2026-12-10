//Splits sentences on ". " followed by a capital letter, while avoiding
//common cooking abbreviations (tsp., oz., approx. etc.)
const SENTENCE_BOUNDARY =
  /(?<!\b(?:tsp|tbsp|oz|lb|lbs|approx|min|mins|sec|secs|hr|hrs|deg|no|st|nd|rd|th))\.\s+(?=[A-Z])/g;

//Lines longer than this are treated as paragraphs and split into sentences
const PARAGRAPH_LENGTH = 250;

//Takes raw strInstructions text from TheMealDB and returns an array of
//clean instruction steps using a waterfall approach:
//1. Split on line breaks (works for most recipes)
//2. Sentence-split any line that is still a giant paragraph
//3. Strip inconsistent built-in numbering ("STEP 1", "1.", "1)", "Step 1:")
export default function parseInstructions(rawText) {
  if (!rawText) return [];

  const lines = rawText
    .replace(/\r\n/g, "\n")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line) =>
      line.length > PARAGRAPH_LENGTH ? line.split(SENTENCE_BOUNDARY) : [line]
    )
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    lines
      .map((line) => line.replace(/^(?:step\s*\d+[:.)-]?\s*|\d+[.):-]\s*)/i, "").trim())
      //Drop standalone headers like "STEP 1" and stray fragments
      .filter((line) => line.length > 3 && !/^step\s*\d+$/i.test(line))
  );
}
