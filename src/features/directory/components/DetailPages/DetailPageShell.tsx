import BackButton from "@/shared/ui/BackButton";
import Layout from "@/shared/ui/Layout";

const BASE_URL = "https://www.vegcom.life";

/** Shared frame of the place and event pages, with their structured data. */
export function DetailPageShell({
  name,
  path,
  jsonLd,
  children,
}: {
  name: string;
  path: string;
  jsonLd?: object;
  children: React.ReactNode;
}) {
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Home", item: BASE_URL },
      { name: "Explorar", item: `${BASE_URL}/explore` },
      { name, item: `${BASE_URL}${path}` },
    ].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...item,
    })),
  };

  return (
    <Layout.Default
      className="hidden-scrollbar overflow-hidden"
      gridClassName="overflow-auto"
    >
      {[jsonLd, breadcrumb].map(
        (data, index) =>
          data && (
            <script
              key={index}
              type="application/ld+json"
              // Names come from users: "<" is escaped so they can't close the tag.
              dangerouslySetInnerHTML={{
                __html: JSON.stringify(data).replace(/</g, "\\u003c"),
              }}
            />
          ),
      )}
      <section className="hidden-scrollbar w-full overflow-scroll scroll-auto pb-8">
        <div className="mb-4 px-2 md:px-6">
          <BackButton fallback="/explore" />
        </div>
        <div className="md:px-4">{children}</div>
      </section>
    </Layout.Default>
  );
}
