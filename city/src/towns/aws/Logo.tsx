// Where a service's logo is. The build puts it there (scripts/cards.mjs), and
// logos.json says which of Amazon's files it is.
export const logoOf = (id: string) =>
  `/towns/aws/logos/${id.replace("aws/", "")}.svg`;

// A service's name with its logo before it, which adds nothing to the name.
// The logo is Amazon's own file, shown as it is: whole, square and in its own colours.
export function NameWithLogo({
  id,
  name,
}: {
  readonly id: string;
  readonly name: string;
}) {
  return (
    <span className="flex items-center gap-3 py-1">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logoOf(id)}
        alt=""
        width={40}
        height={40}
        className="shrink-0"
      />
      <span className="min-w-0">{name}</span>
    </span>
  );
}
