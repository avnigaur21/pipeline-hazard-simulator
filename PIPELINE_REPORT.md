# Pipeline Hazard Simulator Report

## What the Pipeline Simulates

The simulator models a single-issue, in-order processor. Instructions enter the pipeline one cycle apart, and each instruction is displayed cycle by cycle in a timing table.

Supported instructions:

- `ADD rd, rs, rt`
- `SUB rd, rs, rt`
- `LW rt, offset(base)`
- `SW rt, offset(base)`

Supported pipeline modes:

- 4-stage pipeline: `IF`, `ID`, `EX`, `MEM`
- 5-stage pipeline: `IF`, `ID`, `EX`, `MEM`, `WB`
- Forwarding off: consumers wait until the producer writes or completes.
- Forwarding on: ALU results and load results can be forwarded according to the rules below.

## Stage Meaning

- `IF`: instruction fetch.
- `ID`: instruction decode and register read.
- `EX`: ALU operation or effective address calculation.
- `MEM`: data memory access, or final completion in the 4-stage pipeline.
- `WB`: register write-back in the 5-stage pipeline.
- `STALL`: a bubble inserted because a dependent value is not ready.

## Hazard Logic Used

Only RAW data hazards are considered, because the assignment examples use an in-order pipeline. For each source register of an instruction, the simulator finds the nearest earlier instruction that writes the same register.

Zero registers are ignored as producers:

- `$ZERO`
- `ZERO`
- `R0`
- `$0`

### Without Forwarding

The consumer cannot read the new value until after the producer completes its write/completion stage.

For a 4-stage pipeline:

- Producer result is considered available after `MEM`.
- Consumer `ID` is scheduled at `producer.MEM + 1`.

For a 5-stage pipeline:

- Producer result is considered available after `WB`.
- Consumer `ID` is scheduled at `producer.WB + 1`.

This matches the supplied no-forwarding tables where the dependent instruction remains in `STALL` until the cycle after the producer reaches its final write/completion stage.

### With Forwarding

For ALU-to-ALU dependencies:

- The producer result is ready after `EX`.
- The consumer can use the value in its own `EX` stage.
- Adjacent dependent ALU instructions do not stall.

For load-use dependencies:

- A loaded value is ready only after the load reaches `MEM`.
- The consumer's `EX` stage must occur at least one cycle after the producer's `MEM`.

In the 4-stage assignment tables, the dependent instruction may already be in `ID`, then it stalls before `EX`. Example:

```text
I1: lw  R1, 0(R2)   IF ID EX MEM
I2: add R3, R1, R4     IF ID ST EX MEM
```

In the 5-stage test PDF, the same load-use hazard is represented by delaying `ID` by one cycle:

```text
I1: lw  R1, 0(R2)   IF ID EX MEM WB
I2: add R3, R1, R4     IF ST ID EX MEM WB
```

The simulator handles these two display conventions separately so both assignment styles match.

## Store Handling

For `SW rt, offset(base)`:

- `rt` is treated as the stored data source.
- `base` is treated as the address source.
- The instruction does not produce a destination register.

With forwarding enabled, an ALU result used by a following store does not stall in the 4-stage assignment cases, matching the provided store test case.

## Structural Assumptions

- Instructions are fetched one cycle apart.
- Instructions pass through stages in program order.
- Two instructions cannot enter the same `ID` or `EX` stage in the same cycle.
- In 5-stage mode, if an instruction is delayed before `ID`, the following instruction's `IF` is also delayed until that `ID` cycle. This matches the supplied 5-stage test tables for cases 5 and 6.
- In 4-stage mode, the assignment screenshots show later instructions being fetched one cycle apart even when an earlier instruction is stalled before `ID`, so that display convention is preserved.
- The simulator focuses on timing-table behavior for the assignment examples, not on a full hardware model with branch prediction, cache misses, exceptions, or multi-cycle functional units.

## Changes Made

- Reworked `src/lib/simulator.js` to use explicit readiness rules for 4-stage and 5-stage pipelines.
- Updated the animation clock so comparison mode runs until the longer of the forwarding and no-forwarding timelines completes.
- Added clearer instruction-entry shortcuts, sample program buttons for the supplied load-use/store test cases, and empty-input guidance on the Add button.
- Improved pipeline readability by showing the complete cycle range from the start and labeling RAW rows as either stalled or forwarded.
- Improved hazard reporting so RAW dependencies resolved by forwarding are still logged with `0` stalls instead of being hidden.
- Fixed no-forwarding timing so consumers wait until after `MEM` in 4-stage mode and after `WB` in 5-stage mode.
- Fixed forwarding timing for ALU dependencies.
- Fixed load-use timing so 4-stage forwarding tables show `ID ST EX`, while 5-stage forwarding tables show `ST ID EX`.
- Fixed 5-stage front-end blocking so later `IF` stages are delayed behind an earlier instruction waiting to enter `ID`.
- Fixed 4-stage display to use `MEM` instead of `MEM/WB`, matching the assignment screenshots.
- Removed unused imports and adjusted React state derivation so lint passes.

## Verification Performed

Checked representative assignment cases directly against the simulator:

- 4-stage no forwarding, ALU dependency: total `7` cycles.
- 4-stage forwarding, load-use dependency: total `6` cycles.
- 4-stage no forwarding, chained ALU dependency: total `10` cycles.
- 4-stage forwarding, chained ALU dependency: total `6` cycles.
- 5-stage no forwarding, ALU dependency: total `9` cycles.
- 5-stage forwarding, load-use dependency: total `7` cycles.
- 5-stage test case 5 matched the supplied table: `13` cycles without forwarding and `8` cycles with forwarding.
- 5-stage test case 6 matched the supplied table: `13` cycles without forwarding and `8` cycles with forwarding.
- 5-stage PDF cases 1-7 matched their expected total cycle counts.
- Forwarding mode now reports both stalled load-use hazards and zero-stall forwarded RAW hazards.

Project checks:

- `npm.cmd run lint` passed.
- `npm.cmd run build` passed when run outside the sandbox. The first sandboxed build attempt was blocked by Windows/native dependency permissions.
