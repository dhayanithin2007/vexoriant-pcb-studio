import type { EdaDiagnostic, EdaProject } from "./model";

/**
 * Structural and cross-reference validation only.
 * This is deliberately not an electrical rules check (ERC) or design rules
 * check (DRC). It validates the canonical model before it reaches an EDA
 * worker or persistence layer.
 */
export function validateEdaProject(project: EdaProject): EdaDiagnostic[] {
  const diagnostics: EdaDiagnostic[] = [];
  const add = (
    code: string,
    severity: EdaDiagnostic["severity"],
    message: string,
    entityId?: string,
  ) => diagnostics.push({ code, severity, message, entityId });

  if (!project || typeof project !== "object") {
    add("PROJECT_INVALID", "error", "Project must be an object.");
    return diagnostics;
  }

  if (project.schema !== "vexoriant.eda.project") {
    add("PROJECT_SCHEMA", "error", "Unsupported project schema.");
  }
  if (project.schemaVersion !== "2.0.0") {
    add("PROJECT_VERSION", "error", "Unsupported canonical project version.");
  }
  if (typeof project.name !== "string" || !project.name.trim()) {
    add("PROJECT_NAME_EMPTY", "error", "Project name cannot be empty.");
  }
  if (project.units !== "mm") {
    add("UNITS_UNSUPPORTED", "error", "Persisted geometry must use millimetres.");
  }

  const board = project.board;
  if (!board || typeof board !== "object") {
    add("BOARD_MISSING", "error", "Board definition is missing.");
  } else {
    if (!Number.isFinite(board.thicknessMm) || board.thicknessMm <= 0) {
      add("BOARD_THICKNESS_INVALID", "error", "Board thickness must be positive.");
    }
    if (!Array.isArray(board.outline) || board.outline.length < 3) {
      add("BOARD_OUTLINE_INVALID", "error", "Board outline needs at least three points.");
    } else {
      board.outline.forEach((point, index) => {
        if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
          add("BOARD_OUTLINE_POINT_INVALID", "error", `Board outline point ${index + 1} is invalid.`);
        }
      });
    }
  }

  const components = Array.isArray(project.components) ? project.components : [];
  const netsList = Array.isArray(project.nets) ? project.nets : [];
  const pcb = project.pcb;
  if (!Array.isArray(project.components)) {
    add("COMPONENTS_INVALID", "error", "Components must be an array.");
  }
  if (!Array.isArray(project.nets)) {
    add("NETS_INVALID", "error", "Nets must be an array.");
  }
  if (!pcb || typeof pcb !== "object") {
    add("PCB_DOCUMENT_MISSING", "error", "PCB document is missing.");
  }

  const componentIds = new Set<string>();
  const references = new Set<string>();
  const pinOwner = new Map<string, string>();
  const pinNet = new Map<string, string | undefined>();

  for (const component of components) {
    if (!component || typeof component !== "object") {
      add("COMPONENT_INVALID", "error", "Component entry is invalid.");
      continue;
    }
    if (componentIds.has(component.id)) {
      add("COMPONENT_ID_DUPLICATE", "error", "Duplicate component id.", component.id);
    }
    componentIds.add(component.id);

    if (references.has(component.reference)) {
      add("REFERENCE_DUPLICATE", "error", `Duplicate reference: ${component.reference}`, component.id);
    }
    references.add(component.reference);

    if (!Number.isFinite(component.position?.x) || !Number.isFinite(component.position?.y)) {
      add("COMPONENT_POSITION_INVALID", "error", "Component position must contain finite coordinates.", component.id);
    }
    if (!Array.isArray(component.pins)) {
      add("COMPONENT_PINS_INVALID", "error", "Component pins must be an array.", component.id);
      continue;
    }
    for (const pin of component.pins) {
      if (!pin || typeof pin !== "object") {
        add("PIN_INVALID", "error", "Pin entry is invalid.", component.id);
        continue;
      }
      if (pinOwner.has(pin.id)) {
        add("PIN_ID_DUPLICATE", "error", "Pin ids must be globally unique.", pin.id);
      } else {
        pinOwner.set(pin.id, component.id);
      }
      pinNet.set(pin.id, pin.netId);
    }
  }

  const netIds = new Set<string>();
  const netMemberByPin = new Map<string, string>();
  for (const net of netsList) {
    if (!net || typeof net !== "object") {
      add("NET_INVALID", "error", "Net entry is invalid.");
      continue;
    }
    if (netIds.has(net.id)) {
      add("NET_ID_DUPLICATE", "error", "Duplicate net id.", net.id);
    }
    netIds.add(net.id);
    const members = Array.isArray(net.members) ? net.members : [];
    if (!Array.isArray(net.members)) {
      add("NET_MEMBERS_INVALID", "error", "Net members must be an array.", net.id);
    }
    const seenMembers = new Set<string>();
    for (const member of members) {
      if (!member || typeof member !== "object") {
        add("NET_MEMBER_INVALID", "error", "Net member entry is invalid.", net.id);
        continue;
      }
      const key = `${member.componentId}/${member.pinId}`;
      if (seenMembers.has(key)) {
        add("NET_MEMBER_DUPLICATE", "error", "Duplicate net member.", net.id);
      }
      seenMembers.add(key);

      if (!componentIds.has(member.componentId)) {
        add("NET_COMPONENT_MISSING", "error", "Net references a missing component.", net.id);
      }
      const owner = pinOwner.get(member.pinId);
      if (!owner) {
        add("NET_PIN_MISSING", "error", "Net references a missing pin.", net.id);
      } else if (owner !== member.componentId) {
        add("NET_PIN_OWNER_MISMATCH", "error", "Net member pin belongs to a different component.", net.id);
      }

      const priorNet = netMemberByPin.get(member.pinId);
      if (priorNet && priorNet !== net.id) {
        add("PIN_ASSIGNED_TO_MULTIPLE_NETS", "error", "A pin cannot belong to multiple nets.", member.pinId);
      } else {
        netMemberByPin.set(member.pinId, net.id);
      }
      const declaredNet = pinNet.get(member.pinId);
      if (declaredNet && declaredNet !== net.id) {
        add("PIN_NET_MISMATCH", "error", "Pin netId does not match its net membership.", member.pinId);
      }
    }
    if (members.length < 2) {
      add("NET_SINGLE_MEMBER", "warning", "Net has fewer than two members.", net.id);
    }
  }

  for (const [pinId, declaredNet] of pinNet) {
    if (declaredNet && !netIds.has(declaredNet)) {
      add("PIN_NET_MISSING", "error", "Pin references a missing net.", pinId);
    } else if (declaredNet && netMemberByPin.get(pinId) !== declaredNet) {
      add("PIN_NET_MEMBER_MISSING", "error", "Pin declares a net but is not listed as a member of it.", pinId);
    }
  }

  if (pcb && typeof pcb === "object") {
    const tracks = Array.isArray(pcb.tracks) ? pcb.tracks : [];
    const vias = Array.isArray(pcb.vias) ? pcb.vias : [];
    const zones = Array.isArray(pcb.zones) ? pcb.zones : [];
    const footprints = Array.isArray(pcb.footprints) ? pcb.footprints : [];

    for (const track of tracks) {
      if (!netIds.has(track.netId)) add("TRACK_NET_MISSING", "error", "Track references a missing net.", track.id);
      if (!Number.isFinite(track.widthMm) || track.widthMm <= 0) add("TRACK_WIDTH_INVALID", "error", "Track width must be positive.", track.id);
      if (!Array.isArray(track.points) || track.points.length < 2 || track.points.some(p => !p || !Number.isFinite(p.x) || !Number.isFinite(p.y))) {
        add("TRACK_GEOMETRY_INVALID", "error", "Track needs at least two valid points.", track.id);
      }
    }
    for (const via of vias) {
      if (!netIds.has(via.netId)) add("VIA_NET_MISSING", "error", "Via references a missing net.", via.id);
      if (!Number.isFinite(via.drillMm) || !Number.isFinite(via.diameterMm) || via.drillMm <= 0 || via.diameterMm <= via.drillMm) {
        add("VIA_SIZE_INVALID", "error", "Via diameter must exceed a positive drill size.", via.id);
      }
      if (!Number.isFinite(via.at?.x) || !Number.isFinite(via.at?.y)) {
        add("VIA_POSITION_INVALID", "error", "Via position must contain finite coordinates.", via.id);
      }
    }
    for (const zone of zones) {
      if (!netIds.has(zone.netId)) add("ZONE_NET_MISSING", "error", "Copper zone references a missing net.", zone.id);
      if (!Array.isArray(zone.polygon) || zone.polygon.length < 3 || zone.polygon.some(p => !p || !Number.isFinite(p.x) || !Number.isFinite(p.y))) {
        add("ZONE_GEOMETRY_INVALID", "error", "Copper zone needs at least three valid points.", zone.id);
      }
      if (!Number.isFinite(zone.clearanceMm) || zone.clearanceMm < 0) {
        add("ZONE_CLEARANCE_INVALID", "error", "Zone clearance must be a non-negative number.", zone.id);
      }
    }
    for (const footprint of footprints) {
      if (!componentIds.has(footprint.componentId)) {
        add("FOOTPRINT_COMPONENT_MISSING", "error", "Footprint references a missing component.", footprint.id);
      }
      if (!Number.isFinite(footprint.position?.x) || !Number.isFinite(footprint.position?.y)) {
        add("FOOTPRINT_POSITION_INVALID", "error", "Footprint position must contain finite coordinates.", footprint.id);
      }
    }
  }

  if (project.metadata?.electricalConnectivity === "unverified") {
    add("LEGACY_CONNECTIVITY_UNVERIFIED", "warning", "Imported visual geometry has no verified electrical connectivity.");
  }
  return diagnostics;
}
