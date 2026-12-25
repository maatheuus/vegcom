import { DetailPageShell, PlacePage } from "@/features/directory";
import { getPlaceById } from "@/features/directory/api/queries/getDirectoryApiServer";
import { CATEGORY_SINGULAR_LABELS } from "@/features/directory/constants";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const place = await getPlaceById(id);

  if (!place) return { title: "Local não encontrado" };

  const description = (
    place.details.description ||
    [
      `${place.name}: ${CATEGORY_SINGULAR_LABELS[place.category]} na VegCom`,
      place.details.address,
    ]
      .filter(Boolean)
      .join(". ")
  ).slice(0, 160);
  const path = `/explore/places/${place.id}`;

  return {
    title: place.name,
    description,
    openGraph: {
      title: `${place.name} | VegCom`,
      description,
      url: `https://www.vegcom.life${path}`,
      siteName: "VegCom",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${place.name} | VegCom`,
      description,
    },
    alternates: { canonical: path },
    ...(place.status !== "active" && { robots: { index: false } }),
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const place = await getPlaceById(id);

  if (!place) notFound();

  const { address, phone, website, description } = place.details;
  const path = `/explore/places/${place.id}`;

  return (
    <DetailPageShell
      name={place.name}
      path={path}
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        name: place.name,
        description,
        address,
        telephone: phone,
        sameAs: website,
        url: `https://www.vegcom.life${path}`,
        geo: {
          "@type": "GeoCoordinates",
          latitude: place.lat,
          longitude: place.lng,
        },
      }}
    >
      <PlacePage place={place} />
    </DetailPageShell>
  );
}
