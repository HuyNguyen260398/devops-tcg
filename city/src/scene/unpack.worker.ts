import { AWS_GROUND } from "@/towns/aws/place";
import { buffersOf, unpack, type Answer } from "./unpack";

// Fetches the second city's model and unpacks it, away from the page's own
// thread, then hands it over and is done.

const answer = (message: Answer, handed: ArrayBuffer[] = []) =>
  // The page's own `postMessage`, which is what the types know, takes an origin.
  (self as unknown as Worker).postMessage(message, handed);

const run = async () => {
  const response = await fetch(
    new URL("./generated/aws.model", import.meta.url),
  );
  if (!response.ok || !response.body) {
    throw new Error(`answered ${response.status}`);
  }
  const unzipped = response.body.pipeThrough(new DecompressionStream("gzip"));
  const bytes = new Uint8Array(await new Response(unzipped).arrayBuffer());
  const city = unpack(bytes, AWS_GROUND);
  answer({ city }, buffersOf(city));
};

run().catch((error: unknown) =>
  answer({ error: error instanceof Error ? error.message : String(error) }),
);
