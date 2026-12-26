import type { SiteRecipe } from "@/features/chat/api/types";
import type { GeneratedRecipe } from "../embeds/RecipeEmbed";

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

function tableRowCells(line: string) {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());
}

/** Markdown tables become lists: "- Grão-de-bico: 2 xícaras". */
function tableToList(lines: string[]) {
  const [header, , ...rows] = lines.map(tableRowCells);
  if (header.length === 2) {
    return rows.map(([key, value]) => `- ${key}: ${value}`);
  }
  return [header.join(" · "), ...rows.map((cells) => `- ${cells.join(" · ")}`)];
}

/** Turns the assistant's markdown into text that reads well when pasted anywhere. */
export function markdownToPlainText(markdown: string) {
  const lines = markdown.split("\n");
  const output: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const isTableStart =
      lines[i].trim().startsWith("|") &&
      /^\s*\|?\s*:?-{3,}/.test(lines[i + 1] ?? "");

    if (isTableStart) {
      const tableLines: string[] = [];
      while (lines[i]?.trim().startsWith("|")) tableLines.push(lines[i++]);
      i--;
      output.push(...tableToList(tableLines));
      continue;
    }

    output.push(lines[i]);
  }

  return output
    .join("\n")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/^(\s*)[*+]\s+/gm, "$1- ")
    .replace(/\*\*(.+?)\*\*|__(.+?)__/g, "$1$2")
    .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function recipeToPlainText(recipe: GeneratedRecipe) {
  const prep = recipe.prepTimeMinutes || 0;
  const cook = recipe.cookTimeMinutes || 0;
  const time =
    prep + cook > 0
      ? `${prep + cook} min (${prep} de preparo + ${cook} de cozimento)`
      : null;

  const summary = [
    recipe.diet && capitalize(recipe.diet),
    recipe.servings && `${recipe.servings} porções`,
    time,
  ]
    .filter(Boolean)
    .join(" · ");

  const ingredients = (recipe.ingredients ?? []).map((ing) => {
    const quantity = ing.quantity ? ` — ${ing.quantity}` : "";
    const notes = ing.notes ? ` (${ing.notes})` : "";
    return `- ${capitalize(ing.name)}${quantity}${notes}`;
  });

  const sections = [
    [recipe.title.toUpperCase(), recipe.description, summary]
      .filter(Boolean)
      .join("\n"),
    ingredients.length && ["Ingredientes:", ...ingredients].join("\n"),
    recipe.steps?.length &&
      [
        "Modo de preparo:",
        ...recipe.steps.map((step, idx) => `${idx + 1}. ${step}`),
      ].join("\n"),
    recipe.tips?.length &&
      ["Dicas:", ...recipe.tips.map((tip) => `- ${tip}`)].join("\n"),
    recipe.storage && `Conservação: ${recipe.storage}`,
  ];

  return sections.filter(Boolean).join("\n\n");
}

/** "Receitas na VegCom:" with the page of each one. */
function siteRecipesToPlainText(recipes: SiteRecipe[]) {
  if (recipes.length === 0) return "";
  return [
    "Receitas na VegCom:",
    ...recipes.map(
      ({ title, slug }) =>
        `- ${title}: ${window.location.origin}/recipes/${slug}`,
    ),
  ].join("\n");
}

/** Full answer: the text plus every recipe that came with it. */
export function messageToPlainText(
  content: string,
  recipes: GeneratedRecipe[] = [],
  siteRecipes: SiteRecipe[] = [],
) {
  return [
    markdownToPlainText(content),
    siteRecipesToPlainText(siteRecipes),
    ...recipes.map(recipeToPlainText),
  ]
    .filter(Boolean)
    .join("\n\n");
}

// No site URL in the text: share sheets take the URL separately and would repeat it.
export function buildChatShareMessage(
  content: string,
  recipes: GeneratedRecipe[] = [],
  siteRecipes: SiteRecipe[] = [],
) {
  const body =
    recipes.length > 0
      ? recipes.map(recipeToPlainText).join("\n\n")
      : messageToPlainText(content, [], siteRecipes);

  return `${body}\n\nFeito com o Broto, o assistente vegano da VegCom.`;
}
