import { decodeModel, type CityModel } from "./modelFormat";

// Fetches the city model that scripts/build-model.mjs made. It is zipped
// already, because CloudFront does not zip a file type it does not know.
export const loadModel = async (): Promise<CityModel> => {
  const response = await fetch(
    new URL("./generated/city.model", import.meta.url),
  );
  if (!response.ok || !response.body) {
    throw new Error(`the city model answered ${response.status}`);
  }
  const unzipped = response.body.pipeThrough(new DecompressionStream("gzip"));
  return decodeModel(
    new Uint8Array(await new Response(unzipped).arrayBuffer()),
  );
};
