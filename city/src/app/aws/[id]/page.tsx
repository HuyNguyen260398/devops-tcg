import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CityShell } from "@/components/CityShell";
import { CHECKED, type ServiceText } from "@/towns/aws/cards";
import cards from "@/towns/aws/cards.json";
import { AWS_NAME } from "@/towns/aws/place";
import { ServicePreview } from "@/towns/aws/ServicePreview";
import { QUARTERS } from "@/towns/aws/services";

interface ServicePageProps {
  readonly params: { readonly id: string };
}

const texts = new Map(
  (cards as readonly ServiceText[]).map((card) => [card.id, card]),
);
const services = QUARTERS.flatMap((quarter) =>
  quarter.services.map((service) => ({ quarter, service })),
);
const serviceAt = (slug: string) => {
  const found = services.find(({ service }) => service.id === `aws/${slug}`);
  return found && { ...found, text: texts.get(found.service.id)! };
};

// Any other /aws/<id>/ is the static 404.
export const dynamicParams = false;

export const generateStaticParams = () =>
  services.map(({ service }) => ({ id: service.id.slice("aws/".length) }));

export const generateMetadata = ({ params }: ServicePageProps): Metadata => {
  const found = serviceAt(params.id);
  return found
    ? {
        title: `${found.service.name} · ${AWS_NAME}`,
        description: found.text.definition,
        alternates: { canonical: `/aws/${params.id}/` },
        // A text goes to search engines once it has been checked.
        ...(CHECKED.has(found.quarter.id) ? {} : { robots: { index: false } }),
      }
    : {};
};

// The map, opened on one service. The page carries the service's text itself,
// so it can be read while the city is on its way, or if it never comes.
export default function ServicePage({ params }: ServicePageProps) {
  const found = serviceAt(params.id);
  if (!found) notFound();

  return (
    <CityShell
      arrival={{ id: found.service.id, preview: <ServicePreview {...found} /> }}
    />
  );
}
