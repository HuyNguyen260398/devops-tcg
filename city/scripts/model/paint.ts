import postcss, { type Rule } from "postcss";

// What colour a drawn shape is, read from the city's own stylesheet. The
// model is built before any browser is installed, so this works out the few
// SVG properties the art uses itself: tokens, inheritance, and which rule
// wins. Anything it does not understand is an error, never a guess.

export type Rgb = readonly [number, number, number];

export interface Paint {
  readonly fill: Rgb | null;
  // The token the fill came from, without its dashes.
  readonly token: string | null;
  readonly stroke: Rgb | null;
  readonly strokeWidth: number;
  readonly dash: readonly number[] | null;
  readonly squareCap: boolean;
  readonly hidden: boolean;
}

const INHERITED = new Set([
  "fill",
  "stroke",
  "stroke-width",
  "stroke-dasharray",
  "stroke-linecap",
]);
const WANTED = new Set([...INHERITED, "display"]);

interface Declared {
  readonly selector: string;
  readonly weight: number;
  readonly order: number;
  readonly values: ReadonlyMap<string, string>;
}

// Ids count most, then classes, attributes and states, then element names.
const specificity = (selector: string): number => {
  const inner = selector.replace(/:is\(([^)]*)\)/g, (_, list: string) =>
    list.split(",").at(-1)!.trim(),
  );
  const ids = inner.match(/#[\w-]+/g)?.length ?? 0;
  const classes =
    inner.match(/\.[\w-]+|\[[^\]]*\]|(?<!:):[\w-]+/g)?.length ?? 0;
  const names = inner.match(/(^|[\s>+~])[a-z][\w-]*/g)?.length ?? 0;
  return ids * 10_000 + classes * 100 + names;
};

const readRules = (css: string): Declared[] => {
  const rules: Declared[] = [];
  postcss.parse(css).walkRules((rule: Rule) => {
    // Rules inside @media and @keyframes are for motion and screen widths.
    if (rule.parent?.type === "atrule") return;
    const values = new Map<string, string>();
    rule.walkDecls(({ prop, value }) => {
      // The sun shades the 3D faces, so their mixed 2D shades are left out.
      if (value.includes("color-mix(")) return;
      if (WANTED.has(prop) || prop.startsWith("--")) values.set(prop, value);
    });
    if (values.size === 0) return;
    rule.selectors.forEach((selector) =>
      rules.push({
        selector: selector === ":root" ? "*" : selector,
        weight: selector === ":root" ? -1 : specificity(selector),
        order: rules.length,
        values,
      }),
    );
  });
  return rules.sort((a, b) => a.weight - b.weight || a.order - b.order);
};

export const parseColour = (value: string): Rgb => {
  const hex = /^#([0-9a-f]{6})$/i.exec(value.trim())?.[1];
  if (!hex) throw new Error(`the model cannot read the colour "${value}"`);
  return [0, 2, 4].map((i) =>
    parseInt(hex.slice(i, i + 2), 16),
  ) as unknown as Rgb;
};

const parseLength = (value: string): number => {
  const sum = /^calc\(\s*([\d.]+)(?:px)?\s*\*\s*([\d.]+)\s*\)$/.exec(value);
  const length = sum ? Number(sum[1]) * Number(sum[2]) : parseFloat(value);
  if (Number.isNaN(length)) {
    throw new Error(`the model cannot read the length "${value}"`);
  }
  return length;
};

type Values = ReadonlyMap<string, string>;

export const createPaint = (css: string): ((element: Element) => Paint) => {
  const all = readRules(css);
  const root: Values = new Map(
    all.filter(({ weight }) => weight < 0).flatMap(({ values }) => [...values]),
  );
  const rules = all.filter(({ weight }) => weight >= 0);
  // The drawing repeats itself, so equal elements in equal places share one
  // answer. An element's place is its own and its ancestors' names.
  const seen = new Map<string, Values>();
  const places = new WeakMap<Element, string>();

  const placeOf = (element: Element): string => {
    const known = places.get(element);
    if (known !== undefined) return known;
    const parent = element.parentElement;
    const own = [...element.attributes]
      .filter(({ name }) =>
        /^(class|style|data-(labels|zoom-band))$|^aria-/.test(name),
      )
      .map(({ name, value }) => `${name}=${value}`)
      .join(" ");
    const place = `${parent ? placeOf(parent) : ""}>${element.tagName} ${own}`;
    places.set(element, place);
    return place;
  };

  const valuesOf = (element: Element): Values => {
    const place = placeOf(element);
    const known = seen.get(place);
    if (known) return known;
    const parent = element.parentElement;
    const values = new Map(
      parent
        ? [...valuesOf(parent)].filter(
            ([name]) => name.startsWith("--") || INHERITED.has(name),
          )
        : root,
    );
    for (const rule of rules) {
      if (element.matches(rule.selector)) {
        rule.values.forEach((value, name) => values.set(name, value));
      }
    }
    (element.getAttribute("style") ?? "").split(";").forEach((declaration) => {
      const [name, value] = declaration.split(":").map((part) => part.trim());
      if (value && name.startsWith("--")) values.set(name, value);
    });
    seen.set(place, values);
    return values;
  };

  // Hidden is not inherited, but nothing inside a hidden group shows.
  const isHidden = (element: Element): boolean =>
    valuesOf(element).get("display") === "none" ||
    (element.parentElement !== null && isHidden(element.parentElement));

  return (element) => {
    const values = valuesOf(element);
    // Follows var(--x) to its value, and remembers the last token followed.
    const resolve = (
      value: string,
    ): { value: string; token: string | null } => {
      let token: string | null = null;
      let text = value;
      for (let hops = 0; text.includes("var("); hops += 1) {
        if (hops > 9) throw new Error(`"${value}" never comes to a colour`);
        text = text.replace(/var\(--([\w-]+)\)/, (_, name: string) => {
          token = name;
          const next = values.get(`--${name}`);
          if (!next) throw new Error(`no token is called --${name}`);
          return next;
        });
      }
      return { value: text, token };
    };
    const colour = (name: "fill" | "stroke") => {
      const { value, token } = resolve(values.get(name) ?? "none");
      return value === "none"
        ? { rgb: null, token: null }
        : { rgb: parseColour(value), token };
    };

    const hidden = isHidden(element);
    if (!hidden && !values.has("fill") && !values.has("stroke")) {
      throw new Error(
        `no rule paints <${element.tagName} class="${element.getAttribute("class") ?? ""}">`,
      );
    }
    const fill = colour("fill");
    const dash = values.get("stroke-dasharray");
    return {
      fill: fill.rgb,
      token: fill.token,
      stroke: colour("stroke").rgb,
      strokeWidth: parseLength(
        resolve(values.get("stroke-width") ?? "1").value,
      ),
      dash: dash ? dash.split(/[\s,]+/).map(Number) : null,
      squareCap: values.get("stroke-linecap") === "square",
      hidden,
    };
  };
};
