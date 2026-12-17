# DevOps City Roads and Avatar: Implementation Plan

**Spec:** `docs/superpowers/specs/2026-12-17-devops-city-roads-avatar-design.md`

## Global Constraints

Everything in the Phases 1–5 plans still holds:

- Runtime dependencies stay `next`, `react`, `react-dom` and
  `@devops/concepts`.
- Colour comes from tokens only, enforced by the art tests.
- Each drawn element stays within its budget (120), and the map stays
  within 8,000.
- `perf.spec.ts` stays green after every task.
- Only civic and domestic sites, nothing copied from the reference.
- One commit per task.
- The owner merges each PR.

Also:

- **Nothing a user touches today changes.** Picking a building opens its
  panel at once. The existing e2e suite passes unmodified, except where a
  test asserts the dashed district border.
- **Roads are data first.** No road is drawn before `roads.test.ts`
  describes it.

## PR 1: roads and Town Square

1. **Road data and contract.** Add `data/roads.ts` (avenues, streets, the
   square, gates and bridges) and door tiles on placements. Add
   `roads.test.ts` with the connectivity, overlap and crossing rules.
2. **Route grid.** Add `lib/roads.ts`, with the road-tile grid and a
   breadth-first route. Unit tests.
3. **Tokens.** Add road, kerb, square and prop tokens to `globals.css`.
   Extend the token test.
4. **Avenues and square.** A `Roads` layer under the districts: avenue
   surface, centre line, kerbs, and the square with its notice board.
5. **Streets.** Pave each district's lanes in its own colour. Reconcile
   each district's ground features: fold Relay's road into the network, add
   canal bridges at Quay, and add Medina's gate arches at street exits.
6. **One city.** Remove the dashed borders, limit district tint to
   paving, and move the name signs to street entrances.
7. **Props.** Street trees and lamps along the avenues, within 150
   elements. Update the budget test.
8. **E2E and review shots.** Roads render, there is no overflow, axe is
   clean, and the existing suite is green. Take far, mid and near shots.

## PR 2: avatar

9. **Avatar art.** `art/avatar/*`: the chosen character in four facings,
   within 120 elements, with its art tests.
10. **Walker.** A `useWalker` hook: route, a requestAnimationFrame
    position written through a ref, speed and the 3-second cap,
    interrupt and replan, and the reduced-motion jump. Unit tests with a
    fake clock.
11. **Depth slotting.** Insert the avatar into the painter's order at its
    depth key. Unit test for passing behind a building.
12. **Wiring.** Picking a building starts a walk and the panel opens at
    once. A road click walks there. A deep link starts the avatar at the
    building's door. The camera eases after the avatar.
13. **Walk mode.** A map-control toggle, arrow keys and WASD stepping, the
    "Enter ⟨building⟩" sign, and Enter to open. With walk mode off the
    keyboard pans as before.
14. **Announcements.** The polite live region for "Walking to…" and
    "Arrived at…".
15. **E2E, perf and review shots.** Walk, deep link, walk mode, passing
    behind a building, `perf.spec.ts` with the avatar walking, and shots of
    the avatar in each facing.
16. **Docs.** Update `CLAUDE.md` and `city/README.md`.
