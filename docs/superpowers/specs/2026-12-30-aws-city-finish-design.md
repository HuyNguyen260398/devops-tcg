# AWS city, step 5: finish Cloud City

Date: 2026-12-30. Status: approved by Huy on 2026-12-30.

Cloud City is open to everyone. Six of its 23 quarters have their own buildings and checked cards. This step does the same for the other 17, and puts cars on its streets. It is the last step of the plan "A second city for AWS services".

## Intent

A visitor who walks past the first six quarters finds DevOps City's houses in other colours, and cards that say "Not yet checked against Amazon's pages." After this step every building in Cloud City is its own, every card has been checked, and the streets are alive.

## Goals

- All 282 services stand in buildings made for Cloud City. That is 58 new buildings for 17 quarters.
- The remaining 193 cards are checked against Amazon's pages, and the "Not yet checked" line is gone from the site.
- Cars drive on Cloud City's streets.
- Search engines may list all 282 service pages, and a sitemap leads them there.
- The first visit is no slower, and panning on a slow phone stays above 30 frames a second.

## Non-goals

- A new street layout, or moving any service. Every building keeps its place and its address.
- New services, new DevOps cards, or new links between the two cities.
- Changes to DevOps City or to the deck at tcg.nghuy.link.

## The 58 buildings

As in step 4, each quarter has one landmark and up to three types that its other services share. The types say what the services do.

| Quarter                      | Landmark                                      | Types                                                                                                                                                                                                                                                     |
| ---------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Management (34)              | Observatory: CloudWatch                       | Registry for accounts, rules and records (Organizations, Config, CloudTrail). Works yard for setting up and running (CloudFormation, Systems Manager, AppConfig). Weather station for health and advice (AWS Health, Trusted Advisor, Compute Optimizer). |
| Cloud financial (6)          | Bank: Billing and Cost Management             | Savings house (Savings Plans, Flat-Rate Plans). Pay office (Payments Manager). Clerk's office (Pricing Calculator, Ops Agent for FinOps).                                                                                                                 |
| Developer tools (22)         | Assembly hall: CodePipeline                   | Machine shop for build, test and release (CodeBuild, CodeDeploy, X-Ray). Drafting studio for writing code (CDK, Kiro, Cloud9). Tool shed for commands and kits (CLI, CloudShell, Corretto).                                                               |
| Application integration (9)  | Sorting office: SQS                           | Radio mast for messages to many (EventBridge, SNS, Amazon MQ). Signal box for steps in order (Step Functions, SWF, MWAA). Exchange for data between firms and apps (AppFlow, B2B Data Interchange).                                                       |
| Analytics (19)               | Dam and reservoir: Lake Formation             | Pumping station for streams (Kinesis, Data Firehose, MSK). Treatment works for preparing and sharing (Glue, EMR, Clean Rooms). Gauge house for asking and seeing (Athena, Redshift, OpenSearch Service).                                                  |
| Machine learning and AI (32) | Academy with a glass dome: Bedrock            | Lecture hall for models and agents (Nova, Amazon Q, SageMaker AI). Listening studio for sight, sound and language (Rekognition, Polly, Textract). Laboratory for one field or task (HealthLake, Personalize, CodeGuru).                                   |
| Front-end web and mobile (4) | Pavilion with a big screen: Amplify           | Switchboard (AppSync). Phone test lab (Device Farm). Map house (Location Service).                                                                                                                                                                        |
| Business applications (15)   | Office tower: Connect Customer                | Call centre (the other Connect services, Chime SDK). Mail room (SES, End User Messaging, WorkMail). Shop front (App Studio, AppFabric, Supply Chain).                                                                                                     |
| End user computing (6)       | Shared office tower: WorkSpaces               | Studio terrace (WorkSpaces Applications, WorkSpaces Core). Kiosk (Thin Client, Secure Browser). Projection booth (DCV).                                                                                                                                   |
| Customer enablement (9)      | Market hall: Marketplace                      | Help desk (Support, re:Post, re:Post Private). School (Training and Certification). Consulting house (Professional Services, Managed Services, Partner Central).                                                                                          |
| Migration and transfer (11)  | Airport terminal: DMS                         | Removal depot for whole systems (Transform MGN, Elastic VMware Service). Freight ramp for files (DataSync, Transfer Family). Survey office for looking first (Application Discovery Service, Schema Conversion Tool).                                     |
| Media services (10)          | Television tower: Elemental MediaLive         | Studio (IVS, Deadline Cloud, Elemental Inference). Film lab (MediaConvert, MediaPackage, MediaTailor). Dish park (MediaConnect, Elemental On-Premises).                                                                                                   |
| Game tech (2)                | Arena: GameLift Servers                       | Arcade: GameLift Streams.                                                                                                                                                                                                                                 |
| Internet of Things (10)      | Hub with a sensor mast: IoT Core              | Device workshop (FreeRTOS, IoT ExpressLink, IoT Wireless). Greenhouse (IoT Greengrass, IoT SiteWise, IoT TwinMaker). Garage (IoT Device Management, IoT Device Defender, IoT FleetWise).                                                                  |
| Satellite (1)                | Great dish: Ground Station                    |                                                                                                                                                                                                                                                           |
| Quantum technologies (1)     | Glass laboratory with a golden cooler: Braket |                                                                                                                                                                                                                                                           |
| Blockchain (2)               | House of linked blocks: Managed Blockchain    | Pattern shop: Blockchain Templates.                                                                                                                                                                                                                       |

Each quarter keeps its colour. A service closed to new customers stays grey. The build plan lists where all 193 services stand. No building shows a brand or a logo.

## The cards

Each of the 193 cards is read against Amazon's own page for that service, as the first 89 were: what the service is, its parts, how it works, whether it is closed, in preview or ending, and on which date. Wrong or outdated facts are corrected, nothing else is rewritten. In the first 89, 13 cards needed a correction, so expect about 28 here. A list of the corrections goes in each pull request.

If a page cannot be read or does not settle a fact, the card says less rather than guess, and the pull request names it.

A quarter goes live complete: its buildings, its checked cards and its place in search engines come together.

## The cars

Sixteen cars drive four routes, one in each corner of the city, two lanes each. They use the kinds of car that already exist. The routes keep off the highway, so a town car never meets a highway car and no new rules of the road are needed. The middle stays calm: only the highway and the two southern routes pass the park.

The cars show only once the city itself is there, not while it is still a skyline. Under reduced motion they stand still.

## Approaches

**How to deliver it**

- **Three rounds, each live when merged (proposed).** You see progress and can correct the style early. Each round is about 60 cards, which is still possible to look through.
- **All at once.** One merge, but a pull request with 58 buildings and 193 cards that nobody can check, and nothing to see until the end.
- **One quarter at a time.** The easiest to look at, but 17 merges for you.

**How the cars drive**

- **Four closed routes off the highway (proposed).** Cars never meet. Tried out: 99 bytes on the first load, and panning stayed at 60 frames a second.
- **A ring road round the whole city.** It looks grander, but crosses the highway twice, so highway cars would have to learn to wait there too.
- **Cars that go anywhere.** The liveliest, but it needs traffic rules at 60 crossings, and far more code than the first load has room for.

**What the buildings are made of**

- As in step 4, solids described once for both the 3D and the flat map. That worked well, so no other way is proposed.

## Smaller things that finish the job

- **Sitemap.** Search engines may list the pages today, but nothing leads them there. A `sitemap.xml` lists the map, the 99 DevOps buildings, Cloud City and its checked services.
- **The way home after a failed journey.** If Cloud City does not load on the way there, the map glides back to DevOps City by itself, with the message. Today the visitor is left over a grey skyline.
- **Clearing up.** When the last quarter has its own buildings, the code that borrows and recolours DevOps City's houses goes. Its trees, small parks and lamps stay in use.

## Limits

Measured with 58 stand-in buildings (step 4's, reshaped and recoloured so that each is different) and the sixteen cars:

|                                                 | Now      | Trial      | Limit                           |
| ----------------------------------------------- | -------- | ---------- | ------------------------------- |
| First load, bytes                               | 227,827  | 227,926    | 228,000, unchanged              |
| Cloud City's 3D file, bytes                     | 91,262   | 98,341     | 94,000, to be raised to 104,000 |
| Panning on a slowed-down phone, frames a second | 59 to 60 | 57.5 to 60 | at least 30, unchanged          |

- The first load has almost nothing to spare. Showing the cars only once the city is there needs a little more code than the trial had. If it does not fit, that code goes into the part fetched with the city.
- The part every visitor fetches after the map, about 11 KB, may grow by at most 500 bytes. The list of which service stands where is therefore written as one digit a service.
- The real buildings may come out larger than the stand-ins. The limit leaves about 6 KB for that.

## Errors

Nothing new can fail for a visitor of DevOps City. Whatever does not load is handled as today, but for the way home described above.

## Tests

- Every one of the 282 services has a building type, each type is used, and each landmark is the one named here.
- Every building stays on its plot, and its height is the one the labels and taps use.
- No two cars ever come near each other, none leaves the road or touches a lamp, and none enters the highway.
- There are no cars before the city is there.
- The sitemap names exactly the pages that search engines may list.
- A failed journey ends in DevOps City, with the message, in the flat and the 3D map.
- The size and slow-phone tests, now with the cars.

## Delivery

Three rounds, one pull request each. Each gets one fresh review.

1. **71 cards, 16 buildings:** Management, Cloud financial, Developer tools and Application integration. Also the cars and the way home.
2. **70 cards, 16 buildings:** Analytics, Machine learning and AI, Front-end and Business applications. Also the sitemap.
3. **52 cards, 26 buildings:** End user computing, Customer enablement, Migration, Media, Game tech, Internet of Things, Satellite, Quantum and Blockchain. Also the clearing up.

After approval comes a build plan, which you approve too.
