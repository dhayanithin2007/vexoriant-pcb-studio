"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Layers3, MoveVertical, RotateCcw } from "lucide-react";

type Props = { projectName: string; initialLayers?: number; onConfigChange?: (config: { count: number; exploded: boolean; visible: Record<LayerKind, boolean>; innerLayers: boolean[]; copperThickness: number; dielectricThickness: number; opacity: { top: number; inner: number; bottom: number; core: number } }) => void };
type LayerKind = "silk-top" | "mask-top" | "copper-top" | "inner" | "core" | "copper-bottom" | "mask-bottom" | "silk-bottom";

const innerPalette = ["#c58bdf", "#8bc5ff", "#e58ab6", "#a6d98a", "#d7a66e", "#8ed7d1"];
const layerMeta: Record<LayerKind, { label: string; short: string; color: string; detail: string }> = {
  "silk-top": { label: "Top silkscreen", short: "F.Silk", color: "#e7f3df", detail: "Reference designators and markings" },
  "mask-top": { label: "Top solder mask", short: "F.Mask", color: "#25835f", detail: "Protective coating over top copper" },
  "copper-top": { label: "Top copper", short: "F.Cu", color: "#d9a34f", detail: "Pads, tracks and copper pours" },
  inner: { label: "Inner copper", short: "In.Cu", color: "#bd7c43", detail: "Internal signal or plane layer" },
  core: { label: "Dielectric core", short: "Core", color: "#d6c6a1", detail: "Insulating FR-4 substrate" },
  "copper-bottom": { label: "Bottom copper", short: "B.Cu", color: "#72b5ed", detail: "Bottom-side pads, tracks and pours" },
  "mask-bottom": { label: "Bottom solder mask", short: "B.Mask", color: "#1e7358", detail: "Protective coating over bottom copper" },
  "silk-bottom": { label: "Bottom silkscreen", short: "B.Silk", color: "#dce8e2", detail: "Bottom-side reference markings" },
};

export default function PcbLayerStackup({ projectName, initialLayers = 2, onConfigChange }: Props) {
  const storageKey = "vex-v7-design-" + encodeURIComponent(projectName);
  const [count, setCount] = useState(Math.max(2, Math.min(8, initialLayers)));
  const [exploded, setExploded] = useState(true);
  const [innerLayers, setInnerLayers] = useState<boolean[]>([true, true, true, true, true, true]);
  const [copperThickness, setCopperThickness] = useState(0.035);
  const [dielectricThickness, setDielectricThickness] = useState(1.6);
  const [opacity, setOpacity] = useState({ top: 1, inner: 1, bottom: 1, core: 1 });
  const [visible, setVisible] = useState<Record<LayerKind, boolean>>({
    "silk-top": true, "mask-top": true, "copper-top": true, inner: true, core: true,
    "copper-bottom": true, "mask-bottom": true, "silk-bottom": true,
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw);
      const savedCount = Number(saved?.board?.layers);
      if (savedCount >= 2 && savedCount <= 8) setCount(savedCount);
      if ([0.018, 0.035, 0.07, 0.105].includes(Number(saved?.stackup?.copperThickness))) setCopperThickness(Number(saved.stackup.copperThickness));
      if ([0.8, 1, 1.2, 1.6, 2].includes(Number(saved?.stackup?.dielectricThickness))) setDielectricThickness(Number(saved.stackup.dielectricThickness));
      if (saved?.stackup?.opacity) setOpacity({ top: Number(saved.stackup.opacity.top ?? 1), inner: Number(saved.stackup.opacity.inner ?? 1), bottom: Number(saved.stackup.opacity.bottom ?? 1), core: Number(saved.stackup.opacity.core ?? 1) });
    } catch { /* keep the safe default */ }
  }, [storageKey]);

  useEffect(() => { onConfigChange?.({ count, exploded, visible, innerLayers, copperThickness, dielectricThickness, opacity }); }, [count, exploded, visible, innerLayers, copperThickness, dielectricThickness, opacity, onConfigChange]);

  const layers = useMemo(() => {
    const innerCount = Math.max(0, count - 2);
    const stack: LayerKind[] = ["silk-top", "mask-top", "copper-top"];
    for (let i = 0; i < innerCount; i++) stack.push("inner");
    stack.push("core", "copper-bottom", "mask-bottom", "silk-bottom");
    return stack;
  }, [count]);

  function updateThickness(kind: "copperThickness" | "dielectricThickness", next: number) {
    if (kind === "copperThickness") setCopperThickness(next); else setDielectricThickness(next);
    try { const current = JSON.parse(localStorage.getItem(storageKey) || "{}"); const updated = { ...current, project: current.project || projectName, stackup: { ...(current.stackup || {}), [kind]: next } }; localStorage.setItem(storageKey, JSON.stringify(updated)); window.dispatchEvent(new CustomEvent("vexoriant:design-updated", { detail: { design: updated } })); } catch { /* preview remains interactive */ }
  }

  function updateOpacity(key: keyof typeof opacity, next: number) {
    const updatedOpacity = { ...opacity, [key]: next }; setOpacity(updatedOpacity);
    try { const current = JSON.parse(localStorage.getItem(storageKey) || "{}"); const updated = { ...current, project: current.project || projectName, stackup: { ...(current.stackup || {}), opacity: updatedOpacity } }; localStorage.setItem(storageKey, JSON.stringify(updated)); window.dispatchEvent(new CustomEvent("vexoriant:design-updated", { detail: { design: updated } })); } catch { /* keep controls responsive */ }
  }

  function updateCount(next: number) {
    setCount(next);
    try {
      const current = JSON.parse(localStorage.getItem(storageKey) || "{}");
      const updated = { ...current, project: current.project || projectName, board: { ...(current.board || {}), layers: next } };
      localStorage.setItem(storageKey, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("vexoriant:design-updated", { detail: { design: updated } }));
    } catch { /* UI remains usable if storage is unavailable */ }
  }

  return <section className="vx-layer-stackup" aria-label="PCB layer stackup manager">
    <div className="vx-layer-stackup-head"><div><span className="eyebrow">PCB CONSTRUCTION</span><h3><Layers3 size={16}/> Layer stackup</h3></div><button type="button" onClick={() => setExploded(v => !v)} aria-pressed={exploded}><MoveVertical size={14}/>{exploded ? "Assemble" : "Explode"}</button></div>
    <label className="vx-layer-count">Copper layer count<select value={count} onChange={e => updateCount(Number(e.target.value))}>{[2,4,6,8].map(n => <option key={n} value={n}>{n}-layer board</option>)}</select></label>
    <div className="vx-stackup-thickness"><label>Copper thickness<select value={copperThickness} onChange={e => updateThickness("copperThickness", Number(e.target.value))}><option value={0.018}>18 µm (½ oz)</option><option value={0.035}>35 µm (1 oz)</option><option value={0.07}>70 µm (2 oz)</option><option value={0.105}>105 µm (3 oz)</option></select></label><label>Dielectric core<select value={dielectricThickness} onChange={e => updateThickness("dielectricThickness", Number(e.target.value))}><option value={0.8}>0.8 mm</option><option value={1}>1.0 mm</option><option value={1.2}>1.2 mm</option><option value={1.6}>1.6 mm</option><option value={2}>2.0 mm</option></select></label></div>
    <div className="vx-layer-opacity" aria-label="Layer opacity controls">{([{key:"top",label:"Top copper"},{key:"inner",label:"Inner copper"},{key:"bottom",label:"Bottom copper"},{key:"core",label:"Dielectric"}] as const).map(item=><label key={item.key}>{item.label}<input type="range" min="0.1" max="1" step="0.05" value={opacity[item.key]} onChange={e=>updateOpacity(item.key,Number(e.target.value))}/><output>{Math.round(opacity[item.key]*100)}%</output></label>)}</div>
    <div className={`vx-layer-stack-visual ${exploded ? "is-exploded" : "is-assembled"}`} role="img" aria-label={`${count}-layer PCB stackup cross-section`}>
      {layers.map((kind, index) => {
        const meta = layerMeta[kind];
        const key = kind === "inner" ? `inner-${index}` : kind;
        const shown = kind === "inner" ? visible.inner && innerLayers[index - 3] : visible[kind];
        return <div key={key} className={`vx-stack-slice ${shown ? "" : "is-hidden"}`} style={{ "--slice-color": kind === "inner" ? innerPalette[index - 3] : meta.color, "--slice-index": index, opacity: !shown ? .18 : kind === "core" ? opacity.core : kind === "inner" ? opacity.inner : kind === "copper-top" ? opacity.top : kind === "copper-bottom" ? opacity.bottom : 1 } as React.CSSProperties} title={meta.detail}><span>{meta.short}</span></div>;
      })}
    </div>
    <div className="vx-layer-list">{layers.map((kind, index) => {
      const meta = layerMeta[kind];
      const key = kind === "inner" ? `inner-${index}` : kind;
      const innerIndex = index - 3;
      const shown = kind === "inner" ? visible.inner && innerLayers[innerIndex] : visible[kind];
      return <button type="button" key={key} className={`vx-layer-row ${shown ? "" : "is-off"}`} onClick={() => kind === "inner" ? setInnerLayers(v => v.map((value, i) => i === innerIndex ? !value : value)) : setVisible(v => ({ ...v, [kind]: !v[kind] }))} aria-pressed={shown}><span className="vx-layer-swatch" style={{ background: kind === "inner" ? innerPalette[innerIndex] : meta.color }}/><span><strong>{kind === "inner" ? `Inner copper ${innerIndex + 1}` : meta.label}</strong><small>{meta.detail}</small></span>{shown ? <Eye size={15}/> : <EyeOff size={15}/>}</button>;
    })}</div>
    <p className="vx-layer-note"><RotateCcw size={13}/> Stackup selection and nominal copper/dielectric thickness are saved with this project. Thickness and opacity settings update the 3D preview geometry. Layer visibility controls the corresponding 3D copper, dielectric, mask and silkscreen geometry; each internal copper layer has an independent visibility control. Via barrels span the selected stackup layers in exploded view. Manufacturing outputs and electrical validation are not yet implemented.</p>
  </section>;
}
