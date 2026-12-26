# DevOps City: polish

Date: 2026-12-26. Status: direction chosen by Huy on a card on 2026-12-26 ("Polish the current city": no new buildings, speed, phone and ease-of-use improvements). The list below comes from trying the built site; Huy approves it by merging the pull request.

## What was found

| Where                                 | Today                                                                                                                              |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Phone, 390×664, a building's card     | "Read more" is under the fold, and what it adds is read through a window about 230px high                                          |
| Phone on its side, 844×340            | The card shows 32px of text, and its buttons are cut off                                                                           |
| Phone, "Show the whole city"          | Shows about half of it: the camera stops at 0.35 and the city needs 0.14                                                           |
| Phone, a flick                        | The map stops dead when the finger lifts                                                                                           |
| Search                                | A building's exact title is not the first result for 20 of the 99 titles; Enter does nothing; district names never say their topic |
| A phone four times slower, 1.6 Mbit/s | Bare sand for about 3 seconds with no word of what is coming, and the 3D files are only asked for once the browser is idle         |

Panning costs under 4ms of script a move, and installing the offline copy does not slow the first visit (8.7s against 8.5s without it), so neither is touched.

## The changes

1. **Card.** "Read more" leaves the scrolling body for a footer that is always in view. Below 1024px the footer is one row: Read more, then Previous and Next as arrows that keep their full names for screen readers. The card has three places to be (`lib/popover.ts`):
   - `hang`: over the building with a tail, as today. Every peek, except on a short map.
   - `fill`: the whole height of the map. Read more below 1024px.
   - `beside`: next to the building at up to the map's height. Read more from 1024px, and everything on a short map (a phone on its side).

   Reading more still never moves the camera.

2. **Map controls** step aside on a phone while a card is open, instead of peeking out from under it. A pinch still zooms.
3. **Whole city.** The camera may go out as far as the whole city needs. The city still opens at 0.35 on a phone, where buildings can be told apart.
4. **Flick.** A finger that lifts while moving leaves the map gliding to a stop. Any touch, key, wheel or button stops it, and a touch that stops it opens nothing. Off under reduced motion, after a pinch and for a mouse.
5. **Search.** Best match first (the title, a word of it, its start, then keywords, then the rest), districts in the order of their best match. Enter opens the first. Each district names its topic.
6. **Start.** "Drawing the city…" shows until the map does. The 3D files are asked for as soon as the map is up; building the 3D still waits for a quiet moment.

## Approaches

- **Many small fixes to what is there (chosen):** each stands alone, nothing learned about the city changes.
- **A bottom sheet for phones:** the usual phone pattern, but it undoes the card over the building that Huy chose on 2026-12-19.
- **Splitting the drawing so the map shows in parts:** only 17% of it is off the screen on a phone at first, so it would save little for the risk.

## Contracts

No new dependencies. The first load grows by 1.2 KB, for which `scripts/size.test.ts` makes room; the 3D limit does not move. The map keeps its 30fps test. Every commit passes on its own.
