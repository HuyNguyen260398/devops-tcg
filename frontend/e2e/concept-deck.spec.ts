import { conceptCards } from "@devops/concepts";
import { expect, test } from "@playwright/test";
import { arrive } from "./arrive";

// A wide viewport now opens on the grid, so this suite asks for the carousel
// before the page loads. Seeding the preference rather than clicking the toggle
// keeps every test in the file at one `arrive(page)`, and it means the
// chromium project still exercises the multi-rank spread that only exists above
// 1110px.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    window.localStorage.setItem("devops-tcg-view", "deck"),
  );
});

const images = [
  [
    "Three clients sending requests into a proxy, which forwards one on to a destination server",
    "/images/proxy-thumbnail.webp",
  ],
  [
    "Isometric CDN edge nodes distributing content around a globe",
    "/images/cdn-thumbnail.webp",
  ],
  [
    "Isometric web server routing requests to application services",
    "/images/nginx-thumbnail.webp",
  ],
  [
    "Isometric reverse proxy directing clients to backend servers",
    "/images/reverse-proxy-thumbnail.webp",
  ],
  [
    "Seven illuminated network layers in an isometric stack",
    "/images/osi-model-thumbnail.webp",
  ],
  [
    "Isometric DNS hierarchy resolving a domain to a server",
    "/images/dns-thumbnail.webp",
  ],
  [
    "Dim legacy security tunnel beside a deprecated lock",
    "/images/ssl-thumbnail.webp",
  ],
  [
    "Bright encrypted TLS tunnel joining a client and server",
    "/images/tls-thumbnail.webp",
  ],
  [
    "Encrypted terminal connection to a remote server",
    "/images/ssh-thumbnail.webp",
  ],
  [
    "Isometric queue of Lambda invocations blocked by a concurrency wall",
    "/images/lambda-throttle-thumbnail.webp",
  ],
  [
    "Isometric certificate authority signing a certificate that browsers around a globe already trust",
    "/images/public-ca-thumbnail.webp",
  ],
  [
    "Isometric internal certificate authority issuing certificates inside a closed organization boundary",
    "/images/private-ca-thumbnail.webp",
  ],
  [
    "Isometric authorization server signing a token that a service verifies on its own",
    "/images/jwt-thumbnail.webp",
  ],
  [
    "Isometric event source invoking a Lambda function whose execution environments scale out behind it",
    "/images/aws-lambda-thumbnail.webp",
  ],
  [
    "Isometric principal passing a trust gate to assume a role and collect an expiring credential set",
    "/images/aws-iam-role-thumbnail.webp",
  ],
  [
    "Isometric request meeting a policy document whose deny tile stands in front of its allow tile",
    "/images/aws-iam-policy-thumbnail.webp",
  ],
  [
    "Isometric identity provider authenticating a user and handing an application a signed identity card",
    "/images/oidc-thumbnail.webp",
  ],
  [
    "Isometric scene of a producer feeding a topic whose segmented log two consumer groups read from different cells",
    "/images/kafka-thumbnail.webp",
  ],
  [
    "Isometric scene of clients queued at a single command loop that reads a bank of memory cells, with a disk file to one side",
    "/images/redis-thumbnail.webp",
  ],
  [
    "Isometric scene of three people assigned to two role cards, whose listed permissions open a locked resource while a dashed tile beside it stays crossed out",
    "/images/rbac-thumbnail.webp",
  ],
  [
    "Isometric scene of a client holding a slot map beside three shard stacks labelled with slot ranges, one request bouncing off the wrong shard onto the one that owns the slot",
    "/images/redis-cluster-thumbnail.webp",
  ],
  [
    "Isometric scene of read-only image layers stacked under one writable layer, starting a single process inside a namespace frame, with a cgroup ceiling capping how much it may take from the host kernel below",
    "/images/container-thumbnail.webp",
  ],
  [
    "Isometric scene of a configuration document and a cloud of real objects with a locked ledger standing between them, its rows binding each resource address to the object it created, and a plan reading all three",
    "/images/terraform-state-thumbnail.webp",
  ],
  [
    "Isometric scene of two containers standing inside one shared sandbox frame that carries a single network address and a volume beneath it, with a deleted pod crossed out beside the differently named pod created to replace it",
    "/images/kubernetes-pod-thumbnail.webp",
  ],
  [
    "Isometric scene of one monitoring server reaching out to pull samples from three application targets, one of them answered by an exporter beside it, writing labelled series onto the disk under the server while a rule reads them back",
    "/images/prometheus-thumbnail.webp",
  ],
  [
    "Isometric scene of a global monitoring server pulling from two leaf servers below it through a selector box standing on each path, the leaves each holding five rows of series while only two of them arrive in the server above",
    "/images/prometheus-federation-thumbnail.webp",
  ],
  [
    "Isometric scene of three requests whose connections stop dead on the top edge of a load balancer, two rules inside it matching on what each request carried, and two fresh connections leaving its underside for a target group apiece, one of whose targets is crossed out",
    "/images/aws-alb-thumbnail.webp",
  ],
  [
    "Isometric scene of three flows running straight down through a load balancer without stopping, each keeping its own colour from the sealed client above to the sealed target below, pinned by a node where it crosses, with one fixed address plate standing at each end of the balancer",
    "/images/aws-nlb-thumbnail.webp",
  ],
  [
    "Isometric scene of one boundary holding two identical subnets that reach each other directly, each standing over its own route table, the two tables alike in every row but one \u2014 the table carrying that second row sends its traffic out through a gateway on the boundary, and the packet from the table without it is crossed out where the row would have been",
    "/images/aws-vpc-thumbnail.webp",
  ],
  [
    "Isometric scene of three interfaces inside one boundary, each standing over an address slot of its own — the machine in the private subnet routing across into a NAT gateway that stands inside the public subnet, whose slot is lit and whose path runs on down through the internet gateway on the boundary and out, while a second machine in that same public subnet has an empty dashed slot and its path is crossed out before it reaches the gateway",
    "/images/aws-subnet-thumbnail.webp",
  ],
  [
    "Isometric scene of one address range held inside a single heavy boundary, cut into two subnets whose rows of address slots each have five already taken and only three left lit, a smaller range standing apart to the side with a gap marked between them rather than joined on, and below both of them two ranges carrying the very same slots with the path between them crossed out",
    "/images/aws-cidr-thumbnail.webp",
  ],
  [
    "Isometric scene of one packet meeting a table where three rows match it at once \u2014 the narrowest row lit and carrying the packet away, the catch-all row beneath it left dark although it matches too, a third row marked as having arrived from elsewhere, and a fourth greyed out with its target gone \u2014 while off to the side a further table hangs from the gateway on the boundary rather than from any subnet",
    "/images/aws-route-table-thumbnail.webp",
  ],
  [
    "Isometric scene of several connections leaving through one gateway that stamps each with its own address and a port taken from a finite strip beneath it \u2014 the strip aimed at a single destination almost entirely used up while the strips beside it stand nearly empty \u2014 with a meter running on the gateway itself, and off to the side a second gateway of the same shape carrying no public address and turned inward rather than out",
    "/images/aws-nat-gateway-thumbnail.webp",
  ],
  [
    "Isometric scene of one machine inside a boundary standing over an address plate that carries only its private address, its connection running out through a gateway attached to the boundary \u2014 the gateway holding that machine\u2019s public plate outside, lit and carrying a charge mark of its own \u2014 while a second machine in the same boundary reaches for the public address instead and has its direct path crossed out, its traffic drawn leaving the boundary and returning through the very same gateway, and a third machine\u2019s packet crossing that gateway unchanged, with no plate on either side of it",
    "/images/aws-internet-gateway-thumbnail.webp",
  ],
  [
    "Isometric scene of one gateway standing over two route tables of its own, four attachments arriving at it \u2014 two boundaries landing in the first table, and a third boundary together with a fourth attachment that is no boundary at all landing in the second, so each pair reaches only the other half of its own pair \u2014 one packet drawn twice on its way in, once outside the gateway and again inside it, and a direct wire between two of the boundaries that bypasses the gateway altogether crossed out",
    "/images/aws-transit-gateway-thumbnail.webp",
  ],
  [
    "Isometric scene of two allow-lists standing side by side over one interface, the first row of each lit because both of them matched and every other row an allow as well, the slot where a deny row would sit drawn empty, dashed and crossed out — while the answer leaves the interface on a dashed path that climbs back to the arriving packet with no row of its own, carrying a single mark where the flow is remembered, and off to the side one list naming another list resolves until an address arrives in its place and the link between them is crossed out",
    "/images/aws-security-group-thumbnail.webp",
  ],
  [
    "Isometric scene of two numbered lists standing side by side, one for each direction — a packet arriving at the first and walking down its rows until the second one lights and takes it, the rows underneath drawn faint because nothing ever reads them — while the answer leaves on a dashed path that loops around and is delivered to the top of the second list, where it is walked all the way down to the unnumbered last row, which carries a mark of its own and is crossed out",
    "/images/aws-network-acl-thumbnail.webp",
  ],
  [
    "Isometric scene of a subnet whose table carries a local row, one lit row naming a prefix list, and an empty dashed row crossed out where the way to the internet would be — and yet two paths reach the service standing outside it, one leaving from the lit row and the other from an interface inside the subnet that no row in the table mentions at all, while the gateway that would have carried both is crossed out on its plate beside them",
    "/images/aws-vpc-endpoint-thumbnail.webp",
  ],
  [
    "Isometric scene of two upright plates facing each other, each holding a small tablet with a number on it, joined above by three lanes of which the first carries a number of its own — and between them, standing in open space with no machine of any kind to hold it, a row of numbered tiles: a run already lit and delivered, then one slot left dashed and empty where a number went missing, and behind that slot every later tile stacked and waiting although each has already arrived, with a bracket beneath them marking how far ahead of the answers the sender may be and a single arrow returning underneath carrying one number back",
    "/images/tcp-thumbnail.webp",
  ],
  [
    "Isometric scene of two plates facing each other, each holding an empty dashed slot where a remembered number would sit, and between them four datagrams travelling entirely on their own with no line joining any one of them to the next — each a box carrying four small header cells and nothing else, one struck through where it was dropped, another standing in front of a second copy of itself, and the rest arriving at whatever height they arrive at; while above them, where a handshake would have been agreed, and below them, where an answer would have returned, there is nothing in either place but an empty dashed lane crossed out",
    "/images/udp-thumbnail.webp",
  ],
  [
    "Isometric scene of one machine plate carrying the figure it publishes about itself \u2014 a capacity bar whose far end is cut away dark and reserved, so only the lit remainder is filled by the claimed blocks stacked into it, while the needle measuring what is actually running sits low and unread beside them \u2014 a mark on the plate turning away an arriving unit that carries no matching token while one that does passes it, and off to the side a second plate whose lease card has gone dark, its units still standing upright and lit yet crossed out, with a fresh one appearing on a third plate instead",
    "/images/kubernetes-node-thumbnail.webp",
  ],
  [
    "Isometric scene of one door standing in the middle of the control plane with the store behind it reached by a single line and by nothing else \u2014 an intent arriving from outside on one arrow into that same door, and two deciding parts beside it joined to it alone, their own direct paths to the store and to each other drawn dashed and struck through \u2014 while below, three machine plates each send one line up to that door and none sideways to a neighbour, the links between them crossed out, and off to the side the same door stands dark with its machines still lit and running beneath it and the new unit arriving at it crossed out",
    "/images/kubernetes-cluster-thumbnail.webp",
  ],
  [
    "Isometric scene of one plate above two others side by side, the left of the pair emptying as its row of units thins and the right filling as its row grows, every unit carrying the same template mark as the plate it hangs from, while the direct line from the top plate down to the units is drawn dashed and struck through \u2014 an intent arriving from outside on one arrow into that top plate, and off to the side a retired plate standing dark, its old template returning not as a reversal but as a fresh, higher-numbered plate at the front of the row",
    "/images/kubernetes-deployment-thumbnail.webp",
  ],
  [
    "One request arriving on a single arrow into a balancing plate, which fans out to four instances marked identically to one another and holding nothing but an empty dashed shelf \u2014 three of them lit, each sending its own arrow down into one wide store below, and the fourth dark and struck through with its feed from the balancer drawn dashed, the row serving on without it \u2014 while off to the side one instance stands with a small store lodged inside it, that store struck through, a single caller tied to that one instance by a dashed cord",
    "/images/aws-stateless-services-thumbnail.webp",
  ],
  [
    "Two interchangeable callers above one endpoint plate, the link from the second of them crossed out, and below it two dashed zones side by side \u2014 the left holding a store struck through, its badge travelling over the top on a dashed arrow to the lit store in the right zone, which now wears it \u2014 while the endpoint\u2019s live arrow goes to that right store and the path it took a minute ago, to the left one, is dashed and struck out, the two stores joined by a doubled line, a stack of dated copies standing off to one side and a third store to the other behind a one-way dashed arrow marked with a clock",
    "/images/aws-stateful-services-thumbnail.webp",
  ],
  [
    "One selector plate above a row of pods that each wear the very mark the plate wears, every one of them tied up to it by its own line \u2014 one more pod arriving from the left on a dashed arrow wearing the mark but tied to nothing yet, one leaving to the right with its mark struck out and its line to the plate dashed and crossed through, and an empty dashed slot standing open in the row where it used to be \u2014 while off to one side a template block\u2019s arrow up to the running pods is dashed and struck through, and to the other a pod already crossed out stands beside the lit one that has taken its place, both of them there at once",
    "/images/kubernetes-replicaset-thumbnail.webp",
  ],
  [
    "An identity provider on the left and an application on the right, joined over the top by a dashed line through the one certificate they swapped before anyone logged in, with the user’s browser standing between them carrying a sealed XML assertion across on two solid arrows — while off to one side a clock marks the minutes the assertion is good for, and to the other a forged assertion lies struck through with the genuine seal pulled out beside it",
    "/images/saml-thumbnail.webp",
  ],
  [
    "A client holding a generated function stub on the left and a server on the right, joined over the top by a dashed line through the one .proto contract both were generated from, with a single glowing connection between them carrying three streams of binary frames at once — one call and its reply, a run of replies streaming back, and frames flowing both ways — and a status check hanging below it, while off to one side a clock marks the deadline the client set, and to the other a browser window lies struck through",
    "/images/grpc-thumbnail.webp",
  ],
  [
    "An identity provider at the top holding the one session cookie it set, with three application windows in a row beneath it, each joined to it by a line ending in a tick — the first marked with the single password prompt the user answered, the other two let straight in — while off to one side the user holds one key, and to the other a stack of separate passwords lies struck through",
    "/images/sso-thumbnail.webp",
  ],
  [
    "A load balancer sending requests down to two Availability Zones: the server in the left zone has failed and its line is broken, so every request now flows to the healthy server in the right zone, which carries a tick, while a clock to one side marks the few seconds the switch took and a row of nines to the other marks the uptime kept",
    "/images/high-availability-thumbnail.webp",
  ],
  [
    "A writer at the top sending one write down to six storage disks, two in each of three Availability Zones: the two disks in the middle zone are struck out, the other four have each acknowledged it with a tick, and the six lamps in the row below show four lit, enough for the write to succeed, while the user to one side sees an unbroken steady line",
    "/images/fault-tolerance-thumbnail.webp",
  ],
  [
    "A request arriving at the top and splitting between two identical servers side by side, the left one broken and dark, the right one carrying the whole load down to the answer below; both are plugged into one shared power socket, ringed as a warning, while off to one side a lone server with no twin stands struck through",
    "/images/redundancy-thumbnail.webp",
  ],
  [
    "A region on the left split by a crack, with a path leading to a second region on the right that is taking over; beneath them four steps climb from left to right, the first holding a backup disk, the second a small pilot flame, the third one running server and the last a full stack, each step costing more and recovering sooner",
    "/images/disaster-recovery-thumbnail.webp",
  ],
  [
    "A timeline with a lightning strike at its centre: an arrow runs backwards from the strike to the last saved disk, under a blue dial measuring how much work is lost, and another runs forwards from it to a server that is back up, under a gold dial measuring how long the wait was",
    "/images/rto-rpo-thumbnail.webp",
  ],
  [
    "A web page that is still open for business: its main panel and checkout button are lit and ticked, while one side panel shows only a dashed placeholder kept from the cache; below, a healthy service feeds the main panel, and the switch on the line to a second, broken service has been opened so the page no longer waits for it",
    "/images/graceful-degradation-thumbnail.webp",
  ],
  [
    "Three server slots inside a loop of two arrows: the first and last servers are healthy, the one in the middle has failed its check and been thrown out below, crossed and dashed, and a new one marked with a plus is sliding into the gap, while to one side a tally counts how many times this has happened",
    "/images/self-healing-thumbnail.webp",
  ],
  [
    "Four walled cells in a square, each running its own complete copy of the system: an explosion in the top left one fills that cell and stops at its walls, while the other three carry on with a tick, and to one side a single pipe that would have joined all four lies cut",
    "/images/blast-radius-thumbnail.webp",
  ],
  [
    "A row of server stacks growing from one unit to two to four, under a load line that climbs at the same pace, with dashed outlines showing where the next units will go and one shared database beneath them all ringed as the limit",
    "/images/scalability-thumbnail.webp",
  ],
  [
    "Two ways to grow side by side: on the left a single server drawn taller and taller until it meets a hard ceiling, on the right a row of small identical servers with an arrow pointing out to a dashed space for the next one",
    "/images/vertical-vs-horizontal-scaling-thumbnail.webp",
  ],
  [
    "A day of demand drawn as a wave, with stacks of servers beneath it rising to meet the peak and falling away again after it, kept between a dashed floor and a dashed ceiling, while a thermostat dial decides when to add or remove one",
    "/images/elasticity-thumbnail.webp",
  ],
  [
    "Requests reaching one balancer, which deals them out evenly along two bright lines to healthy servers and skips a third server that has failed its check, its line dashed and dark",
    "/images/load-balancing-thumbnail.webp",
  ],
  [
    "A reader getting an answer at once from a small bright store close by, while the long dashed road on to the big database behind it is used only now and then, and a clock on the store counts down until its copy expires",
    "/images/caching-thumbnail.webp",
  ],
  [
    "A shop on the left dropping envelopes into a queue and carrying on, while the worker on the right that should collect them is down; the envelopes wait safely in the middle, and the direct wire that once joined the two is cut",
    "/images/loose-coupling-thumbnail.webp",
  ],
  [
    "A crowd of requests arriving at a gate that lets a steady few through to a small database and turns the rest away at once, each refused one curving back to wait longer before it tries again",
    "/images/backpressure-throttling-thumbnail.webp",
  ],
  [
    "Two identical payment requests carrying the same key reach one server, the first on a solid arrow and the repeat on a dashed one, and a single ticked receipt comes out the other side",
    "/images/idempotency-thumbnail.webp",
  ],
  [
    "A client’s attempts along a line of time, three crossed out in red and the fourth ticked, with the wait between them growing each time and a die above for the random part of each wait",
    "/images/retries-backoff-jitter-thumbnail.webp",
  ],
  [
    "A healthy service wired to a failed one through a switch that has sprung open, so its calls turn back at once with a quick answer instead of waiting, while a clock counts down to the next trial",
    "/images/circuit-breaker-thumbnail.webp",
  ],
  [
    "On the left one large block holding every module together; on the right the same modules as separate small boxes joined by wires, one of them failed in red while the others carry on",
    "/images/microservices-vs-monolith-thumbnail.webp",
  ],
  [
    "One service sends a single event to a hub that broadcasts it outwards, and three services on the right each receive their own copy, with a dashed fourth joining to listen as well",
    "/images/event-driven-architecture-thumbnail.webp",
  ],
  [
    "A container with a tick at the centre of a ring of twelve lit markers, spaced like the hours on a clock face",
    "/images/twelve-factor-app-thumbnail.webp",
  ],
  [
    "A cloud with a lightning bolt waking two function slots while two more stand empty and dashed, above a cost line that drops flat to nothing when the work stops",
    "/images/serverless-thumbnail.webp",
  ],
  [
    "A checklist of what should run placing containers on two machines, while a third machine has failed and its work moves along a dashed arrow to a healthy one",
    "/images/container-orchestration-thumbnail.webp",
  ],
  [
    "An old image and its dashed server crossed out above, and below them a new image starting a new ticked server that takes the old one’s place",
    "/images/immutable-infrastructure-thumbnail.webp",
  ],
  [
    "One server with a heart and a name plate on the left, and on the right a grid of identical numbered servers where a failed one is being swapped for another",
    "/images/pets-vs-cattle-thumbnail.webp",
  ],
  [
    "One balancer feeding two old servers and two new ones side by side, the old pair dashed and leaving, above a heartbeat line that never stops",
    "/images/zero-downtime-deployment-thumbnail.webp",
  ],
  [
    "A server closing for the day: a new request is turned away at a red bar and led to the server beside it, while two requests it already holds run on to their ticks and a clock counts the time left",
    "/images/graceful-shutdown-thumbnail.webp",
  ],
  [
    "Three ways to switch versions, one above another: a row of four boxes replaced two at a time, a full blue box handing over to a full green one, and a line of traffic that starts as a small step and climbs to the top",
    "/images/deployment-strategies-thumbnail.webp",
  ],
  [
    "One block of deployed code wired to three switches: the first is on and its user has the feature, the second is off and its user does not, and the third is on for only part of a crowd",
    "/images/feature-flags-thumbnail.webp",
  ],
  [
    "Three releases in a row, the newest one failed and marked with a cross, and a bold arrow curving back over the top to the last good one, while below a database has only an arrow pointing forwards",
    "/images/rollback-strategy-thumbnail.webp",
  ],
  [
    "A line of work running through a pipeline: code becomes a packed container, the container passes its tests, and that same container goes down to a staging server and on to production",
    "/images/ci-cd-thumbnail.webp",
  ],
  [
    "A Git history above a cluster of three running boxes, joined by two arrows that make a loop: one brings the wanted state down, the other reports what is running back up to an equals sign between them",
    "/images/gitops-thumbnail.webp",
  ],
  [
    "A code document above a plan marked with a plus, a tilde and a minus, and three arrows from the plan down to a server, a database and a storage bucket",
    "/images/infrastructure-as-code-thumbnail.webp",
  ],
  [
    "Three panels stacked: a metric line with a spike, rows of log text and the bars of a trace, joined by one dashed line that marks the same moment in each",
    "/images/observability-thumbnail.webp",
  ],
  [
    "A dial with its needle near the top of the scale, above a chart of a budget running down in steps beside the dashed line of an even spend",
    "/images/slo-error-budget-thumbnail.webp",
  ],
  [
    "A dashboard of four small charts, one of them amber, with only that one sending an arrow down to a ringing bell while the others stop short",
    "/images/monitoring-vs-alerting-thumbnail.webp",
  ],
  [
    "A warning sign leading to a repair and then a tick, above a timeline of five moments and the report written from it, with two actions done and one open",
    "/images/incident-management-thumbnail.webp",
  ],
  [
    "A bolt striking one server inside a dashed circle while the four servers around it stay ticked, above a steady heartbeat line and a stop button",
    "/images/chaos-engineering-thumbnail.webp",
  ],
  [
    "Three columns split by a stepped line: your part, marked with a key, shrinks from left to right as the servers AWS looks after below it grow",
    "/images/shared-responsibility-model-thumbnail.webp",
  ],
  [
    "One key pointing down to four doors: the second door is open and ticked, and the other three stay locked",
    "/images/least-privilege-thumbnail.webp",
  ],
  [
    "A database inside three walls: an arrow has broken through the outer wall and is stopped by the second",
    "/images/defense-in-depth-thumbnail.webp",
  ],
  [
    "A locked database at the top, a key in the middle, and at the bottom two servers joined by a pipe with a padlock on it",
    "/images/encryption-at-rest-in-transit-thumbnail.webp",
  ],
  [
    "A code document holding only the name of a secret, an arrow down to a safe with a key inside it, and two curved arrows turning round the safe",
    "/images/secrets-management-thumbnail.webp",
  ],
  [
    "A person and a laptop at the top, then a shield with a tick, an app, a second ticked shield and a database: every step down is checked",
    "/images/zero-trust-thumbnail.webp",
  ],
  [
    "An organization at the top with two branches, a banner of rules across them, and four walled accounts below: a fault in one stays inside it",
    "/images/multi-account-strategy-thumbnail.webp",
  ],
  [
    "A gabled roof with a tick in it, held up by six glowing pillars of equal height on one wide step",
    "/images/well-architected-framework-thumbnail.webp",
  ],
  [
    "A Region drawn as one frame around three separate zones: the middle one is struck by lightning while the other two carry on, and dashed lines run down to five small edge sites",
    "/images/regions-azs-edge-locations-thumbnail.webp",
  ],
  [
    "A name at the top asks a gold junction which way to go: the path to the left server is crossed out and its pulse is flat, so the answer is the green server on the right, whose pulse is beating",
    "/images/route-53-routing-failover-thumbnail.webp",
  ],
  [
    "A large dashed outline shrinks to fit a small green stack of servers, a gold tag hangs from the stack, and beside it three bars of cost step down",
    "/images/cost-optimization-thumbnail.webp",
  ],
  [
    "A balance under a running meter: two green servers sit in the left pan and a stack of gold coins in the right one, which hangs lower",
    "/images/pay-as-you-go-trade-offs-thumbnail.webp",
  ],
] as const;

const card = (page: import("@playwright/test").Page) =>
  page.locator(".concept-card[data-face]");

// Neighbouring cards stay mounted, so face queries must target the centre.
const front = (page: import("@playwright/test").Page) =>
  card(page).getByTestId("card-front");

// The face is the fixed card; the box inside it is what scrolls.
const scroller = (
  page: import("@playwright/test").Page,
  face: "card-front" | "card-back" = "card-front",
) => card(page).getByTestId(face);

const slot = (page: import("@playwright/test").Page, offset: number) =>
  page.locator(`.deck-slot[data-slot="${offset}"]`);

// The deck no longer prints a counter, so "where the deck is" is the centred
// card's own name, and "the deck settled" is that name arriving or holding.
const settledOn = (page: import("@playwright/test").Page, title: string) =>
  expect.poll(() => activeTitle(page)).toBe(title);

const movedOff = (page: import("@playwright/test").Page, title: string) =>
  expect.poll(() => activeTitle(page)).not.toBe(title);

async function activeTitle(page: import("@playwright/test").Page) {
  const label = await card(page).getAttribute("aria-label");

  if (!label) {
    throw new Error("The active card is missing its accessible label");
  }

  return label.replace(/ card, (?:front|back) shown$/, "");
}

async function navigateToCard(
  page: import("@playwright/test").Page,
  title: string,
) {
  const next = page.getByRole("button", { name: "Next card" });

  for (let position = 1; position <= images.length; position += 1) {
    if ((await activeTitle(page)) === title) return;
    await next.click();
  }

  throw new Error(`Could not find the ${title} card in the shuffled deck`);
}

test("loads front-first and flips both directions", async ({ page }) => {
  await arrive(page);
  const activeCard = card(page);
  const title = await activeTitle(page);

  await expect(activeCard).toHaveAttribute("data-face", "front");
  await expect(page.getByRole("button", { name: /show card/i })).toHaveCount(0);
  await activeCard.click();
  await expect(activeCard).toHaveAttribute(
    "aria-label",
    `${title} card, back shown`,
  );
  await expect(activeCard).toHaveAttribute("data-face", "back");
  await expect(page.getByRole("heading", { name: "Components" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "How it works" }),
  ).toBeVisible();
  await activeCard.click();
  await expect(activeCard).toHaveAttribute("data-face", "front");
});

test("supports flip keys and looping directional arrow-key navigation", async ({
  page,
}) => {
  await arrive(page);
  const activeCard = card(page);
  const initialTitle = await activeTitle(page);

  await activeCard.focus();
  await page.keyboard.press("Enter");
  await expect(activeCard).toHaveAttribute("data-face", "back");
  await expect(activeCard).toBeFocused();
  await page.keyboard.press("Space");
  await expect(activeCard).toHaveAttribute("data-face", "front");
  await page.keyboard.press("ArrowLeft");
  await movedOff(page, initialTitle);
  await expect(activeCard).toBeFocused();

  await page.keyboard.press("ArrowRight");
  await settledOn(page, initialTitle);
  await expect(page.getByTestId("deck-track")).toHaveAttribute(
    "data-direction",
    "next",
  );
  await expect(
    page.getByRole("button", { name: "Previous card" }),
  ).toBeEnabled();
  await expect(page.getByRole("button", { name: "Next card" })).toBeEnabled();
});

test("navigates the shipped deck infinitely", async ({ page }) => {
  await arrive(page);
  const previous = page.getByRole("button", { name: "Previous card" });
  const next = page.getByRole("button", { name: "Next card" });

  await expect(card(page)).toBeVisible();
  const initialTitle = await activeTitle(page);

  await expect(previous).toBeEnabled();
  await expect(next).toBeEnabled();

  const seen = new Set<string>();

  for (let position = 1; position <= images.length; position += 1) {
    const title = await activeTitle(page);
    seen.add(title);

    if (position < images.length) {
      await next.click();
      await expect(next).toBeFocused();
      await movedOff(page, title);
    }
  }

  // Every card was reached exactly once, so the walk went the whole way round.
  expect(seen.size).toBe(images.length);
  await expect(next).toBeEnabled();
  await expect(previous).toBeEnabled();

  await next.click();
  await settledOn(page, initialTitle);
  await expect(next).toBeFocused();

  await previous.click();
  await movedOff(page, initialTitle);
  await expect(previous).toBeFocused();
  await expect(previous).toBeEnabled();
  await expect(next).toBeEnabled();
});

test("centers the deck and shows faded adjacent cards", async ({ page }) => {
  await arrive(page);
  await expect(card(page)).toBeVisible();

  const [cardBounds, viewportWidth] = await Promise.all([
    card(page).boundingBox(),
    page.evaluate(() => document.documentElement.clientWidth),
  ]);

  expect(cardBounds).not.toBeNull();
  expect(
    Math.abs(cardBounds!.x + cardBounds!.width / 2 - viewportWidth / 2),
  ).toBeLessThanOrEqual(1);

  for (const offset of [-1, 1]) {
    const neighbour = slot(page, offset);
    await expect(neighbour).toHaveCount(1);
    await expect(neighbour.locator(".concept-card")).toHaveAttribute(
      "aria-hidden",
      "true",
    );

    const style = await neighbour.evaluate((node) => ({
      opacity: Number(getComputedStyle(node).opacity),
      events: getComputedStyle(node).pointerEvents,
    }));
    expect(style.opacity).toBeGreaterThan(0);
    expect(style.opacity).toBeLessThan(1);
    expect(style.events).toBe("none");
  }

  // However many ranks this viewport spreads to, the one behind them is
  // mounted unpainted so an arriving card has somewhere to travel in from.
  const staged = page.locator(".deck-slot[data-staged]");
  await expect(staged).toHaveCount(2);
  for (const node of await staged.all()) {
    expect(
      await node.evaluate((slot) => Number(getComputedStyle(slot).opacity)),
    ).toBe(0);
  }
});

test("stacks a centred title above the card on a phone", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");

  await arrive(page);
  await expect(card(page)).toBeVisible();

  const title = page.getByRole("heading", { name: "DevOps TCG" });
  const [titleBounds, cardBounds, viewportWidth] = await Promise.all([
    title.boundingBox(),
    card(page).boundingBox(),
    page.evaluate(() => document.documentElement.clientWidth),
  ]);

  expect(titleBounds).not.toBeNull();
  expect(cardBounds).not.toBeNull();
  expect(
    Math.abs(titleBounds!.x + titleBounds!.width / 2 - viewportWidth / 2),
  ).toBeLessThanOrEqual(1);
  expect(cardBounds!.y).toBeGreaterThanOrEqual(
    titleBounds!.y + titleBounds!.height,
  );
});

test("spreads the deck across the width it is given", async ({
  page,
}, testInfo) => {
  await arrive(page);

  const painted = page.locator(".deck-slot:not([data-staged])");
  const viewportWidth = await page.evaluate(
    () => document.documentElement.clientWidth,
  );

  // A phone has room for the centred card and one rank; a desktop fits more,
  // and every rank it mounts has to earn its place on screen.
  await expect(painted).toHaveCount(testInfo.project.name === "mobile" ? 3 : 5);

  for (const node of await painted.all()) {
    const bounds = await node.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeLessThan(viewportWidth);
    expect(bounds!.x + bounds!.width).toBeGreaterThan(0);
  }

  // Each rank sits further out and fades further back than the one inside it.
  const ranks = await page.evaluate(() =>
    [1, 2].map((depth) => {
      const node = document.querySelector<HTMLElement>(
        `.deck-slot[data-slot="${depth}"]:not([data-staged])`,
      );

      return node === null
        ? null
        : {
            left: node.getBoundingClientRect().left,
            opacity: Number(getComputedStyle(node).opacity),
          };
    }),
  );

  expect(ranks[0]).not.toBeNull();

  if (ranks[1] !== null) {
    expect(ranks[1].left).toBeGreaterThan(ranks[0]!.left);
    expect(ranks[1].opacity).toBeLessThan(ranks[0]!.opacity);
    expect(ranks[1].opacity).toBeGreaterThan(0);
  }
});

test("leaves the same gap between every pair of adjacent cards", async ({
  page,
}) => {
  await arrive(page);
  // page.evaluate does not wait for anything, and the deck holds a
  // slot-less placeholder until its shuffle runs after mount, so the read
  // below has to be gated on the dealt deck or it can measure nothing at all.
  await expect(card(page)).toBeVisible();

  // Measured off the real layout rather than the geometry: a slot's rect grows
  // with its tilt, so the card's own edges come from its layout width times the
  // scale in its computed matrix, about the centre the rotation leaves alone.
  const edges = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".deck-slot:not([data-staged])")]
      .map((slot) => {
        const rect = slot.getBoundingClientRect();
        const [a, b] = new DOMMatrix(getComputedStyle(slot).transform)
          .toFloat32Array()
          .subarray(0, 2);
        const half = (slot.offsetWidth * Math.hypot(a, b)) / 2;
        const centre = rect.x + rect.width / 2;

        return { left: centre - half, right: centre + half };
      })
      .sort((one, other) => one.left - other.left),
  );

  expect(edges.length).toBeGreaterThanOrEqual(3);

  const gaps = edges
    .slice(1)
    .map((card, index) => card.left - edges[index].right);

  // Every card stands clear of its neighbours, by the same amount each time.
  for (const gap of gaps) {
    expect(gap).toBeGreaterThan(0);
  }

  expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(2);
});

test("shows keyboard focus on the card edge, not as a panel around it", async ({
  page,
}) => {
  await arrive(page);
  const active = card(page);
  await expect(active).toBeVisible(); // The card only exists after hydration.

  // The application header's search and toggles stand between the document
  // start and the card, and how many of them there are depends on the viewport,
  // so this walks the tab order to the card rather than pinning a count. The
  // bound leaves room for a chip or two more than the nine there are now.
  for (let stop = 0; stop < 16; stop += 1) {
    await page.keyboard.press("Tab");
    if (await active.evaluate((node) => node.matches(":focus-visible"))) break;
  }

  await expect
    .poll(() => active.evaluate((node) => node.matches(":focus-visible")))
    .toBe(true);

  const focus = await active.evaluate((node) => ({
    shadow: getComputedStyle(node).boxShadow,
  }));

  // Keyboard focus must stay visible for accessibility.
  expect(focus.shadow).toContain("rgb(103, 232, 249)");
  // But never as an opaque offset band, which reads as a panel behind the card.
  expect(focus.shadow).not.toContain("rgb(5, 7, 20)");

  const spreads = [...focus.shadow.matchAll(/(\d+)px(?=[,)]|\s*$)/g)].map(
    (match) => Number(match[1]),
  );
  expect(Math.max(...spreads)).toBeLessThanOrEqual(4);
});

test("flips against the page background with nothing bright behind the faces", async ({
  page,
}) => {
  await arrive(page);
  const active = card(page);
  await expect(active).toBeVisible();

  // Freeze the flip at its midpoint, where both faces are edge-on and whatever
  // sits behind them is fully exposed.
  await active.evaluate((node) => {
    const inner = node.querySelector<HTMLElement>(".concept-card-inner")!;
    inner.style.transition = "none";
    inner.style.transform = "rotateY(90deg)";
  });

  const behind = await page.evaluate(() => {
    const el = document.querySelector(".concept-card[data-face]")!;
    const rect = el.getBoundingClientRect();
    return document
      .elementsFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
      .map((node) => getComputedStyle(node).backgroundImage)
      .filter((image) => image !== "none");
  });

  // The foil must not be left behind the faces as a bright slab.
  expect(behind.filter((image) => image.includes("conic-gradient"))).toEqual(
    [],
  );
  // What shows through mid-flip is the dark page background itself.
  expect(behind).toHaveLength(1);
  expect(behind[0]).toContain("rgb(5, 7, 20)");

  // The foil edge still belongs to the faces, so it turns away with them.
  const rim = await active
    .locator(".card-face-front")
    .evaluate((node) => getComputedStyle(node).backgroundImage);
  expect(rim).toContain("conic-gradient");
});

test("paints only one card face at a time through the flip", async ({
  page,
}) => {
  await arrive(page);
  const active = card(page);
  await expect(active).toBeVisible();

  const painted = () =>
    active.evaluate(
      (node) =>
        [...node.querySelectorAll(".card-face-front, .card-face-back")].filter(
          (face) => getComputedStyle(face).visibility === "visible",
        ).length,
    );

  expect(await painted()).toBe(1);

  // Frozen at the half point, where the faces swap. WebKit does not
  // backface-cull a composited scrolling layer, so culling alone left the
  // turned-away face painting its mirrored text over the face in view.
  await active.evaluate((node) => {
    const inner = node.querySelector<HTMLElement>(".concept-card-inner")!;
    inner.style.transition = "none";
    inner.style.transform = "rotateY(90deg)";
  });
  expect(await painted()).toBe(1);

  await active.evaluate((node) => {
    node.querySelector<HTMLElement>(".concept-card-inner")!.style.transform =
      "rotateY(180deg)";
    node.setAttribute("data-face", "back");
  });
  await expect.poll(painted).toBe(1);
  await expect(active.getByTestId("card-back")).toBeVisible();
});

test("scrolls the card faces without drawing a scrollbar over them", async ({
  page,
}) => {
  await arrive(page);
  const face = scroller(page);
  await expect(face).toBeVisible();

  await face.evaluate((node) => {
    node.style.height = "120px";
  });

  const gutter = await face.evaluate(
    (node: HTMLElement) => node.offsetWidth - node.clientWidth,
  );

  // Forced to overflow, the face still gives up nothing but its own 2px rim on
  // each side — no gutter for a bar, so none is drawn down either edge.
  expect(gutter).toBeLessThanOrEqual(4);
});

test("keeps the card's own surface still while its content scrolls", async ({
  page,
}) => {
  await arrive(page);
  const active = card(page);
  await expect(active).toBeVisible();

  const face = active.getByTestId("card-front");

  // Forced to overflow whatever the viewport is, then scrolled to the end.
  await face.evaluate((node) => {
    node.style.height = "160px";
    node.scrollTop = node.scrollHeight;
  });
  expect(await face.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);

  const surface = await face.evaluate((node) => ({
    layers: getComputedStyle(node).backgroundImage,
    overlay: getComputedStyle(node, "::after").content,
  }));

  // Every decoration the card carries — sheen, surface, foil rim — is painted
  // by the face's own background, which stays fixed to the padding box however
  // far the content has been dragged. As an ::after overlay the sheen scrolled
  // with the text and cut its rounded bottom edge across the middle of the
  // card, which is the surface changing colour partway down a long one.
  expect(surface.layers).toContain("linear-gradient(125deg");
  expect(surface.layers).toContain("conic-gradient");
  expect(surface.overlay).toBe("none");
});

test("never parks a neighbouring card behind the centred card", async ({
  page,
}) => {
  await arrive(page);

  const centre = await slot(page, 0).boundingBox();
  expect(centre).not.toBeNull();

  for (const offset of [-1, 1]) {
    const neighbour = await slot(page, offset).boundingBox();
    expect(neighbour).not.toBeNull();

    const overlaps =
      neighbour!.x < centre!.x + centre!.width &&
      neighbour!.x + neighbour!.width > centre!.x;
    expect(overlaps, `slot ${offset} sits behind the centred card`).toBe(false);
  }
});

test("flips the centred card with Space after the pointer scrolls it", async ({
  page,
}) => {
  await arrive(page);
  const active = card(page);

  await active.hover();
  await page.mouse.wheel(0, 200);
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.tagName))
    .toBe("BODY");

  await page.keyboard.press("Space");
  await expect(active).toHaveAttribute("data-face", "back");

  await page.keyboard.press("Enter");
  await expect(active).toHaveAttribute("data-face", "front");
});

test("travels the neighbouring card into the centre without remounting it", async ({
  page,
}) => {
  await arrive(page);

  const motion = await slot(page, 1).evaluate((node) => ({
    property: getComputedStyle(node).transitionProperty,
    duration: getComputedStyle(node).transitionDuration,
  }));
  expect(motion.property).toContain("transform");
  expect(motion.duration).toContain("0.32s");

  const incoming = await slot(page, 1).elementHandle();
  const outgoing = await slot(page, 0).elementHandle();
  expect(incoming).not.toBeNull();
  expect(outgoing).not.toBeNull();

  await page.getByRole("button", { name: "Next card" }).click();
  const track = page.getByTestId("deck-track");
  await expect(track).toHaveAttribute("data-direction", "next");

  // The very element that was peeking on the right is now the centred card,
  // which is what makes the movement read as travel rather than a swap.
  await expect.poll(() => incoming!.getAttribute("data-slot")).toBe("0");
  expect(await incoming!.evaluate((node) => node.isConnected)).toBe(true);
  expect(await outgoing!.getAttribute("data-slot")).toBe("-1");

  await page.getByRole("button", { name: "Previous card" }).click();
  await expect(track).toHaveAttribute("data-direction", "previous");
  await expect.poll(() => outgoing!.getAttribute("data-slot")).toBe("0");
  expect(await incoming!.getAttribute("data-slot")).toBe("1");
});

test("loads a unique local image for every card", async ({ page }) => {
  const externalImages: string[] = [];
  page.on("request", (request) => {
    if (
      request.resourceType() === "image" &&
      new URL(request.url()).hostname !== "127.0.0.1"
    ) {
      externalImages.push(request.url());
    }
  });

  await arrive(page);
  const loadedSources = new Set<string>();

  for (let position = 1; position <= images.length; position += 1) {
    const image = card(page).locator(".card-face-front .card-thumbnail-neon");
    const source = await image.getAttribute("src");

    expect(source).not.toBeNull();
    loadedSources.add(source!);
    await expect
      .poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth))
      .toBeGreaterThan(0);

    if (position < images.length) {
      await page.getByRole("button", { name: "Next card" }).click();
    }
  }

  expect([...loadedSources].sort()).toEqual(
    images.map(([, source]) => source).sort(),
  );
  expect(externalImages).toEqual([]);
});

test("loads a unique local sketch drawing for every card", async ({ page }) => {
  const externalImages: string[] = [];
  page.on("request", (request) => {
    if (
      request.resourceType() === "image" &&
      new URL(request.url()).hostname !== "127.0.0.1"
    ) {
      externalImages.push(request.url());
    }
  });

  await arrive(page);
  await page
    .getByRole("button", { name: "Switch to the sketch theme" })
    .click();
  const loadedSources = new Set<string>();

  for (let position = 1; position <= images.length; position += 1) {
    const drawing = card(page).locator(
      ".card-face-front .card-thumbnail-sketch",
    );
    const source = await drawing.getAttribute("src");

    expect(source).not.toBeNull();
    loadedSources.add(source!);
    await expect(drawing).toBeVisible();
    await expect
      .poll(() =>
        drawing.evaluate((node: HTMLImageElement) => node.naturalWidth),
      )
      .toBeGreaterThan(0);

    if (position < images.length) {
      await page.getByRole("button", { name: "Next card" }).click();
    }
  }

  expect([...loadedSources].sort()).toEqual(
    images
      .map(([, source]) => source.replace("-thumbnail.webp", "-sketch.svg"))
      .sort(),
  );
  expect(externalImages).toEqual([]);
});

test("serves a card-themed tab icon", async ({ page }) => {
  await arrive(page);

  const href = await page
    .locator('link[rel~="icon"]')
    .first()
    .getAttribute("href");

  expect(href).not.toBeNull();

  const response = await page.request.get(
    new URL(href!, page.url()).toString(),
  );

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/svg+xml");
});

test("stands the control bar clear of the card at phone widths", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");

  for (const width of [320, 375, 390, 412]) {
    await page.setViewportSize({ width, height: 700 });
    await arrive(page);
    await expect(card(page)).toBeVisible();

    const centre = await slot(page, 0).boundingBox();
    const bar = await page.locator(".deck-toolbar").boundingBox();

    expect(centre).not.toBeNull();
    expect(bar).not.toBeNull();

    // The bar reserves its own height under the card rather than floating over
    // it, so clearance is vertical now — the arrows sit below, not beside.
    expect(
      bar!.y,
      `the bar covers the card at ${width}px`,
    ).toBeGreaterThanOrEqual(centre!.y + centre!.height - 1);

    for (const name of [
      "Previous card",
      "Shuffle",
      "Search the deck",
      "Next card",
    ]) {
      const control = await page.getByRole("button", { name }).boundingBox();

      expect(control, `${name} is missing at ${width}px`).not.toBeNull();
      expect(control!.width).toBeGreaterThanOrEqual(44);
      expect(control!.height).toBeGreaterThanOrEqual(44);
    }
  }
});

test("centres the card vertically on a phone screen", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");

  for (const [width, height] of [
    [320, 700],
    [360, 640],
    [390, 844],
    [412, 915],
  ]) {
    await page.setViewportSize({ width, height });
    await arrive(page);
    await expect(card(page)).toBeVisible();

    const bounds = await card(page).boundingBox();
    const viewportHeight = await page.evaluate(
      () => document.documentElement.clientHeight,
    );

    expect(bounds).not.toBeNull();

    const above = bounds!.y;
    const below = viewportHeight - (bounds!.y + bounds!.height);

    // The gap over the card and the gap under it are the same, so the card is
    // centred on the screen rather than merely between the header and the bar.
    expect(
      Math.abs(above - below),
      `card sits ${above} from the top and ${below} from the bottom at ${width}x${height}`,
    ).toBeLessThanOrEqual(1);
    expect(above).toBeGreaterThan(0);
  }
});

test("spaces the control bar evenly and centres it", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");

  for (const width of [320, 375, 412]) {
    await page.setViewportSize({ width, height: 700 });
    await arrive(page);
    await expect(card(page)).toBeVisible();

    const centres: number[] = [];

    for (const name of [
      /^Previous card$/,
      /^Switch to the .* theme$/,
      /^Shuffle$/,
      /^Search the deck/,
      /^Next card$/,
    ]) {
      const box = await page.getByRole("button", { name }).boundingBox();

      expect(box, `${name} is missing at ${width}px`).not.toBeNull();
      centres.push(box!.x + box!.width / 2);
    }

    const gaps = centres.slice(1).map((centre, i) => centre - centres[i]);

    // Even spacing: every gap the same, give or take a rounded pixel.
    for (const gap of gaps) {
      expect(
        Math.abs(gap - gaps[0]),
        `uneven at ${width}px`,
      ).toBeLessThanOrEqual(1);
    }

    // And the row is centred, so the middle control sits on the screen's axis.
    expect(Math.abs(centres[2] - width / 2)).toBeLessThanOrEqual(1);
  }
});

test("navigates the deck with a touch swipe", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");
  await arrive(page);
  await expect(card(page)).toBeVisible();
  const start = await activeTitle(page);

  const track = page.getByTestId("deck-track");
  const box = await track.boundingBox();
  const midY = box!.y + box!.height / 2;
  const touch = (clientX: number, clientY: number) => ({
    clientX,
    clientY,
    pointerType: "touch",
    isPrimary: true,
    bubbles: true,
  });

  await track.dispatchEvent(
    "pointerdown",
    touch(box!.x + box!.width - 40, midY),
  );
  await track.dispatchEvent("pointerup", touch(box!.x + 40, midY));
  await movedOff(page, start);

  await track.dispatchEvent("pointerdown", touch(box!.x + 40, midY));
  await track.dispatchEvent("pointerup", touch(box!.x + box!.width - 40, midY));
  await settledOn(page, start);
});

test("trails the finger while a swipe is in progress", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");
  await arrive(page);
  await expect(card(page)).toBeVisible();
  const start = await activeTitle(page);

  const track = page.getByTestId("deck-track");
  const box = await track.boundingBox();
  const midY = box!.y + box!.height / 2;
  const startX = box!.x + box!.width - 40;
  const touch = (clientX: number, clientY: number) => ({
    clientX,
    clientY,
    pointerType: "touch",
    isPrimary: true,
    bubbles: true,
  });

  const translateX = () =>
    track.evaluate((node: HTMLElement) => {
      const { transform } = getComputedStyle(node);
      return transform === "none" ? 0 : new DOMMatrix(transform).m41;
    });

  await track.dispatchEvent("pointerdown", touch(startX, midY));
  await track.dispatchEvent("pointermove", touch(startX - 90, midY));

  await expect(track).toHaveAttribute("data-dragging", "true");
  expect(await translateX()).toBeLessThanOrEqual(-80);
  // The card only commits on release, so the deck has not moved on yet.
  expect(await activeTitle(page)).toBe(start);

  await track.dispatchEvent("pointerup", touch(startX - 90, midY));

  await expect(track).not.toHaveAttribute("data-dragging", "true");
  await movedOff(page, start);
  await expect.poll(translateX).toBe(0);
});

// A real finger, unlike a synthesised pointer event, is routed by hit testing
// and touch-action: a gesture's touch-action is resolved from the touched
// element only as far as the first scrolling ancestor, so a rule further up the
// tree never reaches a touch that starts on a card face. Playwright has no
// swipe of its own, so the raw Chromium input pipeline drives this one.
const drag = async (
  page: import("@playwright/test").Page,
  from: { x: number; y: number },
  travel: { dx?: number; dy?: number },
) => {
  const { dx = 0, dy = 0 } = travel;
  const cdp = await page.context().newCDPSession(page);
  const send = (
    type: "touchStart" | "touchMove" | "touchEnd",
    progress: number,
  ) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints:
        type === "touchEnd"
          ? []
          : [{ x: from.x + dx * progress, y: from.y + dy * progress }],
    });

  await send("touchStart", 0);
  for (let step = 1; step <= 6; step += 1) {
    await send("touchMove", step / 6);
  }
  await send("touchEnd", 1);
  await cdp.detach();
};

const cardCentre = async (page: import("@playwright/test").Page) => {
  // Well inside the scrolling face rather than the margin beside it, which is
  // the part of the deck a thumb actually lands on.
  const box = await card(page).boundingBox();
  return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
};

test("swipes with a finger on the card itself", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");
  await arrive(page);
  await expect(card(page)).toBeVisible();
  const start = await activeTitle(page);

  const from = await cardCentre(page);

  await drag(page, from, { dx: -120 });
  await movedOff(page, start);

  await drag(page, from, { dx: 120 });
  await settledOn(page, start);
});

test("still scrolls the card face under a vertical finger", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");
  await arrive(page);
  await expect(card(page)).toBeVisible();
  const start = await activeTitle(page);

  const face = scroller(page);
  const from = await cardCentre(page);

  await drag(page, from, { dy: -160 });

  await expect
    .poll(() => face.evaluate((node) => node.scrollTop))
    .toBeGreaterThan(0);
  // Scrolling the face is not a swipe, so the deck stays where it was.
  expect(await activeTitle(page)).toBe(start);
});

test("keeps a vertical drag from dragging the deck sideways", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");
  await arrive(page);
  await expect(card(page)).toBeVisible();
  const start = await activeTitle(page);

  const track = page.getByTestId("deck-track");
  const box = await track.boundingBox();
  const startX = box!.x + box!.width / 2;
  const startY = box!.y + box!.height / 2;
  const touch = (clientX: number, clientY: number) => ({
    clientX,
    clientY,
    pointerType: "touch",
    isPrimary: true,
    bubbles: true,
  });

  await track.dispatchEvent("pointerdown", touch(startX, startY));
  await track.dispatchEvent("pointermove", touch(startX - 30, startY - 120));

  expect(
    await track.evaluate((node: HTMLElement) => node.style.transform),
  ).toBe("translate3d(0px, 0px, 0px)");
  await expect(track).not.toHaveAttribute("data-dragging", "true");
  expect(await activeTitle(page)).toBe(start);
});

test("does not overflow at 320 pixels", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");
  await arrive(page);
  // Gated for the same reason: the pre-shuffle placeholder is layout-stable, so
  // measuring it would pass without ever testing the deck it stands in for.
  await expect(card(page)).toBeVisible();

  const size = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));

  expect(size.content).toBeLessThanOrEqual(size.viewport);
});

test("keeps the complete deck navigation inside the viewport", async ({
  page,
}, testInfo) => {
  await arrive(page);

  const dimensions = await page.evaluate(() => ({
    viewportWidth: document.documentElement.clientWidth,
    viewportHeight: document.documentElement.clientHeight,
    pageHeight: document.documentElement.scrollHeight,
  }));

  expect(dimensions.pageHeight).toBeLessThanOrEqual(dimensions.viewportHeight);
  const activeCardBounds = await card(page).boundingBox();
  const activeContentBounds = await front(page)
    .locator("h2")
    .locator("../..")
    .boundingBox();
  expect(activeCardBounds).not.toBeNull();
  expect(activeContentBounds).not.toBeNull();

  // Narrow viewports gather the arrows into the bar under the card; only the
  // desktop layout still flanks the card with them.
  const flanksTheCard = testInfo.project.name !== "mobile";

  for (const name of ["Previous card", "Next card"]) {
    const arrow = page.getByRole("button", { name });
    await expect(arrow).toBeInViewport({ ratio: 1 });

    const bounds = await arrow.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.width).toBeGreaterThanOrEqual(44);
    expect(bounds!.height).toBeGreaterThanOrEqual(44);

    if (!flanksTheCard) {
      expect(bounds!.y).toBeGreaterThanOrEqual(
        activeCardBounds!.y + activeCardBounds!.height - 1,
      );
      continue;
    }

    if (name === "Previous card") {
      expect(bounds!.x).toBeLessThanOrEqual(16);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(
        activeContentBounds!.x,
      );
    } else {
      expect(
        dimensions.viewportWidth - (bounds!.x + bounds!.width),
      ).toBeLessThanOrEqual(16);
      expect(bounds!.x).toBeGreaterThanOrEqual(
        activeContentBounds!.x + activeContentBounds!.width,
      );
    }
  }
  await expect(page.getByRole("button", { name: /show card/i })).toHaveCount(0);
  await expect(
    page.getByText("Click the card or use Enter or Space to flip it."),
  ).toHaveCount(0);
  await expect(page.getByText("Flip for anatomy and flow")).toHaveCount(0);

  const frontLayout = await scroller(page).evaluate((node) => ({
    height: node.clientHeight,
    overflowY: getComputedStyle(node).overflowY,
  }));
  expect(frontLayout.height).toBeGreaterThan(44);
  expect(frontLayout.overflowY).toBe("auto");
});

test("keeps the Reverse Proxy card readable at 200 percent text zoom", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");
  await arrive(page);

  await navigateToCard(page, "Reverse Proxy");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });

  await expect(
    page.getByRole("heading", { name: "Reverse Proxy" }),
  ).toBeVisible();

  const activeFront = scroller(page);
  const frontScroll = await activeFront.evaluate((node) => ({
    overflowY: getComputedStyle(node).overflowY,
    scrollHeight: node.scrollHeight,
    clientHeight: node.clientHeight,
  }));
  expect(frontScroll.overflowY).toBe("auto");
  expect(frontScroll.scrollHeight).toBeGreaterThan(frontScroll.clientHeight);
  await activeFront.evaluate((node) => {
    node.scrollTop = node.scrollHeight;
  });
  await expect(activeFront.getByText("gateway", { exact: true })).toBeVisible();

  await card(page).click();
  const back = scroller(page, "card-back");
  const backScroll = await back.evaluate((node) => ({
    overflowY: getComputedStyle(node).overflowY,
    scrollHeight: node.scrollHeight,
    clientHeight: node.clientHeight,
  }));
  expect(backScroll.overflowY).toBe("auto");
  expect(backScroll.scrollHeight).toBeGreaterThan(backScroll.clientHeight);
  await back.evaluate((node) => {
    node.scrollTop = node.scrollHeight;
  });
  await expect(
    back.getByText("The response returns to the client through the proxy."),
  ).toBeVisible();

  const size = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(size.content).toBeLessThanOrEqual(size.viewport);
});

// The face is the scroll container, so its own content block has to grow with
// the text: a height-capped one spills past its padding and parks the last line
// on the card's bottom edge.
test("leaves space under the last line when a face scrolls", async ({
  page,
}) => {
  await arrive(page);
  await navigateToCard(page, "Reverse Proxy");

  const gapAtScrollEnd = async (face: "card-front" | "card-back") => {
    const node = scroller(page, face);
    const overflows = await node.evaluate(
      (element) => element.scrollHeight > element.clientHeight,
    );
    expect(overflows).toBe(true);

    return node.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
      const lowest = Array.from(element.querySelectorAll("*"))
        .filter((child) => !child.children.length && child.textContent?.trim())
        .reduce(
          (bottom, child) =>
            Math.max(bottom, child.getBoundingClientRect().bottom),
          0,
        );
      return element.getBoundingClientRect().bottom - lowest;
    });
  };

  expect(await gapAtScrollEnd("card-front")).toBeGreaterThan(16);
  await card(page).click();
  expect(await gapAtScrollEnd("card-back")).toBeGreaterThan(16);
});

// Eight to eleven cards fly past a shuffle. The page's own entrance has already
// reeled the deck to wherever it landed, so a shuffle is measured as the
// distance it travelled from there rather than as a fixed set of positions.
// Direction is checked on the track itself rather than here: a backwards reel
// of the same length could land on the same position.
const REEL_STEPS = [8, 9, 10, 11];

const positionOf = async (page: import("@playwright/test").Page) =>
  Number(await page.getByTestId("deck-track").getAttribute("data-position"));

const travelled = (from: number, to: number) =>
  (((to - from) % images.length) + images.length) % images.length;

test("shuffles the deck from a control centred under the cards", async ({
  page,
}) => {
  await arrive(page);
  // The pre-shuffle placeholder carries an inert Shuffle button of its own, and
  // dealing the deck destroys that node rather than reusing it — the control
  // moves from a lone child of the section into the fragment it shares with the
  // arrows. boundingBox waits only for an attached element, so on a machine slow
  // enough to still be holding the placeholder the locator resolves to the
  // stand-in, the deal detaches it a round trip later, and the box comes back
  // null. Gating on the dealt deck is what measures the real control.
  await expect(card(page)).toBeVisible();

  const shuffle = page.getByRole("button", { name: "Shuffle" });
  const track = page.getByTestId("deck-track");

  const [cardBounds, shuffleBounds, viewport] = await Promise.all([
    card(page).boundingBox(),
    shuffle.boundingBox(),
    page.evaluate(() => document.documentElement.clientWidth),
  ]);

  expect(cardBounds).not.toBeNull();
  expect(shuffleBounds).not.toBeNull();
  await expect(shuffle).toBeInViewport({ ratio: 1 });
  expect(shuffleBounds!.y).toBeGreaterThanOrEqual(
    cardBounds!.y + cardBounds!.height,
  );
  expect(
    Math.abs(shuffleBounds!.x + shuffleBounds!.width / 2 - viewport / 2),
  ).toBeLessThan(2);
  expect(shuffleBounds!.height).toBeGreaterThanOrEqual(44);

  const from = await positionOf(page);
  await shuffle.click();

  // The reel runs, then brakes to a stop on the card it dealt itself.
  await expect(track).toHaveAttribute("data-spinning", "true");
  await expect(track).not.toHaveAttribute("data-spinning", "true");
  expect(REEL_STEPS).toContain(travelled(from, await positionOf(page)));
  await expect(card(page)).toHaveAttribute("data-face", "front");
  await expect(slot(page, 0)).toBeVisible();

  // Nothing of the reel's own timing is left on the track for the next move.
  expect(
    await track.evaluate((node) => [
      node.style.getPropertyValue("--travel"),
      node.style.getPropertyValue("--travel-ease"),
    ]),
  ).toEqual(["", ""]);
});

test("slides the deck leftwards from the card already in hand", async ({
  page,
}) => {
  await arrive(page);

  const inHand = await slot(page, 0).getAttribute("data-testid");
  expect(inHand).not.toBeNull();

  // The rank a card travels into is the one drawn to the left of centre.
  const [centreBounds, leftRankBounds] = await Promise.all([
    slot(page, 0).boundingBox(),
    slot(page, -1).boundingBox(),
  ]);
  expect(centreBounds).not.toBeNull();
  expect(leftRankBounds!.x).toBeLessThan(centreBounds!.x);

  await page.getByRole("button", { name: "Shuffle" }).click();

  // The reel picks the deck up where it stood rather than cutting away from
  // it: the card in hand is still on stage, travelling out through the left
  // ranks, while the next card of the new order takes the centre. (Which card
  // that is comes from the deal, so it is not the neighbour that stood there.)
  // Both are read in one round trip because the reel takes its next step in
  // 80ms, and by then the card in hand is a rank further out.
  const moved = await page.evaluate((testId) => {
    const travelling = document.querySelector(`[data-testid="${testId}"]`);
    const centre = document.querySelector('.deck-slot[data-slot="0"]');

    return {
      slot: Number(travelling?.getAttribute("data-slot")),
      centre: centre?.getAttribute("data-testid") ?? null,
    };
  }, inHand!);

  expect(moved.slot).toBeLessThan(0);
  expect(moved.centre).not.toBe(inHand);
});

test("ignores a finger on the deck while the reel is running", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");
  await arrive(page);
  const track = page.getByTestId("deck-track");
  const from = await positionOf(page);

  await page.getByRole("button", { name: "Shuffle" }).click();
  await expect(track).toHaveAttribute("data-spinning", "true");

  const box = await track.boundingBox();
  expect(box).not.toBeNull();
  await page.touchscreen.tap(box!.x + 8, box!.y + box!.height / 2);

  // The reel must not trail the finger, and the tap must not turn a card.
  await expect(track).not.toHaveAttribute("data-dragging", "true");
  await expect(track).not.toHaveAttribute("data-spinning", "true");
  await expect(card(page)).toHaveAttribute("data-face", "front");
  expect(REEL_STEPS).toContain(travelled(from, await positionOf(page)));
});

test("lands the shuffle at once for reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await arrive(page);

  const track = page.getByTestId("deck-track");
  const from = await positionOf(page);
  await page.getByRole("button", { name: "Shuffle" }).click();

  // Same destination, no reel: the counter is already there.
  expect(REEL_STEPS).toContain(travelled(from, await positionOf(page)));
  await expect(track).not.toHaveAttribute("data-spinning", "true");
});

test("removes transition for reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await arrive(page);

  // The slot animates two properties, so its duration list has two entries.
  const durations = (node: Element) =>
    getComputedStyle(node)
      .transitionDuration.split(",")
      .map((duration) => duration.trim());

  await expect
    .poll(() => card(page).locator(".concept-card-inner").evaluate(durations))
    .toEqual(["0s"]);

  await page.getByRole("button", { name: "Next card" }).click();
  await expect
    .poll(() => slot(page, 0).evaluate(durations))
    .toEqual(["0s", "0s"]);

  // The faces swap at the flip's half point, which must not survive either.
  await expect
    .poll(() =>
      card(page)
        .locator(".card-face-front")
        .evaluate((node) => getComputedStyle(node).transitionDelay.trim()),
    )
    .toBe("0s");
});

// A long word cannot wrap, so on a narrow phone it is the title's size that
// keeps it inside the card's padding. The neon title uses the device's own
// font, so this measures with a wide one as well as whatever is installed here.
test("fits every title's longest word inside a narrow card", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone only");

  await arrive(page);
  await page.evaluate(() => document.fonts.ready);
  const heading = page.locator('[data-slot="0"] h2').first();

  for (const width of [320, 360, 400]) {
    await page.setViewportSize({ width, height: 700 });

    for (const font of ["", 'Verdana, "DejaVu Sans", sans-serif']) {
      const tooWide = await heading.evaluate(
        (h2, { titles, font }) => {
          const own = h2.textContent;
          h2.style.fontFamily = font;
          const wide = titles.filter((title) => {
            h2.textContent = title;
            return h2.scrollWidth > h2.clientWidth;
          });
          h2.textContent = own;
          h2.style.fontFamily = "";
          return wide;
        },
        { titles: conceptCards.map(({ title }) => title), font },
      );

      expect(tooWide, `${width}px, ${font || "own font"}`).toEqual([]);
    }
  }
});

// The back shares its heading row with a label, which steps below a title that
// needs the whole width. Neither may run out of the row.
test("fits every title and its label on the back of a narrow card", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone only");

  await arrive(page);
  await page.evaluate(() => document.fonts.ready);
  const header = page.locator('[data-slot="0"] .card-face-back header');

  for (const width of [320, 360, 400]) {
    await page.setViewportSize({ width, height: 700 });

    for (const font of ["", 'Verdana, "DejaVu Sans", sans-serif']) {
      const tooWide = await header.evaluate(
        (row, { titles, font }) => {
          const h2 = row.querySelector("h2")!;
          const own = h2.textContent;
          h2.style.fontFamily = font;
          const wide = titles.filter((title) => {
            h2.textContent = title;
            return row.scrollWidth > row.clientWidth;
          });
          h2.textContent = own;
          h2.style.fontFamily = "";
          return wide;
        },
        { titles: conceptCards.map(({ title }) => title), font },
      );

      expect(tooWide, `${width}px, ${font || "own font"}`).toEqual([]);
    }
  }
});
