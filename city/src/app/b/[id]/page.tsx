import { conceptCards } from "@devops/concepts";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CityShell } from "@/components/CityShell";

interface BuildingPageProps {
  readonly params: { readonly id: string };
}

// Only the 86 buildings exist; any other /b/<id>/ is the static 404.
export const dynamicParams = false;

export const generateStaticParams = () =>
  conceptCards.map((card) => ({ id: card.id }));

const cardFor = (id: string) => conceptCards.find((card) => card.id === id);

export const generateMetadata = ({ params }: BuildingPageProps): Metadata => {
  const card = cardFor(params.id);

  return card
    ? {
        title: `${card.title} · DevOps City`,
        description: card.definition,
        alternates: { canonical: `/b/${card.id}/` },
      }
    : {};
};

// The same city, opened on one building.
export default function BuildingPage({ params }: BuildingPageProps) {
  if (!cardFor(params.id)) notFound();

  return <CityShell initialSelectedId={params.id} />;
}
