import parseInstructions from "../util/parseInstructions.js";

describe("parseInstructions unit tests", () => {
  test("returns an empty array for null, undefined or empty input", () => {
    expect(parseInstructions(null)).toEqual([]);
    expect(parseInstructions(undefined)).toEqual([]);
    expect(parseInstructions("")).toEqual([]);
  });

  test("splits on \\r\\n line breaks and drops blank lines", () => {
    const raw =
      "Preheat the oven to 200C.\r\n\r\nChop the onions finely.\r\nServe immediately.";
    expect(parseInstructions(raw)).toEqual([
      "Preheat the oven to 200C.",
      "Chop the onions finely.",
      "Serve immediately.",
    ]);
  });

  test("strips built-in step numbering prefixes", () => {
    const raw =
      "1. Preheat the oven.\r\n2) Mix the flour and butter.\r\nSTEP 3: Bake for 20 minutes.";
    expect(parseInstructions(raw)).toEqual([
      "Preheat the oven.",
      "Mix the flour and butter.",
      "Bake for 20 minutes.",
    ]);
  });

  test("removes standalone STEP headers on their own line", () => {
    const raw = "STEP 1\r\nBoil the pasta.\r\nSTEP 2\r\nDrain and serve.";
    expect(parseInstructions(raw)).toEqual([
      "Boil the pasta.",
      "Drain and serve.",
    ]);
  });

  test("splits a single giant paragraph on sentence boundaries", () => {
    const raw =
      "Preheat the oven to 180 degrees and grease a large baking tray with butter so nothing sticks. Mix the flour, sugar and eggs together in a large bowl until the batter is completely smooth and lump free. Pour the mixture into the tray and bake for 25 minutes until golden brown on top.";
    expect(parseInstructions(raw)).toEqual([
      "Preheat the oven to 180 degrees and grease a large baking tray with butter so nothing sticks",
      "Mix the flour, sugar and eggs together in a large bowl until the batter is completely smooth and lump free",
      "Pour the mixture into the tray and bake for 25 minutes until golden brown on top.",
    ]);
  });

  test("does not split sentences on cooking abbreviations", () => {
    const raw =
      "Add 1 tsp. Of vanilla extract to the bowl along with approx. Two cups of flour, then whisk everything together thoroughly until the mixture is smooth with no lumps remaining at all anywhere. Transfer the finished batter carefully into the prepared tin and smooth over the top with a spatula.";
    const result = parseInstructions(raw);
    expect(result).toHaveLength(2);
    expect(result[0]).toContain("tsp. Of vanilla");
    expect(result[0]).toContain("approx. Two cups");
  });

  test("does not sentence-split short lines that already look like steps", () => {
    const raw = "Mix well. Then chill.\r\nServe cold.";
    expect(parseInstructions(raw)).toEqual([
      "Mix well. Then chill.",
      "Serve cold.",
    ]);
  });
});
