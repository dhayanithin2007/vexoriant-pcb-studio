# VEXORIANT PCB Studio — Future EDA Platform Blueprint

**Product ambition:** evolve the current browser-based visual PCB workspace into a reliable, collaborative electronic-design environment — while keeping a clear boundary between visual drafts and fabrication-ready engineering data.

## Product pillars

### 1. Professional design workspace
- MATLAB/Simulink-inspired canvas interactions: pan, zoom, multi-select, drag, rotate, align, distribute, snap and keyboard shortcuts.
- Resizable left tool palette, central canvas and right properties inspector.
- Context menus for component values, rotation, duplication, deletion, wiring and connection inspection.
- Undo/redo history, autosave state, project versions and recovery after browser restart.
- Board outline editor with units, dimensions, mounting holes and keep-out regions.

### 2. Connected schematic and PCB layout
- A single canonical project model links schematic symbols, pins, nets, footprints and PCB pads.
- Wire drawing snaps to pins and junctions; net highlighting follows electrical connectivity.
- Annotate components, edit values, assign footprints and detect unconnected pins.
- Push a validated netlist into PCB layout and highlight unrouted connections as ratsnest lines.
- Changes in one editor produce explicit synchronisation notices in the other.

### 3. Real EDA engine integration
- Use a proven engine such as KiCad for schematic/netlist validation, board connectivity, DRC and manufacturing output.
- Treat the browser editor as the interaction layer; do not reimplement electrical rule semantics with visual-only lines.
- Keep native project files and versioned interchange formats so designs are portable.
- Run DRC/ERC in an isolated server-side job with saved tool version, ruleset and report.
- Show actionable violations with clickable board/schematic locations.

### 4. Component intelligence
- Search by part number, manufacturer, package, pin count and electrical characteristics.
- Component records include datasheet URL, symbol, footprint, 3D model, lifecycle and sourcing metadata.
- Validate symbol-to-footprint pin mapping before placement.
- Support curated starter libraries and user-created private libraries.
- Never invent ratings or datasheet specifications; surface source and revision.

### 5. 3D and manufacturing review
- Generate the 3D board from the same source design as the 2D layout.
- Show board thickness, copper layers, solder mask, silkscreen, holes, connectors and component models.
- Add clearance, height and enclosure-fit checks when source geometry supports them.
- Export Gerber X2, drill files, BOM, pick-and-place and assembly drawings through a validated EDA engine.
- Display a manufacturing preflight report and exact source revision for every export.

### 6. PCB Academy
- Structured lessons with narrated original teaching content, subtitles, diagrams and chapter markers.
- Video completion gates the theory and knowledge check when a lesson defines that requirement.
- Lesson progress, notes and quiz results persist to the signed-in account.
- Engineering examples use datasheets and explain design trade-offs, not just memorised formulas.
- Lesson durations and learning objectives are versioned so course progress remains consistent.

### 7. Collaboration and governance
- Cloud projects, version history, named checkpoints and restore.
- Team roles: owner, editor, reviewer and viewer.
- Review comments pinned to schematic or board coordinates.
- Explicit conflict handling before simultaneous edits are introduced.
- Audit trail for library changes, rule changes and manufacturing exports.

## Proposed architecture

```text
Web editor (schematic / PCB / 3D / Academy)
        ↓
Canonical project API + versioned design document
        ↓
Supabase Auth + Postgres + object storage
        ↓
EDA job service (isolated worker)
        ↓
KiCad CLI / validated EDA toolchain
        ↓
ERC + netlist + DRC + 3D + BOM + Gerber / drill
        ↓
Immutable reports and downloadable design artifacts
```

## Release path

| Stage | Priority | Definition of done |
|---|---|---|
| P1 — Editor usability | Canvas selection, snapping, rotate, undo/redo, properties | Interaction tests cover core editing and recovery |
| P2 — Design model | Canonical components, pins, nets, footprints and project schema | Schematic and PCB share stable IDs and net identities |
| P3 — Electrical connectivity | Pin-aware wires, net highlighting, ratsnest | Connectivity tests pass for representative circuits |
| P4 — EDA integration | Native project import/export, ERC and DRC jobs | Results match the selected engine and ruleset |
| P5 — 3D/manufacturing | 3D generated from board source, BOM and Gerber/drill | Export passes independent viewer/preflight validation |
| P6 — Academy/cloud | Account progress, lesson content, team libraries | Cross-device restore and access-control tests pass |
| P7 — Collaboration | Review comments, version branches, conflict handling | Concurrent edits never silently overwrite work |

## Engineering safety and quality gates

- Do not call visual traces electrically connected unless a real net model proves the connection.
- Do not describe metadata checks as ERC or DRC.
- Do not label JSON snapshots as KiCad projects or manufacturing files.
- Never present generated Gerbers as fabrication-ready until the EDA engine completes DRC and export validation.
- Preserve source project revisions, tool versions, rule sets and export hashes.
- Keep secrets server-side; enforce project-level row-level security and test cross-user access denial.
- Validate all imported project files and isolate EDA processing from the public web process.
- Make units explicit and avoid silently converting mils, inches and millimetres.

## Current implementation boundary

The repository README describes a rich visual prototype: project workspace, schematic drafting, visual multi-layer PCB routing, 3D demonstration viewer, Academy, local snapshots and documented cloud project storage.

The current editor still lacks verified electrical net connectivity, real ERC/DRC, autorouting, circuit simulation and manufacturing-ready Gerber/drill generation. The current 3D viewer is a demonstration scene rather than a rendering of the active board. Cloud draft sync is not simultaneous collaborative editing.

The next highest-value step is P1/P2: make the editor interaction dependable and define a canonical project model before connecting a real EDA engine. This avoids building more features on top of disconnected visual data.
