import type { DistrictId } from "@/data/districts";
import { placements } from "@/data/placements";
import { GREY_ART } from "./GreyArt";
import { BOATYARD } from "./harbour/Boatyard";
import { CAIQUE_AT_BERTH } from "./harbour/CaiqueAtBerth";
import { HARBOUR_MASTER_HOUSE } from "./harbour/HarbourMasterHouse";
import { QUAY_BERTH } from "./harbour/QuayBerth";
import { SHIPWRIGHTS_OFFICE } from "./harbour/ShipwrightsOffice";
import { ROUND_HOUSE } from "./village/RoundHouse";
import { POP_UP_STALL } from "./village/PopUpStall";
import { COURIER_OFFICE } from "./relay/CourierOffice";
import { CRIER_PLATFORM } from "./relay/CrierPlatform";
import { DEPOTS_ENTRY } from "./relay/Depots";
import { DIRECTORY_HOUSE } from "./relay/DirectoryHouse";
import { GATEHOUSE } from "./relay/Gatehouse";
import { LAYER_TOWER } from "./relay/LayerTower";
import { RELAY_POST } from "./relay/RelayPost";
import { TRANSLATOR_BOOTH } from "./relay/TranslatorBooth";
import { QUEUE_GATE } from "./village/QueueGate";
import { APPOINTMENTS } from "./castle/Appointments";
import {
  ASSERTION_WING,
  IDENTITY_WING,
  SINGLE_PASS_WING,
} from "./castle/CheckpointWing";
import { GUARD_POST } from "./castle/GuardPost";
import { GUILD_HALL } from "./castle/GuildHall";
import { LORDS_SEAL_TOWER } from "./castle/LordsSealTower";
import { MOAT_BRIDGE } from "./castle/MoatBridge";
import { PASS_BOOTH } from "./castle/PassBooth";
import { RULEBOOK_ARCHIVE } from "./castle/RulebookArchive";
import {
  NEW_SEAL_OFFICE,
  OLD_SEAL_OFFICE,
  STEWARD_SEAL_OFFICE,
} from "./castle/SealOffice";
import { SIDE_DOOR } from "./castle/SideDoor";
import { CARAVAN_HUB } from "./medina/CaravanHub";
import { COVERED_PASSAGE } from "./medina/CoveredPassage";
import { FOUNDING_WALL } from "./medina/FoundingWall";
import { GREAT_GATE } from "./medina/GreatGate";
import { PORTERS_LODGE } from "./medina/PortersLodge";
import { QUARTER_GATE } from "./medina/QuarterGate";
import { RIAD_HOST } from "./medina/RiadHost";
import { SIDE_GATE } from "./medina/SideGate";
import { SIGNPOST_TOWER } from "./medina/SignpostTower";
import { SURVEYOR_HOUSE } from "./medina/SurveyorHouse";
import { CANAL_WAREHOUSE } from "./quay/CanalWarehouse";
import { CORNER_SHOP } from "./quay/CornerShop";
import { COUNTING_HOUSE } from "./quay/CountingHouse";
import { LAND_REGISTRY } from "./quay/LandRegistry";
import { LOOKOUT } from "./quay/Lookout";
import { MARKET_STALLS } from "./quay/MarketStalls";
import { SHOP_ROW } from "./quay/ShopRow";
import { TRADING_HOUSE } from "./quay/TradingHouse";
import { WINDMILL } from "./quay/Windmill";
import { WATCH_HOUSE } from "./alpine/WatchHouse";
import { STILT_GRANARY } from "./alpine/StiltGranary";
import { TWIN_MILLS } from "./alpine/TwinMills";
import { RESCUE_STATION } from "./alpine/RescueStation";
import { DIAL_TOWER } from "./alpine/DialTower";
import { LANTERN_INN } from "./alpine/LanternInn";
import { ROOF_MENDER } from "./alpine/RoofMender";
import { SPACED_BARNS } from "./alpine/SpacedBarns";
import { AQUEDUCT } from "./aqueduct/Aqueduct";
import { INSULAE } from "./aqueduct/Insulae";
import { AWNING_THEATRE } from "./aqueduct/AwningTheatre";
import { PIPE_TOWER } from "./aqueduct/PipeTower";
import { CISTERN } from "./aqueduct/Cistern";
import { JAR_DEPOT } from "./aqueduct/JarDepot";
import { SLUICE_GATE } from "./aqueduct/SluiceGate";
import { BLOCK_PRINTER } from "./haveli/BlockPrinter";
import { KITE_LOFT } from "./haveli/KiteLoft";
import { TOLL_GATE } from "./haveli/TollGate";
import { GREAT_HOUSE } from "./haveli/GreatHouse";
import { DRUM_TOWER } from "./haveli/DrumTower";
import { TWELVE_DOORS } from "./haveli/TwelveDoors";
import { CINEMA } from "./world/Cinema";
import { SCHOOL } from "./world/School";
import { MUSEUM } from "./world/Museum";
import { CATTLE_MARKET } from "./world/CattleMarket";
import { STATION } from "./railway/Station";
import { TRAM_SHED } from "./railway/TramShed";
import { SIGNAL_BOX } from "./railway/SignalBox";
import { SIGNAL_BRIDGE } from "./railway/SignalBridge";
import { TURNTABLE } from "./railway/Turntable";
import { ENGINE_WORKS } from "./railway/EngineWorks";
import { TIMETABLE_OFFICE } from "./railway/TimetableOffice";
import { FORTRESS_GATE } from "./joseon/FortressGate";
import { STAR_TOWER } from "./joseon/StarTower";
import { WATER_CLOCK } from "./joseon/WaterClock";
import { BEACON_MOUND } from "./joseon/BeaconMound";
import { ROYAL_ARCHIVE } from "./joseon/RoyalArchive";
import { ROCKET_YARD } from "./joseon/RocketYard";
import { APARTMENTS } from "./watch/Apartments";
import { POLICE_STATION } from "./watch/PoliceStation";
import { CONCENTRIC_CASTLE } from "./watch/ConcentricCastle";
import { DRAFT_BANK } from "./watch/DraftBank";
import { LOCKSMITH } from "./watch/Locksmith";
import { AIRPORT } from "./watch/Airport";
import { WHARF } from "./watch/Wharf";
import { CHURCH } from "./cornerstone/Church";
import { POST_OFFICE } from "./crossroads/PostOffice";
import { PHONE_TOWER } from "./crossroads/PhoneTower";
import { TAILOR } from "./crossroads/Tailor";
import { PETROL_STATION } from "./crossroads/PetrolStation";
import type { ArtEntry } from "./types";

// Drawn art by concept id. A concept with no entry is still a grey block,
// so each district's art can land on its own while the rest stay grey.
export const BUILDING_ART: Readonly<Partial<Record<string, ArtEntry>>> = {
  "kubernetes-cluster": HARBOUR_MASTER_HOUSE,
  "kubernetes-node": QUAY_BERTH,
  "kubernetes-pod": CAIQUE_AT_BERTH,
  "kubernetes-replicaset": BOATYARD,
  "kubernetes-deployment": SHIPWRIGHTS_OFFICE,
  container: ROUND_HOUSE,
  "aws-lambda": POP_UP_STALL,
  "lambda-throttle": QUEUE_GATE,
  nginx: TRADING_HOUSE,
  kafka: CANAL_WAREHOUSE,
  redis: CORNER_SHOP,
  "redis-cluster": SHOP_ROW,
  "terraform-state": LAND_REGISTRY,
  prometheus: WINDMILL,
  "prometheus-federation": LOOKOUT,
  "aws-stateless-services": MARKET_STALLS,
  "aws-stateful-services": COUNTING_HOUSE,
  dns: DIRECTORY_HOUSE,
  proxy: RELAY_POST,
  "reverse-proxy": GATEHOUSE,
  cdn: DEPOTS_ENTRY,
  "osi-model": LAYER_TOWER,
  tcp: COURIER_OFFICE,
  udp: CRIER_PLATFORM,
  grpc: TRANSLATOR_BOOTH,
  "aws-vpc": FOUNDING_WALL,
  "aws-cidr": SURVEYOR_HOUSE,
  "aws-subnet": QUARTER_GATE,
  "aws-route-table": SIGNPOST_TOWER,
  "aws-internet-gateway": GREAT_GATE,
  "aws-nat-gateway": SIDE_GATE,
  "aws-vpc-endpoint": COVERED_PASSAGE,
  "aws-transit-gateway": CARAVAN_HUB,
  "aws-alb": RIAD_HOST,
  "aws-nlb": PORTERS_LODGE,
  ssl: OLD_SEAL_OFFICE,
  tls: NEW_SEAL_OFFICE,
  "public-ca": LORDS_SEAL_TOWER,
  "private-ca": STEWARD_SEAL_OFFICE,
  ssh: SIDE_DOOR,
  jwt: PASS_BOOTH,
  oidc: IDENTITY_WING,
  saml: ASSERTION_WING,
  sso: SINGLE_PASS_WING,
  "aws-iam-role": APPOINTMENTS,
  "aws-iam-policy": RULEBOOK_ARCHIVE,
  rbac: GUILD_HALL,
  "aws-security-group": GUARD_POST,
  "aws-network-acl": MOAT_BRIDGE,
  "high-availability": WATCH_HOUSE,
  "fault-tolerance": STILT_GRANARY,
  redundancy: TWIN_MILLS,
  "disaster-recovery": RESCUE_STATION,
  "rto-rpo": DIAL_TOWER,
  "graceful-degradation": LANTERN_INN,
  "self-healing": ROOF_MENDER,
  "blast-radius": SPACED_BARNS,
  scalability: AQUEDUCT,
  "vertical-vs-horizontal-scaling": INSULAE,
  elasticity: AWNING_THEATRE,
  "load-balancing": PIPE_TOWER,
  caching: CISTERN,
  "loose-coupling": JAR_DEPOT,
  "backpressure-throttling": SLUICE_GATE,
  idempotency: BLOCK_PRINTER,
  "retries-backoff-jitter": KITE_LOFT,
  "circuit-breaker": TOLL_GATE,
  "microservices-vs-monolith": GREAT_HOUSE,
  "event-driven-architecture": DRUM_TOWER,
  "twelve-factor-app": TWELVE_DOORS,
  serverless: CINEMA,
  "container-orchestration": SCHOOL,
  "immutable-infrastructure": MUSEUM,
  "pets-vs-cattle": CATTLE_MARKET,
  "zero-downtime-deployment": STATION,
  "graceful-shutdown": TRAM_SHED,
  "deployment-strategies": SIGNAL_BOX,
  "feature-flags": SIGNAL_BRIDGE,
  "rollback-strategy": TURNTABLE,
  "ci-cd": ENGINE_WORKS,
  gitops: TIMETABLE_OFFICE,
  "infrastructure-as-code": FORTRESS_GATE,
  observability: STAR_TOWER,
  "slo-error-budget": WATER_CLOCK,
  "monitoring-vs-alerting": BEACON_MOUND,
  "incident-management": ROYAL_ARCHIVE,
  "chaos-engineering": ROCKET_YARD,
  "shared-responsibility-model": APARTMENTS,
  "least-privilege": POLICE_STATION,
  "defense-in-depth": CONCENTRIC_CASTLE,
  "encryption-at-rest-in-transit": DRAFT_BANK,
  "secrets-management": LOCKSMITH,
  "zero-trust": AIRPORT,
  "multi-account-strategy": WHARF,
  "well-architected-framework": CHURCH,
  "regions-azs-edge-locations": POST_OFFICE,
  "route-53-routing-failover": PHONE_TOWER,
  "cost-optimization": TAILOR,
  "pay-as-you-go-trade-offs": PETROL_STATION,
};

export const artFor = (id: string): ArtEntry => BUILDING_ART[id] ?? GREY_ART;

// Districts whose every building is drawn. The layout contract holds each
// of their concepts to an entry in BUILDING_ART, so a district joins this
// list in the commit that draws its last building. When all fifteen are here,
// GreyArt is dead and goes.
export const DRAWN_DISTRICTS: readonly DistrictId[] = [
  "harbour",
  "village",
  "quay",
  "alpine",
  "aqueduct",
  "haveli",
  "world",
  "railway",
  "joseon",
  "watch",
  "cornerstone",
  "crossroads",
];

// The art half of the layout contract, as functions so a test can feed them
// a broken registry.
export const missingArt = (
  drawn: readonly DistrictId[] = DRAWN_DISTRICTS,
  art: Readonly<Partial<Record<string, ArtEntry>>> = BUILDING_ART,
): string[] =>
  placements
    .filter((placement) => drawn.includes(placement.district))
    .map((placement) => placement.conceptId)
    .filter((id) => !art[id]);

export const unknownArt = (
  art: Readonly<Partial<Record<string, ArtEntry>>> = BUILDING_ART,
): string[] =>
  Object.keys(art).filter(
    (id) => !placements.some((placement) => placement.conceptId === id),
  );
