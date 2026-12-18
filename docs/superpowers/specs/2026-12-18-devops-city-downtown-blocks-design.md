# DevOps City: downtown blocks and street dressing

Date: 2026-12-18. Status: approved. On 2026-12-18 Huy picked draft C, "Downtown blocks", from three road drafts:

- A: street dressing only;
- B: boulevards with planted medians;
- C: downtown blocks.

## Goal

The mixed grid (2026-12-17) looks good. It should now read as a city with roads rather than plots with paths between them.

## Layout

- Each of the 9×7 cells is still one 2×2 plot, but the road before each cell now has a width of its own:
  - columns: `0, 0, 2, 2, 1, 1, 2, 2, 0, 0`
  - rows: `0, 0, 2, 1, 1, 2, 0, 0`
- A zero-width road puts two plots back to back. The corner quarters of town become blocks of four buildings, and the columns and rows beside the square become blocks one plot wide.
- Two-lane roads run between the blocks and loop round the Town Square. The square is now the 8×8 tiles between those roads, with the one-tile lanes inside it paved as square.
- The world is 32×24 tiles, and `SPAWN` is (16, 12).
- The same cells, parks and `mixDistricts` order apply, so every building keeps its neighbours.
- Doors still try a plot's front edges first, then its back, because a block's inner plots meet at the front.

## Street dressing

- Asphalt carriageways have a sidewalk along every kerb. The sidewalk is one wide outlined stroke on the kerb path, drawn twice: outline, then fill.
- A dashed centre line runs down every segment, a segment being a straight stretch between crossings.
- A zebra crossing marks each segment end that meets a two-lane road or the square.
- Main-road segments get a street lamp on the kerb nearer the middle of town. Every third one also gets a parked car in its outer lane, in one of three tones.
- Lamps and cars are props, drawn in painter's order with the buildings and the robot.
- New tokens are `--sidewalk`, `--lamp-post`, `--lamp-glow`, `--car-0..2` and `--car-glass`, and `--road` is now asphalt.
- There are no people, as before.

## Contracts

- `roads.test.ts`:
  - every band runs from ring to ring;
  - roads between the blocks are two lanes;
  - every building has a road along an edge;
  - all earlier rules still hold.
- `streets.test.ts`:
  - segments cover carriageway only, and end at a crossing;
  - there is one centre line per segment and one zebra per major end;
  - lamps and cars stand on roads, off plots and inside the town.
- The map is about 2,550 elements, against a budget of 8,000.

## Not in scope

Moving traffic and pedestrians. A parked car can stand in the robot's path, and the robot passes through it.
