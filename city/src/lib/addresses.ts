import { idFromPath, pathFor } from "@/data/placements";
import type { TownId } from "@/towns/town";

// Which city an address opens on, and which of its buildings.
export interface Address {
  readonly town: TownId;
  readonly id: string | null;
}

export const readAddress = (path: string): Address => {
  const aws = /^\/(aws(\/[^/]+)?)\/?$/.exec(path);
  return aws
    ? { town: "aws", id: aws[2] ? aws[1] : null }
    : { town: "devops", id: idFromPath(path) };
};

// Keeps what the visitor asked of the map itself, such as ?3d=0.
export const writeAddress = ({ town, id }: Address, search: string): string => {
  const path = town === "aws" ? `/${id ?? "aws"}/` : pathFor(id);
  const asked = new URLSearchParams(search);
  const query = ["fps", "3d"]
    .filter((name) => asked.has(name))
    .map((name) => `${name}=${asked.get(name)}`)
    .join("&");
  return query ? `${path}?${query}` : path;
};
