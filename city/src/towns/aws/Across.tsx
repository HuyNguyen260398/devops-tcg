import { useId, type MouseEvent } from "react";
import { lent } from "@/towns/lent";
import { AWS_NAME } from "./place";
import { RELATED } from "./related";
import { QUARTERS } from "./services";

const { devops } = lent;

const names = new Map(
  QUARTERS.flatMap(({ services }) =>
    services.map(({ id, name }) => [id, name] as const),
  ),
);

// Where a building's subject stands in the other city: a card's service, or
// the cards that cover a service.
const across = (id: string) =>
  names.has(id)
    ? {
        city: devops.name,
        links: (RELATED[id] ?? []).map((other) => ({
          id: other,
          title: devops.byId(other)!.title,
          href: `/b/${other}/?aws=1`,
        })),
      }
    : {
        city: AWS_NAME,
        links: Object.keys(RELATED)
          .filter((service) => RELATED[service].includes(id))
          .map((service) => ({
            id: service,
            title: names.get(service)!,
            href: `/${service}/`,
          })),
      };

// The last part of a card that has something in the other city.
export function Across({
  id,
  onChoose,
}: {
  readonly id: string;
  readonly onChoose: (id: string) => void;
}) {
  const headingId = useId();
  const { city, links } = across(id);
  if (links.length === 0) return null;
  const choose = (event: MouseEvent, other: string) => {
    // A modified click opens a new tab, as for any link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onChoose(other);
  };
  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className="panel-heading">
        In {city}
      </h3>
      <ul>
        {links.map(({ id, title, href }) => (
          <li key={id}>
            <a
              href={href}
              onClick={(event) => choose(event, id)}
              className="directory-link flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold underline"
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
