const SUMMARY_MAX_CHARS = 160;

interface PostShareInput {
  title: string;
  authorName?: string;
  content?: string;
  tags?: string[];
}

function summarize(content: string) {
  const clean = content.replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
  if (clean.length <= SUMMARY_MAX_CHARS) return clean;

  const cut = clean.slice(0, SUMMARY_MAX_CHARS);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : SUMMARY_MAX_CHARS)}…`;
}

// Text without the URL: share sheets take the URL separately and would repeat it.
export function buildPostShareMessage({ title, authorName, content, tags }: PostShareInput) {
  const intro = authorName
    ? `${authorName} publicou na comunidade VegCom:`
    : "Publicação na comunidade VegCom:";
  const summary = summarize(content ?? "");
  const hashtags = (tags ?? []).map((tag) => `#${tag.replace(/\s+/g, "")}`).join(" ");

  return [intro, `“${title}”`, summary, hashtags, "Veja a conversa completa:"]
    .filter(Boolean)
    .join("\n\n");
}
