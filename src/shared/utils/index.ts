import sanitizeHtml from "sanitize-html";

export function formatCurrency(currency: string, value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(value / 100);
}

export function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}

export function linkifyHtml(htmlContent: string) {
  if (!htmlContent) return "";
  const urlRegex = /(?<!href="|href='|src="|src=')(https?:\/\/[^\s<]+)/g;
  return htmlContent.replace(
    urlRegex,
    '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-green-600 underline hover:text-green-700 transition-colors">$1</a>',
  );
}

export function sanitizeContent(html: string): string {
  return html.replace(/&nbsp;/g, " ");
}

// Tags produced by the post editor (Tiptap StarterKit). Anything else is removed.
const POST_HTML_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "br",
    "hr",
    "h1",
    "h2",
    "h3",
    "strong",
    "em",
    "s",
    "u",
    "a",
    "code",
    "pre",
    "blockquote",
    "ul",
    "ol",
    "li",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel", "class"],
    ol: ["start"],
    code: ["class"],
  },
  allowedClasses: {
    a: [
      "text-green-600",
      "underline",
      "hover:text-green-700",
      "transition-colors",
    ],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,
};

export function prepareHtmlContent(html: string): string {
  if (!html) return "";

  const normalized = html.replace(/&nbsp;/g, " ");

  const urlRegex = /(?<!href="|href='|src="|src=')(https?:\/\/[^\s<"']+)/g;
  const linked = normalized.replace(
    urlRegex,
    '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-green-600 underline hover:text-green-700 transition-colors">$1</a>',
  );

  // Must run last: linkifying after sanitizing could break out of an attribute.
  return sanitizeHtml(linked, POST_HTML_OPTIONS);
}
