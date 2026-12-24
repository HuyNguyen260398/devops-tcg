# DevOps City Vehicles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Seven new kinds of vehicle in the city's traffic, in 3D and on the drawn map.

**Architecture:** `lib/fleet.ts` holds the looks and their sizes; traffic and highway name a look per vehicle and keep bodies apart; `art/town/Vehicle.tsx` draws them with the kit; the exporter lifts every look into the model.

**Spec:** `docs/superpowers/specs/2026-12-24-devops-city-vehicles-design.md`

## Global Constraints

- 10 town and 8 highway vehicles, as before. Speeds and loops unchanged.
- Outer lanes: vehicles at most 1 tile long. No two bodies ever touch.
- Model < 90,000 bytes; 3D total < 220,000; first load within +5,000.
- Theme tokens only. No new dependencies.

## Review Focus

- A long vehicle at a corner, or crossing a loop: body-to-body tests in Task 1.
- A truck held at the ring must not wait for ever, nor stop where town cars drive: the twenty-minute drive in Task 1.
- The model's meshes and the vehicles must agree on the order of looks: Task 3.

### Task 1: The fleet, and room for long bodies

- [ ] `lib/fleet.ts` + test: `LOOKS`, `BODY`, `bodyOf`, `clearance`.
- [ ] `lib/traffic.ts`, `lib/highway.ts`: a `look` per vehicle; give way by `clearance`. Tests: town bodies never touch, outer lanes hold no long vehicle, no body meets another in twenty minutes, waits stay short, every look is on the road.

### Task 2: Draw the vehicles

- [ ] `art/town/Vehicle.tsx` + test replaces `Car.tsx`; tokens in `globals.css`; `CityMap` places long bodies by the tiles they cover. Tests: every look and facing draws inside its frame with known tokens, and at most 45 elements.

### Task 3: Vehicles in the 3D city

- [ ] `export.tsx` lifts `LOOKS`; `CityScene.ts` picks the mesh by look and sizes the shade and beam to the body. Tests: one mesh a look and facing, the size limits hold.

### Task 4: Check and document

- [ ] Screenshots of both maps, day and night, desktop and phone; whole suite; `CLAUDE.md`.
