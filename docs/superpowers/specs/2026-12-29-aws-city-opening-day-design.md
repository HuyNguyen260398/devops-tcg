# AWS city, step 4: opening day

Date: 2026-12-29. Status: approved by Huy on 2026-12-29.

Steps 1 to 3 are live behind `?aws=1`: both cities on one map, a card and an address for each of the 282 services, logos, and the first 89 cards checked against Amazon's pages. This step gives the six checked quarters their own buildings and opens Cloud City to every visitor. The whole plan is in the project's doc "A second city for AWS services: plan".

## Intent

Let everybody who comes to city.nghuy.link find Cloud City, and have it look like its own place when they get there. Today it is only for those who know the address, and it is built from DevOps City's old houses in other colours.

## Goals

- Every visitor sees Cloud City's skyline across the desert and can travel there, with no special address.
- Security, Compute, Storage, Databases, Networking and Containers (89 services) have their own modern buildings: one landmark and three types each, 24 in all.
- A building says something about its service: keys lie in a vault, S3 is the great warehouse, containers stand in a port.
- Search engines may list the pages of the 89 checked services.
- The first visit to DevOps City is no slower than today.

## Non-goals

- Buildings and card checks for the other 17 quarters (193 services). That is step 5.
- Cars on Cloud City's own streets. The plan placed them with the first real quarters; this design moves them to step 5, so that opening adds as little moving at once as possible. The highway's cars still drive between the cities.
- New card texts, or any change to the deck at tcg.nghuy.link.

## What a visitor will see

- **At city.nghuy.link** the map opens on DevOps City as now. A moment later the skyline of Cloud City stands across the desert, with the "Go to Cloud City" button. If that part does not load, nothing is said and DevOps City works as before.
- **In Cloud City** six quarters have their new buildings. The other 17 keep their borrowed ones, and their cards still open and still say "Not yet checked against Amazon's pages."
- **On the cards** of DevOps buildings that cover a service, the link to that service shows for everybody.
- **Addresses** lose `?aws=1`. Old links that have it keep working.

## The 24 buildings

| Quarter    | Landmark             | Three types                                                                                                                                                                                                                              |
| ---------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Security   | Courthouse: IAM      | Vault for keys and secrets (KMS, Secrets Manager, Macie: 11). Gatehouse for who and what gets in (Cognito, WAF, Shield: 12). Watch office for what looks out for trouble (GuardDuty, Inspector, Security Hub: 8).                        |
| Compute    | Power station: EC2   | Turbine hall for machines you run (Lightsail, Batch, Auto Scaling: 6). Solar field for serverless and tools (Lambda, App Runner, SAM: 5). Substation for compute near the user and clusters (Outposts, Local Zones, ParallelCluster: 5). |
| Storage    | Great warehouse: S3  | Silos for disks and file systems (EBS, EFS, FSx). Cold store for archives (Glacier, Backup). Depot with a truck for data on the move (Snowball, Storage Gateway, Elastic Disaster Recovery).                                             |
| Databases  | Domed library: RDS   | Archive tower (Aurora, Aurora DSQL, Oracle, Timestream). Reading room (DynamoDB, DocumentDB, Keyspaces, Neptune). Glass hall for memory (ElastiCache, MemoryDB).                                                                         |
| Networking | Central station: VPC | Bus terminal for what routes requests (ELB, API Gateway, Cloud Map: 6). Control tower for worldwide traffic (Route 53, CloudFront, Global Accelerator). Bridge for private ways in (Direct Connect, VPN, Verified Access).               |
| Containers | Quay crane: EKS      | Container yard (ECR, App2Container). Gantry crane (ECS). Port office (Fargate, ROSA).                                                                                                                                                    |

Each quarter keeps the colour it has now. A service closed to new customers stays grey.

A working draft of all 24 stands in the real 3D city; the pictures come from it. The build finishes the details: some white roofs are too bright, and closed buildings need to stay readable.

## Approaches

**How everybody finds it**

- **After the map is up (proposed).** The page loads as now, then fetches the skyline and the way there, about 11 KB. The city itself is fetched only when somebody travels.
- **With the first page.** The skyline would be there at once, but it breaks the first load's limit of 228,000 bytes by about 10 KB.
- **Only a button.** The least to load, but nobody sees that there is a second city until they press it.

**How the buildings are made**

- **Built directly as 3D solids, as the central park is (proposed).** One description gives both the 3D building and the flat picture for devices without 3D, so the two always match.
- **Drawn by hand as the DevOps buildings are, then lifted to 3D.** Richer detail, but several times the work for each building, and more to download. The new city's look is cleaner and more modern anyway.

**What the 17 unfinished quarters look like**

- **They keep the borrowed buildings (proposed).** The city looks full on the first day.
- **Plain pale blocks.** More honest about what is finished, but two thirds of the city would look empty. The cards already say which services are not checked.

## How it works

### The buildings

A new `scripts/model/quarters.ts` describes the 24 as solids on a 2x2 plot, with roofs, domes and lit windows added to the kit in `solids.ts`. A list says which type each of the 89 services has; a test holds that every service in the six quarters is on it, and that no type is unused. The model and the pictures are both made from it. Windows light up at night as elsewhere.

### Opening

`useTowns` fetches the way to Cloud City for everyone, after the map's first drawing. The code that tells trial visitors from others goes away. The offline copy of the site then includes the way there (about 11 KB); the city itself is kept, as now, once somebody has been there.

`/aws/` and the 89 checked pages stop asking search engines not to list them. The other 193 keep asking until their quarter is checked. The list of checked quarters that already exists decides both.

### A fault to mend on the way

Opening an address under `/aws/` leaves the flat pictures of the buildings lying over the 3D ones until a building is tapped. Travelling there from DevOps City does not. This is on the live site now, and I found it while drafting. It is mended first, with a test.

## Limits

Measured on the draft:

|                                                          | Now           | Draft   | Limit                          |
| -------------------------------------------------------- | ------------- | ------- | ------------------------------ |
| First load                                               | 227,860 bytes | 227,820 | 228,000, unchanged             |
| Cloud City's 3D file, only for those who go              | 86,064 bytes  | 90,359  | 90,000, to be raised to 94,000 |
| Panning on a slowed-down phone, with the skyline for all | passes        | passes  | 30 frames a second, unchanged  |

The first load has only 180 bytes to spare, so anything else the opening needs goes in the part that is fetched later.

## Errors

- **The way there does not load:** no skyline and no button. The next visit tries again. A visitor who asked for it, by an `/aws/` address, still gets the message and Try again.
- **The city does not load on the journey:** as now, the traveller stays in DevOps City and can try again.
- **No 3D, data saver or an old device:** the flat map shows the new buildings too, from the same description.

## Tests

- Every service in the six quarters has a type, each type is used, and the landmarks are IAM, EC2, S3, RDS, VPC and EKS.
- Every building stays on its plot and under the height the map allows.
- A plain visit to `/` shows the button, travels there and comes back, in the flat and the 3D map.
- A visit where the way there fails shows DevOps City with no message.
- A checked service's page may be listed, an unchecked one may not.
- An `/aws/` address shows no flat pictures once the 3D is in front.
- The size and slow-phone tests, now with the skyline for all.

## Delivery

Two pull requests, so that you can look before everybody else does:

1. The 24 buildings and the mended fault. Still behind `?aws=1`. You look at them on your phone.
2. The opening. Merging it is opening day. To close the city again, revert it.

After approval comes a build plan, which you approve too.
