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
  "management-and-governance": "1212103121232133121231112132223333",
  "cloud-financial-management": "013231",
  "developer-tools": "3322311211023311223111",
  "application-integration": "331121022",
  analytics: "3233211222210113333",
  "machine-learning-and-ai": "21011323113133133332231132121222",
  "front-end-web-and-mobile": "0123",
  "business-applications": "333101112222322",
  "end-user-computing": "301122",
  "customer-enablement": "330331112",
  "migration-and-transfer": "32021133211",
  "media-services": "3113202231",
  "game-tech": "01",
  "internet-of-things": "1033132221",
  satellite: "0",
  "quantum-technologies": "0",
  blockchain: "10",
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
  "management-and-governance": [35, 40, 54, 41],
  "cloud-financial-management": [40, 43, 24, 36],
  "developer-tools": [40, 27, 45, 26],
  "application-integration": [36, 56, 42, 34],
  analytics: [34, 32, 29, 48],
  "machine-learning-and-ai": [39, 43, 32, 47],
  "front-end-web-and-mobile": [57, 35, 36, 46],
  "business-applications": [64, 43, 34, 36],
  "end-user-computing": [68, 46, 29, 48],
  "customer-enablement": [36, 50, 45, 55],
  "migration-and-transfer": [33, 26, 36, 24],
  "media-services": [53, 35, 37, 14],
  "game-tech": [40, 48],
  "internet-of-things": [46, 25, 25, 33],
  satellite: [50],
  "quantum-technologies": [55],
  blockchain: [33, 29],
};

// Of the service at a place in its quarter. Undefined where the quarter borrows
// its buildings.
export const kindOf = (quarterId: string, place: number): Kind | undefined => {
  const kinds = KINDS[quarterId];
  return kinds === undefined ? undefined : (Number(kinds[place]) as Kind);
};
