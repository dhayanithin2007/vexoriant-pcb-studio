# VEXORIANT PCB Studio

**Design. Simulate. Build. Innovate.**

VEXORIANT PCB Studio is a web-based PCB design workspace for engineering students and professional electronics designers.

## Live website

**Open VEXORIANT PCB Studio:** https://vexoriant-pcb-studio.vercel.app

The website is deployed on Vercel. Updates pushed to the `main` branch are automatically deployed.

## V5 project handoff tools
- Save browser-local project snapshots with project name, board dimensions and design counts.
- Export saved snapshots as JSON and import JSON backups into the local snapshot library.
- Run basic metadata preflight checks for dimensions and non-negative component/track counts.
- Snapshot library and metadata are stored in the current browser only.

V5 does not provide electrical net connectivity, ERC/DRC, autorouting, circuit simulation, native EDA interchange, Gerber/drill generation or manufacturing validation. Its preflight checks are metadata checks only.

## V7 persistent PCB design workspace
- Automatically saves the active visual PCB draft in the current browser, separately for each project name.
- Restores saved components, traces, vias, board dimensions and active copper layer when the same project is reopened in that browser.
- Imports and exports editable VEXORIANT JSON design drafts for local backup and transfer.
- Rotates a selected component in 90-degree steps.
- Enables or disables 10-unit canvas grid snapping.
- Keeps the existing Top/Bottom copper layers, visual routing, vias and component catalogue.

V7 improves project continuity and editing convenience. Autosaves are browser-local and are not cloud-synchronised. Imported JSON should be reviewed. This remains a visual prototype: no electrical net connectivity, ERC/DRC, autorouting, circuit simulation, Gerber/drill generation or manufacturing validation is included. Do not manufacture from these drafts.

## V6 interactive PCB Academy
- Four guided modules: PCB fundamentals, schematic reading, placement/routing, and design review/fabrication handoff.
- Each module includes a knowledge-check quiz with immediate feedback.
- Module completion and learning progress are saved in the current browser.
- Responsive lesson navigation and progress indicator.

Academy material is educational and does not replace datasheets, professional review or checks in a real EDA tool.

## V4 interactive 3D board viewer\n- Open **3D visualizer** from the left Tools navigation.\n- Orbit the sample PCB with pointer/touch drag and zoom with the scroll gesture.\n- Toggle Top and Bottom copper visibility and show/hide component packages.\n- Reset the camera view at any time.\n- The viewer uses a live Three.js scene with a board substrate, mounting holes, vias, copper paths, SMD packages, connector and LED.\n\nV4 currently renders a demonstration board and is not yet linked to the 2D editor project data. It is a visual preview only; no electrical validation, 3D manufacturing checks, thermal analysis or fabrication output is provided.\n\n## V3 multi-layer PCB layout and routing workspace
- Configure board dimensions in millimetres.
- Place and inspect visual PCB components on the board canvas.
- Route visual copper segments on separate Top and Bottom layers.
- Choose a track-width preset and switch the active copper layer.
- Add through-via markers to represent layer transitions.
- Show or hide the inactive copper layer, select/remove traces and components, and undo the latest item.
- Export a versioned V3 JSON design draft.

V3 is an interactive multi-layer layout prototype. Tracks are visual segments and are not connected to schematic nets. Vias are visual markers only. There is no electrical connectivity engine, autorouter, netlist integration, DRC/ERC, impedance calculation, KiCad/LibrePCB integration, or manufacturing-ready Gerber/drill export. Do not use these draft exports to fabricate a board.

## V2 interactive schematic editor
- Open the Schematic editor from the left Tools navigation.
- Place common symbols: resistors, capacitors, LEDs, diodes, NPN transistors, op-amps, DC supplies and ground.
- Connect symbol pin endpoints with visual wire segments.
- Select and remove symbols, review symbol/wire counts, and export the schematic draft as JSON.
- Works in the responsive browser workspace.

V2 is an interactive schematic-drafting prototype. It does not yet create a standards-compliant KiCad schematic or netlist, run circuit simulation, perform ERC, or verify electrical connectivity. JSON export is a project draft, not an EDA interchange or manufacturing file.

## V1.1 initial visual layout editor
- Open a project to enter the interactive PCB layout workspace
- Place visual component footprints (resistors, capacitors, LEDs, ICs, connectors and MOSFETs)
- Draw visual copper-trace segments, select and remove placed components
- Export the current visual board draft as JSON
- Responsive layout editor for desktop and mobile

This editor is an early visual-layout prototype. It does not yet provide a connected schematic/netlist, electrical connectivity, autorouting, ERC/DRC, 3D validation, or manufacturing-ready Gerber/drill files. Do not use its exports to fabricate a board.

## V1 included
- Responsive product landing page and workspace dashboard
- Project creation, rename, duplicate and delete (browser-local demo storage)
- Starter project templates
- Component catalogue with search and category filters
- Learning resources and engineering calculators
- Supabase-ready environment configuration

## Run locally
1. Install Node.js 20 or later.
2. Extract this project and open the folder in VS Code.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Add your Supabase project URL and anon key if you want cloud authentication configured.
6. Run `npm run dev` and open http://localhost:3000.

Without Supabase credentials, the interface runs in local demo mode. Project data is stored in the browser and is not synced between devices. This scaffold does not yet include a production PCB schematic/layout engine, ERC/DRC, or manufacturing-ready Gerber generation. Those are planned for later releases and must be powered by a real EDA engine such as KiCad.

## Deployment
This repository is connected to Vercel using the Next.js preset. Configure the two `NEXT_PUBLIC_SUPABASE_*` environment variables only after creating/configuring a Supabase project. Do not put service-role keys in browser environment variables.

## Future platform direction
See [docs/FUTURE_EDA_PLATFORM.md](docs/FUTURE_EDA_PLATFORM.md) for the long-term product architecture, real EDA integration strategy, release gates and engineering safety requirements.

## Roadmap
V1 workspace foundation → V1.1 visual PCB layout → V2 visual schematic drafting → V3 multi-layer visual PCB layout and routing prototype → V4 interactive 3D board viewer → V5 project snapshots and JSON handoff tools → V6 interactive PCB Academy → V7 persistent design workspace → V8 cloud project drafts. Future releases: canonical electrical design model, real EDA engine, ERC/DRC, simulation, collaboration and manufacturing integrations.

## Brand
VEXORIANT — Beyond Imagination. Into Innovation.

## Project repository

Source code and future updates: https://github.com/dhayanithin2007/vexoriant-pcb-studio


## V8 cloud projects and cross-device design backup

V8 adds account-scoped cloud storage for project records and PCB design JSON:
- Sign in or create an account with Supabase Auth.
- Project records are stored in public.pcb_projects, isolated by owner_id with row-level security.
- PCB layout edits are saved to the browser immediately and synced to the signed-in user's cloud project after a short debounce.
- Opening the workspace on another device restores the cloud design draft into that browser.
- Deleting a project removes that user's cloud record as well as the local project entry.

### Activate cloud storage
1. Create a Supabase project.
2. Open the Supabase SQL Editor and run supabase/migrations/001_pcb_projects.sql.
3. In Vercel → Project → Settings → Environment Variables, add NEXT_PUBLIC_SUPABASE_URL (your Supabase project URL) and NEXT_PUBLIC_SUPABASE_ANON_KEY (your Supabase publishable/anon key).
4. Add the same two values to .env.local for local development.
5. Redeploy the Vercel project after saving the environment variables.
6. Create an account, sign in, and create a test PCB project. Verify it appears in the pcb_projects table.

Only the public/anon key belongs in the browser. Never add a Supabase service-role key to a NEXT_PUBLIC_ variable.

Cloud storage synchronises saved drafts; it is not simultaneous multi-user editing or a conflict-resolution system. The schematic and PCB tools remain visual drafting prototypes. They do not yet provide verified electrical connectivity, ERC/DRC, circuit simulation, autorouting or manufacturing-ready Gerber/drill output. Do not manufacture a board from these drafts.
