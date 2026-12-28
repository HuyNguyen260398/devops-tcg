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

// `trial` is for a visitor who can reach the second city: a refresh must not
// take it away, so DevOps City's addresses go on asking for it.
export const writeAddress = (
  { town, id }: Address,
  trial: boolean,
  search: string,
): string => {
  const path = town === "aws" ? `/${id ?? "aws"}/` : pathFor(id);
  if (!trial) return path;
  const asked = new URLSearchParams(search);
  const kept = ["fps", "3d"]
    .filter((name) => asked.has(name))
    .map((name) => `${name}=${asked.get(name)}`);
  const query = [...(town === "aws" ? [] : ["aws=1"]), ...kept].join("&");
  return query ? `${path}?${query}` : path;
};
