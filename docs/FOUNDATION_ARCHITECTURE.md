# VEXORIANT PCB Studio — Foundation architecture
Status: canonical-model baseline on a separate foundation branch. This does not claim that a real EDA engine is already integrated.

## Existing release preservation
The current V1–V8 product includes the dashboard, visual schematic drafting, visual multi-layer PCB canvas, demo 3D viewer, Academy, browser-local snapshots/autosave and optional Supabase cloud draft sync. Keep all existing drafts readable. Existing visual wires, traces and vias are not electrical truth.

## Canonical project model
`src/lib/eda/model.ts` defines a versioned project contract containing board geometry and stackup, components/pins, explicit nets, schematic sheets, PCB footprints/tracks/vias/zones, metadata and revisions. Persist geometry in millimetres; display units are a UI preference only.

`src/lib/eda/validate.ts` checks structure and references. It is not ERC or DRC. Electrical checks must come from a pinned, isolated EDA engine.

## Legacy migration
The V7 adapter imports component placement and board dimensions. It records the number of legacy visual traces/vias but deliberately does not convert them to net-bound copper because their electrical identity is unknown. This prevents a visual line from being misrepresented as a verified connection.

## Service boundaries
1. Browser editor: canvas, selection, tools, properties and viewport.
2. Domain layer: canonical model, migrations, structural validation and command history.
3. Persistence API: owner-scoped project revisions and artifact metadata.
4. EDA worker: isolated, version-pinned KiCad CLI jobs for native conversion, ERC, netlist, DRC, 3D and manufacturing output.
5. Artifact store: immutable reports and output files linked to project revision, engine version and ruleset hash.

Never expose Supabase service-role credentials in the browser. EDA jobs require isolated temporary storage, resource/time limits and strict input validation.

## Release gates
- Foundation: canonical model, legacy adapter and structural validator.
- Editor integration: all new commands update canonical state with stable IDs and undo/redo.
- Connectivity: pin-aware wires and explicit net assignment, verified by circuit fixtures.
- EDA engine: native import/export and ERC/DRC from a pinned KiCad release.
- 3D/manufacturing: outputs from the same canonical revision with independent validation.
- Collaboration: revision-aware saves and conflict detection before concurrent editing.

## Truth labels
Visual draft is not a connected circuit. Structural preflight is not ERC/DRC. Demo 3D is not a verified active-board model. JSON backup is not KiCad interchange. No Gerber/drill file is manufacturing-ready until engine validation and preflight pass.
