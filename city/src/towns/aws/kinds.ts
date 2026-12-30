// Which of its quarter's four buildings a service stands in. The quarters here
// have buildings of their own (scripts/model/quarters.ts); the others borrow
// theirs from DevOps City until their cards have been checked.

// 0 is the landmark.
export type Kind = 0 | 1 | 2 | 3;

// A digit a service, in the order of services.ts. kinds.test.ts has the same
// by name: change it there, and copy the digits it expects.
export const KINDS: Readonly<Record<string, string>> = {
  "security-identity-and-compliance": "13121231322320311221121333122122",
  containers: "112033",
  compute: "21111021133332223",
  storage: "213112033",
  databases: "11223232101",
  "networking-and-content-delivery": "11123123213031",
};

// How high their drawings rise above the plot's highest corner, in world
// pixels. A test holds them to the buildings.
export const TOPS: Readonly<Record<string, readonly number[]>> = {
  "security-identity-and-compliance": [48, 31, 40, 49],
  containers: [40, 21, 32, 35],
  compute: [36, 20, 30, 14],
  storage: [30, 31, 26, 18],
  databases: [39, 47, 30, 17],
  "networking-and-content-delivery": [27, 19, 59, 31],
};

// Of the service at a place in its quarter. Undefined where the quarter borrows
// its buildings.
export const kindOf = (quarterId: string, place: number): Kind | undefined => {
  const kinds = KINDS[quarterId];
  return kinds === undefined ? undefined : (Number(kinds[place]) as Kind);
};
