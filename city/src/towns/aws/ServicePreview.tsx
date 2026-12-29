import { CHECKED, noteFor, type ServiceText } from "./cards";
import { NameWithLogo } from "./Logo";
import type { Quarter, Service } from "./services";

// A service's text as its page carries it. Only the build runs this: it is in
// the page's HTML, and none of it is in a script.
export function ServicePreview({
  service,
  quarter,
  text,
}: {
  readonly service: Service;
  readonly quarter: Quarter;
  readonly text: ServiceText;
}) {
  const note = noteFor({ closed: service.closed, ...text }, new Date());
  return (
    <article aria-labelledby="service" className="space-y-4">
      <header>
        <p className="text-xs font-bold">{quarter.title}</p>
        <h2 id="service" className="text-2xl font-bold leading-tight">
          <NameWithLogo id={service.id} name={service.name} />
        </h2>
        <p className="text-xs text-ink-soft">{text.name}</p>
      </header>
      {note ? <p className="card-note">{note}</p> : null}
      {CHECKED.has(quarter.id) ? null : (
        <p className="text-xs text-ink-soft">
          Not yet checked against Amazon’s pages.
        </p>
      )}
      <p className="text-sm leading-6">{text.definition}</p>
      <p className="text-xs">{text.keywords.join(" · ")}</p>
      <h3 className="panel-heading">Components</h3>
      <dl className="space-y-1 text-sm">
        {text.components.map(({ name, description }) => (
          <div key={name}>
            <dt className="font-bold">{name}</dt>
            <dd className="text-ink-soft">{description}</dd>
          </div>
        ))}
      </dl>
      <h3 className="panel-heading">How it works</h3>
      <ol className="list-decimal space-y-1 pl-5 text-sm">
        {text.howItWorks.map(({ step, title, description }) => (
          <li key={step}>
            <b>{title}</b> {description}
          </li>
        ))}
      </ol>
      <a className="text-sm underline" href={text.url} rel="noreferrer">
        Amazon’s page for {service.name}
      </a>
    </article>
  );
}
