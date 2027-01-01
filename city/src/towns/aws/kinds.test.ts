import { describe, expect, it } from "vitest";
import { CHECKED } from "./cards";
import { kindOf, KINDS, TOPS } from "./kinds";
import { QUARTERS } from "./services";

type Ids = readonly string[];
const ids = (list: string): Ids => list.split(" ");

// Who stands in what, by name: services by quarter and building, the landmark
// first, without the "aws/" of their ids. kinds.ts says the same in digits, to
// be small. To change it, change it here and copy the digits the test expects.
const NAMED: Readonly<Record<string, readonly Ids[]>> = {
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
  "management-and-governance": [
    // Observatory.
    ids("cloudwatch"),
    // Records halls, for accounts, rules and what happened.
    ids(
      "account-management aws-assurance cloudtrail config control-tower license-manager organizations resource-explorer resource-groups-and-tag-editor service-catalog service-quotas management-console",
    ),
    // Builders' yards, for what sets things up and runs them.
    ids(
      "appconfig cloudformation console-mobile-application data-lifecycle-manager launch-wizard aws-ops-agent q-developer-in-chat-applications service-management-connector systems-manager systems-manager-incident-manager telco-network-builder",
    ),
    // Weather stations, for health and advice.
    ids(
      "compute-optimizer aws-health managed-grafana managed-service-for-prometheus resilience-hub sustainability trusted-advisor user-notifications well-architected-tool well-architected-optimization",
    ),
  ],
  "cloud-financial-management": [
    // Bank.
    ids("billing-and-cost-management"),
    // Savings houses.
    ids("flat-rate-plans savings-plans"),
    // Cashiers.
    ids("payments-manager"),
    // Counting houses.
    ids("ops-agent-for-finops pricing-calculator"),
  ],
  "developer-tools": [
    // Assembly hall.
    ids("codepipeline"),
    // Workshops, for code on its way to production.
    ids(
      "codeartifact codebuild codecommit codedeploy fault-injection-service microservice-extractor-for-net porting-assistant-for-net x-ray aws-emulator",
    ),
    // Drafting studios, for where code is written.
    ids(
      "cdk cloud9 codecatalyst coding-plugin-for-sap-abap infrastructure-composer kiro",
    ),
    // Tool sheds, for what is used by hand.
    ids(
      "agent-toolkit-for-aws cloud-control-api cloudshell cli corretto aws-mcp-server",
    ),
  ],
  "application-integration": [
    // Sorting office.
    ids("sqs"),
    // Relay masts, for messages to many.
    ids("eventbridge amazon-mq sns"),
    // Signal box, for steps in order.
    ids("mwaa swf step-functions"),
    // Covered bridge, between two parties.
    ids("appflow b2b-data-interchange"),
  ],
  analytics: [
    // Dam.
    ids("lake-formation"),
    // Pump houses, for data that streams.
    ids(
      "data-firehose data-pipeline kinesis managed-service-for-apache-flink msk",
    ),
    // Treatment works, for data made clean and shared.
    ids("clean-rooms data-exchange datazone emr entity-resolution glue"),
    // Gauge towers, for asking and reading.
    ids(
      "athena cloudsearch aws-context opensearch-service aws-quick redshift sagemaker",
    ),
  ],
  "machine-learning-and-ai": [
    // Academy.
    ids("bedrock"),
    // Lecture theatres, for models and assistants.
    ids(
      "aws-assistant bedrock-agentcore claude-platform-on-aws deep-learning-amis deep-learning-containers amazon-ergo aws-greenlight nova nova-act amazon-q sagemaker-ai",
    ),
    // Sense houses, for language and pictures.
    ids(
      "comprehend kendra lex polly rekognition textract transcribe translate augmented-ai",
    ),
    // Laboratories, for one trade each.
    ids(
      "codeguru comprehend-medical devops-guru forecast fraud-detector healthimaging healthlake healthomics healthscribe monitron personalize",
    ),
  ],
  "front-end-web-and-mobile": [
    // Stage.
    ids("amplify"),
    // Switchboard.
    ids("appsync"),
    // Phone gallery.
    ids("device-farm"),
    // Map house.
    ids("location-service"),
  ],
  "business-applications": [
    // Office tower.
    ids("connect-customer"),
    // Call centres.
    ids("chime-sdk connect-decisions connect-health connect-talent"),
    // Post rooms.
    ids(
      "end-user-messaging-push end-user-messaging-sms end-user-messaging-social ses wickr workmail",
    ),
    // Shop fronts.
    ids("app-monetization app-studio appfabric supply-chain"),
  ],
  "end-user-computing": [
    // Twin towers.
    ids("workspaces"),
    // Terraces of desks.
    ids("workspaces-applications workspaces-core"),
    // Kiosks.
    ids("workspaces-secure-browser workspaces-thin-client"),
    // Projection booth.
    ids("dcv"),
  ],
  "customer-enablement": [
    // Market hall.
    ids("marketplace"),
    // Help pavilions.
    ids("re-post re-post-private support"),
    // School.
    ids("training-and-certification"),
    // Advisers' houses.
    ids(
      "incident-detection-and-response managed-services partner-central professional-services",
    ),
  ],
  "migration-and-transfer": [
    // Air terminal.
    ids("dms"),
    // House movers, for whole systems.
    ids(
      "elastic-vmware-service mainframe-modernization aws-transform transform-mgn",
    ),
    // Loading ramps, for data.
    ids("data-transfer-terminal datasync transfer-family"),
    // Survey huts, for plans.
    ids("application-discovery-service migration-hub schema-conversion-tool"),
  ],
  "media-services": [
    // Broadcast tower.
    ids("elemental-medialive"),
    // Studios.
    ids("deadline-cloud elemental-inference ivs"),
    // Film works, for making it ready to watch.
    ids("elemental-mediaconvert elemental-mediapackage elemental-mediatailor"),
    // Satellite lawns, for getting it there.
    ids(
      "cloud-digital-interface-sdk elemental-mediaconnect elemental-on-premises",
    ),
  ],
  "game-tech": [
    // Arena.
    ids("gamelift-servers"),
    // Arcade.
    ids("gamelift-streams"),
  ],
  "internet-of-things": [
    // Hub.
    ids("iot-core"),
    // Chip workshops, for the devices themselves.
    ids("freertos iot-expresslink iot-wireless"),
    // Glasshouses, for what runs by the machines.
    ids("iot-greengrass iot-sitewise iot-twinmaker"),
    // Fleet garages, for many devices at once.
    ids("iot-device-defender iot-device-management iot-fleetwise"),
  ],
  satellite: [
    // Great dish.
    ids("ground-station"),
  ],
  "quantum-technologies": [
    // Glass cube.
    ids("braket"),
  ],
  blockchain: [
    // Linked cubes.
    ids("managed-blockchain"),
    // Pattern house.
    ids("blockchain-templates"),
  ],
};

const digitsOf = (quarter: string) =>
  QUARTERS.find(({ id }) => id === quarter)!
    .services.map(({ id }) =>
      NAMED[quarter].findIndex((list) => list.includes(id.slice(4))),
    )
    .join("");

describe("the quarters with buildings of their own", () => {
  it("are the checked ones, with each of their services once", () => {
    expect(new Set(Object.keys(KINDS))).toEqual(CHECKED);
    const own = QUARTERS.filter(({ id }) => id in NAMED);
    expect(own).toHaveLength(23);
    own.forEach(({ id, services }) =>
      expect(NAMED[id].flat().sort(), id).toEqual(
        services.map((service) => service.id.slice("aws/".length)).sort(),
      ),
    );
  });

  it("say in digits what the names say", () => {
    expect(KINDS).toEqual(
      Object.fromEntries(
        Object.keys(NAMED).map((quarter) => [quarter, digitsOf(quarter)]),
      ),
    );
  });

  it("have one landmark each, and use every kind", () => {
    Object.entries(NAMED).forEach(([quarter, lists]) => {
      expect(lists[0], quarter).toHaveLength(1);
      lists.forEach((services) =>
        expect(services.length, quarter).toBeGreaterThan(0),
      );
    });
  });

  it("are all of them", () => {
    QUARTERS.forEach(({ id, services }) => {
      expect(KINDS[id], id).toHaveLength(services.length);
      services.forEach((_, place) =>
        expect(TOPS[id][kindOf(id, place)!], id).toBeGreaterThan(0),
      );
    });
  });
});
