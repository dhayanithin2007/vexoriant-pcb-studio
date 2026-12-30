import type { EdaDiagnostic, EdaProject } from "./model";
/** Structural/reference checks only. This is NOT ERC or DRC. */
export function validateEdaProject(p:EdaProject):EdaDiagnostic[] {
 const d:EdaDiagnostic[]=[]; const add=(code:string,severity:EdaDiagnostic["severity"],message:string,entityId?:string)=>d.push({code,severity,message,entityId});
 if(p.schema!=="vexoriant.eda.project")add("PROJECT_SCHEMA","error","Unsupported project schema.");
 if(p.schemaVersion!=="2.0.0")add("PROJECT_VERSION","error","Unsupported canonical project version.");
 if(!p.name.trim())add("PROJECT_NAME_EMPTY","error","Project name cannot be empty.");
 if(p.units!=="mm")add("UNITS_UNSUPPORTED","error","Persisted geometry must use millimetres.");
 if(!Number.isFinite(p.board.thicknessMm)||p.board.thicknessMm<=0)add("BOARD_THICKNESS_INVALID","error","Board thickness must be positive.");
 if(p.board.outline.length<3)add("BOARD_OUTLINE_INVALID","error","Board outline needs at least three points.");
 const components=new Set<string>(),refs=new Set<string>(),pins=new Set<string>();
 for(const c of p.components){if(components.has(c.id))add("COMPONENT_ID_DUPLICATE","error","Duplicate component id.",c.id);components.add(c.id);
  if(refs.has(c.reference))add("REFERENCE_DUPLICATE","error","Duplicate reference: "+c.reference,c.id);refs.add(c.reference);
  for(const pin of c.pins){if(pins.has(pin.id))add("PIN_ID_DUPLICATE","error","Duplicate pin id.",pin.id);pins.add(pin.id);}}
 const nets=new Set<string>();
 for(const n of p.nets){if(nets.has(n.id))add("NET_ID_DUPLICATE","error","Duplicate net id.",n.id);nets.add(n.id);
  const members=new Set<string>();for(const m of n.members){const k=m.componentId+"/"+m.pinId;if(members.has(k))add("NET_MEMBER_DUPLICATE","error","Duplicate net member.",n.id);members.add(k);
   if(!components.has(m.componentId))add("NET_COMPONENT_MISSING","error","Net references a missing component.",n.id);
   if(!pins.has(m.pinId))add("NET_PIN_MISSING","error","Net references a missing pin.",n.id);}
  if(n.members.length<2)add("NET_SINGLE_MEMBER","warning","Net has fewer than two members.",n.id);}
 for(const c of p.components)for(const pin of c.pins)if(pin.netId&&!nets.has(pin.netId))add("PIN_NET_MISSING","error","Pin references a missing net.",pin.id);
 for(const t of p.pcb.tracks){if(!nets.has(t.netId))add("TRACK_NET_MISSING","error","Track references a missing net.",t.id);
  if(!Number.isFinite(t.widthMm)||t.widthMm<=0)add("TRACK_WIDTH_INVALID","error","Track width must be positive.",t.id);
  if(t.points.length<2)add("TRACK_GEOMETRY_INVALID","error","Track needs at least two points.",t.id);}
 for(const v of p.pcb.vias){if(!nets.has(v.netId))add("VIA_NET_MISSING","error","Via references a missing net.",v.id);
  if(v.drillMm<=0||v.diameterMm<=v.drillMm)add("VIA_SIZE_INVALID","error","Via diameter must exceed positive drill size.",v.id);}
 for(const f of p.pcb.footprints)if(!components.has(f.componentId))add("FOOTPRINT_COMPONENT_MISSING","error","Footprint references a missing component.",f.id);
 if(p.metadata.electricalConnectivity==="unverified")add("LEGACY_CONNECTIVITY_UNVERIFIED","warning","Imported visual geometry has no verified electrical connectivity.");
 return d;
}
