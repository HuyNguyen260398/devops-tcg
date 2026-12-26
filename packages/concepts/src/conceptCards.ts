import type { ConceptCardData } from "./types";

export const conceptCards = [
  {
    id: "proxy",
    cardNumber: "#001",
    type: "NETWORK",
    title: "Proxy",
    image: {
      src: "/images/proxy-thumbnail.webp",
      alt: "Three clients sending requests into a proxy, which forwards one on to a destination server",
      sketch: {
        src: "/images/proxy-sketch.svg",
        alt: "Line drawing of a client, a proxy, and a destination server joined by arrows",
      },
    },
    definition:
      "A proxy receives a request from one system and forwards it to another on the requester’s behalf.",
    keywords: [
      "intermediary",
      "forward proxy",
      "reverse proxy",
      "routing",
      "caching",
    ],
    components: [
      { name: "Client", description: "Originates the request." },
      {
        name: "Proxy",
        description:
          "Receives traffic and applies routing, security, or caching rules.",
      },
      {
        name: "Destination server",
        description: "Processes the forwarded request and returns a response.",
      },
    ],
    howItWorks: [
      { step: 1, description: "The client sends its request to the proxy." },
      {
        step: 2,
        description:
          "The proxy evaluates the request and applies configured policies.",
      },
      {
        step: 3,
        description:
          "An allowed request is forwarded to the destination server.",
      },
      {
        step: 4,
        description: "The response returns through the proxy to the client.",
      },
    ],
  },
  {
    id: "cdn",
    cardNumber: "#002",
    type: "NETWORK",
    title: "CDN",
    image: {
      src: "/images/cdn-thumbnail.webp",
      alt: "Isometric CDN edge nodes distributing content around a globe",
      sketch: {
        src: "/images/cdn-sketch.svg",
        alt: "Line drawing of an origin server feeding edge locations set around a globe",
      },
    },
    definition:
      "A content delivery network distributes cached content across geographically dispersed edge locations so users can receive it from a nearby server.",
    keywords: ["edge location", "origin", "cache", "latency", "cache hit"],
    components: [
      { name: "Client", description: "Requests content from the CDN." },
      {
        name: "Edge location",
        description: "Serves cached content from a location near the client.",
      },
      {
        name: "Origin server",
        description: "Provides the canonical content when the edge has a miss.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description: "The client request is routed to a nearby edge location.",
      },
      {
        step: 2,
        description: "The edge checks whether the requested content is cached.",
      },
      {
        step: 3,
        description:
          "On a cache miss, the edge fetches content from the origin.",
      },
      {
        step: 4,
        description:
          "The edge caches the content and returns it to the client.",
      },
    ],
  },
  {
    id: "nginx",
    cardNumber: "#003",
    type: "PLATFORM",
    title: "NGINX",
    image: {
      src: "/images/nginx-thumbnail.webp",
      alt: "Isometric web server routing requests to application services",
      sketch: {
        src: "/images/nginx-sketch.svg",
        alt: "Line drawing of three requests entering a web server and fanning out to application services",
      },
    },
    definition:
      "NGINX is a high-performance web server that can also route, proxy, cache, and load-balance HTTP and TCP traffic.",
    keywords: [
      "web server",
      "event loop",
      "reverse proxy",
      "load balancing",
      "static files",
    ],
    components: [
      {
        name: "Configuration",
        description: "Defines listeners, virtual servers, and routing rules.",
      },
      {
        name: "Worker process",
        description: "Uses event-driven processing to handle many connections.",
      },
      {
        name: "Upstream",
        description: "Receives requests that NGINX proxies to an application.",
      },
    ],
    howItWorks: [
      { step: 1, description: "NGINX accepts an incoming connection." },
      {
        step: 2,
        description:
          "It matches the request against server and location rules.",
      },
      {
        step: 3,
        description: "It serves content locally or sends the request upstream.",
      },
      {
        step: 4,
        description: "NGINX returns the resulting response to the client.",
      },
    ],
  },
  {
    id: "reverse-proxy",
    cardNumber: "#004",
    type: "NETWORK",
    title: "Reverse Proxy",
    image: {
      src: "/images/reverse-proxy-thumbnail.webp",
      alt: "Isometric reverse proxy directing clients to backend servers",
      sketch: {
        src: "/images/reverse-proxy-sketch.svg",
        alt: "Line drawing of three clients reaching two backend servers through one reverse proxy",
      },
    },
    definition:
      "A reverse proxy receives client traffic for one or more services, then forwards each request to an appropriate backend.",
    keywords: [
      "backend",
      "routing",
      "load balancing",
      "TLS termination",
      "gateway",
    ],
    components: [
      { name: "Client", description: "Uses the public service endpoint." },
      {
        name: "Reverse proxy",
        description: "Applies policies and selects an appropriate backend.",
      },
      {
        name: "Backend service",
        description: "Processes the work forwarded by the reverse proxy.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The client sends a request to the reverse proxy endpoint.",
      },
      {
        step: 2,
        description: "The proxy evaluates routing and security policies.",
      },
      {
        step: 3,
        description:
          "A selected backend service handles the forwarded request.",
      },
      {
        step: 4,
        description: "The response returns to the client through the proxy.",
      },
    ],
  },
  {
    id: "osi-model",
    cardNumber: "#005",
    type: "NETWORK",
    title: "OSI Model",
    image: {
      src: "/images/osi-model-thumbnail.webp",
      alt: "Seven illuminated network layers in an isometric stack",
      sketch: {
        src: "/images/osi-model-sketch.svg",
        alt: "Line drawing of seven stacked network layers with an arrow running down them",
      },
    },
    definition:
      "The OSI model organizes network communication into seven conceptual layers so protocols and responsibilities can be discussed consistently.",
    keywords: ["seven layers", "encapsulation", "protocol", "packet", "frame"],
    components: [
      {
        name: "Application layers (7–5)",
        description: "Shape user-facing data and communication sessions.",
      },
      {
        name: "Transport layer (4)",
        description: "Manages end-to-end delivery between hosts.",
      },
      {
        name: "Network access layers (3–1)",
        description: "Address, frame, signal, and physically transmit data.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description: "An application creates data for another system.",
      },
      {
        step: 2,
        description: "Each descending layer adds its control information.",
      },
      {
        step: 3,
        description: "The physical layer transmits the resulting bits.",
      },
      {
        step: 4,
        description: "The receiver removes layer information in reverse order.",
      },
    ],
  },
  {
    id: "dns",
    cardNumber: "#006",
    type: "NETWORK",
    title: "DNS",
    image: {
      src: "/images/dns-thumbnail.webp",
      alt: "Isometric DNS hierarchy resolving a domain to a server",
      sketch: {
        src: "/images/dns-sketch.svg",
        alt: "Line drawing of a lookup descending a name hierarchy to an answering server",
      },
    },
    definition:
      "The Domain Name System maps human-readable domain names to records that computers use to locate and communicate with services.",
    keywords: ["resolver", "authoritative", "record", "cache", "nameserver"],
    components: [
      { name: "Stub resolver", description: "Starts the lookup for a device." },
      {
        name: "Recursive resolver",
        description: "Queries other name servers and caches their answers.",
      },
      {
        name: "Authoritative nameserver",
        description: "Returns source-of-truth records for a DNS zone.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description: "The device asks a recursive resolver for a DNS record.",
      },
      {
        step: 2,
        description:
          "The resolver uses its cache or queries the DNS hierarchy.",
      },
      {
        step: 3,
        description:
          "An authoritative nameserver returns the requested record.",
      },
      {
        step: 4,
        description:
          "The resolver caches the answer and returns it to the device.",
      },
    ],
  },
  {
    id: "ssl",
    cardNumber: "#007",
    type: "SECURITY",
    title: "SSL",
    image: {
      src: "/images/ssl-thumbnail.webp",
      alt: "Dim legacy security tunnel beside a deprecated lock",
      sketch: {
        src: "/images/ssl-sketch.svg",
        alt: "Line drawing of a padlock struck through, its tunnel broken on both sides",
      },
    },
    definition:
      "Secure Sockets Layer (SSL) is a deprecated predecessor to TLS; modern systems should disable SSL and use TLS instead.",
    keywords: [
      "legacy protocol",
      "certificate",
      "encryption",
      "handshake",
      "deprecated",
    ],
    components: [
      {
        name: "Legacy client",
        description: "Offers an obsolete SSL protocol version.",
      },
      {
        name: "Legacy server",
        description: "Selects legacy parameters when SSL remains enabled.",
      },
      {
        name: "Certificate",
        description: "Binds a server identity to a public key.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description: "Peers negotiate a legacy protocol version and cipher.",
      },
      {
        step: 2,
        description: "The legacy server presents its certificate.",
      },
      {
        step: 3,
        description: "The historical handshake derives shared session keys.",
      },
      {
        step: 4,
        description:
          "SSL encrypts records, but this obsolete protocol must be replaced by TLS.",
      },
    ],
  },
  {
    id: "tls",
    cardNumber: "#008",
    type: "SECURITY",
    title: "TLS",
    image: {
      src: "/images/tls-thumbnail.webp",
      alt: "Bright encrypted TLS tunnel joining a client and server",
      sketch: {
        src: "/images/tls-sketch.svg",
        alt: "Line drawing of a sealed pipe joining two hosts with a closed padlock at its centre",
      },
    },
    definition:
      "Transport Layer Security (TLS) is the modern protocol for authenticating servers and optionally clients while protecting data in transit with encryption and integrity checks.",
    keywords: [
      "certificate",
      "handshake",
      "encryption",
      "integrity",
      "session key",
    ],
    components: [
      { name: "Client", description: "Initiates secure negotiation." },
      {
        name: "Server certificate",
        description: "Proves the server identity to the client.",
      },
      {
        name: "Session keys",
        description: "Encrypt and authenticate application records.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description: "A ClientHello offers supported security parameters.",
      },
      {
        step: 2,
        description:
          "The server selects parameters and presents its certificate.",
      },
      {
        step: 3,
        description:
          "The client authenticates the server and both derive keys; client authentication is optional.",
      },
      {
        step: 4,
        description: "Encrypted, integrity-protected application data flows.",
      },
    ],
  },
  {
    id: "ssh",
    cardNumber: "#009",
    type: "SECURITY",
    title: "SSH",
    image: {
      src: "/images/ssh-thumbnail.webp",
      alt: "Encrypted terminal connection to a remote server",
      sketch: {
        src: "/images/ssh-sketch.svg",
        alt: "Line drawing of a terminal window joined to a remote host by a key",
      },
    },
    definition:
      "Secure Shell (SSH) provides authenticated, encrypted remote login, command execution, and tunneling over an untrusted network.",
    keywords: ["remote access", "host key", "public key", "port 22", "tunnel"],
    components: [
      { name: "SSH client", description: "Starts the remote session." },
      {
        name: "SSH daemon",
        description: "Accepts and manages connections on the remote host.",
      },
      {
        name: "Credentials",
        description: "Authenticate the server host and connecting user.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The client opens a transport connection to the SSH server.",
      },
      {
        step: 2,
        description: "Peers negotiate security and verify the server host key.",
      },
      {
        step: 3,
        description: "The user authenticates with an approved method.",
      },
      {
        step: 4,
        description:
          "An encrypted channel carries commands, files, or tunnels.",
      },
    ],
  },
  {
    id: "lambda-throttle",
    cardNumber: "#010",
    type: "COMPUTE",
    title: "Lambda Throttle",
    image: {
      src: "/images/lambda-throttle-thumbnail.webp",
      alt: "Isometric queue of Lambda invocations blocked by a concurrency wall",
      sketch: {
        src: "/images/lambda-throttle-sketch.svg",
        alt: "Line drawing of queued invocations stopped by a brick wall, with one passing above it",
      },
    },
    definition:
      "AWS Lambda throttles a function once its concurrent executions reach the available concurrency limit, rejecting further invocations with a 429 TooManyRequestsException until capacity frees up.",
    keywords: [
      "concurrency limit",
      "reserved concurrency",
      "burst limit",
      "429",
      "retry",
    ],
    components: [
      {
        name: "Invocation source",
        description:
          "Calls the function directly or through an event source such as a queue or stream.",
      },
      {
        name: "Concurrency limit",
        description:
          "Caps simultaneous executions through the account quota, reserved concurrency, and the burst rate.",
      },
      {
        name: "Throttle response",
        description:
          "Rejects invocations beyond the limit and records them in the Throttles metric.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "An invocation arrives and Lambda counts the executions already running.",
      },
      {
        step: 2,
        description:
          "Spare concurrency lets Lambda run the request in an execution environment.",
      },
      {
        step: 3,
        description:
          "With no concurrency left, Lambda throttles the invocation and returns a 429 TooManyRequestsException.",
      },
      {
        step: 4,
        description:
          "Synchronous callers retry themselves, while asynchronous and event source invocations are retried by Lambda until they succeed or expire.",
      },
    ],
  },
  {
    id: "public-ca",
    cardNumber: "#011",
    type: "SECURITY",
    title: "Public CA",
    image: {
      src: "/images/public-ca-thumbnail.webp",
      alt: "Isometric certificate authority signing a certificate that browsers around a globe already trust",
      sketch: {
        src: "/images/public-ca-sketch.svg",
        alt: "Line drawing of a root authority signing a stamped certificate accepted by browser windows",
      },
    },
    definition:
      "A public certificate authority issues certificates that browsers and operating systems already trust, so any client on the internet can verify the holder without extra configuration.",
    keywords: [
      "root program",
      "domain validation",
      "trust store",
      "chain of trust",
      "publicly trusted",
    ],
    components: [
      {
        name: "Root CA",
        description:
          "Anchors trust in browser and operating system trust stores.",
      },
      {
        name: "Intermediate CA",
        description: "Signs subscriber certificates on the root's behalf.",
      },
      {
        name: "Domain validation",
        description: "Proves the applicant controls the name being certified.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A subscriber requests a certificate for a domain it operates.",
      },
      {
        step: 2,
        description:
          "The certificate authority validates control of that domain before issuing anything.",
      },
      {
        step: 3,
        description:
          "An intermediate signs the certificate, chaining it to a trusted root.",
      },
      {
        step: 4,
        description:
          "Clients verify the chain against their own trust store, so nothing has to be configured.",
      },
    ],
  },
  {
    id: "private-ca",
    cardNumber: "#012",
    type: "SECURITY",
    title: "Private CA",
    image: {
      src: "/images/private-ca-thumbnail.webp",
      alt: "Isometric internal certificate authority issuing certificates inside a closed organization boundary",
      sketch: {
        src: "/images/private-ca-sketch.svg",
        alt: "Line drawing of a private root inside a fenced boundary signing certificates for internal services",
      },
    },
    definition:
      "A private certificate authority issues certificates for an organization's own systems, and only clients configured to trust its root will accept them.",
    keywords: [
      "internal PKI",
      "private root",
      "trust distribution",
      "mTLS",
      "service identity",
    ],
    components: [
      {
        name: "Private root",
        description:
          "Acts as the organization's own trust anchor, kept offline.",
      },
      {
        name: "Issuing CA",
        description: "Signs certificates for internal services and workloads.",
      },
      {
        name: "Trust distribution",
        description: "Installs the root in every client that must accept it.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The organization creates its own root and keeps it offline.",
      },
      {
        step: 2,
        description:
          "That root is distributed to every client and host that must trust it.",
      },
      {
        step: 3,
        description:
          "An issuing certificate authority signs certificates for internal services and workloads.",
      },
      {
        step: 4,
        description:
          "Configured clients accept those certificates, while anything outside the organization does not.",
      },
    ],
  },
  {
    id: "jwt",
    cardNumber: "#013",
    type: "SECURITY",
    title: "JWT",
    image: {
      src: "/images/jwt-thumbnail.webp",
      alt: "Isometric authorization server signing a token that a service verifies on its own",
      sketch: {
        src: "/images/jwt-sketch.svg",
        alt: "Line drawing of a three-part token between an issuer rack holding a key and a shield marked with a check",
      },
    },
    definition:
      "A JSON Web Token carries signed claims about a subject, so any service holding the issuer's key can verify the caller without calling back to the issuer.",
    keywords: ["signed claims", "issuer", "signature", "expiry", "stateless"],
    components: [
      {
        name: "Issuer",
        description:
          "Authenticates the subject and signs the token with its key.",
      },
      {
        name: "Token",
        description:
          "Carries the claims in three base64url parts, so the payload is encoded and readable, not encrypted.",
      },
      {
        name: "Verifying service",
        description:
          "Holds the issuer's key and decides whether to accept the token.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description: "The subject authenticates with the issuer.",
      },
      {
        step: 2,
        description:
          "The issuer signs a token carrying the claims and an expiry.",
      },
      {
        step: 3,
        description: "The subject presents that token with each request.",
      },
      {
        step: 4,
        description:
          "The service verifies the signature against the issuer's key and rejects an altered or expired token, with no lookup of its own.",
      },
    ],
  },
  {
    id: "aws-lambda",
    cardNumber: "#014",
    type: "COMPUTE",
    title: "AWS Lambda",
    image: {
      src: "/images/aws-lambda-thumbnail.webp",
      alt: "Isometric event source invoking a Lambda function whose execution environments scale out behind it",
      sketch: {
        src: "/images/aws-lambda-sketch.svg",
        alt: "Line drawing of an event reaching a Lambda function that returns a result, with spare execution environments stacked behind it",
      },
    },
    definition:
      "AWS Lambda runs a function in an execution environment it creates on demand for each event — no server to provision, and you pay only while the code runs.",
    keywords: [
      "serverless",
      "event source",
      "handler",
      "execution environment",
      "cold start",
    ],
    components: [
      {
        name: "Event source",
        description:
          "Delivers the event that invokes the function: a direct call, an HTTP request, or a queue, stream, or bucket notification.",
      },
      {
        name: "Function",
        description:
          "The handler plus its runtime and settings: memory, timeout, and environment variables.",
      },
      {
        name: "Execution environment",
        description:
          "The isolated sandbox that runs the handler, kept warm for a while to serve later events.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "An event arrives and Lambda looks for an idle execution environment.",
      },
      {
        step: 2,
        description:
          "With none free, it pays a cold start: provision an environment, load the package, run the init code.",
      },
      {
        step: 3,
        description:
          "The handler runs until it returns or times out, and Lambda bills the duration and memory used.",
      },
      {
        step: 4,
        description:
          "The environment is frozen for reuse, and concurrent events scale out to more environments instead of queueing.",
      },
    ],
  },
  {
    id: "aws-iam-role",
    cardNumber: "#015",
    type: "SECURITY",
    title: "AWS IAM Role",
    image: {
      src: "/images/aws-iam-role-thumbnail.webp",
      alt: "Isometric principal passing a trust gate to assume a role and collect an expiring credential set",
      sketch: {
        src: "/images/aws-iam-role-sketch.svg",
        alt: "Line drawing of a service assuming a role through a trust gate and receiving a session badge marked with a clock",
      },
    },
    definition:
      "An IAM role is an identity nobody owns or signs in as: a principal assumes it and receives temporary credentials, so access is borrowed rather than issued as a lasting secret.",
    keywords: [
      "identity",
      "trust policy",
      "AssumeRole",
      "temporary credentials",
      "STS",
    ],
    components: [
      {
        name: "Trust policy",
        description:
          "Names who may assume the role — a service, another account, or a federated identity provider.",
      },
      {
        name: "Permissions policies",
        description: "Decide what an assumed session may do once it exists.",
      },
      {
        name: "STS",
        description:
          "Mints the session’s temporary access key, secret, and token, stamped with an expiry.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A principal — an EC2 instance, a Lambda function, a user, or another account — calls AssumeRole on the role’s ARN.",
      },
      {
        step: 2,
        description:
          "IAM checks the trust policy first; if it does not name that principal, the call is refused.",
      },
      {
        step: 3,
        description:
          "STS returns temporary credentials that expire, typically after an hour.",
      },
      {
        step: 4,
        description:
          "Requests signed with them are judged against the role’s permissions and stop working when the session ends.",
      },
    ],
  },
  {
    id: "aws-iam-policy",
    cardNumber: "#016",
    type: "SECURITY",
    title: "AWS IAM Policy",
    image: {
      src: "/images/aws-iam-policy-thumbnail.webp",
      alt: "Isometric request meeting a policy document whose deny tile stands in front of its allow tile",
      sketch: {
        src: "/images/aws-iam-policy-sketch.svg",
        alt: "Line drawing of a request reaching a policy document of statements, with a deny stamp overlapping the allow beside it",
      },
    },
    definition:
      "An IAM policy is a JSON document of statements that allow or deny actions on resources, and AWS evaluates every policy that applies to a request together.",
    keywords: [
      "JSON document",
      "statement",
      "least privilege",
      "explicit deny",
      "condition",
    ],
    components: [
      {
        name: "Statement",
        description:
          "The unit AWS evaluates: an Allow or Deny effect, the actions and resources it covers, and an optional condition.",
      },
      {
        name: "Identity and resource policies",
        description:
          "One document format, attached to a user, group, or role — or to the resource itself, which can grant across accounts.",
      },
      {
        name: "Condition",
        description:
          "Keys that narrow when a statement applies, such as the source network, MFA, or a resource tag.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A signed request names a principal, an action, and a resource.",
      },
      {
        step: 2,
        description:
          "AWS gathers every policy in scope: identity, resource, permissions boundary, session, and service control policies.",
      },
      {
        step: 3,
        description:
          "An explicit deny anywhere ends evaluation, and no allow can overrule it.",
      },
      {
        step: 4,
        description:
          "Otherwise the request needs a matching allow, because the default is deny.",
      },
    ],
  },
  {
    id: "oidc",
    cardNumber: "#017",
    type: "SECURITY",
    title: "OIDC",
    image: {
      src: "/images/oidc-thumbnail.webp",
      alt: "Isometric identity provider authenticating a user and handing an application a signed identity card",
      sketch: {
        src: "/images/oidc-sketch.svg",
        alt: "Line drawing of a person reaching a provider holding a key, which issues an identity card that an application checks",
      },
    },
    definition:
      "OpenID Connect is an identity layer on OAuth 2.0: the provider authenticates the user and returns a signed ID token saying who they are, so the app never handles the password.",
    keywords: [
      "ID token",
      "identity provider",
      "relying party",
      "authorization code",
      "single sign-on",
    ],
    components: [
      {
        name: "Identity provider",
        description:
          "Authenticates the user, issues the ID token, and publishes the keys that verify it.",
      },
      {
        name: "Relying party",
        description:
          "The application that sends the user to the provider and reads the identity from the token.",
      },
      {
        name: "ID token",
        description:
          "A JWT stating who the user is — what OAuth 2.0 alone never says; an access token grants access and is not proof of identity.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The relying party redirects the browser to the provider with the openid scope.",
      },
      {
        step: 2,
        description:
          "The provider authenticates the user, and those credentials never reach the relying party.",
      },
      {
        step: 3,
        description:
          "The browser returns with a short-lived code, which the relying party exchanges for an ID token.",
      },
      {
        step: 4,
        description:
          "The relying party checks the signature, issuer, audience, and expiry before trusting the identity.",
      },
    ],
  },
  {
    id: "kafka",
    cardNumber: "#018",
    type: "PLATFORM",
    title: "Kafka",
    image: {
      src: "/images/kafka-thumbnail.webp",
      alt: "Isometric scene of a producer feeding a topic whose segmented log two consumer groups read from different cells",
      sketch: {
        src: "/images/kafka-sketch.svg",
        alt: "Line drawing of a producer appending records to a segmented log that two consumer groups read at different points",
      },
    },
    definition:
      "Apache Kafka is a distributed event streaming platform: producers append events to partitioned topics that brokers retain on disk, so many consumers can read one stream at their own pace.",
    keywords: [
      "event streaming",
      "topic",
      "partition",
      "offset",
      "consumer group",
    ],
    components: [
      {
        name: "Broker cluster",
        description:
          "Stores topics on disk and replicates every partition across brokers, so the stream outlives any one machine.",
      },
      {
        name: "Topic",
        description:
          "A named, append-only log split into partitions; reading an event does not remove it.",
      },
      {
        name: "Producers and consumer groups",
        description:
          "Producers write without knowing who reads; each consumer group tracks its own offset.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A producer sends an event, and its key picks the partition.",
      },
      {
        step: 2,
        description:
          "The broker appends it to that partition’s log and copies it to the follower replicas.",
      },
      {
        step: 3,
        description:
          "Each consumer in a group reads its assigned partitions in order and commits its offset.",
      },
      {
        step: 4,
        description:
          "The event stays until retention expires, so another group — or a rewound one — can read it again.",
      },
    ],
  },
  {
    id: "redis",
    cardNumber: "#019",
    type: "PLATFORM",
    title: "Redis",
    image: {
      src: "/images/redis-thumbnail.webp",
      alt: "Isometric scene of clients queued at a single command loop that reads a bank of memory cells, with a disk file to one side",
      sketch: {
        src: "/images/redis-sketch.svg",
        alt: "Line drawing of clients waiting at one command loop that reaches into a grid of memory cells, with a snapshot file beneath it",
      },
    },
    definition:
      "Redis is an in-memory data structure store: typed values live in RAM and are served by a single command loop, so operations take microseconds and durability is opt-in.",
    keywords: [
      "in-memory",
      "key-value",
      "data structure",
      "TTL",
      "persistence",
    ],
    components: [
      {
        name: "Keyspace",
        description:
          "One flat namespace of keys holding typed values — hashes, lists, sets, sorted sets — each able to expire via a TTL.",
      },
      {
        name: "Command loop",
        description:
          "A single thread runs one command at a time, so every command is atomic — and one slow command stalls every client.",
      },
      {
        name: "Persistence and replication",
        description:
          "RDB snapshots, the AOF log, and replicas copy the data, but memory stays the source of truth.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A client sends a command naming a key, such as setting a field on a hash.",
      },
      {
        step: 2,
        description:
          "The server runs it to completion against memory, so no client sees a half-finished change.",
      },
      {
        step: 3,
        description:
          "The reply returns in microseconds, and the write goes on to replicas and, if enabled, the AOF.",
      },
      {
        step: 4,
        description:
          "The key lives until deleted, expired, or evicted under maxmemory — and without persistence a restart comes back empty.",
      },
    ],
  },
  {
    id: "rbac",
    cardNumber: "#020",
    type: "SECURITY",
    title: "RBAC",
    image: {
      src: "/images/rbac-thumbnail.webp",
      alt: "Isometric scene of three people assigned to two role cards, whose listed permissions open a locked resource while a dashed tile beside it stays crossed out",
      sketch: {
        src: "/images/rbac-sketch.svg",
        alt: "Line drawing of three subjects joined to two role cards, the permissions listed on those cards reaching a keyhole panel that a dashed crossed-out tile sits beneath",
      },
    },
    definition:
      "Role-based access control grants permissions to roles rather than to people, then assigns roles to subjects — so a job change is a new assignment, not an edited permission list.",
    keywords: [
      "role assignment",
      "permission",
      "least privilege",
      "separation of duties",
      "role explosion",
    ],
    components: [
      {
        name: "Subject",
        description:
          "A user, group, or service account. It holds role assignments and never permissions of its own.",
      },
      {
        name: "Role",
        description:
          "A named bundle of permissions for a job, not a person; cutting roles too fine leads to role explosion.",
      },
      {
        name: "Permission",
        description:
          "One operation on one resource, only ever granted through a role.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Permissions are grouped into roles named after the jobs people actually do.",
      },
      {
        step: 2,
        description:
          "An administrator assigns roles to a subject, and that assignment is the whole grant.",
      },
      {
        step: 3,
        description:
          "A request is allowed if the union of the subject’s roles covers it. RBAC is additive: there is no deny rule to write.",
      },
      {
        step: 4,
        description:
          "Editing a role updates every holder at once. Rules that depend on the request, such as who owns a record, need attributes.",
      },
    ],
  },
  {
    id: "redis-cluster",
    cardNumber: "#021",
    type: "PLATFORM",
    title: "Redis Cluster",
    image: {
      src: "/images/redis-cluster-thumbnail.webp",
      alt: "Isometric scene of a client holding a slot map beside three shard stacks labelled with slot ranges, one request bouncing off the wrong shard onto the one that owns the slot",
      sketch: {
        src: "/images/redis-cluster-sketch.svg",
        alt: "Line drawing of a client reading a slot map, three shard stacks each marked with a slot range, and an arrow turned away from one stack towards the owner of the slot",
      },
    },
    definition:
      "Redis Cluster shards one keyspace across many primaries by hashing each key into one of 16384 slots, and clients are redirected to a slot’s owner rather than routed through a proxy.",
    keywords: ["sharding", "hash slot", "redirect", "resharding", "failover"],
    components: [
      {
        name: "Hash slot map",
        description:
          "A key’s slot is CRC16 of the key, or of its {…} hash tag, which forces related keys into the same slot.",
      },
      {
        name: "Shard",
        description:
          "A primary and its replicas own a range of slots; when a majority of primaries agree one failed, a replica is promoted.",
      },
      {
        name: "Cluster-aware client",
        description:
          "Caches the slot map and follows MOVED and ASK redirects itself, so the cluster needs no proxy in front of it.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The client hashes the key to a slot and looks up its owner in its cached map.",
      },
      {
        step: 2,
        description:
          "It sends the command straight to that owner; a node that does not own the slot will not run it.",
      },
      {
        step: 3,
        description:
          "If the slot moved, the node replies MOVED and the client refreshes its map; mid-resharding, ASK redirects one key.",
      },
      {
        step: 4,
        description:
          "A multi-key command whose keys hash to different slots is refused with CROSSSLOT — a hash tag keeps them together.",
      },
    ],
  },
  {
    id: "container",
    cardNumber: "#022",
    type: "COMPUTE",
    title: "Container",
    image: {
      src: "/images/container-thumbnail.webp",
      alt: "Isometric scene of read-only image layers stacked under one writable layer, starting a single process inside a namespace frame, with a cgroup ceiling capping how much it may take from the host kernel below",
      sketch: {
        src: "/images/container-sketch.svg",
        alt: "Line drawing of three read-only image layers beneath a dashed writable layer, a process boxed inside a namespace frame, and a limit bar above it marked with a memory ceiling",
      },
    },
    definition:
      "A container is an ordinary process on the host’s kernel with its own view of the machine and a cap on what it may consume — lighter than a VM, and a thinner boundary.",
    keywords: ["image", "namespace", "cgroup", "layer", "ephemeral"],
    components: [
      {
        name: "Image",
        description:
          "Read-only layers plus a start command. A digest names the same bytes everywhere; a tag can move.",
      },
      {
        name: "Namespaces",
        description:
          "What the process may see: its own mounts, processes, network, and users. --net=host hands the host’s network back.",
      },
      {
        name: "cgroups",
        description:
          "What the process may consume: CPU, memory, PIDs. Too much CPU slows it; too much memory gets it killed.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A build file produces the image, one layer per instruction.",
      },
      {
        step: 2,
        description:
          "The runtime pulls missing layers and adds a writable layer on top; writes are copy-on-write, so the image is untouched.",
      },
      {
        step: 3,
        description:
          "The kernel creates fresh namespaces and a cgroup and starts the command — no boot and no second kernel.",
      },
      {
        step: 4,
        description:
          "The container lives as long as PID 1. When it exits the writable layer goes too, so lasting data belongs in a volume.",
      },
    ],
  },
  {
    id: "terraform-state",
    cardNumber: "#023",
    type: "PLATFORM",
    title: "Terraform State",
    image: {
      src: "/images/terraform-state-thumbnail.webp",
      alt: "Isometric scene of a configuration document and a cloud of real objects with a locked ledger standing between them, its rows binding each resource address to the object it created, and a plan reading all three",
      sketch: {
        src: "/images/terraform-state-sketch.svg",
        alt: "Line drawing of a padlocked state ledger whose rows join a configuration block above to the real objects below, with one object drawn outside every row",
      },
    },
    definition:
      "Terraform state binds each resource address in your configuration to the real object it created, making every plan a three-way comparison: code, last-known state, and reality.",
    keywords: ["desired state", "drift", "lock", "refresh", "import"],
    components: [
      {
        name: "State file",
        description:
          "Maps each address to a real resource ID. Lose it and Terraform will create everything again. It holds secrets, so encrypt it.",
      },
      {
        name: "Backend",
        description:
          "Where state lives. The default is local — fine alone, fatal for a team — so teams share a remote backend.",
      },
      {
        name: "Lock",
        description:
          "Stops two applies writing state at once. Use force-unlock only when you are sure the other run has ended.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Refresh asks the provider what each object looks like now; the gap from state is drift.",
      },
      {
        step: 2,
        description:
          "The plan creates, updates, or destroys each resource — so deleting a block means destroy.",
      },
      {
        step: 3,
        description:
          "Apply takes the lock and writes state after each resource; fix a failed apply with another apply, never a hand-edit.",
      },
      {
        step: 4,
        description:
          "Renaming a block needs a moved block, and outside resources must be imported — both edit only the state.",
      },
    ],
  },
  {
    id: "kubernetes-pod",
    cardNumber: "#024",
    type: "K8S",
    title: "Kubernetes Pod",
    image: {
      src: "/images/kubernetes-pod-thumbnail.webp",
      alt: "Isometric scene of two containers standing inside one shared sandbox frame that carries a single network address and a volume beneath it, with a deleted pod crossed out beside the differently named pod created to replace it",
      sketch: {
        src: "/images/kubernetes-pod-sketch.svg",
        alt: "Line drawing of two containers inside one dashed pod boundary sharing a single IP label and a volume, with an arrow from a crossed-out pod to the new one that replaces it",
      },
    },
    definition:
      "A pod is the smallest unit Kubernetes schedules: one or more containers on one node in a shared sandbox, with one IP and shared volumes. It is never repaired, only replaced.",
    keywords: ["sandbox", "sidecar", "probe", "request", "ephemeral"],
    components: [
      {
        name: "Shared sandbox",
        description:
          "Containers share one network namespace and IP and reach each other on localhost, so a port is claimed pod-wide.",
      },
      {
        name: "Containers",
        description:
          "Init containers run to completion first; the pod is Ready only when every other container is.",
      },
      {
        name: "Requests and limits",
        description:
          "The scheduler places pods by request, not usage. Ask for more than any node has and the pod stays Pending.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The scheduler picks one node. The pod is never rescheduled; a crowded node deletes pods rather than moving them.",
      },
      {
        step: 2,
        description:
          "The kubelet builds the sandbox and its IP first, then starts the containers; a crashed container restarts in place.",
      },
      {
        step: 3,
        description:
          "A failing liveness probe restarts the container; a failing readiness probe removes the pod from its Service.",
      },
      {
        step: 4,
        description:
          "A deleted pod is replaced by a new one with a new name and IP. Keep data in a volume and address a Service.",
      },
    ],
  },
  {
    id: "prometheus",
    cardNumber: "#025",
    type: "PLATFORM",
    title: "Prometheus",
    image: {
      src: "/images/prometheus-thumbnail.webp",
      alt: "Isometric scene of one monitoring server reaching out to pull samples from three application targets, one of them answered by an exporter beside it, writing labelled series onto the disk under the server while a rule reads them back",
      sketch: {
        src: "/images/prometheus-sketch.svg",
        alt: "Line drawing of a server pulling on arrows that run out to three targets and back, stacking rows of labelled samples on a disk beneath it",
      },
    },
    definition:
      "Prometheus is a monitoring server that pulls: it scrapes metrics from targets on a schedule and stores each as a labelled time series. Nothing is pushed to it.",
    keywords: ["scrape", "time series", "label", "PromQL", "exporter"],
    components: [
      {
        name: "Target and exporter",
        description:
          "A target exposes its current metrics over HTTP; an exporter does it for software that cannot.",
      },
      {
        name: "Series and labels",
        description:
          "Name plus labels is a series’ identity. Change a label and it is a different series; unbounded labels exhaust memory.",
      },
      {
        name: "Rules and PromQL",
        description:
          "PromQL queries series. Recording rules precompute results; alerting rules hand firing alerts to Alertmanager.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Service discovery builds the target list, and relabelling sets each target’s labels.",
      },
      {
        step: 2,
        description:
          "Every scrape interval it sends one HTTP GET per target; a spike shorter than the interval is never recorded.",
      },
      {
        step: 3,
        description:
          "Samples go to local disk with no clustering or replication, so long history needs remote write.",
      },
      {
        step: 4,
        description:
          "A target that stops answering goes stale and its up metric drops to 0 — alert on that absence.",
      },
    ],
  },
  {
    id: "prometheus-federation",
    cardNumber: "#026",
    type: "PLATFORM",
    title: "Prometheus Federation",
    image: {
      src: "/images/prometheus-federation-thumbnail.webp",
      alt: "Isometric scene of a global monitoring server pulling from two leaf servers below it through a selector box standing on each path, the leaves each holding five rows of series while only two of them arrive in the server above",
      sketch: {
        src: "/images/prometheus-federation-sketch.svg",
        alt: "Line drawing of one server above two others, pulling from each through a small filter box, so only two of the five rows every leaf holds are drawn inside it",
      },
    },
    definition:
      "Federation is one Prometheus scraping another: a global server scrapes each leaf’s /federate endpoint and copies a chosen subset of series into its own storage.",
    keywords: [
      "/federate",
      "match[]",
      "global server",
      "honor_labels",
      "resolution",
    ],
    components: [
      {
        name: "Leaf and global server",
        description:
          "Leaves scrape targets; the global scrapes leaves. A leaf does not know the global exists, so losing it costs no detail.",
      },
      {
        name: "The /federate endpoint and match[]",
        description:
          "Returns series matching match[]; an empty selector matches nothing. Too broad and the global takes every leaf’s cardinality.",
      },
      {
        name: "honor_labels and external_labels",
        description:
          "honor_labels keeps the leaf’s own labels, and external_labels tell leaves apart so their series never collide.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Each leaf scrapes its targets, and recording rules pre-aggregate what the global will ask for.",
      },
      {
        step: 2,
        description:
          "The global requests /federate?match[]=… on its own schedule and gets the latest sample of each match.",
      },
      {
        step: 3,
        description:
          "The copy has the global’s resolution, not the leaf’s, so detail between its scrapes stays on the leaf.",
      },
      {
        step: 4,
        description:
          "The global lags by up to one scrape and is still one server; long retention and a global view need remote write.",
      },
    ],
  },
  {
    id: "aws-alb",
    cardNumber: "#027",
    type: "NETWORK",
    title: "AWS ALB",
    image: {
      src: "/images/aws-alb-thumbnail.webp",
      alt: "Isometric scene of three requests whose connections stop dead on the top edge of a load balancer, two rules inside it matching on what each request carried, and two fresh connections leaving its underside for a target group apiece, one of whose targets is crossed out",
      sketch: {
        src: "/images/aws-alb-sketch.svg",
        alt: "Line drawing of two requests ending on the edge of a load balancer that holds two rules, with two new arrows starting underneath it and running to a target group each, one target struck through",
      },
    },
    definition:
      "An Application Load Balancer works at layer 7: it terminates the client’s connection, reads the HTTP request, and routes it by what the request says.",
    keywords: [
      "layer 7",
      "listener rule",
      "target group",
      "health check",
      "X-Forwarded-For",
    ],
    components: [
      {
        name: "Listener and its rules",
        description:
          "Rules run in priority order and the first match wins; a default action answers anything unmatched.",
      },
      {
        name: "Target group and its health check",
        description:
          "Holds the targets and health-checks them; with no healthy target left in the target group, clients get a 503.",
      },
      {
        name: "Two connections, not one",
        description:
          "The target sees only the balancer; the caller’s IP travels in X-Forwarded-For, worth trusting only when the balancer set it.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The client connects and TLS is terminated at the listener, so rules can read the plain request.",
      },
      {
        step: 2,
        description:
          "Rules are checked in priority order, and the first match picks the target group.",
      },
      {
        step: 3,
        description:
          "A healthy target is chosen — round robin or least outstanding requests — and X-Forwarded-* headers are added.",
      },
      {
        step: 4,
        description:
          "The response returns the same way. A protocol it cannot parse gives rules nothing to match, and parsing adds latency.",
      },
    ],
  },
  {
    id: "aws-nlb",
    cardNumber: "#028",
    type: "NETWORK",
    title: "AWS NLB",
    image: {
      src: "/images/aws-nlb-thumbnail.webp",
      alt: "Isometric scene of three flows running straight down through a load balancer without stopping, each keeping its own colour from the sealed client above to the sealed target below, pinned by a node where it crosses, with one fixed address plate standing at each end of the balancer",
      sketch: {
        src: "/images/aws-nlb-sketch.svg",
        alt: "Line drawing of two arrows passing unbroken through a load balancer from a client to a target, each pinned by a small square where it crosses, with a fixed address block at either end of the balancer",
      },
    },
    definition:
      "A Network Load Balancer works at layer 4: it forwards TCP and UDP flows without reading them, choosing a target from addresses and ports alone, at very low latency.",
    keywords: [
      "layer 4",
      "flow hash",
      "static IP",
      "source IP preservation",
      "TCP/UDP",
    ],
    components: [
      {
        name: "A listener is a port",
        description:
          "A protocol and port with no rules: everything goes to one target group, so any content routing happens elsewhere.",
      },
      {
        name: "The flow hash",
        description:
          "Picks a target by hashing the flow’s five-tuple, so stickiness is to a flow, not to a client.",
      },
      {
        name: "Fixed addresses, real client addresses",
        description:
          "One static address per zone, optionally an Elastic IP, and targets see the client’s real source address.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A client connects to a zonal address. Nothing is terminated, so there is no handshake at the balancer.",
      },
      {
        step: 2,
        description:
          "The five-tuple is hashed once to choose a healthy target, and every later packet of the flow follows it.",
      },
      {
        step: 3,
        description:
          "Packets arrive with the client’s address intact. A failing target gets no new flows, and existing ones are drained.",
      },
      {
        step: 4,
        description:
          "No content routing, redirects, or headers — client details reach the app only through the proxy protocol.",
      },
    ],
  },
  {
    id: "aws-vpc",
    cardNumber: "#029",
    type: "NETWORK",
    title: "AWS VPC",
    image: {
      src: "/images/aws-vpc-thumbnail.webp",
      alt: "Isometric scene of one boundary holding two identical subnets that reach each other directly, each standing over its own route table, the two tables alike in every row but one \u2014 the table carrying that second row sends its traffic out through a gateway on the boundary, and the packet from the table without it is crossed out where the row would have been",
      sketch: {
        src: "/images/aws-vpc-sketch.svg",
        alt: "Line drawing of two matching subnets inside one boundary, each over a route table, one table\u2019s second row filled and leading out through a gateway on the boundary while the other\u2019s is an empty dashed slot whose path ends in a cross",
      },
    },
    definition:
      "A VPC is a private IP range in one region, cut into subnets, one per Availability Zone. Nothing about a subnet makes it public or private — its route table does.",
    keywords: [
      "CIDR block",
      "subnet",
      "route table",
      "internet gateway",
      "security group",
    ],
    components: [
      {
        name: "CIDR block and its subnets",
        description:
          "The range is fixed at creation. Each subnet is a slice of it in one zone, minus five addresses AWS reserves.",
      },
      {
        name: "Route table and what it points at",
        description:
          "The local route cannot be removed, so subnets reach each other. A 0.0.0.0/0 row to an internet gateway makes a subnet public.",
      },
      {
        name: "Security group and network ACL",
        description:
          "A security group is stateful and sits on the interface; a network ACL is stateless, sits on the subnet, and needs return rules.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Choose the CIDR, cut subnets, and launch resources; each gets an interface in one subnet.",
      },
      {
        step: 2,
        description:
          "Packets match the subnet’s route table. The local route links every subnet, so private never meant isolated.",
      },
      {
        step: 3,
        description:
          "Outside traffic needs a matching row; without one the packet is dropped for lack of a route and shows up as a timeout.",
      },
      {
        step: 4,
        description:
          "Then the filters apply: the stateful group lets replies back, the ACL needs rules for them. Other VPCs need peering.",
      },
    ],
  },
  {
    id: "aws-subnet",
    cardNumber: "#030",
    type: "NETWORK",
    title: "AWS Subnet",
    image: {
      src: "/images/aws-subnet-thumbnail.webp",
      alt: "Isometric scene of three interfaces inside one boundary, each standing over an address slot of its own \u2014 the machine in the private subnet routing across into a NAT gateway that stands inside the public subnet, whose slot is lit and whose path runs on down through the internet gateway on the boundary and out, while a second machine in that same public subnet has an empty dashed slot and its path is crossed out before it reaches the gateway",
      sketch: {
        src: "/images/aws-subnet-sketch.svg",
        alt: "Line drawing of the egress chain \u2014 a private subnet routing to a NAT gateway that stands within the public subnet and carries an address plate onward through a gateway on the boundary, beside a machine with the same route but an empty address slot whose path ends in a cross",
      },
    },
    definition:
      "A subnet has no public or private setting. “Public” means a route to an internet gateway plus public addresses on its interfaces — neither one works alone.",
    keywords: [
      "public subnet",
      "private subnet",
      "main route table",
      "NAT gateway",
      "auto-assign public IPv4",
    ],
    components: [
      {
        name: "The association you may never have made",
        description:
          "A subnet never explicitly associated uses the VPC’s main route table, so one row there can make many subnets public.",
      },
      {
        name: "Auto-assign public IPv4",
        description:
          "Grants an address, not reach: the gateway’s one-to-one NAT needs a route too, and an address alone is equally unreachable.",
      },
      {
        name: "Three ways out of a private subnet",
        description:
          "A NAT gateway (which stands in a public subnet), an egress-only gateway for IPv6, or a VPC endpoint.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A new subnet is just an address range in one zone, using its own route table or the main one.",
      },
      {
        step: 2,
        description:
          "Public needs a 0.0.0.0/0 row to an internet gateway plus a public address, which the instance’s config never mentions.",
      },
      {
        step: 3,
        description:
          "Private with egress routes to a NAT gateway; one per zone avoids cross-zone charges and zonal outages.",
      },
      {
        step: 4,
        description:
          "An interface endpoint works with no route at all. IPv6 addresses are always routable, so an egress-only gateway holds them in.",
      },
    ],
  },
  {
    id: "aws-cidr",
    cardNumber: "#031",
    type: "NETWORK",
    title: "AWS CIDR",
    image: {
      src: "/images/aws-cidr-thumbnail.webp",
      alt: "Isometric scene of one address range held inside a single heavy boundary, cut into two subnets whose rows of address slots each have five already taken and only three left lit, a smaller range standing apart to the side with a gap marked between them rather than joined on, and below both of them two ranges carrying the very same slots with the path between them crossed out",
      sketch: {
        src: "/images/aws-cidr-sketch.svg",
        alt: "Line drawing of a fixed range cut into subnets with five slots struck out of each, a separate block set beside it rather than extending its edge, and a facing range of the same numbers whose connecting path ends in a cross",
      },
    },
    definition:
      "A VPC’s CIDR block is chosen once and cannot be taken back — and AWS reserves five addresses in every subnet, so you get fewer than the prefix suggests.",
    keywords: [
      "prefix length",
      "reserved addresses",
      "secondary CIDR block",
      "overlapping ranges",
      "RFC 1918",
    ],
    components: [
      {
        name: "What the slash actually fixes",
        description:
          "The prefix counts network bits: a /24 leaves 256 addresses. With five reserved, a /28 holds eleven usable, not sixteen.",
      },
      {
        name: "Nothing here is an edit",
        description:
          "A subnet cannot be resized. Secondary CIDR blocks add room beside the first range, never instead of it.",
      },
      {
        name: "What overlap costs, and when",
        description:
          "VPCs whose ranges overlap cannot peer or share a Transit Gateway route table. Avoid 10.0.0.0/16 — everyone uses it.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Pick a range from /16 to /28. AWS reserves five addresses in every subnet.",
      },
      {
        step: 2,
        description:
          "The primary block is immutable; changing it means building a replacement and migrating to it.",
      },
      {
        step: 3,
        description:
          "The cost arrives later: a refused peering, an unroutable attachment, or an on-premises network on the same range.",
      },
      {
        step: 4,
        description:
          "IPv6 avoids it: AWS assigns a /56 and every subnet is a /64 — a range that was never yours to pick.",
      },
    ],
  },
  {
    id: "aws-route-table",
    cardNumber: "#032",
    type: "NETWORK",
    title: "AWS Route Table",
    image: {
      src: "/images/aws-route-table-thumbnail.webp",
      alt: "Isometric scene of one packet meeting a table where three rows match it at once \u2014 the narrowest row lit and carrying the packet away, the catch-all row beneath it left dark although it matches too, a third row marked as having arrived from elsewhere, and a fourth greyed out with its target gone \u2014 while off to the side a further table hangs from the gateway on the boundary rather than from any subnet",
      sketch: {
        src: "/images/aws-route-table-sketch.svg",
        alt: "Line drawing of a packet over a stack of rows of decreasing width, the narrowest one taking the arrow while the widest is passed over, one row carrying an inbound mark it was not given by hand and one struck through, with a separate small table hung from a boundary gateway alongside",
      },
    },
    definition:
      "A route table is not a list read from the top down. It is a lookup where the most specific matching row wins — and some rows you never wrote.",
    keywords: [
      "longest prefix match",
      "route priority",
      "route propagation",
      "blackhole route",
      "gateway route table",
    ],
    components: [
      {
        name: "Longest prefix wins, with two exceptions",
        description:
          "The local route wins even when a propagated route is more specific, and on a tie a static route beats a propagated one.",
      },
      {
        name: "The rows you never wrote",
        description:
          "Propagated rows follow somebody else’s BGP. Delete a target and its row turns blackhole, still matching and dropping.",
      },
      {
        name: "Tables that hang off no subnet at all",
        description:
          "A gateway route table sends ingress through inspection first. The local route is undeletable, but a narrower row beats it.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Every row is compared at once and the longest matching prefix wins; console order means nothing.",
      },
      {
        step: 2,
        description:
          "On equal prefixes static beats propagated; among propagated rows, Direct Connect beats VPN, then BGP.",
      },
      {
        step: 3,
        description:
          "A blackhole row drops traffic. It looks like a firewall but is not, so a security group audit will not find it.",
      },
      {
        step: 4,
        description:
          "A Transit Gateway has route tables of its own; a VPC row does not change them, and traffic must satisfy both.",
      },
    ],
  },
  {
    id: "aws-nat-gateway",
    cardNumber: "#033",
    type: "NETWORK",
    title: "AWS NAT Gateway",
    image: {
      src: "/images/aws-nat-gateway-thumbnail.webp",
      alt: "Isometric scene of several connections leaving through one gateway that stamps each with its own address and a port taken from a finite strip beneath it \u2014 the strip aimed at a single destination almost entirely used up while the strips beside it stand nearly empty \u2014 with a meter running on the gateway itself, and off to the side a second gateway of the same shape carrying no public address and turned inward rather than out",
      sketch: {
        src: "/images/aws-nat-gateway-sketch.svg",
        alt: "Line drawing of three machines whose connections converge on one gateway, a row of port slots under it nearly filled where they all reach for the same destination and barely touched where they do not, a counter ticking on the gateway body, and a second gateway alongside with an empty address plate whose arrow points back inwards",
      },
    },
    definition:
      "A NAT gateway is a resource billed by the hour and per gigabyte, and what limits it is not bandwidth but connections to any one destination.",
    keywords: [
      "data processing charge",
      "port allocation",
      "idle timeout",
      "private NAT gateway",
      "gateway endpoint",
    ],
    components: [
      {
        name: "Charged twice",
        description:
          "Hourly plus per gigabyte, even for S3 and DynamoDB traffic — which a free gateway endpoint takes off it entirely.",
      },
      {
        name: "It runs out of ports, not of bandwidth",
        description:
          "About 55,000 connections per unique destination. Exhaustion shows as ErrorPortAllocation; secondary IPs add more.",
      },
      {
        name: "Not a filter, not always public",
        description:
          "You cannot attach a security group — only the subnet’s network ACL. A private NAT gateway joins overlapping networks.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Routed traffic arrives, and each connection’s source is rewritten to the gateway’s address and a port.",
      },
      {
        step: 2,
        description:
          "Replies match the stored pairing and are rewritten back. Nothing inbound can start a connection.",
      },
      {
        step: 3,
        description:
          "Each pairing uses one of 55,000 ports per destination; an idle one expires after 350 seconds and gets an RST.",
      },
      {
        step: 4,
        description:
          "IPv6 uses an egress-only gateway instead. A NAT gateway is never a destination for inbound traffic.",
      },
    ],
  },
  {
    id: "aws-internet-gateway",
    cardNumber: "#034",
    type: "NETWORK",
    title: "AWS Internet Gateway",
    image: {
      src: "/images/aws-internet-gateway-thumbnail.webp",
      alt: "Isometric scene of one machine inside a boundary standing over an address plate that carries only its private address, its connection running out through a gateway attached to the boundary \u2014 the gateway holding that machine\u2019s public plate outside, lit and carrying a charge mark of its own \u2014 while a second machine in the same boundary reaches for the public address instead and has its direct path crossed out, its traffic drawn leaving the boundary and returning through the very same gateway, and a third machine\u2019s packet crossing that gateway unchanged, with no plate on either side of it",
      sketch: {
        src: "/images/aws-internet-gateway-sketch.svg",
        alt: "Line drawing of a machine whose own plate shows a private address only, its line running out through a gateway on the boundary that holds the matching public plate beyond it, a second machine whose straight path to that machine is crossed out and whose traffic loops outside the boundary and back into the same gateway instead, and a third machine whose line crosses that gateway with no plate on either side of it",
      },
    },
    definition:
      "An internet gateway filters nothing. It is a VPC attachment doing static one-to-one translation for IPv4, so an instance never sees its own public address.",
    keywords: [
      "one-to-one NAT",
      "public IPv4 charge",
      "egress-only gateway",
      "public DNS hostname",
      "VPC attachment",
    ],
    components: [
      {
        name: "The public address isn’t on the instance",
        description:
          "The OS sees only its private address; the public one is in instance metadata. Group references break over public IPs.",
      },
      {
        name: "Nothing to size or filter",
        description:
          "It takes no security group and scales itself, but public IPv4 is billed by the hour and one flow tops out near 5 Gbps.",
      },
      {
        name: "IPv6 crosses it untouched",
        description:
          "IPv6 is not translated, and an egress-only gateway blocks inbound. Rows left after a detach become blackhole routes.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Attach it to the VPC; nothing changes until a route table points at it.",
      },
      {
        step: 2,
        description:
          "The private source is rewritten to the mapped public address. The mapping is static and symmetric, so outsiders can connect in.",
      },
      {
        step: 3,
        description:
          "The public address is auto-assigned, changing on stop, or an Elastic IP you keep; both are billed hourly.",
      },
      {
        step: 4,
        description:
          "It holds no policy and makes nothing public alone. A private subnet reaches out through a NAT gateway that uses it.",
      },
    ],
  },
  {
    id: "aws-transit-gateway",
    cardNumber: "#035",
    type: "NETWORK",
    title: "AWS Transit Gateway",
    image: {
      src: "/images/aws-transit-gateway-thumbnail.webp",
      alt: "Isometric scene of one gateway standing over two route tables of its own, four attachments arriving at it \u2014 two boundaries landing in the first table, and a third boundary together with a fourth attachment that is no boundary at all landing in the second, so each pair reaches only the other half of its own pair \u2014 one packet drawn twice on its way in, once outside the gateway and again inside it, and a direct wire between two of the boundaries that bypasses the gateway altogether crossed out",
      sketch: {
        src: "/images/aws-transit-gateway-sketch.svg",
        alt: "Line drawing of three boundaries attached to one gateway that carries its own stack of route tables, two attachment lines landing in one table and the third landing in a table of its own, with a direct line drawn between two of the boundaries crossed out",
      },
    },
    definition:
      "A transit gateway is a regional router that VPCs, VPNs, and Direct Connect attach to. It has its own route tables, so a packet crossing it is matched twice.",
    keywords: [
      "attachment",
      "association and propagation",
      "transit gateway route table",
      "appliance mode",
      "non-transitive peering",
    ],
    components: [
      {
        name: "The gateway’s own route tables",
        description:
          "Each attachment is associated with one gateway table, and propagation copies its ranges into others. Both directions need rows.",
      },
      {
        name: "Segmentation by route tables",
        description:
          "It takes no security group; isolation is separate tables. Two VPCs with the same CIDR cannot both be routed across it.",
      },
      {
        name: "One interface per zone, metered",
        description:
          "Name a subnet per Availability Zone or that zone is dropped. Billed hourly and per GB; appliance mode keeps flows symmetric.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Create it and attach VPCs. New attachments land in the default route table, so a simple setup just works.",
      },
      {
        step: 2,
        description:
          "The subnet’s row sends traffic to the attachment, and at the gateway it is matched again against the associated table.",
      },
      {
        step: 3,
        description:
          "The return path is a separate decision needing its own rows in both places; a route to nothing is a blackhole.",
      },
      {
        step: 4,
        description:
          "It does no translation and holds no policy, and peering between gateways is non-transitive.",
      },
    ],
  },
  {
    id: "aws-security-group",
    cardNumber: "#036",
    type: "SECURITY",
    title: "AWS Security Group",
    image: {
      src: "/images/aws-security-group-thumbnail.webp",
      alt: "Isometric scene of two allow-lists standing side by side over one interface, the first row of each lit because both of them matched and every other row an allow as well, the slot where a deny row would sit drawn empty, dashed and crossed out — while the answer leaves the interface on a dashed path that climbs back to the arriving packet with no row of its own, carrying a single mark where the flow is remembered, and off to the side one list naming another list resolves until an address arrives in its place and the link between them is crossed out",
      sketch: {
        src: "/images/aws-security-group-sketch.svg",
        alt: "Line drawing of two rule lists standing over a single interface, the top row of each filled in and the lowest slot of the second dashed and struck through, a dotted return path looping from the interface back to the packet above through one small filled circle, and beside them a pair of linked plates whose link is crossed out where the lower plate carries an address instead",
      },
    },
    definition:
      "A security group is an allow-only, stateful filter on a network interface. Groups on one interface are unioned, so a rule only widens access.",
    keywords: [
      "stateful filter",
      "allow-only rules",
      "elastic network interface",
      "security group reference",
      "connection tracking",
    ],
    components: [
      {
        name: "Unioned on the interface",
        description:
          "Every rule in every attached group forms one union with no order, so narrowing access is always a deletion.",
      },
      {
        name: "Stateful, and what tracking is",
        description:
          "Replies to an allowed flow return automatically. A new group allows all outbound traffic and no inbound.",
      },
      {
        name: "A rule that names a group, not a range",
        description:
          "A source can be a range, a prefix list, or another group. Group references do not resolve across a Transit Gateway.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A new group has no inbound rule and allows all outbound, so nothing unsolicited arrives.",
      },
      {
        step: 2,
        description:
          "Every rule is checked together, with no first match. With no allow the packet is dropped silently: a timeout.",
      },
      {
        step: 3,
        description:
          "Replies return on the group’s memory of the flow. It judges a flow; the subnet’s ACL judges packets.",
      },
      {
        step: 4,
        description:
          "It cannot deny, so blocking one address inside an allowed range belongs on the network ACL — the next card.",
      },
    ],
  },
  {
    id: "aws-network-acl",
    cardNumber: "#037",
    type: "SECURITY",
    title: "AWS Network ACL",
    image: {
      src: "/images/aws-network-acl-thumbnail.webp",
      alt: "Isometric scene of two numbered lists standing side by side, one for each direction — a packet arriving at the first and walking down its rows until the second one lights and takes it, the rows underneath drawn faint because nothing ever reads them — while the answer leaves on a dashed path that loops around and is delivered to the top of the second list, where it is walked all the way down to the unnumbered last row, which carries a mark of its own and is crossed out",
      sketch: {
        src: "/images/aws-network-acl-sketch.svg",
        alt: "Line drawing of two stacks of numbered rows, an arrow stepping down the first stack to the row it matches and the rows below it drawn in a lighter line, and a dotted path running from the foot of that stack around to the head of the second, where a second arrow runs the whole way down to a struck-through final row",
      },
    },
    definition:
      "A network ACL is a stateless filter on the subnet: numbered allow and deny rules, judged in each direction separately — so replies need rules of their own.",
    keywords: [
      "stateless filter",
      "rule number order",
      "ephemeral port range",
      "implicit deny",
      "subnet association",
    ],
    components: [
      {
        name: "Numbered and first-match",
        description:
          "Rules 1 to 32766 run in ascending order and the first match wins. A final asterisk rule denies everything else.",
      },
      {
        name: "Stateless, and the rule on the way back",
        description:
          "Replies go to ephemeral ports, so outbound must allow 1024 to 65535 — or the connection times out.",
      },
      {
        name: "The only place a deny can be written",
        description:
          "Security groups have no deny, so blocking a single address happens here, for the whole subnet at once.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A custom ACL denies everything until rules are added; the default ACL allows all.",
      },
      {
        step: 2,
        description:
          "Each packet is checked in rule-number order, and the first match decides.",
      },
      {
        step: 3,
        description:
          "The reply is judged again by the other direction’s rules, with no memory of the request.",
      },
      {
        step: 4,
        description:
          "Traffic within the same subnet never crosses it, and DNS, DHCP, and instance metadata are exempt.",
      },
    ],
  },
  {
    id: "aws-vpc-endpoint",
    cardNumber: "#038",
    type: "NETWORK",
    title: "AWS VPC Endpoint",
    image: {
      src: "/images/aws-vpc-endpoint-thumbnail.webp",
      alt: "Isometric scene of a subnet whose table carries a local row, one lit row naming a prefix list, and an empty dashed row crossed out where the way to the internet would be — and yet two paths reach the service standing outside it, one leaving from the lit row and the other from an interface inside the subnet that no row in the table mentions at all, while the gateway that would have carried both is crossed out on its plate beside them",
      sketch: {
        src: "/images/aws-vpc-endpoint-sketch.svg",
        alt: "Line drawing of a boundary holding a machine, a table of three rows whose last is an empty dashed slot struck through, and a plate below the table carrying a single dot, with one line leaving the filled row and another leaving the dotted plate to arrive separately at a box outside the boundary, and a struck-through gateway mark standing apart from both",
      },
    },
    definition:
      "A VPC endpoint lets a private subnet with no way out reach a service. A gateway endpoint is a row in a route table; an interface endpoint is an address found by name.",
    keywords: [
      "gateway endpoint",
      "interface endpoint",
      "prefix list",
      "private DNS",
      "endpoint policy",
    ],
    components: [
      {
        name: "Gateway endpoint: a free row",
        description:
          "For S3 and DynamoDB only: a route to a prefix list, no hourly charge. Unreachable from a VPN, a peer, or a Transit Gateway.",
      },
      {
        name: "Interface endpoint: a metered address",
        description:
          "An elastic network interface in your subnets, filtered by a security group and billed hourly and per gigabyte.",
      },
      {
        name: "Private DNS is what makes it invisible",
        description:
          "Private DNS points the service’s usual name at the endpoint, so clients need no change. An endpoint policy narrows access.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The service decides the type: S3 and DynamoDB allow either, and everything else needs an interface endpoint.",
      },
      {
        step: 2,
        description:
          "A gateway endpoint adds a row naming the service’s prefix list to each chosen route table.",
      },
      {
        step: 3,
        description:
          "An interface endpoint is reached because a name resolved to it — no route was involved.",
      },
      {
        step: 4,
        description:
          "It reaches a service, not a network. Until the old route or DNS name stops being used, the NAT gateway is still metering.",
      },
    ],
  },
  {
    id: "tcp",
    cardNumber: "#039",
    type: "NETWORK",
    title: "TCP",
    image: {
      src: "/images/tcp-thumbnail.webp",
      alt: "Isometric scene of two upright plates facing each other, each holding a small tablet with a number on it, joined above by three lanes of which the first carries a number of its own — and between them, standing in open space with no machine of any kind to hold it, a row of numbered tiles: a run already lit and delivered, then one slot left dashed and empty where a number went missing, and behind that slot every later tile stacked and waiting although each has already arrived, with a bracket beneath them marking how far ahead of the answers the sender may be and a single arrow returning underneath carrying one number back",
      sketch: {
        src: "/images/tcp-sketch.svg",
        alt: "Line drawing of two upright plates facing each other, each with a small numbered tablet, joined above by three lanes of which the first is labelled with a number, a row of numbered boxes between them with one box left empty and dashed and the boxes after it stacked in a queue, a bracket beneath those boxes, and an arrow returning below carrying a single number back to the sender",
      },
    },
    definition:
      "A TCP connection is not a pipe the network holds open — it is an agreement between two ends about how to number bytes, acknowledge them, and resend what goes missing.",
    keywords: [
      "three-way handshake",
      "sequence number",
      "acknowledgement",
      "sliding window",
      "congestion control",
    ],
    components: [
      {
        name: "The handshake agrees the first number",
        description:
          "SYN, SYN-ACK, ACK trade each side’s initial sequence number. The four-tuple names the connection; TIME_WAIT guards reuse.",
      },
      {
        name: "Acknowledgements",
        description:
          "An ACK names the next byte it expects. What arrives is a byte stream: message boundaries are not kept.",
      },
      {
        name: "The window is permission to be ahead",
        description:
          "The sender may run ahead by the smaller of the receive window and its own congestion window.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "After the handshake both ends share starting numbers and a window; the routers know nothing of it.",
      },
      {
        step: 2,
        description:
          "Bytes go out numbered; the sender keeps copies until they are acknowledged, and the receiver restores order.",
      },
      {
        step: 3,
        description:
          "Three duplicate ACKs trigger fast retransmit; otherwise a timer fires. Either way the congestion window shrinks.",
      },
      {
        step: 4,
        description:
          "One lost segment stalls everything behind it (head-of-line blocking), and an idle flow needs a keepalive to survive NAT.",
      },
    ],
  },
  {
    id: "udp",
    cardNumber: "#040",
    type: "NETWORK",
    title: "UDP",
    image: {
      src: "/images/udp-thumbnail.webp",
      alt: "Isometric scene of two plates facing each other, each holding an empty dashed slot where a remembered number would sit, and between them four datagrams travelling entirely on their own with no line joining any one of them to the next — each a box carrying four small header cells and nothing else, one struck through where it was dropped, another standing in front of a second copy of itself, and the rest arriving at whatever height they arrive at; while above them, where a handshake would have been agreed, and below them, where an answer would have returned, there is nothing in either place but an empty dashed lane crossed out",
      sketch: {
        src: "/images/udp-sketch.svg",
        alt: "Line drawing of two upright plates, each with an empty dashed slot near its top, and four separate boxes between them, none joined to another, each carrying a row of four small header cells, one box crossed out and one drawn twice with its copy behind it, and above and below the row an empty dashed lane struck through where a handshake and a reply would have been",
      },
    },
    definition:
      "UDP is what is left of a transport when you remove the agreement: no connection, and nothing is remembered between datagrams. Reliability is the application’s job.",
    keywords: ["datagram", "connectionless", "port", "checksum", "QUIC"],
    components: [
      {
        name: "The header is the whole promise",
        description:
          "Eight bytes: ports, length, checksum. One send is one receive, so message boundaries survive.",
      },
      {
        name: "Nothing is remembered",
        description:
          "No ordering, no retries, no congestion control; connect() establishes nothing, and losing one fragment loses the datagram.",
      },
      {
        name: "What the absence buys, and who spends it",
        description:
          "No handshake delay, no head-of-line blocking, and multicast. DNS, voice, and QUIC are built on exactly that.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Bind a port, name a destination, and send — the first packet already carries data.",
      },
      {
        step: 2,
        description:
          "The datagram may be lost, duplicated, or reordered, and nothing reports which.",
      },
      {
        step: 3,
        description:
          "Matching replies, retry timers, and pacing are the application’s job; what it does not supply, it lacks.",
      },
      {
        step: 4,
        description:
          "QUIC is ordered and reliable on top of UDP, so the choice against #039 is where the agreement lives, not speed.",
      },
    ],
  },
  {
    id: "kubernetes-node",
    cardNumber: "#041",
    type: "K8S",
    title: "Kubernetes Node",
    image: {
      src: "/images/kubernetes-node-thumbnail.webp",
      alt: "Isometric scene of one machine plate carrying the figure it publishes about itself \u2014 a capacity bar whose far end is cut away dark and reserved, so only the lit remainder is filled by the claimed blocks stacked into it, while the needle measuring what is actually running sits low and unread beside them \u2014 a mark on the plate turning away an arriving unit that carries no matching token while one that does passes it, and off to the side a second plate whose lease card has gone dark, its units still standing upright and lit yet crossed out, with a fresh one appearing on a third plate instead",
      sketch: {
        src: "/images/kubernetes-node-sketch.svg",
        alt: "Line drawing of a machine plate with a bar whose end section is hatched off, claimed blocks filling only the open part and a low needle beside it, a struck mark on the plate rejecting one arriving unit while another carrying a token passes, and a second plate with a dashed lease card whose upright units are crossed out beside a new unit on a third plate",
      },
    },
    definition:
      "A node is a machine the cluster observes rather than owns: the kubelet reports its capacity and renews a lease. When the lease stops, nothing is repaired — its pods are recreated elsewhere.",
    keywords: ["allocatable", "kubelet", "lease", "taint", "eviction"],
    components: [
      {
        name: "Allocatable",
        description:
          "Capacity minus kube-reserved, system-reserved, and eviction headroom. Requests are a claim, not a measurement, against it.",
      },
      {
        name: "Conditions and the lease",
        description:
          "The kubelet renews a Lease. If it stops, the node goes NotReady and its pods are deleted after 300 seconds.",
      },
      {
        name: "Taints and tolerations",
        description:
          "A taint repels pods without a toleration; NoExecute also evicts running ones. A drain is a cordon plus evictions.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The kubelet registers the Node object with its capacity, addresses, and labels.",
      },
      {
        step: 2,
        description:
          "The scheduler filters nodes on allocatable, taints, and affinity, then binds the pod once.",
      },
      {
        step: 3,
        description:
          "Short on resources, the kubelet evicts BestEffort pods first — unlike #022’s cgroup kill of one container.",
      },
      {
        step: 4,
        description:
          "A departing node’s pods are recreated elsewhere. A node is a unit of failure, not a unit of identity (#024).",
      },
    ],
  },
  {
    id: "kubernetes-cluster",
    cardNumber: "#042",
    type: "K8S",
    title: "Kubernetes Cluster",
    image: {
      src: "/images/kubernetes-cluster-thumbnail.webp",
      alt: "Isometric scene of one door standing in the middle of the control plane with the store behind it reached by a single line and by nothing else — an intent arriving from outside on one arrow into that same door, and two deciding parts beside it joined to it alone, their own direct paths to the store and to each other drawn dashed and struck through — while below, three machine plates each send one line up to that door and none sideways to a neighbour, the links between them crossed out, and off to the side the same door stands dark with its machines still lit and running beneath it and the new unit arriving at it crossed out",
      sketch: {
        src: "/images/kubernetes-cluster-sketch.svg",
        alt: "Line drawing of a single door with a store behind it on one line, two parts beside the door joined only to it with their shortcut to the store and their link to each other struck through, and three machine plates below, each joined upward to that same door and each crossed out where a line to its neighbour would have been",
      },
    },
    definition:
      "A cluster is two planes and one door: the control plane decides, the nodes run, and everything talks only to the API server — a star, not a mesh.",
    keywords: ["control plane", "api server", "etcd", "scheduler", "kubelet"],
    components: [
      {
        name: "The control plane",
        description:
          "etcd holds all state and the API server is the only process that touches it; losing etcd quorum freezes the cluster.",
      },
      {
        name: "The node side",
        description:
          "The kubelet, with a CRI runtime, watches for pods carrying its nodeName and pulls the work, so it has no listening port for it.",
      },
      {
        name: "The wiring",
        description:
          "Every loop is level-triggered, rereading state rather than trusting messages, and the API server is the chokepoint.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A request passes authentication, RBAC, and admission, then lands in etcd — a record of intent, with nothing running yet.",
      },
      {
        step: 2,
        description:
          "The scheduler sees an unbound pod, scores nodes (#041), and writes the binding. It never contacts the node.",
      },
      {
        step: 3,
        description:
          "The kubelet sees its name, starts the containers in a sandbox (#024), and reports status back.",
      },
      {
        step: 4,
        description:
          "The design fails static: without the control plane, pods keep running, but nothing new is scheduled.",
      },
    ],
  },
  {
    id: "kubernetes-deployment",
    cardNumber: "#043",
    type: "K8S",
    title: "Kubernetes Deployment",
    image: {
      src: "/images/kubernetes-deployment-thumbnail.webp",
      alt: "Isometric scene of one plate above two others side by side, the left of the pair emptying as its row of units thins and the right filling as its row grows, every unit carrying the same template mark as the plate it hangs from, while the direct line from the top plate down to the units is drawn dashed and struck through \u2014 an intent arriving from outside on one arrow into that top plate, and off to the side a retired plate standing dark, its old template returning not as a reversal but as a fresh, higher-numbered plate at the front of the row",
      sketch: {
        src: "/images/kubernetes-deployment-sketch.svg",
        alt: "Line drawing of a Deployment box above two ReplicaSet boxes, the left one shrinking and the right one growing, each unit beneath them labelled with its own template hash, the Deployment\u2019s direct line to the units struck through, and an old revision returning as a new numbered one",
      },
    },
    definition:
      "A Deployment never touches a pod. It owns one ReplicaSet per template version, and a rolling update scales the new one up and the old one down.",
    keywords: [
      "replicaset",
      "rollout",
      "rolling update",
      "revision",
      "rollback",
    ],
    components: [
      {
        name: "The two objects below it",
        description:
          "A pod-template-hash label keeps each revision’s pods apart, which is why the Deployment’s selector cannot change.",
      },
      {
        name: "The rollout",
        description:
          "maxSurge and maxUnavailable bound the drift from desired replicas, and readiness (#024) paces each step.",
      },
      {
        name: "Revisions",
        description:
          "Old ReplicaSets at zero replicas are the history, and revisionHistoryLimit sets how far back an undo can go.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A new template creates a new ReplicaSet at zero replicas; nothing running is touched.",
      },
      {
        step: 2,
        description:
          "The controller scales the new set up and the old one down as the new pods become ready.",
      },
      {
        step: 3,
        description:
          "A pod that never becomes ready stalls the rollout; progressDeadlineSeconds marks it Failed but rolls nothing back.",
      },
      {
        step: 4,
        description:
          "Undo goes forwards, re-applying an old template as a new revision. Stable identity needs a StatefulSet; scaling arrives via #042.",
      },
    ],
  },
  {
    id: "aws-stateless-services",
    cardNumber: "#044",
    type: "PLATFORM",
    title: "AWS Stateless Services",
    image: {
      src: "/images/aws-stateless-services-thumbnail.webp",
      alt: "One request arriving on a single arrow into a balancing plate, which fans out to four instances marked identically to one another and holding nothing but an empty dashed shelf — three of them lit, each sending its own arrow down into one wide store below, and the fourth dark and struck through with its feed from the balancer drawn dashed, the row serving on without it — while off to the side one instance stands with a small store lodged inside it, that store struck through, a single caller tied to that one instance by a dashed cord",
      sketch: {
        src: "/images/aws-stateless-services-sketch.svg",
        alt: "Line drawing of a balancer fanning out to four identical instances standing over one wide store, each instance holding the same empty dashed shelf, one of the four drawn dashed as a place that may hold an instance or not, another with a filled store inside it struck through, and an arrow from every live instance down into the store",
      },
    },
    definition:
      "A stateless service keeps nothing between requests, so any instance can serve any caller and every instance is disposable. The state moved — into the request, or a store (#045).",
    keywords: [
      "disposable",
      "horizontal scaling",
      "session state",
      "warm start",
      "idempotency",
    ],
    components: [
      {
        name: "Where the state went",
        description:
          "Identity travels in a token (#013), and data lives in DynamoDB or S3. The service is stateless; the system is not.",
      },
      {
        name: "The disposable instance",
        description:
          "Capacity is a count, not a name. Any instance can be stopped, and the deregistration delay protects in-flight requests.",
      },
      {
        name: "The leak",
        description:
          "Nothing enforces it: Lambda sandboxes are reused, so globals and /tmp persist, and ALB stickiness pins callers.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The load balancer (#027) picks any healthy target; none is special.",
      },
      {
        step: 2,
        description:
          "The target uses the request plus fetched data, verifying tokens rather than looking up sessions (#013).",
      },
      {
        step: 3,
        description:
          "With no data on it, an instance can be removed at any time: deregister, finish in-flight requests, terminate.",
      },
      {
        step: 4,
        description:
          "Retries are safe only if the operation is idempotent, and the hard part has moved to the stateful tier (#045).",
      },
    ],
  },
  {
    id: "aws-stateful-services",
    cardNumber: "#045",
    type: "PLATFORM",
    title: "AWS Stateful Services",
    image: {
      src: "/images/aws-stateful-services-thumbnail.webp",
      alt: "Two interchangeable callers above one endpoint plate, the link from the second of them crossed out, and below it two dashed zones side by side — the left holding a store struck through, its badge travelling over the top on a dashed arrow to the lit store in the right zone, which now wears it — while the endpoint’s live arrow goes to that right store and the path it took a minute ago, to the left one, is dashed and struck out, the two stores joined by a doubled line, a stack of dated copies standing off to one side and a third store to the other behind a one-way dashed arrow marked with a clock",
      sketch: {
        src: "/images/aws-stateful-services-sketch.svg",
        alt: "Line drawing of one endpoint above two dashed zones, a solid arrow from it into the store on the right and a crossed-out one to the store on the left where it pointed before, the left store struck through and left holding an empty dashed badge slot while the right store wears the filled badge that has just travelled across to it, the two joined by a doubled line, and one dot marking the left zone against two marking the right",
      },
    },
    definition:
      "A stateful service holds data that outlives any process, so a new instance is empty. Failure is a promotion, not a replacement — the counterpart of #044.",
    keywords: [
      "durability",
      "failover",
      "replication lag",
      "partition key",
      "availability zone",
    ],
    components: [
      {
        name: "Identity that outlives the process",
        description:
          "You address a name, not a count — an RDS endpoint, a volume, a slot range (#021) — so recovery is restore or promote.",
      },
      {
        name: "Scaling that isn’t a slider",
        description:
          "A bigger primary needs a restart, read replicas add reads with lag, and only sharding adds write capacity.",
      },
      {
        name: "The blast radius",
        description:
          "An EBS volume lives in one Availability Zone. Backups bound your losses; deletion protection guards what #023 cannot rebuild.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A write must be durable before it is acknowledged, and that wait is most of the latency.",
      },
      {
        step: 2,
        description:
          "The data has a fixed location, so the floating tier above it (#044) is placed around it.",
      },
      {
        step: 3,
        description:
          "Failover promotes a standby and repoints DNS; open connections drop, so apps must reconnect and retry.",
      },
      {
        step: 4,
        description:
          "Writes scale by partition key, chosen early. A bad key makes a hot partition, and more of #044 cannot fix it.",
      },
    ],
  },
  {
    id: "kubernetes-replicaset",
    cardNumber: "#046",
    type: "K8S",
    title: "Kubernetes ReplicaSet",
    image: {
      src: "/images/kubernetes-replicaset-thumbnail.webp",
      alt: "One selector plate above a row of pods that each wear the very mark the plate wears, every one of them tied up to it by its own line \u2014 one more pod arriving from the left on a dashed arrow wearing the mark but tied to nothing yet, one leaving to the right with its mark struck out and its line to the plate dashed and crossed through, and an empty dashed slot standing open in the row where it used to be \u2014 while off to one side a template block\u2019s arrow up to the running pods is dashed and struck through, and to the other a pod already crossed out stands beside the lit one that has taken its place, both of them there at once",
      sketch: {
        src: "/images/kubernetes-replicaset-sketch.svg",
        alt: "Line drawing of a selector box above a row of pods each carrying the same mark and joined to it by a line, one pod arriving on a dashed arrow with no line of its own, one leaving with its mark struck out and its line dashed and crossed, a dashed empty slot standing in the row, a template whose arrow up to the running pods is struck through, and a crossed-out pod beside the one that replaced it",
      },
    },
    definition:
      "A ReplicaSet keeps no list of its pods: each pass it counts whatever matches its selector and fixes the difference. Deletes cascade through an ownerReference on each pod.",
    keywords: [
      "selector",
      "reconcile",
      "adoption",
      "owner reference",
      "orphan",
    ],
    components: [
      {
        name: "A selector, not a list",
        description:
          "Matching pods with no controller are adopted. The selector is immutable, as a Deployment’s is (#043).",
      },
      {
        name: "ownerReferences",
        description:
          "The garbage collector deletes pods whose owner is gone; --cascade=orphan leaves them. Avoid overlapping selectors.",
      },
      {
        name: "Which pod goes",
        description:
          "Scale-down removes the cheapest pods first — unscheduled, not ready, youngest — and pod-deletion-cost lets apps vote.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A replica count arrives through the API server (#042) and the controller lists matching pods; nothing is carried over.",
      },
      {
        step: 2,
        description:
          "It creates or deletes the difference, and at zero it idles, like a Deployment’s old revisions (#043).",
      },
      {
        step: 3,
        description:
          "A pod relabelled off the selector is released and replaced, so it stays running for debugging.",
      },
      {
        step: 4,
        description:
          "Template edits touch no running pod — there is no rollout. Pods with a deletionTimestamp stop counting (#024).",
      },
    ],
  },
  {
    id: "saml",
    cardNumber: "#047",
    type: "SECURITY",
    title: "SAML",
    image: {
      src: "/images/saml-thumbnail.webp",
      alt: "An identity provider on the left and an application on the right, joined over the top by a dashed line through the one certificate they swapped before anyone logged in, with the user’s browser standing between them carrying a sealed XML assertion across on two solid arrows — while off to one side a clock marks the minutes the assertion is good for, and to the other a forged assertion lies struck through with the genuine seal pulled out beside it",
      sketch: {
        src: "/images/saml-sketch.svg",
        alt: "Line drawing of a provider box and an application box joined by a dashed line through a certificate, a browser window between them holding a document marked with angle brackets and a seal, arrows running from the provider through the browser to the application, a small clock, and a crossed-out document with its seal lying apart",
      },
    },
    definition:
      "SAML is browser single sign-on built from signed XML: the identity provider’s assertion reaches the app through the user’s browser, trusted via a certificate imported beforehand.",
    keywords: [
      "assertion",
      "identity provider",
      "service provider",
      "metadata",
      "single sign-on",
      "XML signature",
    ],
    components: [
      {
        name: "Metadata",
        description:
          "Each side imports the other’s entityID, endpoints, and certificate. When a provider rotates its key, logins break — unlike #017.",
      },
      {
        name: "Assertion",
        description:
          "Signed XML naming the user, bounded by NotOnOrAfter and an AudienceRestriction; unlike a JWT (#013), it crosses the browser.",
      },
      {
        name: "Bindings",
        description:
          "HTTP-Redirect carries the request and HTTP-POST the response; Artifact uses a back channel. RelayState returns the user.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The app redirects the browser to the provider with an AuthnRequest and remembers its ID.",
      },
      {
        step: 2,
        description:
          "The provider authenticates the user, and the credentials never reach the app (as with #017).",
      },
      {
        step: 3,
        description:
          "The browser posts the signed response to the app. It is the only courier, so trust rests on the signature.",
      },
      {
        step: 4,
        description:
          "The app checks the signature on the element it reads (signature wrapping), then the audience, time, and InResponseTo.",
      },
    ],
  },
  {
    id: "grpc",
    cardNumber: "#048",
    type: "NETWORK",
    title: "gRPC",
    image: {
      src: "/images/grpc-thumbnail.webp",
      alt: "A client holding a generated function stub on the left and a server on the right, joined over the top by a dashed line through the one .proto contract both were generated from, with a single glowing connection between them carrying three streams of binary frames at once — one call and its reply, a run of replies streaming back, and frames flowing both ways — and a status check hanging below it, while off to one side a clock marks the deadline the client set, and to the other a browser window lies struck through",
      sketch: {
        src: "/images/grpc-sketch.svg",
        alt: "Line drawing of a client box marked f() and a server box joined by a dashed line through a document marked with angle brackets, a single highlighted pipe between them holding three rows of small frames with arrows in both directions, a ticked box hanging below the pipe, a small clock, and a crossed-out browser window",
      },
    },
    definition:
      "gRPC makes a remote call look local: both ends are generated from one .proto contract and multiplexed over HTTP/2.",
    keywords: [
      "remote procedure call",
      "protobuf",
      "protocol buffers",
      "HTTP/2",
      "streaming",
      "deadline",
    ],
    components: [
      {
        name: "Proto contract",
        description:
          "A .proto file declares services, methods, and messages. Field numbers, not names, go on the wire, so never reuse one.",
      },
      {
        name: "HTTP/2 channel",
        description:
          "One long-lived connection carries every call as its own stream, so an L4 balancer (#028) pins all of them to one backend.",
      },
      {
        name: "Four call shapes",
        description:
          "Unary, server streaming, client streaming, and bidirectional: each is one stream of length-prefixed messages.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The client calls a method on its generated stub, as if it were local.",
      },
      {
        step: 2,
        description:
          "The stub opens a stream on the shared connection, usually over TLS (#008), sending the method path and a grpc-timeout header.",
      },
      {
        step: 3,
        description:
          "The server runs the handler it implemented and streams replies back.",
      },
      {
        step: 4,
        description:
          "Trailers end the call with grpc-status, so HTTP 200 can still be a failure. Browsers cannot read trailers, hence gRPC-Web.",
      },
    ],
  },
  {
    id: "sso",
    cardNumber: "#049",
    type: "SECURITY",
    title: "SSO",
    image: {
      src: "/images/sso-thumbnail.webp",
      alt: "An identity provider at the top holding the one session cookie it set, with three application windows in a row beneath it, each joined to it by a line ending in a tick — the first marked with the single password prompt the user answered, the other two let straight in — while off to one side the user holds one key, and to the other a stack of separate passwords lies struck through",
      sketch: {
        src: "/images/sso-sketch.svg",
        alt: "Line drawing of a provider box holding a key and a cookie, three small application windows beneath it joined to it by lines, the first with a password field and the other two with ticks, a person with one key, and a crossed-out stack of password cards",
      },
    },
    definition:
      "Single sign-on lets one login open many apps: each app sends the user to one identity provider, which finds its own session and vouches for them without asking again.",
    keywords: [
      "single sign-on",
      "identity provider",
      "session",
      "federation",
      "single logout",
      "MFA",
    ],
    components: [
      {
        name: "Provider session",
        description:
          "A cookie on the provider’s own domain, not the app’s. It is what the second app finds, so the password is asked once.",
      },
      {
        name: "Federation protocol",
        description:
          "SAML (#047) or OIDC (#017) carries the signed proof to each app. SSO is the pattern; they are the wire format.",
      },
      {
        name: "App sessions",
        description:
          "Each app sets its own cookie once the proof checks out, so logging out of one app leaves the rest signed in.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The user opens app A, which has no session, so it redirects the browser to the identity provider.",
      },
      {
        step: 2,
        description:
          "The provider asks for the password and MFA once, sets its own session, and sends A a signed assertion.",
      },
      {
        step: 3,
        description:
          "The user opens app B. It redirects too, but the provider finds its session and answers at once, with no prompt.",
      },
      {
        step: 4,
        description:
          "Disabling the account at the provider stops new logins everywhere, but each app session lives until it expires.",
      },
    ],
  },
  {
    id: "high-availability",
    cardNumber: "#050",
    type: "RELIABILITY",
    title: "High Availability",
    image: {
      src: "/images/high-availability-thumbnail.webp",
      alt: "A load balancer sending requests down to two Availability Zones: the server in the left zone has failed and its line is broken, so every request now flows to the healthy server in the right zone, which carries a tick, while a clock to one side marks the few seconds the switch took and a row of nines to the other marks the uptime kept",
      sketch: {
        src: "/images/high-availability-sketch.svg",
        alt: "Line drawing of a load balancer box over two dashed zones, the left holding a crossed-out server on a broken line, the right holding a ticked server on a solid arrow, with a small clock marking the short gap and a steady pulse line beneath",
      },
    },
    definition:
      "High availability keeps a system up with minimal downtime, measured as uptime: four nines, 99.99%, allows about 53 minutes a year. A brief failover is expected.",
    keywords: [
      "uptime",
      "Multi-AZ",
      "failover",
      "nines",
      "health check",
      "Auto Scaling",
    ],
    components: [
      {
        name: "Uptime target",
        description:
          "The share of time the system works. Each extra nine cuts the allowed downtime to a tenth, and costs more to reach.",
      },
      {
        name: "Multi-AZ",
        description:
          "Copies run in separate Availability Zones, so losing one leaves the rest serving. An ALB (#027) spreads requests across them.",
      },
      {
        name: "Failover",
        description:
          "Traffic moves to a healthy copy. An RDS Multi-AZ instance promotes its synchronous standby, typically in 60–120 seconds.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Run at least two copies of each part in different Availability Zones, with room for the survivors to carry the load.",
      },
      {
        step: 2,
        description:
          "Health checks watch every copy. The load balancer stops sending requests to one that fails.",
      },
      {
        step: 3,
        description:
          "A stateful part fails over: RDS points its DNS name at the standby, and clients must reconnect.",
      },
      {
        step: 4,
        description:
          "An Auto Scaling group launches a replacement. That short gap is what separates this from fault tolerance.",
      },
    ],
  },
  {
    id: "fault-tolerance",
    cardNumber: "#051",
    type: "RELIABILITY",
    title: "Fault Tolerance",
    image: {
      src: "/images/fault-tolerance-thumbnail.webp",
      alt: "A writer at the top sending one write down to six storage disks, two in each of three Availability Zones: the two disks in the middle zone are struck out, the other four have each acknowledged it with a tick, and the six lamps in the row below show four lit, enough for the write to succeed, while the user to one side sees an unbroken steady line",
      sketch: {
        src: "/images/fault-tolerance-sketch.svg",
        alt: "Line drawing of one box sending arrows to three dashed zones of two disks each, the middle pair crossed out and the outer four ticked, over a row of six lamps with four filled in",
      },
    },
    definition:
      "Fault tolerance keeps a system working correctly while a part of it is broken, with no visible interruption. It asks more than high availability (#050), which allows a short failover.",
    keywords: [
      "no interruption",
      "replication",
      "quorum",
      "S3",
      "DynamoDB",
      "Aurora",
    ],
    components: [
      {
        name: "Working spares",
        description:
          "Enough copies are already working that losing one changes nothing. There is no standby to wake and no gap to wait out.",
      },
      {
        name: "Quorum",
        description:
          "A write succeeds once most copies have it, so a slow or dead copy cannot block it or lose acknowledged data.",
      },
      {
        name: "Managed examples",
        description:
          "S3 Standard spans at least three AZs, DynamoDB replicates across three, and Aurora storage keeps six copies in three.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Aurora sends each write to six storage nodes, two in each of three Availability Zones.",
      },
      {
        step: 2,
        description:
          "Four acknowledgements complete the write, so losing a whole zone still leaves enough copies to keep writing.",
      },
      {
        step: 3,
        description:
          "The storage rebuilds the lost copies from the healthy ones while reads and writes carry on.",
      },
      {
        step: 4,
        description:
          "Only that layer is covered: if Aurora’s writer instance fails, it still fails over, with a brief interruption.",
      },
    ],
  },
  {
    id: "redundancy",
    cardNumber: "#052",
    type: "RELIABILITY",
    title: "Redundancy",
    image: {
      src: "/images/redundancy-thumbnail.webp",
      alt: "A request arriving at the top and splitting between two identical servers side by side, the left one broken and dark, the right one carrying the whole load down to the answer below; both are plugged into one shared power socket, ringed as a warning, while off to one side a lone server with no twin stands struck through",
      sketch: {
        src: "/images/redundancy-sketch.svg",
        alt: "Line drawing of a request splitting to twin server boxes, one crossed out and one ticked, joining again at a result box, with both servers' cables running to a single circled socket",
      },
    },
    definition:
      "Redundancy means running duplicates of a part, so no single failure stops the system. Ask of every part: if this one thing dies, what breaks?",
    keywords: [
      "single point of failure",
      "SPOF",
      "active-active",
      "active-passive",
      "N+1",
      "shared dependency",
    ],
    components: [
      {
        name: "Single point of failure",
        description:
          "Any part with no duplicate that everything relies on: one NAT gateway (#033), one database, one person with the password.",
      },
      {
        name: "Active-active",
        description:
          "Every copy takes traffic, so the spares are proven all day. Each needs headroom to absorb a lost neighbour’s share.",
      },
      {
        name: "Active-passive",
        description:
          "A standby waits for the primary to fail. It is simpler for stateful parts, but an untested standby may not start.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Trace a request from DNS (#006) to the database and mark every part that has only one copy.",
      },
      {
        step: 2,
        description:
          "Duplicate the marked parts, starting with those whose failure would stop the most.",
      },
      {
        step: 3,
        description:
          "Check what the copies share. Two servers in one zone, or behind one config push, share a dependency and fail together.",
      },
      {
        step: 4,
        description:
          "Switch a copy off on purpose. Redundancy counts only once the system has run without it.",
      },
    ],
  },
  {
    id: "disaster-recovery",
    cardNumber: "#053",
    type: "RELIABILITY",
    title: "Disaster Recovery",
    image: {
      src: "/images/disaster-recovery-thumbnail.webp",
      alt: "A region on the left split by a crack, with a path leading to a second region on the right that is taking over; beneath them four steps climb from left to right, the first holding a backup disk, the second a small pilot flame, the third one running server and the last a full stack, each step costing more and recovering sooner",
      sketch: {
        src: "/images/disaster-recovery-sketch.svg",
        alt: "Line drawing of a cracked region box with an arrow to a second, ticked region, above a staircase of four rising steps holding a disk, a small flame, one server and a stack of three servers",
      },
    },
    definition:
      "Disaster recovery restores a system after a large failure, such as a lost region or corrupted data. Four strategies trade cost against how fast you are back.",
    keywords: [
      "backup and restore",
      "pilot light",
      "warm standby",
      "active/active",
      "region outage",
      "restore test",
    ],
    components: [
      {
        name: "Backup & Restore",
        description:
          "The cheapest and slowest. Data is backed up to another region, and everything else is rebuilt from code when needed.",
      },
      {
        name: "Pilot Light, then Warm Standby",
        description:
          "Both keep live data in a second region. A pilot light must be switched on first; a warm standby serves at once, but small.",
      },
      {
        name: "Multi-site Active/Active",
        description:
          "Every region serves users all the time. It is the fastest to recover and the most costly and complex to run.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Agree how long you can be down and how much data you can lose, then pick the cheapest strategy that meets both.",
      },
      {
        step: 2,
        description:
          "Copy data to the second region, and keep point-in-time backups too: replication copies corruption just as faithfully.",
      },
      {
        step: 3,
        description:
          "When disaster strikes, bring the second region up to full scale and move traffic to it, usually through DNS (#006).",
      },
      {
        step: 4,
        description:
          "Run a restore test. A backup nobody has restored and a failover nobody has run are hopes, not plans.",
      },
    ],
  },
  {
    id: "rto-rpo",
    cardNumber: "#054",
    type: "RELIABILITY",
    title: "RTO / RPO",
    image: {
      src: "/images/rto-rpo-thumbnail.webp",
      alt: "A timeline with a lightning strike at its centre: an arrow runs backwards from the strike to the last saved disk, under a blue dial measuring how much work is lost, and another runs forwards from it to a server that is back up, under a gold dial measuring how long the wait was",
      sketch: {
        src: "/images/rto-rpo-sketch.svg",
        alt: "Line drawing of a timeline struck by lightning in the middle, with an arrow back to a disk beneath one clock and an arrow forward to a ticked server beneath another clock",
      },
    },
    definition:
      "Recovery Time Objective is how long you can be down. Recovery Point Objective is how much data you can lose, measured in time. Together they drive every recovery decision.",
    keywords: [
      "RTO",
      "RPO",
      "downtime",
      "data loss",
      "backup interval",
      "recovery drill",
    ],
    components: [
      {
        name: "RTO",
        description:
          "Looks forward from the failure: the longest acceptable wait until service is back. Automation and standby capacity shorten it.",
      },
      {
        name: "RPO",
        description:
          "Looks back from the failure: the oldest acceptable last good copy. More frequent backups, or replication, shorten it.",
      },
      {
        name: "The price of zero",
        description:
          "Getting both near zero means running a second live site. Set the numbers per workload, by what an outage costs.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Ask the business, not only the engineers, what an hour of downtime and an hour of lost data would each cost.",
      },
      {
        step: 2,
        description:
          "Turn the RPO into a schedule: with backups every 24 hours, you can lose up to 24 hours of work.",
      },
      {
        step: 3,
        description:
          "Turn the RTO into a strategy (#053): hours may allow Backup & Restore; minutes need a Warm Standby.",
      },
      {
        step: 4,
        description:
          "Measure both in a drill. Time spent noticing the failure and deciding to act counts against the RTO too.",
      },
    ],
  },
  {
    id: "graceful-degradation",
    cardNumber: "#055",
    type: "RELIABILITY",
    title: "Graceful Degradation",
    image: {
      src: "/images/graceful-degradation-thumbnail.webp",
      alt: "A web page that is still open for business: its main panel and checkout button are lit and ticked, while one side panel shows only a dashed placeholder kept from the cache; below, a healthy service feeds the main panel, and the switch on the line to a second, broken service has been opened so the page no longer waits for it",
      sketch: {
        src: "/images/graceful-degradation-sketch.svg",
        alt: "Line drawing of a browser window with a ticked main panel and button and a dashed side panel, joined by a solid line to a working service and by an open switch to a crossed-out one",
      },
    },
    definition:
      "Graceful degradation keeps the core of a system serving when a part fails: users get a reduced experience instead of an error page.",
    keywords: [
      "fallback",
      "circuit breaker",
      "timeout",
      "cached data",
      "load shedding",
      "feature flag",
    ],
    components: [
      {
        name: "Timeout",
        description:
          "A slow dependency can hurt more than a dead one: each waiting call holds a thread until the caller runs out too.",
      },
      {
        name: "Circuit breaker",
        description:
          "After repeated failures it stops calling the dependency for a while, then lets a trial request through to test it.",
      },
      {
        name: "Fallback",
        description:
          "What the user gets instead: cached data, a default list or a hidden panel. It must not rely on what just failed.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Sort the features: what must work, such as checkout, and what may go missing, such as recommendations.",
      },
      {
        step: 2,
        description:
          "The recommendations service stops answering. The call times out fast instead of holding up the page.",
      },
      {
        step: 3,
        description:
          "The breaker opens, and the page shows suggestions cached in Redis (#019), or none. Checkout never notices.",
      },
      {
        step: 4,
        description:
          "Alert on it. A fallback that works quietly can hide a broken service for weeks.",
      },
    ],
  },
  {
    id: "self-healing",
    cardNumber: "#056",
    type: "RELIABILITY",
    title: "Self-Healing",
    image: {
      src: "/images/self-healing-thumbnail.webp",
      alt: "Three server slots inside a loop of two arrows: the first and last servers are healthy, the one in the middle has failed its check and been thrown out below, crossed and dashed, and a new one marked with a plus is sliding into the gap, while to one side a tally counts how many times this has happened",
      sketch: {
        src: "/images/self-healing-sketch.svg",
        alt: "Line drawing of a looping pair of arrows around three server slots, the outer two ticked and the middle one filled by a new server with a plus, and a crossed-out dashed server dropped below",
      },
    },
    definition:
      "A self-healing system detects a failed part and replaces it automatically, without waiting for a person. It restores the declared state; it does not fix the cause.",
    keywords: [
      "health check",
      "desired capacity",
      "Auto Scaling group",
      "ECS service",
      "replacement",
      "reconciliation",
    ],
    components: [
      {
        name: "Health check",
        description:
          "Decides what counts as broken. Too shallow and it misses a hung app; too deep and one bad database fails every server.",
      },
      {
        name: "Desired state",
        description:
          "The count that should be running. An Auto Scaling group, an ECS service and a ReplicaSet (#046) each keep to one.",
      },
      {
        name: "Replacement",
        description:
          "The broken copy is thrown away, not repaired, so nothing that matters may live only on it (#044).",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "An app hangs while its EC2 instance looks fine. The group notices only if load balancer health checks are turned on.",
      },
      {
        step: 2,
        description:
          "Once the grace period for starting up has passed, a failed check marks the instance unhealthy.",
      },
      {
        step: 3,
        description:
          "The group terminates it and launches a new one from its template, back to the desired capacity.",
      },
      {
        step: 4,
        description:
          "Count the replacements. A memory leak healed every hour looks healthy while it hides a recurring fault.",
      },
    ],
  },
  {
    id: "blast-radius",
    cardNumber: "#057",
    type: "RELIABILITY",
    title: "Blast Radius",
    image: {
      src: "/images/blast-radius-thumbnail.webp",
      alt: "Four walled cells in a square, each running its own complete copy of the system: an explosion in the top left one fills that cell and stops at its walls, while the other three carry on with a tick, and to one side a single pipe that would have joined all four lies cut",
      sketch: {
        src: "/images/blast-radius-sketch.svg",
        alt: "Line drawing of four walled cells in a square, a jagged burst contained inside the first and a tick in each of the other three, with thick double walls between them",
      },
    },
    definition:
      "Blast radius is how much breaks when one thing goes wrong. Isolation keeps it small: separate accounts, cells and Availability Zones stop a failure from spreading.",
    keywords: [
      "isolation",
      "cell-based architecture",
      "AWS account",
      "Availability Zone",
      "bulkhead",
      "staged rollout",
    ],
    components: [
      {
        name: "Account",
        description:
          "The hardest wall in AWS. A leaked key or an exhausted quota in the test account stays out of production by default.",
      },
      {
        name: "Cell",
        description:
          "A complete copy of the workload serving a share of the users, with no state shared. A bad release stops at one cell.",
      },
      {
        name: "Availability Zone",
        description:
          "Separate power and networking. A zone that can serve alone keeps a fault in its neighbour from reaching it.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Ask what one mistake could reach: a bad deploy, a leaked role (#015), a full database.",
      },
      {
        step: 2,
        description:
          "Split along that line: accounts by environment, cells by customer, capacity by zone.",
      },
      {
        step: 3,
        description:
          "Release to one cell or zone first, watch it, then carry on. A bad change is caught while it is still small.",
      },
      {
        step: 4,
        description:
          "Look for what is still shared. One router, database or pipeline used by every cell brings the full radius back.",
      },
    ],
  },
  {
    id: "scalability",
    cardNumber: "#058",
    type: "SCALING",
    title: "Scalability",
    image: {
      src: "/images/scalability-thumbnail.webp",
      alt: "A row of server stacks growing from one unit to two to four, under a load line that climbs at the same pace, with dashed outlines showing where the next units will go and one shared database beneath them all ringed as the limit",
      sketch: {
        src: "/images/scalability-sketch.svg",
        alt: "Line drawing of three server stacks of one, two and four boxes under a rising arrow, with a circled database below them",
      },
    },
    definition:
      "Scalability is a system’s ability to handle growing load by adding resources. In a scalable design, twice the machines do close to twice the work.",
    keywords: [
      "growth",
      "bottleneck",
      "shared state",
      "service quotas",
      "load test",
      "capacity",
    ],
    components: [
      {
        name: "Bottleneck",
        description:
          "The part that fills up first and limits everything else. More web servers in front of a full database only make a longer queue.",
      },
      {
        name: "Shared state",
        description:
          "Whatever every server must agree on. Keep sessions and files off the servers (#044) so any copy can take any request.",
      },
      {
        name: "Quotas",
        description:
          "A limit you may meet before the hardware does. AWS caps many resources per account, so ask for more before launch day.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Measure one unit: how many requests a second can one server take before it slows down?",
      },
      {
        step: 2,
        description:
          "Load-test past today’s peak to find the bottleneck. It is often the database, not the web servers.",
      },
      {
        step: 3,
        description:
          "Relieve it: cache reads, split the data or add copies. The limit then moves to the next part.",
      },
      {
        step: 4,
        description:
          "Test again. Twice the servers do less than double the work when they all wait on something shared.",
      },
    ],
  },
  {
    id: "vertical-vs-horizontal-scaling",
    cardNumber: "#059",
    type: "SCALING",
    title: "Vertical vs Horizontal Scaling",
    image: {
      src: "/images/vertical-vs-horizontal-scaling-thumbnail.webp",
      alt: "Two ways to grow side by side: on the left a single server drawn taller and taller until it meets a hard ceiling, on the right a row of small identical servers with an arrow pointing out to a dashed space for the next one",
      sketch: {
        src: "/images/vertical-vs-horizontal-scaling-sketch.svg",
        alt: "Line drawing of one tall server under a ceiling line with an up arrow, beside a row of small servers with an arrow to the right",
      },
    },
    definition:
      "Scaling up means a bigger machine; scaling out means more machines. Cloud-native design prefers out: one machine has a largest size, and it can fail.",
    keywords: [
      "scale up",
      "scale out",
      "instance type",
      "read replica",
      "stateless",
      "instance size",
    ],
    components: [
      {
        name: "Scale up",
        description:
          "Move to a larger instance type. The code need not change, but an EBS-backed instance must stop first, and sizes run out.",
      },
      {
        name: "Scale out",
        description:
          "Add instances behind a load balancer. It grows in small steps and can lose one, but any copy must take any request.",
      },
      {
        name: "Which one fits",
        description:
          "Stateless web servers scale out easily. A relational database often scales up for writes and out for reads, with replicas.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A server is at its limit. First check what is full: CPU, memory, disk or connections.",
      },
      {
        step: 2,
        description:
          "Scaling up buys time: stop the instance, pick a larger type, start it. Users see a gap unless another copy is serving.",
      },
      {
        step: 3,
        description:
          "To scale out, move sessions and uploads off the server (#044), then run several copies behind an ALB (#027).",
      },
      {
        step: 4,
        description:
          "Small instances also shrink the blast radius (#057): losing one of ten costs a tenth, not everything.",
      },
    ],
  },
  {
    id: "elasticity",
    cardNumber: "#060",
    type: "SCALING",
    title: "Elasticity",
    image: {
      src: "/images/elasticity-thumbnail.webp",
      alt: "A day of demand drawn as a wave, with stacks of servers beneath it rising to meet the peak and falling away again after it, kept between a dashed floor and a dashed ceiling, while a thermostat dial decides when to add or remove one",
      sketch: {
        src: "/images/elasticity-sketch.svg",
        alt: "Line drawing of a wave of demand over columns of boxes that rise and fall with it, between two dashed limits, with a thermostat dial above",
      },
    },
    definition:
      "Elasticity is scaling out and back in automatically as demand changes, so you pay for what you use. Scalability (#058) means you can grow; elasticity does it on time.",
    keywords: [
      "Auto Scaling",
      "target tracking",
      "scheduled scaling",
      "predictive scaling",
      "scale in",
      "cost",
    ],
    components: [
      {
        name: "Target tracking",
        description:
          "Works like a thermostat: choose a metric and a value, such as 50% average CPU, and the group adds or removes instances.",
      },
      {
        name: "Step and scheduled",
        description:
          "Step scaling reacts more strongly the further a metric overshoots. Scheduled scaling prepares for a rush you know about.",
      },
      {
        name: "Predictive",
        description:
          "Learns daily and weekly patterns and adds capacity ahead of them. It suits apps that are slow to start.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Set a minimum that survives losing a zone, and a maximum that protects the bill.",
      },
      {
        step: 2,
        description:
          "Load rises and the metric passes its target. New instances launch, but they need time to boot and warm up.",
      },
      {
        step: 3,
        description:
          "Load falls and the group scales in, more gradually, so a short dip does not remove servers it is about to need.",
      },
      {
        step: 4,
        description:
          "Before an instance goes, the load balancer lets its open requests finish. Nothing that matters may live only on it.",
      },
    ],
  },
  {
    id: "load-balancing",
    cardNumber: "#061",
    type: "SCALING",
    title: "Load Balancing",
    image: {
      src: "/images/load-balancing-thumbnail.webp",
      alt: "Requests reaching one balancer, which deals them out evenly along two bright lines to healthy servers and skips a third server that has failed its check, its line dashed and dark",
      sketch: {
        src: "/images/load-balancing-sketch.svg",
        alt: "Line drawing of a balancer sending arrows to two ticked servers, with a dashed line to a crossed-out third",
      },
    },
    definition:
      "Load balancing spreads requests across healthy targets, so no server is swamped and a failed one is skipped. Clients see a single address.",
    keywords: [
      "health check",
      "round robin",
      "target group",
      "sticky sessions",
      "ALB",
      "NLB",
    ],
    components: [
      {
        name: "Health check",
        description:
          "The balancer tests every target on a schedule and normally sends traffic only to the ones that pass.",
      },
      {
        name: "Algorithm",
        description:
          "Round robin takes turns. Least outstanding requests picks the least busy target, which helps when some requests are slow.",
      },
      {
        name: "Layer",
        description:
          "An ALB (#027) reads HTTP and routes by path or host. An NLB (#028) forwards TCP and UDP. A GWLB feeds firewalls.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A client looks up the balancer’s DNS name and connects to the balancer, not to a server.",
      },
      {
        step: 2,
        description:
          "The balancer picks a healthy target and forwards the request. An ALB passes on the client’s IP address in X-Forwarded-For.",
      },
      {
        step: 3,
        description:
          "A target fails its checks. New requests go to the others, which need room for its share.",
      },
      {
        step: 4,
        description:
          "Sticky sessions tie a user to one target, so load can become uneven. Keep sessions off the servers (#044) instead.",
      },
    ],
  },
  {
    id: "caching",
    cardNumber: "#062",
    type: "SCALING",
    title: "Caching",
    image: {
      src: "/images/caching-thumbnail.webp",
      alt: "A reader getting an answer at once from a small bright store close by, while the long dashed road on to the big database behind it is used only now and then, and a clock on the store counts down until its copy expires",
      sketch: {
        src: "/images/caching-sketch.svg",
        alt: "Line drawing of a short double arrow between a person and a small store with a clock, and a long dashed path on to a large database",
      },
    },
    definition:
      "Caching keeps a copy of a slow or costly answer in fast storage, so repeated reads skip the original. The price: a copy can be out of date.",
    keywords: [
      "cache hit",
      "cache miss",
      "TTL",
      "invalidation",
      "ElastiCache",
      "DAX",
    ],
    components: [
      {
        name: "Where it sits",
        description:
          "CloudFront caches near the user (#002), ElastiCache near the app (#019), and DAX in front of DynamoDB.",
      },
      {
        name: "Hit ratio",
        description:
          "The share of reads the cache answers. Data that is rarely asked for twice takes up memory and saves nothing.",
      },
      {
        name: "TTL",
        description:
          "How long a copy lives. A long one gives more hits and staler data; a short one gives fresher data and more load.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The app asks the cache first. On a hit it answers at once, and the database does no work.",
      },
      {
        step: 2,
        description:
          "On a miss it reads the database, stores the result with a TTL and returns it.",
      },
      {
        step: 3,
        description:
          "When the data changes, delete or replace the cached copy. Miss one and users see old data until its TTL ends.",
      },
      {
        step: 4,
        description:
          "Beware a stampede: a popular key expires and every request hits the database at once. Let one refill it, and vary the TTLs.",
      },
    ],
  },
  {
    id: "loose-coupling",
    cardNumber: "#063",
    type: "SCALING",
    title: "Loose Coupling",
    image: {
      src: "/images/loose-coupling-thumbnail.webp",
      alt: "A shop on the left dropping envelopes into a queue and carrying on, while the worker on the right that should collect them is down; the envelopes wait safely in the middle, and the direct wire that once joined the two is cut",
      sketch: {
        src: "/images/loose-coupling-sketch.svg",
        alt: "Line drawing of a ticked box and a crossed box with a queue of envelopes between them, and a cut wire underneath",
      },
    },
    definition:
      "Loosely coupled parts talk through queues or events instead of calling each other directly, so one slow or failed part does not take down the rest.",
    keywords: [
      "SQS",
      "SNS",
      "EventBridge",
      "Kinesis",
      "idempotent",
      "dead-letter queue",
    ],
    components: [
      {
        name: "Queue",
        description:
          "SQS holds a message until a consumer has processed and deleted it. If the consumer stops, work waits instead of failing.",
      },
      {
        name: "Publish/subscribe",
        description:
          "SNS and EventBridge send one event to many subscribers. The sender does not need to know who is listening.",
      },
      {
        name: "Stream",
        description:
          "Kinesis and Kafka (#018) keep an ordered log per shard or partition. Several consumers can read it, and read it again.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Checkout saves the order, puts a message on a queue and answers the customer. It does not wait for the email service.",
      },
      {
        step: 2,
        description:
          "The email service goes down for an hour. Messages wait in the queue, which can keep them for up to 14 days.",
      },
      {
        step: 3,
        description:
          "It comes back and works through the backlog at its own pace. Customers only see a late email.",
      },
      {
        step: 4,
        description:
          "A standard queue can deliver twice, so make consumers idempotent. Move messages that keep failing to a dead-letter queue.",
      },
    ],
  },
  {
    id: "backpressure-throttling",
    cardNumber: "#064",
    type: "SCALING",
    title: "Backpressure and Throttling",
    image: {
      src: "/images/backpressure-throttling-thumbnail.webp",
      alt: "A crowd of requests arriving at a gate that lets a steady few through to a small database and turns the rest away at once, each refused one curving back to wait longer before it tries again",
      sketch: {
        src: "/images/backpressure-throttling-sketch.svg",
        alt: "Line drawing of many arrows meeting a gate, two passing through to a database and one curving back",
      },
    },
    definition:
      "Backpressure tells a sender to slow down; throttling refuses whatever is over a limit. Both protect a system from more work than it can finish.",
    keywords: [
      "rate limit",
      "429",
      "token bucket",
      "backoff",
      "jitter",
      "reserved concurrency",
    ],
    components: [
      {
        name: "Throttling",
        description:
          "API Gateway allows a steady rate and a short burst, then answers 429 Too Many Requests, so the caller knows at once.",
      },
      {
        name: "Buffering",
        description:
          "An SQS queue absorbs a spike while workers pull at their own pace. It delays work; it does not add capacity.",
      },
      {
        name: "Concurrency limit",
        description:
          "Lambda reserved concurrency caps how many copies of a function run (#010), which protects the database behind it.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Find what the weakest part can take, such as a database’s connections, and set the limit below it.",
      },
      {
        step: 2,
        description:
          "A spike arrives. Requests within the limit are served; the rest get a quick refusal instead of a slow timeout.",
      },
      {
        step: 3,
        description:
          "Callers retry with exponential backoff and jitter. If they all retried at once, they would cause the next spike.",
      },
      {
        step: 4,
        description:
          "Watch the age of the oldest queued message. If it keeps growing, you need more capacity, not a longer queue.",
      },
    ],
  },
  {
    id: "idempotency",
    cardNumber: "#065",
    type: "DESIGN",
    title: "Idempotency",
    image: {
      src: "/images/idempotency-thumbnail.webp",
      alt: "Two identical payment requests carrying the same key reach one server, the first on a solid arrow and the repeat on a dashed one, and a single ticked receipt comes out the other side",
      sketch: {
        src: "/images/idempotency-sketch.svg",
        alt: "Line drawing of two letters with matching keys going into one box, and one ticked receipt coming out",
      },
    },
    definition:
      "An operation is idempotent when running it twice leaves the same result as running it once, so a caller who is not sure it worked can safely try again.",
    keywords: [
      "idempotency key",
      "at-least-once",
      "conditional write",
      "client token",
      "duplicate",
    ],
    components: [
      {
        name: "Idempotency key",
        description:
          "The caller sends a unique ID with the request and the same ID on every retry, so the service can spot a repeat.",
      },
      {
        name: "Repeatable by nature",
        description:
          "“Set the size to 5” is safe to repeat; “add 1” is not. Choosing the first kind needs no record of past requests.",
      },
      {
        name: "Conditional write",
        description:
          "DynamoDB can save a key only if it does not exist yet, so when two copies arrive together, only one wins.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A customer pays. The service charges the card, but the reply is lost on the way back, so the app cannot tell if it worked.",
      },
      {
        step: 2,
        description:
          "The app sends the request again with the same idempotency key.",
      },
      {
        step: 3,
        description:
          "The service finds the key already recorded and returns the saved result. The card is not charged again.",
      },
      {
        step: 4,
        description:
          "Queues and events need it too (#063): SQS standard queues and EventBridge can deliver the same message more than once.",
      },
    ],
  },
  {
    id: "retries-backoff-jitter",
    cardNumber: "#066",
    type: "DESIGN",
    title: "Retries with Backoff and Jitter",
    image: {
      src: "/images/retries-backoff-jitter-thumbnail.webp",
      alt: "A client’s attempts along a line of time, three crossed out in red and the fourth ticked, with the wait between them growing each time and a die above for the random part of each wait",
      sketch: {
        src: "/images/retries-backoff-jitter-sketch.svg",
        alt: "Line drawing of three crosses and a tick along a line, the gaps between them growing, with a die above",
      },
    },
    definition:
      "Retrying recovers from a brief failure. Waiting longer after each try, by a random amount, keeps the retries from burying a service that is already struggling.",
    keywords: [
      "transient failure",
      "exponential backoff",
      "jitter",
      "retry storm",
      "timeout",
      "dead-letter queue",
    ],
    components: [
      {
        name: "Exponential backoff",
        description:
          "The longest wait doubles after each try, up to a cap: 1, 2, 4, then 8 seconds. A struggling service gets room to recover.",
      },
      {
        name: "Jitter",
        description:
          "Each wait is a random length up to that limit. Without it, clients that failed together all come back together.",
      },
      {
        name: "Retry limit",
        description:
          "Stop after a few tries. Return the error to the caller, or move the message to a dead-letter queue.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A call fails. Retry only what may pass next time: a timeout, a 503 or a throttle (#064). A 403 will fail every time.",
      },
      {
        step: 2,
        description:
          "Wait, then try again. The AWS SDKs already retry with backoff and jitter, so check before adding your own loop.",
      },
      {
        step: 3,
        description:
          "Retry at one layer only. Three layers making three tries each can turn one request into 27 calls.",
      },
      {
        step: 4,
        description:
          "Make sure the operation is idempotent (#065). The first try may have worked, with only its reply lost.",
      },
    ],
  },
  {
    id: "circuit-breaker",
    cardNumber: "#067",
    type: "DESIGN",
    title: "Circuit Breaker",
    image: {
      src: "/images/circuit-breaker-thumbnail.webp",
      alt: "A healthy service wired to a failed one through a switch that has sprung open, so its calls turn back at once with a quick answer instead of waiting, while a clock counts down to the next trial",
      sketch: {
        src: "/images/circuit-breaker-sketch.svg",
        alt: "Line drawing of two boxes joined by a wire with an open switch in the middle, an arrow turning back before it, and a clock above",
      },
    },
    definition:
      "A circuit breaker stops calling a dependency that keeps failing. For a while every call fails at once, instead of each one waiting for a timeout.",
    keywords: [
      "closed",
      "open",
      "half-open",
      "fail fast",
      "timeout",
      "fallback",
    ],
    components: [
      {
        name: "Closed",
        description:
          "Normal service. Calls go through while the breaker counts how many fail or time out.",
      },
      {
        name: "Open",
        description:
          "Too many have failed. Calls get an error or a fallback straight away, and the dependency gets no traffic.",
      },
      {
        name: "Half-open",
        description:
          "After a pause, a few trial calls go through. If they succeed, the breaker closes; if they fail, it opens again.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The payment service slows down. Every checkout waits 30 seconds for it, and the waiting uses up all the threads.",
      },
      {
        step: 2,
        description:
          "Failures pass the limit and the breaker opens. Checkout answers at once with a fallback (#055): “We will email you.”",
      },
      {
        step: 3,
        description:
          "The payment service recovers without a crowd at the door. Trial calls succeed and the breaker closes.",
      },
      {
        step: 4,
        description:
          "Retries (#066) suit a brief fault; a breaker suits a long one. Raise an alarm when it opens, or nobody will notice.",
      },
    ],
  },
  {
    id: "microservices-vs-monolith",
    cardNumber: "#068",
    type: "DESIGN",
    title: "Microservices vs Monolith",
    image: {
      src: "/images/microservices-vs-monolith-thumbnail.webp",
      alt: "On the left one large block holding every module together; on the right the same modules as separate small boxes joined by wires, one of them failed in red while the others carry on",
      sketch: {
        src: "/images/microservices-vs-monolith-sketch.svg",
        alt: "Line drawing of one big box of stacked modules beside five small boxes joined by lines, one of them crossed out",
      },
    },
    definition:
      "A monolith is one application, deployed as a whole. Microservices split it into small services that teams release on their own, at the cost of running a distributed system.",
    keywords: [
      "deployability",
      "team autonomy",
      "service boundary",
      "distributed monolith",
      "strangler fig",
    ],
    components: [
      {
        name: "Monolith",
        description:
          "One codebase, one deployment. Parts call each other in memory, so it is simple to test and debug.",
      },
      {
        name: "Microservices",
        description:
          "Each service owns its data and its releases. Teams do not wait for one shared release.",
      },
      {
        name: "The price",
        description:
          "Calls now cross the network, so they can be slow or fail. Every service needs a pipeline, tracing and an owner.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Start with one application split into clear modules. Boundaries are cheap to move while they are only folders.",
      },
      {
        step: 2,
        description:
          "Wait for a real problem: teams blocked by each other’s releases, or one part that needs very different scaling.",
      },
      {
        step: 3,
        description:
          "Move that part out behind an API, with its own data, and shift traffic to it step by step. Leave the rest alone.",
      },
      {
        step: 4,
        description:
          "If services share a database or must be released together, you have a distributed monolith: both costs, few benefits.",
      },
    ],
  },
  {
    id: "event-driven-architecture",
    cardNumber: "#069",
    type: "DESIGN",
    title: "Event-Driven Architecture",
    image: {
      src: "/images/event-driven-architecture-thumbnail.webp",
      alt: "One service sends a single event to a hub that broadcasts it outwards, and three services on the right each receive their own copy, with a dashed fourth joining to listen as well",
      sketch: {
        src: "/images/event-driven-architecture-sketch.svg",
        alt: "Line drawing of a box sending a letter to a ringing bell, with arrows from the bell to three boxes, the last one dashed",
      },
    },
    definition:
      "In an event-driven architecture, a service announces that something happened and other services react. The sender does not tell them what to do or wait for them.",
    keywords: [
      "event",
      "EventBridge",
      "choreography",
      "orchestration",
      "eventual consistency",
      "schema",
    ],
    components: [
      {
        name: "Event",
        description:
          "A fact in the past tense, such as OrderPlaced. A command asks one service to act; an event tells whoever is listening.",
      },
      {
        name: "Event bus",
        description:
          "EventBridge matches each event to rules and sends it to their targets, retrying for up to 24 hours by default.",
      },
      {
        name: "Choreography or orchestration",
        description:
          "Services react on their own, or Step Functions drives each step. The second is easier to follow when order matters.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Checkout saves the order and publishes OrderPlaced. It does not know who listens, which is loose coupling (#063).",
      },
      {
        step: 2,
        description:
          "Billing, stock and email each get their own copy and do their part at the same time.",
      },
      {
        step: 3,
        description:
          "A new loyalty service subscribes to the same event. Checkout needs no change and no release.",
      },
      {
        step: 4,
        description:
          "Data agrees eventually, not at once. Handle repeats (#065), and treat the event’s format as a contract.",
      },
    ],
  },
  {
    id: "twelve-factor-app",
    cardNumber: "#070",
    type: "DESIGN",
    title: "12-Factor App",
    image: {
      src: "/images/twelve-factor-app-thumbnail.webp",
      alt: "A container with a tick at the centre of a ring of twelve lit markers, spaced like the hours on a clock face",
      sketch: {
        src: "/images/twelve-factor-app-sketch.svg",
        alt: "Line drawing of a ticked container inside a ring of twelve small circles",
      },
    },
    definition:
      "Twelve rules, first written down at Heroku, for apps that are easy to deploy, scale and move. Many of them describe how a good container behaves.",
    keywords: [
      "config",
      "stateless",
      "disposability",
      "dev/prod parity",
      "backing services",
      "logs",
    ],
    components: [
      {
        name: "Config in the environment",
        description:
          "Whatever differs between deploys, such as a database address, stays out of the code. One build then runs anywhere.",
      },
      {
        name: "Disposable processes",
        description:
          "Stateless (#044), quick to start and ready to stop. On SIGTERM, an app finishes its current work and exits.",
      },
      {
        name: "Dev/prod parity",
        description:
          "Use the same services and versions everywhere. SQLite on a laptop with Postgres in production hides real bugs.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Build one image from one codebase, with every dependency declared (#022).",
      },
      {
        step: 2,
        description:
          "To release it, combine that image with one environment’s config. ECS can inject secrets from Secrets Manager.",
      },
      {
        step: 3,
        description:
          "Run identical copies and add more to scale. By default ECS waits 30 seconds after SIGTERM before it kills a container.",
      },
      {
        step: 4,
        description:
          "Write logs to standard output and let the platform collect them. Run migrations as one-off tasks from the same image.",
      },
    ],
  },
  {
    id: "serverless",
    cardNumber: "#071",
    type: "COMPUTE",
    title: "Serverless",
    image: {
      src: "/images/serverless-thumbnail.webp",
      alt: "A cloud with a lightning bolt waking two function slots while two more stand empty and dashed, above a cost line that drops flat to nothing when the work stops",
      sketch: {
        src: "/images/serverless-sketch.svg",
        alt: "Line drawing of a cloud waking two small boxes, two empty dashed ones, and a cost line that falls flat",
      },
    },
    definition:
      "Serverless means the cloud provider runs the servers. You bring code or data, capacity follows demand, often down to zero, and you pay for what you use.",
    keywords: [
      "scale to zero",
      "pay per use",
      "managed",
      "cold start",
      "Fargate",
      "event-driven",
    ],
    components: [
      {
        name: "Nothing to manage",
        description:
          "There are still servers, but patching, placing and scaling them is the provider’s job. Your code and its permissions stay yours.",
      },
      {
        name: "Serverless on AWS",
        description:
          "Lambda runs functions and Fargate runs containers. S3, DynamoDB and API Gateway leave you no servers to run either.",
      },
      {
        name: "The limits",
        description:
          "Cold starts, a 15-minute cap on each Lambda invocation, and event formats that tie the code to one provider.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "With no traffic, a Lambda function (#014) runs nowhere and has no compute cost.",
      },
      {
        step: 2,
        description:
          "A request arrives and the platform finds room for it. The first one after a quiet spell waits for a cold start.",
      },
      {
        step: 3,
        description:
          "More requests get more copies, up to the account’s limit, and past that they are throttled (#010).",
      },
      {
        step: 4,
        description:
          "When traffic stops, so does the bill. Fargate differs: a running task is billed even while idle, so stop the ones you don’t need.",
      },
    ],
  },
  {
    id: "container-orchestration",
    cardNumber: "#072",
    type: "COMPUTE",
    title: "Container Orchestration",
    image: {
      src: "/images/container-orchestration-thumbnail.webp",
      alt: "A checklist of what should run placing containers on two machines, while a third machine has failed and its work moves along a dashed arrow to a healthy one",
      sketch: {
        src: "/images/container-orchestration-sketch.svg",
        alt: "Line drawing of a checklist placing containers on two machines and moving work off a crossed-out third",
      },
    },
    definition:
      "Container orchestration keeps the right containers running across many machines. You declare what should run, and the orchestrator places, replaces and connects it.",
    keywords: [
      "scheduler",
      "desired state",
      "placement",
      "ECS",
      "EKS",
      "Fargate",
    ],
    components: [
      {
        name: "Desired state",
        description:
          "What you ask for: this image (#022), three copies, this much CPU and memory. The orchestrator works to keep it true.",
      },
      {
        name: "ECS or EKS",
        description:
          "ECS is AWS’s own orchestrator, with less to learn. EKS is managed Kubernetes (#042), with its API and wide ecosystem.",
      },
      {
        name: "Where containers run",
        description:
          "On EC2 instances you look after, or on Fargate, where AWS supplies the machine. ECR stores the images.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Push an image to ECR and describe how to run it: an ECS task definition, or a Kubernetes Deployment (#043).",
      },
      {
        step: 2,
        description:
          "The scheduler finds a machine with enough free CPU and memory, and starts the container there.",
      },
      {
        step: 3,
        description:
          "A load balancer (#061) sends traffic only to the copies that pass its health checks.",
      },
      {
        step: 4,
        description:
          "If a container or its machine dies, the count falls short and the orchestrator starts a replacement elsewhere.",
      },
    ],
  },
  {
    id: "immutable-infrastructure",
    cardNumber: "#073",
    type: "COMPUTE",
    title: "Immutable Infrastructure",
    image: {
      src: "/images/immutable-infrastructure-thumbnail.webp",
      alt: "An old image and its dashed server crossed out above, and below them a new image starting a new ticked server that takes the old one’s place",
      sketch: {
        src: "/images/immutable-infrastructure-sketch.svg",
        alt: "Line drawing of an old image and server crossed out, and a new image starting a new ticked server",
      },
    },
    definition:
      "Immutable infrastructure is never changed once it is running. To patch or update a server, build a new image, start new servers from it and retire the old ones.",
    keywords: [
      "golden image",
      "AMI",
      "configuration drift",
      "replace, not patch",
      "Packer",
      "rollback",
    ],
    components: [
      {
        name: "Image",
        description:
          "Everything the server needs, baked in ahead of time: an AMI from EC2 Image Builder or Packer, or a container image (#022).",
      },
      {
        name: "No drift",
        description:
          "Fixes made by hand leave servers that should match slightly different. Starting them all from one image keeps them alike.",
      },
      {
        name: "Data kept elsewhere",
        description:
          "Replacing a server can discard its disk, so databases, uploads and logs must live outside it (#045).",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Change the recipe in version control, then build and test a new image. Give it a version and never overwrite it.",
      },
      {
        step: 2,
        description:
          "Point the launch template or the task definition at the new image.",
      },
      {
        step: 3,
        description:
          "Replace servers in batches. EC2 Auto Scaling calls this an instance refresh; ECS calls it a rolling update.",
      },
      {
        step: 4,
        description:
          "If it goes wrong, roll back by starting servers from the last good image. Nobody logs in to repair one by hand.",
      },
    ],
  },
  {
    id: "pets-vs-cattle",
    cardNumber: "#074",
    type: "COMPUTE",
    title: "Pets vs Cattle",
    image: {
      src: "/images/pets-vs-cattle-thumbnail.webp",
      alt: "One server with a heart and a name plate on the left, and on the right a grid of identical numbered servers where a failed one is being swapped for another",
      sketch: {
        src: "/images/pets-vs-cattle-sketch.svg",
        alt: "Line drawing of one server with a heart and a name plate beside a grid of identical ones, one being replaced",
      },
    },
    definition:
      "A pet server has a name and is nursed back to health when it fails. Cattle servers are numbered and identical, so a failed one is simply replaced.",
    keywords: [
      "disposable",
      "replaceable",
      "automation",
      "snowflake server",
      "stateless",
      "auto scaling",
    ],
    components: [
      {
        name: "Pet",
        description:
          "Built by hand, known by name and hard to rebuild. When it goes down, someone is woken up to save it.",
      },
      {
        name: "Cattle",
        description:
          "Built by automation from one image (#073), kept in a group and expected to fail. No single one matters.",
      },
      {
        name: "Where the data lives",
        description:
          "A database is harder to treat this way. Move state out of servers (#045) and lean on managed services for it.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Take one server and ask what would be lost if it vanished now. Whatever the answer is makes it a pet.",
      },
      {
        step: 2,
        description:
          "Move that out: data to a database or S3, settings to code, passwords to Secrets Manager.",
      },
      {
        step: 3,
        description:
          "Run several copies in an Auto Scaling group, so a failed one is terminated and replaced (#056).",
      },
      {
        step: 4,
        description:
          "Prove it by terminating one on purpose in working hours. If no user notices, it is cattle.",
      },
    ],
  },
  {
    id: "zero-downtime-deployment",
    cardNumber: "#075",
    type: "RELEASE",
    title: "Zero-Downtime Deployment",
    image: {
      src: "/images/zero-downtime-deployment-thumbnail.webp",
      alt: "One balancer feeding two old servers and two new ones side by side, the old pair dashed and leaving, above a heartbeat line that never stops",
      sketch: {
        src: "/images/zero-downtime-deployment-sketch.svg",
        alt: "Line drawing of a balancer sending arrows to two dashed old servers and two ticked new ones, above a steady heartbeat line",
      },
    },
    definition:
      "A zero-downtime deployment replaces a running version without users noticing. Old and new run side by side for a while, so each must work with the other’s data and API.",
    keywords: [
      "readiness",
      "spare capacity",
      "expand and contract",
      "backward compatible",
      "minimum healthy percent",
      "release",
    ],
    components: [
      {
        name: "Spare capacity",
        description:
          "Enough healthy copies stay in service while the others change. ECS calls this the minimum healthy percent.",
      },
      {
        name: "Readiness check",
        description:
          "Traffic reaches a new copy only once it passes a health check (#061) or a readiness probe (#024), not when it starts.",
      },
      {
        name: "Compatible changes",
        description:
          "Both versions share one database, so a change must suit both. Add first, move over, remove last: expand and contract.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Add the new database column and keep the old one. The version now running does not notice.",
      },
      {
        step: 2,
        description:
          "Start the new version beside the old one (#077) and wait until it is ready.",
      },
      {
        step: 3,
        description:
          "Send it traffic, and let the old copies finish the requests they hold before they stop (#076).",
      },
      {
        step: 4,
        description:
          "Watch errors and latency. Once no old copy is left and a rollback (#079) is unlikely, drop the old column.",
      },
    ],
  },
  {
    id: "graceful-shutdown",
    cardNumber: "#076",
    type: "RELEASE",
    title: "Graceful Shutdown",
    image: {
      src: "/images/graceful-shutdown-thumbnail.webp",
      alt: "A server closing for the day: a new request is turned away at a red bar and led to the server beside it, while two requests it already holds run on to their ticks and a clock counts the time left",
      sketch: {
        src: "/images/graceful-shutdown-sketch.svg",
        alt: "Line drawing of a barred server whose new request is led to its neighbour while its last two requests finish with ticks beside a clock",
      },
    },
    definition:
      "A graceful shutdown lets a server finish what it has started before it stops. It takes no new requests, completes the ones in flight, then closes its connections and exits.",
    keywords: [
      "SIGTERM",
      "SIGKILL",
      "connection draining",
      "deregistration delay",
      "stopTimeout",
      "in-flight requests",
    ],
    components: [
      {
        name: "Draining",
        description:
          "The load balancer sends no new requests but lets open ones finish. An ALB allows up to 300 seconds by default.",
      },
      {
        name: "SIGTERM",
        description:
          "The signal that asks a process to stop. If the app ignores it, or a shell in front swallows it, every stop is a hard one.",
      },
      {
        name: "SIGKILL",
        description:
          "Ends the process at once and cannot be caught. ECS sends it 30 seconds after SIGTERM unless stopTimeout says otherwise.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A deployment or a scale-in picks a copy to stop, and the load balancer marks it as draining.",
      },
      {
        step: 2,
        description:
          "On SIGTERM the app stops taking work, finishes its requests and hands unfinished queue messages back.",
      },
      {
        step: 3,
        description:
          "It closes its database connections and exits with code 0 before the time limit runs out.",
      },
      {
        step: 4,
        description:
          "Set the limit longer than your slowest request. Kubernetes also allows 30 seconds, in terminationGracePeriodSeconds.",
      },
    ],
  },
  {
    id: "deployment-strategies",
    cardNumber: "#077",
    type: "RELEASE",
    title: "Deployment Strategies",
    image: {
      src: "/images/deployment-strategies-thumbnail.webp",
      alt: "Three ways to switch versions, one above another: a row of four boxes replaced two at a time, a full blue box handing over to a full green one, and a line of traffic that starts as a small step and climbs to the top",
      sketch: {
        src: "/images/deployment-strategies-sketch.svg",
        alt: "Line drawing of three rows: four boxes with the first two ticked, one box handing over to another, and a staircase rising from a small first step",
      },
    },
    definition:
      "A deployment strategy decides how traffic moves from the old version to the new one. Each trades speed and cost against how many users a bad release can reach.",
    keywords: [
      "rolling",
      "blue/green",
      "canary",
      "linear",
      "traffic shifting",
      "bake time",
    ],
    components: [
      {
        name: "Rolling",
        description:
          "Replaces copies in batches, so it needs little spare capacity. Both versions serve users, and undoing it is another rollout.",
      },
      {
        name: "Blue/green",
        description:
          "Runs a full second environment, then switches all traffic to it. Switching back is quick, but for a while you pay for both.",
      },
      {
        name: "Canary and linear",
        description:
          "A canary sends a small share to the new version, then the rest. Linear moves traffic in equal steps.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Start the new version beside the old one and test it before any user reaches it.",
      },
      {
        step: 2,
        description:
          "Shift the first share of traffic: one batch, 5% for a canary, or all of it at once for blue/green.",
      },
      {
        step: 3,
        description:
          "Let it bake. Compare errors and latency with the old version, and go back if an alarm fires (#079).",
      },
      {
        step: 4,
        description:
          "Finish the shift and retire the old copies. ECS offers all four; a Lambda alias splits traffic by weight.",
      },
    ],
  },
  {
    id: "feature-flags",
    cardNumber: "#078",
    type: "RELEASE",
    title: "Feature Flags",
    image: {
      src: "/images/feature-flags-thumbnail.webp",
      alt: "One block of deployed code wired to three switches: the first is on and its user has the feature, the second is off and its user does not, and the third is on for only part of a crowd",
      sketch: {
        src: "/images/feature-flags-sketch.svg",
        alt: "Line drawing of a block of code wired to three switches, two on and one off, each leading to a tick or an empty circle",
      },
    },
    definition:
      "A feature flag is a switch in the code, read while it runs. It separates deploying from releasing: code ships turned off, and is turned on later without a new deployment.",
    keywords: [
      "feature toggle",
      "AppConfig",
      "kill switch",
      "gradual rollout",
      "trunk-based development",
      "A/B test",
    ],
    components: [
      {
        name: "Flag",
        description:
          "An if around the new path. With the flag off, users get the old behaviour from the very same build.",
      },
      {
        name: "Rules",
        description:
          "Decide who gets it: staff first, then 5% of users, then everyone. Keep each user on the same side every time.",
      },
      {
        name: "Flag service",
        description:
          "Stores the values and serves them to the app. AWS AppConfig can roll a change out slowly and undo it on an alarm.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Merge the unfinished feature behind a flag that is off. It goes to production, and nobody sees it.",
      },
      {
        step: 2,
        description:
          "Turn it on for your own team, and test it on the real system.",
      },
      {
        step: 3,
        description:
          "Raise the share of users in steps. If errors rise, turn the flag off: no rollback (#079) is needed.",
      },
      {
        step: 4,
        description:
          "Once everyone has it, delete the flag and the old path. Forgotten flags leave branches nobody tests.",
      },
    ],
  },
  {
    id: "rollback-strategy",
    cardNumber: "#079",
    type: "RELEASE",
    title: "Rollback Strategy",
    image: {
      src: "/images/rollback-strategy-thumbnail.webp",
      alt: "Three releases in a row, the newest one failed and marked with a cross, and a bold arrow curving back over the top to the last good one, while below a database has only an arrow pointing forwards",
      sketch: {
        src: "/images/rollback-strategy-sketch.svg",
        alt: "Line drawing of three release boxes, the last crossed out, an arrow curving back to the ticked one before it, and a database below with an arrow going only forwards",
      },
    },
    definition:
      "A rollback strategy is the way back, chosen before you deploy: how you return to the last good version, who or what decides, and what cannot be undone.",
    keywords: [
      "last good version",
      "roll forward",
      "CloudWatch alarm",
      "deployment circuit breaker",
      "versioned artifact",
      "revert",
    ],
    components: [
      {
        name: "Last good version",
        description:
          "Keep old images and task definitions, each with its own version. You cannot go back to a tag that was overwritten.",
      },
      {
        name: "Trigger",
        description:
          "An alarm on errors or latency, watched during the rollout. ECS and CodeDeploy can roll back on one without a person.",
      },
      {
        name: "Data",
        description:
          "Code rolls back; data does not. A dropped column or a changed message format can leave the old version broken.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Before the release, ask whether the old version can still run after it. If not, split the change in two (#075).",
      },
      {
        step: 2,
        description:
          "Deploy with alarms attached. The ECS circuit breaker also stops a rollout whose tasks never become healthy.",
      },
      {
        step: 3,
        description:
          "On failure, send traffic back first and look for the cause later. With blue/green (#077) the old version is still up.",
      },
      {
        step: 4,
        description:
          "Practise it. If going back is impossible, roll forward with a small fix instead.",
      },
    ],
  },
  {
    id: "ci-cd",
    cardNumber: "#080",
    type: "RELEASE",
    title: "CI/CD",
    image: {
      src: "/images/ci-cd-thumbnail.webp",
      alt: "A line of work running through a pipeline: code becomes a packed container, the container passes its tests, and that same container goes down to a staging server and on to production",
      sketch: {
        src: "/images/ci-cd-sketch.svg",
        alt: "Line drawing of code turning into a container, a ticked test, and the container going on to two servers in turn",
      },
    },
    definition:
      "CI/CD is an automated path from a commit to production. Continuous integration builds and tests every change; continuous delivery keeps each one ready to release.",
    keywords: [
      "pipeline",
      "GitHub Actions",
      "CodePipeline",
      "artifact",
      "OIDC",
      "automated tests",
    ],
    components: [
      {
        name: "Continuous integration",
        description:
          "Everyone merges small changes often, and each is built and tested at once. A broken build is fixed before new work.",
      },
      {
        name: "Delivery or deployment",
        description:
          "With continuous delivery a person approves the last step. With continuous deployment every change that passes goes live.",
      },
      {
        name: "Artifact",
        description:
          "The image or package, built once. The same one moves from staging to production, so what you tested is what runs.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A push starts the pipeline: lint, unit tests and a build, with the fastest checks first.",
      },
      {
        step: 2,
        description:
          "It stores the result under the commit’s ID, for example as an image in ECR.",
      },
      {
        step: 3,
        description:
          "It signs in to AWS with a short-lived OIDC token (#017), so no access key is kept in GitHub.",
      },
      {
        step: 4,
        description:
          "It deploys to staging, tests again, then releases to production (#077). A failed stage stops all that follow.",
      },
    ],
  },
  {
    id: "gitops",
    cardNumber: "#081",
    type: "RELEASE",
    title: "GitOps",
    image: {
      src: "/images/gitops-thumbnail.webp",
      alt: "A Git history above a cluster of three running boxes, joined by two arrows that make a loop: one brings the wanted state down, the other reports what is running back up to an equals sign between them",
      sketch: {
        src: "/images/gitops-sketch.svg",
        alt: "Line drawing of a Git branch and a cluster of three boxes joined in a loop by two arrows, with an equals sign in the middle",
      },
    },
    definition:
      "GitOps keeps the desired state of a system in Git. An agent running beside the system pulls that state and keeps changing what is running until the two match.",
    keywords: [
      "Argo CD",
      "Flux",
      "desired state",
      "reconciliation",
      "drift",
      "pull request",
    ],
    components: [
      {
        name: "Git repository",
        description:
          "Declares what should run, such as Kubernetes manifests or a Helm chart. Every change is reviewed and has a history.",
      },
      {
        name: "Agent",
        description:
          "Argo CD or Flux runs in the cluster and pulls from Git, so the pipeline (#080) needs no cluster credentials.",
      },
      {
        name: "Reconciliation",
        description:
          "The agent compares Git with the cluster again and again. A change made by hand is drift: it is flagged, or put back.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "The pipeline builds an image and opens a pull request that changes its tag in the config repository.",
      },
      {
        step: 2,
        description:
          "Someone reviews and merges it. The merge is the deployment: nobody runs kubectl.",
      },
      {
        step: 3,
        description:
          "The agent sees the new commit and applies the difference, and Kubernetes rolls out the pods (#043).",
      },
      {
        step: 4,
        description:
          "To undo it, revert the commit. Keep secrets out of Git: store them encrypted, or store only a reference.",
      },
    ],
  },
  {
    id: "infrastructure-as-code",
    cardNumber: "#082",
    type: "OPS",
    title: "Infrastructure as Code",
    image: {
      src: "/images/infrastructure-as-code-thumbnail.webp",
      alt: "A code document above a plan marked with a plus, a tilde and a minus, and three arrows from the plan down to a server, a database and a storage bucket",
      sketch: {
        src: "/images/infrastructure-as-code-sketch.svg",
        alt: "Line drawing of a code document, a plan bar with plus, tilde and minus signs, and a server, a database and a bucket made from it",
      },
    },
    definition:
      "Infrastructure as Code describes servers, networks and databases in files. A tool compares the files with what exists and makes up the difference, so any environment can be rebuilt.",
    keywords: [
      "Terraform",
      "CloudFormation",
      "CDK",
      "declarative",
      "drift",
      "plan",
    ],
    components: [
      {
        name: "Declarative or imperative",
        description:
          "Terraform and CloudFormation declare the end state. A script lists steps, and running it twice may do the work twice.",
      },
      {
        name: "Tools",
        description:
          "CloudFormation is AWS’s own, and CDK generates its templates from real code. Terraform covers many clouds and keeps state (#023).",
      },
      {
        name: "Drift",
        description:
          "A change made by hand in the console leaves files and reality apart. Detect it, then undo it or write it into the files.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Write the change in a file and open a pull request, as you would for the app.",
      },
      {
        step: 2,
        description:
          "The pipeline (#080) runs a plan, or a CloudFormation change set, that lists what will be added, changed or destroyed.",
      },
      {
        step: 3,
        description:
          "Read the plan before you approve it. A database marked for replacement is a database about to be deleted.",
      },
      {
        step: 4,
        description:
          "Apply it, then use the same files for the next environment with only the inputs changed.",
      },
    ],
  },
  {
    id: "observability",
    cardNumber: "#083",
    type: "OPS",
    title: "Observability",
    image: {
      src: "/images/observability-thumbnail.webp",
      alt: "Three panels stacked: a metric line with a spike, rows of log text and the bars of a trace, joined by one dashed line that marks the same moment in each",
      sketch: {
        src: "/images/observability-sketch.svg",
        alt: "Line drawing of a line chart, a page of log rows and a trace of bars, with one dashed line running through the same moment in all three",
      },
    },
    definition:
      "Observability is being able to ask new questions about a running system from the outside. Metrics, logs and traces each answer a part, and a shared ID joins them.",
    keywords: [
      "metrics",
      "logs",
      "traces",
      "OpenTelemetry",
      "CloudWatch",
      "X-Ray",
    ],
    components: [
      {
        name: "Metrics",
        description:
          "Numbers over time, cheap to keep and to alarm on: request rate, errors, latency. CloudWatch or Prometheus (#025) stores them.",
      },
      {
        name: "Logs",
        description:
          "One record per event, with the detail a metric drops. Write them as JSON so CloudWatch Logs Insights can query each field.",
      },
      {
        name: "Traces",
        description:
          "One request’s path through every service, as timed spans. OpenTelemetry (ADOT on AWS) collects them, and X-Ray stores them.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Instrument each service with OpenTelemetry, which can send its signals to the backend you choose.",
      },
      {
        step: 2,
        description:
          "Pass the trace ID on with every call, and write it in every log line.",
      },
      {
        step: 3,
        description:
          "A metric shows that checkout is slow. Open a slow trace from that minute to see which call took the time.",
      },
      {
        step: 4,
        description:
          "Search the logs for that trace ID to learn why. Nobody had to guess the question in advance.",
      },
    ],
  },
  {
    id: "slo-error-budget",
    cardNumber: "#084",
    type: "OPS",
    title: "SLOs and Error Budgets",
    image: {
      src: "/images/slo-error-budget-thumbnail.webp",
      alt: "A dial with its needle near the top of the scale, above a chart of a budget running down in steps beside the dashed line of an even spend",
      sketch: {
        src: "/images/slo-error-budget-sketch.svg",
        alt: "Line drawing of a dial with a needle, above a chart whose line steps down towards zero beside a dashed one",
      },
    },
    definition:
      "An SLO is the reliability you aim for, measured by an SLI. What it leaves below 100% is the error budget: how much failure you can afford before you slow down.",
    keywords: ["SLI", "SLO", "SLA", "error budget", "burn rate", "99.9%"],
    components: [
      {
        name: "SLI",
        description:
          "The measurement: the share of requests that were good, such as answered without error in under 300 ms.",
      },
      {
        name: "SLO",
        description:
          "Your own target for the SLI over a window, such as 99.9% in 30 days. That leaves 43 minutes of full outage to spend.",
      },
      {
        name: "SLA",
        description:
          "The promise to customers, with a penalty for breaking it. Make it looser than the SLO, so you hear of trouble first.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Pick what users notice, such as checkout success, and measure it close to them: at the load balancer, not the CPU.",
      },
      {
        step: 2,
        description:
          "Set a target below 100%. Each extra nine costs far more, and users rarely see the difference.",
      },
      {
        step: 3,
        description:
          "Watch the burn rate. At 1 the budget lasts the whole window; at 10 a 30-day budget is gone in three days.",
      },
      {
        step: 4,
        description:
          "Budget left? Ship faster. Budget gone? Pause features and spend the time on reliability.",
      },
    ],
  },
  {
    id: "monitoring-vs-alerting",
    cardNumber: "#085",
    type: "OPS",
    title: "Monitoring vs Alerting",
    image: {
      src: "/images/monitoring-vs-alerting-thumbnail.webp",
      alt: "A dashboard of four small charts, one of them amber, with only that one sending an arrow down to a ringing bell while the others stop short",
      sketch: {
        src: "/images/monitoring-vs-alerting-sketch.svg",
        alt: "Line drawing of a dashboard with four charts, two dashed lines that stop short and one arrow that reaches a ringing bell",
      },
    },
    definition:
      "Monitoring collects and shows how a system is doing. Alerting interrupts a person. Watch as much as you like, but page someone only when users are hurt and must be helped now.",
    keywords: [
      "symptom",
      "cause",
      "page",
      "on call",
      "alert fatigue",
      "runbook",
    ],
    components: [
      {
        name: "Symptom",
        description:
          "What users feel: errors, slow pages, failed payments. Page on these, whatever the cause turns out to be.",
      },
      {
        name: "Cause",
        description:
          "High CPU or a full disk elsewhere may hurt no one yet. Put it on a dashboard or in a ticket, and look when a symptom fires.",
      },
      {
        name: "Alert fatigue",
        description:
          "Too many false pages teach people to ignore the real one. Fix or delete any alert that nobody acts on.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Collect widely. AWS services send most of their metrics to CloudWatch by themselves, and the app adds its own.",
      },
      {
        step: 2,
        description:
          "Alarm when the error budget (#084) burns fast over both a long and a short window, so one spike wakes nobody.",
      },
      {
        step: 3,
        description:
          "Route by urgency: a page for now, a ticket for tomorrow, a dashboard for the rest.",
      },
      {
        step: 4,
        description:
          "Link every page to its runbook. If there is nothing to do, it should not have been a page.",
      },
    ],
  },
  {
    id: "incident-management",
    cardNumber: "#086",
    type: "OPS",
    title: "Incident Management",
    image: {
      src: "/images/incident-management-thumbnail.webp",
      alt: "A warning sign leading to a repair and then a tick, above a timeline of five moments and the report written from it, with two actions done and one open",
      sketch: {
        src: "/images/incident-management-sketch.svg",
        alt: "Line drawing of a warning sign, a hammer and a tick joined by arrows, a timeline of five dots, and a report with a checklist",
      },
    },
    definition:
      "Incident management is how a team restores service when it breaks: clear roles, one channel, harm stopped first. A blameless postmortem then fixes the system, not a person.",
    keywords: [
      "on call",
      "incident commander",
      "severity",
      "runbook",
      "postmortem",
      "blameless",
    ],
    components: [
      {
        name: "Incident commander",
        description:
          "One person decides and hands out the work. Others fix, or keep customers informed. Nobody does all three.",
      },
      {
        name: "Runbook",
        description:
          "Steps written in advance for a known alert, so whoever is on call at 3 a.m. does not have to invent them.",
      },
      {
        name: "Blameless postmortem",
        description:
          "A timeline, the causes, and actions with owners and dates. It asks why the mistake was possible, not who made it.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "A page arrives (#085). Declare an incident early, set its severity and open one channel for it.",
      },
      {
        step: 2,
        description:
          "Stop the harm before you find the cause: roll back (#079), turn off a flag (#078) or fail over.",
      },
      {
        step: 3,
        description:
          "Write down times and decisions as they happen. Memory is poor evidence the next day.",
      },
      {
        step: 4,
        description:
          "Hold the postmortem within days and put its actions in the backlog, or the same incident will be back.",
      },
    ],
  },
  {
    id: "chaos-engineering",
    cardNumber: "#087",
    type: "OPS",
    title: "Chaos Engineering",
    image: {
      src: "/images/chaos-engineering-thumbnail.webp",
      alt: "A bolt striking one server inside a dashed circle while the four servers around it stay ticked, above a steady heartbeat line and a stop button",
      sketch: {
        src: "/images/chaos-engineering-sketch.svg",
        alt: "Line drawing of a bolt hitting one dashed server inside a dashed ring, four ticked servers around it, a heartbeat line and a stop button",
      },
    },
    definition:
      "Chaos engineering breaks something on purpose, in a controlled experiment, to check that the system copes. It finds weak spots on a quiet day, not during an outage.",
    keywords: [
      "steady state",
      "hypothesis",
      "blast radius",
      "AWS FIS",
      "stop condition",
      "game day",
    ],
    components: [
      {
        name: "Steady state",
        description:
          "What normal looks like in a number users care about, such as orders a minute. The system copes if it holds.",
      },
      {
        name: "Blast radius",
        description:
          "Start with one instance in a test environment and widen slowly (#057), so the harm stays small if you are wrong.",
      },
      {
        name: "AWS FIS",
        description:
          "Fault Injection Service can stop instances, add latency or cut off a subnet. A CloudWatch alarm can stop the experiment.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "State a hypothesis: if one AZ is cut off, orders carry on, because the load balancer uses the others.",
      },
      {
        step: 2,
        description:
          "Set a stop condition, tell the people on call, and pick working hours.",
      },
      {
        step: 3,
        description:
          "Inject the fault. Watch the steady state, and whether the right alert fires (#085).",
      },
      {
        step: 4,
        description:
          "If it held, widen the test or run it on a schedule. If not, fix the weak spot and run it again.",
      },
    ],
  },
  {
    id: "shared-responsibility-model",
    cardNumber: "#088",
    type: "SECURITY",
    title: "Shared Responsibility Model",
    image: {
      src: "/images/shared-responsibility-model-thumbnail.webp",
      alt: "Three columns split by a stepped line: your part, marked with a key, shrinks from left to right as the servers AWS looks after below it grow",
      sketch: {
        src: "/images/shared-responsibility-model-sketch.svg",
        alt: "Line drawing of three columns, each with a key above and server racks below, and a stepped line between that climbs to the right",
      },
    },
    definition:
      "AWS secures the cloud: the buildings, the hardware and the services it runs. You secure what you put in it: data, access, settings and code. The line depends on the service.",
    keywords: [
      "security of the cloud",
      "security in the cloud",
      "patching",
      "managed services",
      "AWS Artifact",
      "AWS Config",
    ],
    components: [
      {
        name: "Security of the cloud",
        description:
          "AWS’s side: data centres, hardware, the network and the hypervisor. AWS Artifact holds the audit reports that show it.",
      },
      {
        name: "Security in the cloud",
        description:
          "Your side: data, IAM policies (#016), encryption choices, network rules and your code. A bucket you made public is yours to fix.",
      },
      {
        name: "The line moves",
        description:
          "On EC2 you patch the operating system. On RDS AWS does, and on Lambda (#014) the managed runtime too. Data and access stay yours.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "For each service you use, read what AWS looks after and list what is left to you.",
      },
      {
        step: 2,
        description:
          "Give every item on that list an owner and a check, such as an AWS Config rule that finds public buckets.",
      },
      {
        step: 3,
        description:
          "Prefer a managed service where it fits: each one takes patching and hardware off your list.",
      },
      {
        step: 4,
        description:
          "After a breach, look on your side first: a leaked key, an open setting, a server nobody patched.",
      },
    ],
  },
  {
    id: "least-privilege",
    cardNumber: "#089",
    type: "SECURITY",
    title: "Least Privilege",
    image: {
      src: "/images/least-privilege-thumbnail.webp",
      alt: "One key pointing down to four doors: the second door is open and ticked, and the other three stay locked",
      sketch: {
        src: "/images/least-privilege-sketch.svg",
        alt: "Line drawing of a large key above four doors, one of them ticked and three with padlocks",
      },
    },
    definition:
      "Least privilege gives each person and program only the access its job needs, for only as long as it needs it. A stolen key then opens one door, not the whole building.",
    keywords: [
      "deny by default",
      "scoped policy",
      "temporary credentials",
      "Access Analyzer",
      "permissions boundary",
      "access review",
    ],
    components: [
      {
        name: "Deny by default",
        description:
          "In AWS nothing is allowed until a policy (#016) allows it, and an explicit deny beats any allow.",
      },
      {
        name: "Narrow grants",
        description:
          "Name the actions and the resources. Reading one bucket is a grant. “s3:*” on “*” is a hole.",
      },
      {
        name: "Temporary access",
        description:
          "Roles (#015) hand out credentials that expire. Access keys that never expire are the ones that leak and still work.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Start with no access. Add a permission when the work is refused without it, and say why in the pull request.",
      },
      {
        step: 2,
        description:
          "Or run it in a test account first, and let IAM Access Analyzer draft a policy from what CloudTrail recorded.",
      },
      {
        step: 3,
        description:
          "Set a permissions boundary on the roles a team creates, so nobody can hand out more than you meant.",
      },
      {
        step: 4,
        description:
          "Review it regularly: remove the roles, keys and permissions that Access Analyzer reports as unused.",
      },
    ],
  },
  {
    id: "defense-in-depth",
    cardNumber: "#090",
    type: "SECURITY",
    title: "Defense in Depth",
    image: {
      src: "/images/defense-in-depth-thumbnail.webp",
      alt: "A database inside three walls: an arrow has broken through the outer wall and is stopped by the second",
      sketch: {
        src: "/images/defense-in-depth-sketch.svg",
        alt: "Line drawing of a database inside three nested walls, with an arrow through a gap in the outer one and a cross where the second stops it",
      },
    },
    definition:
      "Defense in depth puts several independent layers of security between an attacker and your data. Any one can fail or be set up wrong, and the next still stands.",
    keywords: [
      "layers",
      "AWS WAF",
      "security group",
      "encryption",
      "GuardDuty",
      "SCP",
    ],
    components: [
      {
        name: "Edge and network",
        description:
          "CloudFront, Shield and WAF filter traffic. Network ACLs (#037) and security groups (#036) narrow what is left.",
      },
      {
        name: "Identity",
        description:
          "Organization-wide limits (SCPs), then IAM policies (#016). Reaching a server is not the same as being allowed to use it.",
      },
      {
        name: "Data and detection",
        description:
          "Encryption makes a stolen disk useless. CloudTrail and GuardDuty tell you that someone got past the rest.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Follow a request from the internet to the database, and note what checks it at each stop.",
      },
      {
        step: 2,
        description:
          "Ask of each layer: if this failed tonight, what would stop an attacker? Where the answer is nothing, add a layer.",
      },
      {
        step: 3,
        description:
          "Keep the layers independent. Two controls that one admin role can change fall together.",
      },
      {
        step: 4,
        description:
          "Test them. In a test account, open a port on purpose: does the next layer hold, and does an alert fire (#085)?",
      },
    ],
  },
  {
    id: "encryption-at-rest-in-transit",
    cardNumber: "#091",
    type: "SECURITY",
    title: "Encryption at Rest and in Transit",
    image: {
      src: "/images/encryption-at-rest-in-transit-thumbnail.webp",
      alt: "A locked database at the top, a key in the middle, and at the bottom two servers joined by a pipe with a padlock on it",
      sketch: {
        src: "/images/encryption-at-rest-in-transit-sketch.svg",
        alt: "Line drawing of a database with a padlock, a key below it, and two servers joined by a locked pipe",
      },
    },
    definition:
      "Encryption turns data into something only a key holder can read. At rest, it protects disks, buckets and backups. In transit, it protects data crossing a network.",
    keywords: [
      "AWS KMS",
      "TLS",
      "ACM",
      "data key",
      "envelope encryption",
      "key policy",
    ],
    components: [
      {
        name: "At rest",
        description:
          "S3 encrypts every new object by default. Turn it on for EBS and RDS; an existing RDS database needs an encrypted copy.",
      },
      {
        name: "In transit",
        description:
          "TLS (#008) between clients, load balancers and services. ACM issues the certificates and can renew them for you.",
      },
      {
        name: "KMS keys",
        description:
          "KMS keeps the main key and never hands it out in the clear. A key policy says who may use it, on top of access to the data.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "To store a file, a service asks KMS for a data key and gets two copies: one readable, one encrypted by the KMS key.",
      },
      {
        step: 2,
        description:
          "It encrypts the file with the readable copy, wipes that from memory, and keeps the encrypted copy beside the file.",
      },
      {
        step: 3,
        description:
          "To read it, the service sends that copy to KMS, which checks permission, logs the call in CloudTrail and decrypts it.",
      },
      {
        step: 4,
        description:
          "On the network, TLS protects the same file. Refuse plain HTTP in the bucket policy.",
      },
    ],
  },
  {
    id: "secrets-management",
    cardNumber: "#092",
    type: "SECURITY",
    title: "Secrets Management",
    image: {
      src: "/images/secrets-management-thumbnail.webp",
      alt: "A code document holding only the name of a secret, an arrow down to a safe with a key inside it, and two curved arrows turning round the safe",
      sketch: {
        src: "/images/secrets-management-sketch.svg",
        alt: "Line drawing of a code document with a name tag, an arrow to a safe holding a key, and two curved arrows around the safe",
      },
    },
    definition:
      "Secrets management keeps passwords, API keys and tokens out of code and in one guarded store. Programs fetch them when they run, and every read is logged.",
    keywords: [
      "Secrets Manager",
      "Parameter Store",
      "rotation",
      "SecureString",
      "KMS",
      "secret scanning",
    ],
    components: [
      {
        name: "Secrets Manager",
        description:
          "Stores each secret encrypted with KMS (#091) and can rotate it on a schedule. You pay per secret, per month.",
      },
      {
        name: "Parameter Store",
        description:
          "Holds settings and SecureString values, free at the standard tier. It can’t rotate them, so keep passwords in Secrets Manager.",
      },
      {
        name: "No secret at all",
        description:
          "An IAM role (#015) or OIDC (#017) gives temporary credentials, so there is nothing to store or to leak.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Put the password in the store. In Git, keep only its name.",
      },
      {
        step: 2,
        description:
          "Let the app’s role read that one secret and nothing else (#089).",
      },
      {
        step: 3,
        description:
          "The app fetches it at run time and keeps it in memory. Never print it in a log.",
      },
      {
        step: 4,
        description:
          "Rotate it on a schedule. If a secret ever reaches Git, replace it at once: deleting the commit does not take it back.",
      },
    ],
  },
  {
    id: "zero-trust",
    cardNumber: "#093",
    type: "SECURITY",
    title: "Zero Trust",
    image: {
      src: "/images/zero-trust-thumbnail.webp",
      alt: "A person and a laptop at the top, then a shield with a tick, an app, a second ticked shield and a database: every step down is checked",
      sketch: {
        src: "/images/zero-trust-sketch.svg",
        alt: "Line drawing of a person and a laptop above a ticked shield, an app window, another ticked shield and a database, in one column",
      },
    },
    definition:
      "Zero trust means no request is trusted because of where it comes from. Each one must prove who is asking and from what device, and gets only what it needs.",
    keywords: [
      "verify every request",
      "identity",
      "device posture",
      "mutual TLS",
      "Verified Access",
      "microsegmentation",
    ],
    components: [
      {
        name: "What it replaces",
        description:
          "A firewall round the office and a VPN through it. Once inside, an attacker could move to almost anything.",
      },
      {
        name: "Identity first",
        description:
          "People sign in through SSO (#049) with MFA. Services sign their calls with IAM, or show each other certificates (mutual TLS).",
      },
      {
        name: "The network still helps",
        description:
          "Security groups (#036) still limit who can connect. They are one layer (#090), not the proof of who you are.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "An engineer opens an internal tool from a café. There is no VPN: the request meets a checkpoint, such as AWS Verified Access.",
      },
      {
        step: 2,
        description:
          "The checkpoint tests who they are and the state of their laptop against a policy, on every request.",
      },
      {
        step: 3,
        description:
          "The tool calls the orders service with its own role, and that call is checked again. Being inside earns nothing.",
      },
      {
        step: 4,
        description:
          "Every decision is logged. If the laptop stops meeting the policy, the next request is refused.",
      },
    ],
  },
  {
    id: "multi-account-strategy",
    cardNumber: "#094",
    type: "SECURITY",
    title: "Multi-Account Strategy",
    image: {
      src: "/images/multi-account-strategy-thumbnail.webp",
      alt: "An organization at the top with two branches, a banner of rules across them, and four walled accounts below: a fault in one stays inside it",
      sketch: {
        src: "/images/multi-account-strategy-sketch.svg",
        alt: "Line drawing of a tree with a rule banner across it and four boxes at the bottom, one of them struck by a bolt that stays inside",
      },
    },
    definition:
      "A multi-account strategy gives each team or environment its own AWS account. An account is a hard wall between them, and shared rules apply to all of them from above.",
    keywords: [
      "AWS Organizations",
      "OU",
      "SCP",
      "Control Tower",
      "guardrails",
      "landing zone",
    ],
    components: [
      {
        name: "AWS Organizations",
        description:
          "Groups accounts into organizational units (OUs), such as production and sandbox, and puts them on one bill.",
      },
      {
        name: "SCPs",
        description:
          "Service control policies cap what users and roles in an account can do. They never grant access, and skip the management account.",
      },
      {
        name: "Control Tower",
        description:
          "Sets it all up: new accounts on request, a central log archive, and guardrails that prevent a mistake or detect it.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Keep the management account almost empty. Give logs and security tools accounts of their own.",
      },
      {
        step: 2,
        description:
          "Give each workload separate accounts for test and production, so a mistake in one stays there (#057).",
      },
      {
        step: 3,
        description:
          "Attach SCPs to the OUs: block the regions you don’t use, and stop anyone turning CloudTrail off.",
      },
      {
        step: 4,
        description:
          "People sign in once through IAM Identity Center (#049), then take a role in the account they need.",
      },
    ],
  },
  {
    id: "well-architected-framework",
    cardNumber: "#095",
    type: "DESIGN",
    title: "Well-Architected Framework",
    image: {
      src: "/images/well-architected-framework-thumbnail.webp",
      alt: "A gabled roof with a tick in it, held up by six glowing pillars of equal height on one wide step",
      sketch: {
        src: "/images/well-architected-framework-sketch.svg",
        alt: "Line drawing of a church front: a steeple and a gable with a tick in it, standing on six equal pillars",
      },
    },
    definition:
      "The AWS Well-Architected Framework is a set of questions and best practices for judging a design. It rests on six pillars, and a review shows where a workload falls short of them.",
    keywords: [
      "AWS",
      "six pillars",
      "architecture review",
      "trade-offs",
      "lens",
      "high risk issue",
    ],
    components: [
      {
        name: "Six Pillars",
        description:
          "Operational excellence, security, reliability, performance efficiency, cost optimization and sustainability.",
      },
      {
        name: "Lenses",
        description:
          "Extra questions for one kind of workload, such as serverless or SaaS, asked on top of the six pillars.",
      },
      {
        name: "AWS Well-Architected Tool",
        description:
          "Asks the questions in the AWS console, then lists the high and medium risk issues in your answers.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Pick one workload: the code and AWS resources that together deliver something the business needs.",
      },
      {
        step: 2,
        description:
          "Answer each pillar’s questions with the people who build and run it. It is a conversation, not an audit.",
      },
      {
        step: 3,
        description:
          "Fix high risk issues first. Where pillars pull apart, choose on purpose: more availability (#050) costs more.",
      },
      {
        step: 4,
        description:
          "Save a milestone, and review again when the design changes, to see what improved.",
      },
    ],
  },
  {
    id: "regions-azs-edge-locations",
    cardNumber: "#096",
    type: "NETWORK",
    title: "Regions, AZs and Edge Locations",
    image: {
      src: "/images/regions-azs-edge-locations-thumbnail.webp",
      alt: "A Region drawn as one frame around three separate zones: the middle one is struck by lightning while the other two carry on, and dashed lines run down to five small edge sites",
      sketch: {
        src: "/images/regions-azs-edge-locations-sketch.svg",
        alt: "Line drawing of a box holding three smaller boxes, the middle one struck by a bolt and the outer two ticked, with dashed lines down to five small rings",
      },
    },
    definition:
      "AWS runs in Regions around the world. Each Region is split into Availability Zones that fail separately, and edge locations sit close to users to answer them faster.",
    keywords: [
      "Region",
      "Availability Zone",
      "AZ",
      "edge location",
      "point of presence",
      "latency",
    ],
    components: [
      {
        name: "Region",
        description:
          "A separate geographic area. Your data stays in the Region you pick unless you copy it out.",
      },
      {
        name: "Availability Zone",
        description:
          "One or more data centers with their own power and network. Zones sit up to 100 km apart, a few milliseconds from each other.",
      },
      {
        name: "Edge Location",
        description:
          "A small site near users, one of hundreds. CloudFront caches content there (#002), and Route 53 answers DNS from there (#006).",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Pick a Region by where your users are, what the law says about their data, the services it has, and the price.",
      },
      {
        step: 2,
        description:
          "Run each part in at least two Availability Zones, so losing one leaves the rest serving (#050).",
      },
      {
        step: 3,
        description:
          "Put CloudFront in front, so users reach a nearby edge location instead of crossing the world.",
      },
      {
        step: 4,
        description:
          "Add a second Region only if surviving the loss of a whole Region is worth its cost (#053).",
      },
    ],
  },
  {
    id: "route-53-routing-failover",
    cardNumber: "#097",
    type: "NETWORK",
    title: "Route 53 Routing and Failover",
    image: {
      src: "/images/route-53-routing-failover-thumbnail.webp",
      alt: "A name at the top asks a gold junction which way to go: the path to the left server is crossed out and its pulse is flat, so the answer is the green server on the right, whose pulse is beating",
      sketch: {
        src: "/images/route-53-routing-failover-sketch.svg",
        alt: "Line drawing of a name box over a diamond, with a crossed-out dashed line to a silent server and a solid arrow to one with a beating pulse",
      },
    },
    definition:
      "DNS can do more than look up a name. Route 53 picks which address to answer with, by health, distance or share of traffic, and stops giving out one that fails its checks.",
    keywords: [
      "Route 53",
      "routing policy",
      "failover",
      "health check",
      "latency routing",
      "weighted routing",
    ],
    components: [
      {
        name: "Failover Routing",
        description:
          "Answers with the primary while it is healthy, and with the standby when it is not. This is active-passive.",
      },
      {
        name: "Latency and Geolocation Routing",
        description:
          "Latency picks the Region that answers fastest. Geolocation goes by where the user is, for language or law.",
      },
      {
        name: "Weighted Routing",
        description:
          "Splits traffic in the shares you set, such as 95 to 5, for a canary release (#077) or a slow move.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Create several records with the same name, one for each place that can answer.",
      },
      {
        step: 2,
        description:
          "Attach a health check to each. A record without one always counts as healthy.",
      },
      {
        step: 3,
        description:
          "Keep the TTL short, such as 60 seconds: resolvers go on using the old answer (#006) until it runs out.",
      },
      {
        step: 4,
        description:
          "Test the failover. If every record is unhealthy, Route 53 treats them all as healthy and still answers.",
      },
    ],
  },
  {
    id: "cost-optimization",
    cardNumber: "#098",
    type: "DESIGN",
    title: "Cost Optimization (FinOps)",
    image: {
      src: "/images/cost-optimization-thumbnail.webp",
      alt: "A large dashed outline shrinks to fit a small green stack of servers, a gold tag hangs from the stack, and beside it three bars of cost step down",
      sketch: {
        src: "/images/cost-optimization-sketch.svg",
        alt: "Line drawing of a dashed box with arrows pointing in to a smaller stack of servers, a tag tied to it, a ruler underneath and three bars getting shorter",
      },
    },
    definition:
      "Cost optimization is paying only for what you need. FinOps is the habit behind it: the engineers who build a system see what it costs, and own that number.",
    keywords: [
      "FinOps",
      "right-sizing",
      "Savings Plans",
      "Reserved Instances",
      "Spot",
      "cost allocation tags",
    ],
    components: [
      {
        name: "Right-Sizing",
        description:
          "Match the size to measured use. Compute Optimizer reads your metrics and suggests a smaller, or larger, instance.",
      },
      {
        name: "Commitments",
        description:
          "Savings Plans and Reserved Instances cut the price, by up to 72%, if you commit to one or three years of use.",
      },
      {
        name: "Spot Instances",
        description:
          "Spare capacity at up to 90% off. AWS can take it back with two minutes’ notice, so use it for work that can stop.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Tag everything by team and environment, then turn the tags on for billing, so each cost has an owner.",
      },
      {
        step: 2,
        description:
          "Remove waste first: idle instances, unattached volumes, old snapshots.",
      },
      {
        step: 3,
        description:
          "Right-size what is left, and only then commit to it. Otherwise you lock in the waste.",
      },
      {
        step: 4,
        description:
          "Let lifecycle policies move old S3 data to cheaper storage, and set a budget alert for surprises.",
      },
    ],
  },
  {
    id: "pay-as-you-go-trade-offs",
    cardNumber: "#099",
    type: "DESIGN",
    title: "Pay-as-You-Go Trade-Offs",
    image: {
      src: "/images/pay-as-you-go-trade-offs-thumbnail.webp",
      alt: "A balance under a running meter: two green servers sit in the left pan and a stack of gold coins in the right one, which hangs lower",
      sketch: {
        src: "/images/pay-as-you-go-trade-offs-sketch.svg",
        alt: "Line drawing of a balance with a meter on top, a pair of servers in one pan and a heavier pile of coins in the other",
      },
    },
    definition:
      "In the cloud you pay for what runs, for as long as it runs. Every spare copy kept for safety is on the bill too, so buy only the recovery your business needs.",
    keywords: [
      "pay as you go",
      "on-demand",
      "cost of availability",
      "RTO",
      "RPO",
      "standby",
    ],
    components: [
      {
        name: "Pay as You Go",
        description:
          "No upfront cost: start a server, stop it, and its compute charge stops. Its disk keeps costing until you delete it.",
      },
      {
        name: "The Price of High Availability",
        description:
          "A second copy in another zone about doubles that part’s cost, and traffic between zones is usually charged too (#050).",
      },
      {
        name: "The Price of Disaster Recovery",
        description:
          "From backups to a live second Region, each strategy (#053) recovers faster and costs more, every month.",
      },
    ],
    howItWorks: [
      {
        step: 1,
        description:
          "Ask what an hour of downtime costs, and set the RTO and RPO from that (#054).",
      },
      {
        step: 2,
        description:
          "Price each design that meets them and take the cheapest. Recovering faster than you need is money wasted.",
      },
      {
        step: 3,
        description:
          "Treat workloads differently: payments may need two Regions, while a test environment can be off at night.",
      },
      {
        step: 4,
        description:
          "Look again when the business changes, or when the bill does. Last year’s targets may not fit.",
      },
    ],
  },
] as const satisfies readonly ConceptCardData[];
