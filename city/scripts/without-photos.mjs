// A webpack loader for the shared card data. The city shows each card's
// drawing and never its photograph, so the photographs' addresses and
// descriptions stay out of its download: about 3 KB for every visitor. So do
// the cards' numbers, which only the deck prints.
const PHOTO = /\bsrc:\s*"[^"]+\.webp",\s*alt:\s*"(?:[^"\\]|\\.)*",/g;
const NUMBER = /\bcardNumber: "#\d+",/g;

/** @param {string} source @returns {string} */
export default function withoutPhotos(source) {
  const cards = source.match(/\bimage: \{/g)?.length ?? 0;
  let photos = 0;
  let numbers = 0;
  const lighter = source
    .replace(PHOTO, () => {
      photos += 1;
      return "";
    })
    .replace(NUMBER, () => {
      numbers += 1;
      return "";
    });
  if (!cards || photos !== cards) {
    throw new Error(`found ${photos} photographs on ${cards} cards`);
  }
  if (numbers !== cards) {
    throw new Error(`found ${numbers} numbers on ${cards} cards`);
  }
  return lighter;
}
