import Link from "next/link";
import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const VEGCOM_HOSTS = [
  "vegcom.life",
  "www.vegcom.life",
  "vegcom.vercel.app",
];

/** Returns the in-app path for VegCom links, or null for external ones. */
function getInternalPath(href?: string): string | null {
  if (!href) return null;
  if (href.startsWith("/")) return href;
  try {
    const url = new URL(href);
    return VEGCOM_HOSTS.includes(url.hostname)
      ? `${url.pathname}${url.search}${url.hash}`
      : null;
  } catch {
    return null;
  }
}

function MarkdownLink({
  href,
  className,
  children,
}: {
  href?: string;
  className: string;
  children: ReactNode;
}) {
  const internalPath = getInternalPath(href);
  if (internalPath) {
    return (
      <Link href={internalPath} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}

interface MarkdownRendererProps {
  content: string;
  variant?: "default" | "compact";
}

export default function MarkdownRenderer({
  content,
  variant = "default",
}: MarkdownRendererProps) {
  if (variant === "compact") {
    return (
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => (
            <p className="font-maitree text-xs leading-relaxed text-inherit [&+p]:mt-1">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-inherit">{children}</strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          h1: ({ children }) => (
            <h1 className="font-lora mt-2 mb-1 text-sm font-semibold text-inherit first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-lora mt-2 mb-1 text-xs font-semibold text-inherit first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="font-lora mt-1.5 mb-1 text-xs font-semibold text-inherit first:mt-0">
              {children}
            </h3>
          ),
          ul: ({ children }) => (
            <ul className="my-1 list-disc space-y-0.5 pl-4">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="my-1 list-decimal space-y-0.5 pl-4">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="font-maitree text-xs leading-relaxed text-inherit">
              {children}
            </li>
          ),
          code: ({ children, className }) => {
            const isBlock = className?.startsWith("language-");
            if (isBlock) {
              return (
                <code className="block overflow-x-auto font-mono text-xs whitespace-pre opacity-90">
                  {children}
                </code>
              );
            }
            return (
              <code className="rounded bg-black/10 px-1 py-0.5 font-mono text-xs">
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="my-1 overflow-x-auto rounded-lg bg-black/10 p-2">
              {children}
            </pre>
          ),
          hr: () => <hr className="my-2 border-current opacity-20" />,
          a: ({ href, children }) => (
            <MarkdownLink
              href={href}
              className="underline opacity-80 hover:opacity-100"
            >
              {children}
            </MarkdownLink>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-1 border-l-2 border-current pl-2 italic opacity-80">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-1 overflow-x-auto">
              <table className="min-w-full border-collapse text-xs">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-current px-2 py-1 text-left font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-current/20 px-2 py-1 align-top">
              {children}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    );
  }

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => (
          <p className="font-maitree text-base leading-relaxed text-green-900 md:text-sm [&+p]:mt-2">
            {children}
          </p>
        ),
        strong: ({ children }) => (
          <strong className="font-semibold text-green-900">{children}</strong>
        ),
        em: ({ children }) => <em className="italic">{children}</em>,
        h1: ({ children }) => (
          <h1 className="font-lora mt-4 mb-2 text-lg font-semibold text-green-900 first:mt-0">
            {children}
          </h1>
        ),
        h2: ({ children }) => (
          <h2 className="font-lora mt-3 mb-2 text-base font-semibold text-green-900 first:mt-0">
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3 className="font-lora mt-3 mb-1.5 text-base font-semibold text-green-900 first:mt-0 md:text-sm">
            {children}
          </h3>
        ),
        ul: ({ children }) => (
          <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>
        ),
        li: ({ children }) => (
          <li className="font-maitree text-base leading-relaxed text-green-900 md:text-sm">
            {children}
          </li>
        ),
        code: ({ children, className }) => {
          const isBlock = className?.startsWith("language-");
          if (isBlock) {
            return (
              <code className="block overflow-x-auto font-mono text-xs whitespace-pre text-green-800">
                {children}
              </code>
            );
          }
          return (
            <code className="rounded bg-green-100 px-1 py-0.5 font-mono text-xs text-green-800">
              {children}
            </code>
          );
        },
        pre: ({ children }) => (
          <pre className="my-2 overflow-x-auto rounded-lg border border-green-100 bg-green-50 p-3">
            {children}
          </pre>
        ),
        hr: () => <hr className="my-3 border-green-200" />,
        a: ({ href, children }) => (
          <MarkdownLink
            href={href}
            className="text-green-600 underline hover:text-green-800"
          >
            {children}
          </MarkdownLink>
        ),
        blockquote: ({ children }) => (
          <blockquote className="my-2 border-l-2 border-green-300 pl-3 text-green-700 italic">
            {children}
          </blockquote>
        ),
        // Tables scroll sideways instead of stretching the page on mobile.
        table: ({ children }) => (
          <div className="my-3 overflow-x-auto rounded-lg border border-green-200">
            <table className="min-w-full border-collapse text-sm">
              {children}
            </table>
          </div>
        ),
        thead: ({ children }) => (
          <thead className="bg-green-100 text-green-900">{children}</thead>
        ),
        th: ({ children }) => (
          <th className="font-lora px-3 py-2 text-left font-semibold whitespace-nowrap">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="font-maitree border-t border-green-100 px-3 py-2 align-top text-green-900">
            {children}
          </td>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
