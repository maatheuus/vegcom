import { DetailPageShell, EventPage } from "@/features/directory";
import { getEventById } from "@/features/directory/api/queries/getDirectoryApiServer";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) return { title: "Evento não encontrado" };

  // Dates come as UTC midnight: read in UTC, or Brazil shows the day before.
  const date = new Date(event.date).toLocaleDateString("pt-BR", {
    timeZone: "UTC",
  });
  const when = event.monthly
    ? `Todo mês, dia ${new Date(event.date).getUTCDate()}`
    : date;
  const description = [when, event.location, event.description]
    .filter(Boolean)
    .join(" · ")
    .slice(0, 160);
  const path = `/explore/events/${event.id}`;

  return {
    title: event.title,
    description,
    openGraph: {
      title: `${event.title} | VegCom`,
      description,
      url: `https://www.vegcom.life${path}`,
      siteName: "VegCom",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${event.title} | VegCom`,
      description,
    },
    alternates: { canonical: path },
    ...(event.status !== "active" && { robots: { index: false } }),
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) notFound();

  const isPast = !event.monthly && new Date(event.date) < new Date();
  const path = `/explore/events/${event.id}`;

  return (
    <DetailPageShell
      name={event.title}
      path={path}
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "Event",
        name: event.title,
        description: event.description ?? undefined,
        startDate: event.date.slice(0, 10),
        url: `https://www.vegcom.life${path}`,
        location: {
          "@type": "Place",
          name: event.location,
          address: event.location,
        },
      }}
    >
      <EventPage event={event} isPast={isPast} />
    </DetailPageShell>
  );
}
