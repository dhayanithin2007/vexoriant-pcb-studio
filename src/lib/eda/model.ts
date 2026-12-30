/** Canonical VEXORIANT EDA project model. Visual drafts must be adapted here before being treated as connected engineering data. */
export const EDA_SCHEMA_VERSION = "2.0.0" as const;
export type UUID = string;
export type PointMm = { x: number; y: number };
export type RotationDeg = 0 | 90 | 180 | 270;
export type CopperLayerId = "F.Cu" | "B.Cu" | `In${number}.Cu`;
export interface EdaProject {
  schema: "vexoriant.eda.project"; schemaVersion: typeof EDA_SCHEMA_VERSION;
  id: UUID; name: string; units: "mm"; revision: number; createdAt: string; updatedAt: string;
  board: BoardDefinition; components: EdaComponent[]; nets: EdaNet[];
  schematic: SchematicDocument; pcb: PcbDocument; metadata: Record<string, unknown>;
}
export interface BoardDefinition { outline: PointMm[]; thicknessMm: number; stackup: StackupLayer[]; keepouts: Keepout[]; mountingHoles: MountingHole[] }
export interface StackupLayer { id: CopperLayerId | "F.Mask" | "B.Mask" | "F.SilkS" | "B.SilkS" | "Core" | "Prepreg"; kind: "copper" | "dielectric" | "solder-mask" | "silkscreen"; thicknessMm: number; material?: string; enabled: boolean }
export interface Keepout { id: UUID; polygon: PointMm[]; layers: CopperLayerId[]; reason?: string }
export interface MountingHole { id: UUID; at: PointMm; diameterMm: number; plated: boolean }
export interface EdaComponent { id: UUID; reference: string; value: string; libraryId: string; symbolId: string; footprintId?: string; position: PointMm; rotation: RotationDeg; side: "top" | "bottom"; attributes: Record<string, unknown>; pins: EdaPin[] }
export interface EdaPin { id: UUID; number: string; name: string; electricalType: "input" | "output" | "bidirectional" | "passive" | "power-in" | "power-out" | "no-connect" | "unknown"; netId?: UUID }
export interface EdaNet { id: UUID; name: string; classId?: UUID; members: Array<{ componentId: UUID; pinId: UUID }> }
export interface SchematicDocument { sheets: SchematicSheet[] }
export interface SchematicSheet { id: UUID; name: string; symbols: SchematicSymbolInstance[]; wires: SchematicWire[]; junctions: SchematicJunction[]; labels: SchematicNetLabel[] }
export interface SchematicSymbolInstance { id: UUID; componentId: UUID; position: PointMm; rotation: RotationDeg }
export interface SchematicWire { id: UUID; points: PointMm[]; netId?: UUID }
export interface SchematicJunction { id: UUID; at: PointMm; netId?: UUID }
export interface SchematicNetLabel { id: UUID; name: string; at: PointMm; netId?: UUID }
export interface PcbDocument { tracks: PcbTrack[]; vias: PcbVia[]; zones: PcbZone[]; footprints: PcbFootprintInstance[] }
export interface PcbTrack { id: UUID; netId: UUID; layer: CopperLayerId; widthMm: number; points: PointMm[] }
export interface PcbVia { id: UUID; netId: UUID; at: PointMm; diameterMm: number; drillMm: number; startLayer: CopperLayerId; endLayer: CopperLayerId; kind: "through" | "blind" | "buried" | "micro" }
export interface PcbZone { id: UUID; netId: UUID; layer: CopperLayerId; polygon: PointMm[]; clearanceMm: number; thermalRelief: boolean }
export interface PcbFootprintInstance { id: UUID; componentId: UUID; footprintId: string; position: PointMm; rotation: RotationDeg; side: "top" | "bottom" }
export interface EdaDiagnostic { code: string; severity: "error" | "warning" | "info"; message: string; entityId?: UUID; location?: PointMm }

export function createEmptyEdaProject(id: UUID, name: string, now = new Date().toISOString()): EdaProject {
  return { schema: "vexoriant.eda.project", schemaVersion: EDA_SCHEMA_VERSION, id, name, units: "mm", revision: 0, createdAt: now, updatedAt: now,
    board: { outline: [{x:0,y:0},{x:100,y:0},{x:100,y:65},{x:0,y:65}], thicknessMm: 1.6,
      stackup: [{id:"F.Cu",kind:"copper",thicknessMm:0.035,enabled:true},{id:"Core",kind:"dielectric",thicknessMm:1.53,material:"FR-4",enabled:true},{id:"B.Cu",kind:"copper",thicknessMm:0.035,enabled:true}], keepouts:[], mountingHoles:[] },
    components:[], nets:[], schematic:{sheets:[{id:id+":sheet:1",name:"Sheet 1",symbols:[],wires:[],junctions:[],labels:[]}]},
    pcb:{tracks:[],vias:[],zones:[],footprints:[]}, metadata:{} };
}

/** Import legacy V7 visual PCB drafts without falsely assigning electrical nets. */
export function importLegacyPcbDraft(input: unknown, projectId: UUID, projectName: string): EdaProject {
  const project = createEmptyEdaProject(projectId, projectName);
  if (!input || typeof input !== "object") return project;
  const draft = input as Record<string, unknown>;
  const board = draft.board && typeof draft.board === "object" ? draft.board as Record<string,unknown> : {};
  const width = positive(board.widthMm,100), height = positive(board.heightMm,65);
  project.board.outline = [{x:0,y:0},{x:width,y:0},{x:width,y:height},{x:0,y:height}];
  const rows = Array.isArray(draft.components) ? draft.components : [];
  project.components = rows.flatMap((raw,index) => {
    if (!raw || typeof raw !== "object") return [];
    const c = raw as Record<string,unknown>;
    return [{ id:String(c.id ?? projectId+":component:"+(index+1)), reference:String(c.ref ?? "U"+(index+1)),
      value:String(c.value ?? ""), libraryId:"legacy.visual", symbolId:String(c.kind ?? "unknown"),
      position:{x:number(c.x,0),y:number(c.y,0)}, rotation:rotation(c.rotation), side:"top" as const,
      attributes:{importedFrom:String(draft.format ?? "unknown"),legacyKind:String(c.kind ?? "unknown")}, pins:[] }];
  });
  project.metadata = { importedFrom:String(draft.format ?? "unknown"),
    legacyTraceCount:Array.isArray(draft.traces)?draft.traces.length:0,
    legacyViaCount:Array.isArray(draft.vias)?draft.vias.length:0,
    electricalConnectivity:"unverified",
    importNote:"Legacy visual traces and vias were not converted into electrically connected copper." };
  return project;
}
function number(v:unknown,f:number){return typeof v==="number"&&Number.isFinite(v)?v:f}
function positive(v:unknown,f:number){const n=number(v,f);return n>0?n:f}
function rotation(v:unknown):RotationDeg{return (((Math.round(number(v,0)/90)*90)%360+360)%360) as RotationDeg}
