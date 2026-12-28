# AWS city, step 3: service cards and their addresses

Date: 2026-12-28. Status: proposed, waiting for Huy's approval.

Step 2 is done: both cities stand on one map behind `?aws=1`, and Huy's iPhone held about 60 frames a second with pauses under 50 ms. This step gives each of the 282 services its real card and its own address. The city stays a trial: nothing links to it yet. The whole plan is in the project's doc "A second city for AWS services: plan".

## Intent

Make Cloud City worth visiting for what it teaches. Today a service's card says only its name and quarter.

## Goals

- Every service's card has a definition, keywords, components and how it works, from Huy's flash cards.
- Every service has an address, such as `https://city.nghuy.link/aws/s3/`, that opens straight on it.
- Searching for "queue" finds SQS, not only services with the word in their name.
- "a guide to AWS services" stands beside the name "Cloud City", which Huy chose on 2026-12-28.
- A visitor to DevOps City sees no change and downloads none of this.

## Non-goals

- Opening the city to everyone. That is step 4, with six finished quarters.
- Checking the cards against Amazon's pages. Each quarter is checked in the step that finishes it, as the plan says.
- New art, and AWS's icons, which the plan leaves out.
- Any change to the card deck at tcg.nghuy.link.

## What Huy will see

- **The card** opens like a DevOps City card: definition and keywords first, then Read more for components and how it works. There is no drawing. Under the short name on the map ("S3") stands the full one ("Amazon Simple Storage Service"). A link at the end leads to Amazon's own page for the service.
- **A line for services that are not simply available:** closed to new customers (21), in preview (2), or with an end date (8), such as "Ends on March 31, 2027". Once the date has passed it reads "Ended on".
- **A mark on cards not checked yet:** "Not yet checked against Amazon's pages." At first that is all of them.
- **Links between the cities.** Where a DevOps City building covers a service, the two cards lead to each other. About 18 do, such as AWS Lambda and Lambda. DevOps City's side of the link shows only to somebody who can reach Cloud City.
- **Addresses that hold.** Picking a service changes the address to `/aws/s3/`, and Back, Forward, refreshing and sharing all work. Closing the card leaves `/aws/`, which opens on Cloud City. On the trial, DevOps addresses keep `?aws=1`, so a refresh no longer loses the second city.
- **The list** says at its foot: "Cloud City is not affiliated with Amazon."

## Approaches

The texts come to about 72 KB zipped, nearly as much as the city's whole 3D file.

- **One file for each quarter (proposed).** The first card opened in a quarter fetches that quarter's texts, 0.4 to 8 KB, and Previous and Next stay inside the quarter. Going to the city costs nothing more than now. The cost is a short wait on the first card in a quarter on a slow connection.
- **One file for all.** The simplest, and no wait later, but everyone who travels there downloads 72 KB more, most of it never read.
- **One file for each service.** The smallest downloads, but a wait at every Next, and 282 more files.

## How it works

### The texts

`cards.json` from the flash cards goes into `city/src/towns/aws/`, without its icon names. A test matches it to the services on the map one to one, including the 26 whose map name is an abbreviation. The build writes one file for each quarter to `/towns/aws/cards/`, and one with all keywords (about 9 KB) that the list fetches when it is opened.

The card opens at once with the name and quarter it already knows, and the text follows. If the text does not come, the card says so and offers to try again. Previous, Next and Close work meanwhile.

The card's body is the same component DevOps City uses, lent to the second city's code as its other shared parts are, so the two cannot drift apart.

### The addresses

The build writes a page for each service and one for `/aws/`. CloudFront's existing rule already serves such folders, so no infrastructure changes.

A service's page carries its own card text. It is therefore readable before the map has loaded, and still readable if the city cannot load. The camera starts at the service, and never shows DevOps City on the way. An address of a service that does not exist answers with the 404 page.

An address under `/aws/` brings the second city by itself, without `?aws=1`. During the trial these pages ask search engines not to list them. Step 4 takes that away.

### Offline

The worker installs none of these pages or texts. It keeps each page and each quarter once somebody has opened it. Offline, a service that was never opened shows its name and the "could not load" message.

## Limits the tests hold

- The normal address: first load at most 228,000 bytes (226,874 now), and the map's markup byte for byte the same. The size test's own limit comes down to that figure, which settles a leftover from step 2.
- Travelling there: no more than 2 KB on top of today's files.
- Each quarter's text file: at most 9 KB zipped.
- Every service has exactly one card with a definition, five keywords, five or six components and four steps, none longer than DevOps City's limits, and a link to an Amazon page, `repost.aws` or `kiro.dev`.
- Every service has a page, and every link between the cities leads to a building that exists.
- The rules for speed, keyboard and screen readers from step 2 still hold.

## Order of work

One pull request, behind the trial address as before. It also clears the five small leftovers listed in step 2's pull request. Merging it deploys the live site, so it waits for Huy.

Then step 4, opening day: Compute, Storage, Databases, Networking, Containers and Security finished with their own art, their 89 cards checked, and the city open to everyone.

## My calls, for Huy to change

- The line "not affiliated with Amazon" was not asked for. It is there because the city uses Amazon's service names.
- The addresses work for anyone who has one, although nothing leads to them. Keeping them locked would make them impossible to try on a phone or to share.
- Infrastructure Composer's end date, December 7, 2026, has passed. It stays on the map, and its card says so.
