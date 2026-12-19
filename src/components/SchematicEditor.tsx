"use client";
import { useMemo, useState } from "react";
import { ArrowLeft, Download, Plus, Trash2, Cable, MousePointer2, RotateCcw } from "lucide-react";

type SymbolPart={id:number,kind:string,ref:string,x:number,y:number,value:string};
type Wire={id:number,a:string,b:string};
const types=[{kind:"Resistor",prefix:"R",value:"10kΩ"},{kind:"Capacitor",prefix:"C",value:"100nF"},{kind:"LED",prefix:"D",value:"LED"},{kind:"Diode",prefix:"D",value:"1N4007"},{kind:"NPN Transistor",prefix:"Q",value:"2N2222"},{kind:"Op-Amp",prefix:"U",value:"LM358"},{kind:"DC Supply",prefix:"J",value:"+5V"},{kind:"Ground",prefix:"GND",value:"GND"}];
export default function SchematicEditor({projectName,onBack}:{projectName:string,onBack:()=>void}){
 const [name,setName]=useState(projectName+" - Schematic");
 const [parts,setParts]=useState<SymbolPart[]>([]);
 const [wires,setWires]=useState<Wire[]>([]);
 const [mode,setMode]=useState<"place"|"wire"|"select">("place");
 const [kind,setKind]=useState("Resistor");
 const [anchor,setAnchor]=useState<string|null>(null);
 const [selected,setSelected]=useState<number|null>(null);
 const [message,setMessage]=useState("Choose a symbol and click the sheet to place it.");
 const pins=(p:SymbolPart)=>[{id:p.id+":L",x:p.x-55,y:p.y},{id:p.id+":R",x:p.x+55,y:p.y}];
 const pinMap=useMemo(()=>parts.flatMap(p=>pins(p)),[parts]);
 function clickSheet(e:React.MouseEvent<SVGSVGElement>){
  const r=e.currentTarget.getBoundingClientRect();const x=Math.round(((e.clientX-r.left)/r.width*1000)/10)*10;const y=Math.round(((e.clientY-r.top)/r.height*620)/10)*10;
  if(mode==="place"){const t=types.find(t=>t.kind===kind)!;const id=Date.now()+Math.floor(Math.random()*1000);const ref=t.prefix+(parts.filter(p=>p.kind===kind).length+1);setParts(v=>[...v,{id,kind,ref,x,y,value:t.value}]);setSelected(id);setMessage(ref+" placed. Use Wire mode and click two pin endpoints to connect them.");}
  else if(mode==="select"){setSelected(null);}
 }
 function clickPin(id:string){if(mode!=="wire")return;if(!anchor){setAnchor(id);setMessage("Wire start selected. Choose another pin to complete the connection.");}else if(anchor===id){setAnchor(null);setMessage("Wire cancelled.");}else{setWires(v=>[...v,{id:String(Date.now()),a:anchor,b:id}]);setAnchor(null);setMessage("Wire segment added. This draft does not perform electrical rule checking.");}}
 function removeSelected(){if(selected===null)return;const prefix=String(selected)+":";setParts(v=>v.filter(p=>p.id!==selected));setWires(v=>v.filter(w=>!w.a.startsWith(prefix)&&!w.b.startsWith(prefix)));setSelected(null);}
 function exportFile(){const payload={format:"VEXORIANT-SCHEMATIC-DRAFT-1",project:name,symbols:parts,wires,warning:"Visual schematic draft only. No netlist generation, simulation, ERC, or fabrication validation."};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".json";a.click();URL.revokeObjectURL(url);setMessage("Schematic draft exported as JSON.");}
 return <div className="schematic-wrap">
  <div className="schematic-head"><button className="secondary-btn" onClick={onBack}><ArrowLeft size={16}/> Projects</button><div className="schematic-title"><span className="eyebrow">V2 · SCHEMATIC EDITOR</span><input value={name} onChange={e=>setName(e.target.value)}/></div><button className="primary-btn" onClick={exportFile}><Download size={16}/> Export draft</button></div>
  <div className="schematic-warning"><Cable size={16}/> V2 interactive schematic workspace. Symbols and pin-to-pin wire drafts are editable; this is not yet an electrically validated EDA schematic.</div>
  <div className="schematic-layout">
   <aside className="schematic-panel"><h3>Tools</h3><button className={mode==="select"?"tool-active":""} onClick={()=>{setMode("select");setAnchor(null)}}><MousePointer2 size={16}/> Select</button><button className={mode==="place"?"tool-active":""} onClick={()=>setMode("place")}><Plus size={16}/> Place symbol</button><button className={mode==="wire"?"tool-active":""} onClick={()=>{setMode("wire");setAnchor(null)}}><Cable size={16}/> Wire pins</button><div className="editor-rule"/><h3>Symbol library</h3>{types.map(t=><button key={t.kind} className={"symbol-choice "+(kind===t.kind?"chosen":"")} onClick={()=>{setKind(t.kind);setMode("place")}}><span>{t.prefix}</span>{t.kind}<small>{t.value}</small></button>)}</aside>
   <div className="schematic-sheet-wrap"><div className="schematic-sheetbar"><strong>{name}</strong><span>{parts.length} symbols · {wires.length} wires</span></div><svg className="schematic-sheet" viewBox="0 0 1000 620" onClick={clickSheet}>
    <defs><pattern id="schgrid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#d5e3df" opacity=".6"/></pattern></defs><rect width="1000" height="620" fill="#f8fbf8"/><rect width="1000" height="620" fill="url(#schgrid)"/>
    {wires.map(w=>{const a=pinMap.find(p=>p.id===w.a),b=pinMap.find(p=>p.id===w.b);return a&&b?<line key={w.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#167d69" strokeWidth="3"/>:null})}
    {parts.map(p=><g key={p.id} onClick={e=>{e.stopPropagation();setSelected(p.id)}} className="schematic-symbol">
      <rect x={p.x-37} y={p.y-27} width="74" height="54" rx="5" fill={selected===p.id?"#e0f2eb":"#fff"} stroke={selected===p.id?"#0b9b78":"#263e3a"} strokeWidth="2"/>
      <text x={p.x} y={p.y-5} textAnchor="middle" fill="#173b34" fontSize="13" fontWeight="700">{p.kind==="Resistor"?"R":p.kind==="Capacitor"?"C":p.kind==="LED"?"LED":p.kind==="Diode"?"D":p.kind==="NPN Transistor"?"Q":p.kind==="Op-Amp"?"OP":p.kind==="DC Supply"?"V":"GND"}</text>
      <text x={p.x} y={p.y+14} textAnchor="middle" fill="#52736b" fontSize="11">{p.value}</text>
      <text x={p.x} y={p.y-36} textAnchor="middle" fill="#173b34" fontSize="12" fontWeight="700">{p.ref}</text>
      {pins(p).map(pin=><g key={pin.id} onClick={e=>{e.stopPropagation();clickPin(pin.id)}}><line x1={pin.x} y1={pin.y} x2={pin.x+(pin.id.endsWith(":L")?15:-15)} y2={pin.y} stroke="#167d69" strokeWidth="2"/><circle cx={pin.x} cy={pin.y} r="6" fill={anchor===pin.id?"#f59e0b":"#fff"} stroke="#167d69" strokeWidth="2"/></g>)}
    </g>)}
    <text x="970" y="600" textAnchor="end" fill="#8ba19b" fontSize="11">VEXORIANT PCB STUDIO · V2 DRAFT</text>
   </svg><div className="schematic-message"><i/> {message}</div></div>
   <aside className="schematic-panel"><h3>Properties</h3>{selected!==null&&parts.find(p=>p.id===selected)?<><strong className="schematic-ref">{parts.find(p=>p.id===selected)?.ref}</strong><div className="property"><span>Symbol</span><strong>{parts.find(p=>p.id===selected)?.kind}</strong></div><div className="property"><span>Value</span><strong>{parts.find(p=>p.id===selected)?.value}</strong></div><button className="danger-tool" onClick={removeSelected}><Trash2 size={15}/> Remove symbol</button></>:<p className="muted-copy">Select a symbol on the sheet to inspect it.</p>}<div className="editor-rule"/><h3>Design summary</h3><div className="property"><span>Placed symbols</span><strong>{parts.length}</strong></div><div className="property"><span>Wire segments</span><strong>{wires.length}</strong></div><div className="property"><span>Connected endpoints</span><strong>{new Set(wires.flatMap(w=>[w.a,w.b])).size}</strong></div><button onClick={()=>{setParts([]);setWires([]);setSelected(null);setAnchor(null);setMessage("Sheet cleared.")}}><RotateCcw size={15}/> Clear sheet</button><p className="editor-tip">V2 scope: symbol placement, visual pin wiring and JSON draft export. Netlist, simulation, ERC and KiCad integration are future engineering milestones.</p></aside>
  </div>
 </div>;
}
