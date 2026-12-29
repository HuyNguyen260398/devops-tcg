// Which of its quarter's four buildings a service stands in. The quarters here
// have buildings of their own (scripts/model/quarters.ts); the others borrow
// theirs from DevOps City until their cards have been checked.

// 0 is the landmark.
export type Kind = 0 | 1 | 2 | 3;
type Ids = readonly string[];

const ids = (list: string): Ids => list.split(" ");

// Services by quarter and kind, without the "aws/" of their ids.
export const OWN: Readonly<
  Record<string, readonly [landmark: Ids, one: Ids, two: Ids, three: Ids]>
> = {
  "security-identity-and-compliance": [
    // Courthouse.
    ids("iam"),
    // Vaults, for keys and secrets.
    ids(
      "artifact certificate-manager cloudhsm crypto-tools kms macie payment-cryptography private-certificate-authority secrets-manager security-lake signer",
    ),
    // Gatehouses, for who and what gets in.
    ids(
      "cloud-directory cognito directory-service firewall-manager iam-identity-center network-firewall network-security-manager resource-access-manager shield sign-in verified-permissions waf",
    ),
    // Watch offices, for what looks out for trouble.
    ids(
      "audit-manager aws-continuum detective guardduty inspector security-agent security-hub security-incident-response",
    ),
  ],
  containers: [
    // Quay crane.
    ids("eks"),
    // Container yards.
    ids("app2container ecr"),
    // Gantry crane.
    ids("ecs"),
    // Port offices.
    ids("fargate rosa"),
  ],
  compute: [
    // Power station.
    ids("ec2"),
    // Turbine halls, for machines somebody runs.
    ids(
      "batch ec2-auto-scaling ec2-image-builder elastic-beanstalk lightsail amazon-linux",
    ),
    // Solar fields, for serverless and tools.
    ids(
      "app-runner lambda research-and-engineering-studio sam serverless-application-repository",
    ),
    // Substations, for compute near its users and for clusters.
    ids(
      "local-zones outposts parallel-computing-service parallelcluster wavelength",
    ),
  ],
  storage: [
    // Great warehouse.
    ids("s3"),
    // Silos, for disks and file systems.
    ids("ebs efs fsx"),
    // Cold stores, for archives.
    ids("aws-backup amazon-glacier"),
    // Depots, for data on the move.
    ids("elastic-disaster-recovery snowball-edge storage-gateway"),
  ],
  databases: [
    // Domed library.
    ids("rds"),
    // Archive towers.
    ids("aurora aurora-dsql oracle-database-aws timestream"),
    // Reading rooms.
    ids("documentdb dynamodb keyspaces neptune"),
    // Glass halls, for memory.
    ids("elasticache memorydb"),
  ],
  "networking-and-content-delivery": [
    // Central station.
    ids("vpc"),
    // Bus terminals, for what routes requests.
    ids(
      "api-gateway application-recovery-controller cloud-map elb rtb-fabric vpc-lattice",
    ),
    // Control towers, for worldwide traffic.
    ids("cloudfront global-accelerator route-53"),
    // Bridges, for private ways in.
    ids("direct-connect interconnect verified-access vpn"),
  ],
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

// Undefined where the quarter borrows its buildings.
export const kindOf = (
  quarterId: string,
  serviceId: string,
): Kind | undefined => {
  const kind = OWN[quarterId]?.findIndex((list) =>
    list.includes(serviceId.slice("aws/".length)),
  );
  return kind === undefined || kind < 0 ? undefined : (kind as Kind);
};
