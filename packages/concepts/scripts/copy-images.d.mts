export const IMAGES_DIR: string;
export function selectImages(
  names: readonly string[],
  options?: { sketchesOnly?: boolean },
): string[];
export function copyImages(
  destination: string,
  options?: { sketchesOnly?: boolean; source?: string },
): Promise<string[]>;
