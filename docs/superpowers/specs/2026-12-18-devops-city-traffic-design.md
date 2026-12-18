# DevOps City: cars with wheels, driving round town

Date: 2026-12-18. Huy's request: "the cars don't have wheels, please improve the cars design and make them driving around the city".

## Car

`art/town/Car.tsx` draws each car in four facings:

- a body, with a glazed cabin set back from the nose;
- two wheels (tyre and hub) on the long side the viewer sees;
- headlights or tail lights on the end the viewer sees.

New tokens are `--tyre`, `--hub` and `--car-tail`. The car's paint is one of `--car-0` to `--car-2`.

## Driving

- **Loops.** `lib/traffic.ts` defines two two-lane loops: the ring avenue and the roads round the Town Square.
- **Direction.** Cars keep right: the inner lane runs clockwise and the outer lane anticlockwise.
- **Cars.** Each ring lane has 3 cars and each square lane has 2, making 10.
  - All cars drive at 1.5 tiles a second, evenly spaced, so no car catches another.
  - No two loops share a lane.
- **Lamps.** Lamps stand on the inner kerb, clear of both lanes.
- **Parked cars.** The parked cars are gone. Every car now drives.
- **Rendering.**
  - `useTraffic` runs one `requestAnimationFrame` loop for all the cars and writes each car's transform through a ref.
  - It sets React state only when a car turns or reaches a new tile.
  - That state change re-slots the car in the painter's order, so a car passes behind buildings and props nearer the viewer.
- **Reduced motion.** Under reduced motion the cars wait where they start.

## Contracts

`traffic.test.ts` checks four things:

- every car stays on carriageway, off the square;
- no two cars come within about a tile of each other;
- no car passes within 0.3 tiles of a lamp;
- every lap returns a car to its start.

The e2e perf spec (30fps panning on a throttled phone) still passes.

## Not in scope

Cars on the one-lane streets, traffic lights, and cars yielding to the robot. The robot still passes through a car.
