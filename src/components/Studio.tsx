"use client";
import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpRight, BookOpen, Box, CircuitBoard, Cpu, FilePlus2, FolderKanban, GraduationCap, LayoutDashboard, LifeBuoy, Menu, Plus, Search, Settings2, ShieldCheck, Sparkles, Trash2, X, Zap, Copy, Pencil, ChevronRight } from "lucide-react";
import { components, lessons, starterProjects, type Project } from "@/lib/data";
import DesignEditor from "@/components/DesignEditor";
import SchematicEditor from "@/components/SchematicEditor";
import Visualizer3D from "@/components/Visualizer3D";
import ReleaseHub from "@/components/ReleaseHub";
import PcbAcademy from "@/components/PcbAcademy";

const initialProjects: Project[] = [
 {id:"p1",name:"Smart Energy Meter",type:"IoT · 2-layer PCB",updatedAt:"Edited today",status:"In progress"},
 {id:"p2",name:"Transformer Temperature Monitor",type:"Monitoring · 2-layer PCB",updatedAt:"Edited yesterday",status:"In progress"}
];
const nav = [
 {label:"Overview",icon:LayoutDashboard},{label:"My Projects",icon:FolderKanban},
 {label:"Components",icon:Cpu},{label:"PCB Academy",icon:GraduationCap},{label:"Project Tools",icon:ShieldCheck}
];
export default function Studio() {
 const [section,setSection] = useState("Overview");
 const [activeProject,setActiveProject] = useState<Project|null>(null);
 const [projects,setProjects] = useState<Project[]>(initialProjects);
 const [query,setQuery] = useState("");
 const [category,setCategory] = useState("All");
 const [showNew,setShowNew] = useState(false);
 const [newName,setNewName] = useState("");
 const [mobileNav,setMobileNav] = useState(false);
 const [notice,setNotice] = useState("");
 const [calcV,setCalcV] = useState("12");
 const [calcR,setCalcR] = useState("1000");
 const [sidebarWidth,setSidebarWidth] = useState(220);
 useEffect(()=>{ try { const saved=localStorage.getItem("vex-pcb-projects"); if(saved) setProjects(JSON.parse(saved)); const width=Number(localStorage.getItem("vex-pcb-sidebar-width")); if(width) setSidebarWidth(Math.max(180,Math.min(320,width))); } catch {} },[]);
 useEffect(()=>{ try { localStorage.setItem("vex-pcb-projects",JSON.stringify(projects)); } catch {} },[projects]);
 useEffect(()=>{try{localStorage.setItem("vex-pcb-sidebar-width",String(sidebarWidth));}catch{}},[sidebarWidth]);
 const filtered = useMemo(()=>components.filter(c=>(category==="All"||c.category===category)&&(`${c.name} ${c.category} ${c.detail}`).toLowerCase().includes(query.toLowerCase())),[category,query]);
 function createProject(name:string,type="Custom PCB") {
   const p={id:crypto.randomUUID(),name,type,updatedAt:"Created just now",status:"Draft"};
   setProjects(v=>[p,...v]); setShowNew(false); setNewName(""); setActiveProject(p); setSection("Design Editor"); setNotice("Project created. Open the PCB layout and routing workspace.");
 }
 function createExampleProject(template:Project) {
   const id=crypto.randomUUID();
   const project={...template,id,updatedAt:"Example layout opened",status:"Learning example"};
   const common={format:"VEXORIANT-PCB-DESIGN-1.0",project:template.name,board:{widthMm:100,heightMm:65,layers:2},activeLayer:"Top",vias:[],wires:[]};
   const examples:Record<string,{components:Array<{id:number;kind:string;ref:string;value:string;x:number;y:number;rotation:number}>;traces:Array<{id:number;x1:number;y1:number;x2:number;y2:number;layer:"Top"|"Bottom";width:number}>}> = {
    "ESP32 Sensor Node":{components:[
     {id:1,kind:"ESP32 Module",ref:"U1",value:"ESP32-WROOM",x:430,y:300,rotation:0},{id:2,kind:"Temperature Sensor",ref:"U2",value:"DHT22",x:680,y:300,rotation:0},{id:3,kind:"AMS1117 Regulator",ref:"U3",value:"3.3 V",x:220,y:300,rotation:0},{id:4,kind:"Ceramic Capacitor",ref:"C1",value:"100 nF",x:220,y:205,rotation:0},{id:5,kind:"USB Type-C",ref:"J1",value:"USB-C",x:430,y:475,rotation:0},{id:6,kind:"Pin Header 1x4",ref:"J2",value:"Sensor pins",x:690,y:475,rotation:0},{id:7,kind:"LED",ref:"D1",value:"Status",x:180,y:465,rotation:0},{id:8,kind:"Resistor",ref:"R1",value:"330 Ω",x:180,y:390,rotation:0}],traces:[{id:11,x1:220,y1:300,x2:430,y2:300,layer:"Top",width:.5},{id:12,x1:430,y1:300,x2:680,y2:300,layer:"Top",width:.3},{id:13,x1:430,y1:300,x2:430,y2:475,layer:"Top",width:.5},{id:14,x1:680,y1:300,x2:690,y2:475,layer:"Bottom",width:.3},{id:15,x1:180,y1:390,x2:180,y2:465,layer:"Top",width:.3}]},
    "5V Regulated Power Supply":{components:[
     {id:1,kind:"Screw Terminal 2P",ref:"J1",value:"DC input",x:160,y:300,rotation:0},{id:2,kind:"Rectifier Diode",ref:"D1",value:"1N4007",x:300,y:300,rotation:0},{id:3,kind:"Electrolytic Capacitor",ref:"C1",value:"470 µF",x:410,y:220,rotation:0},{id:4,kind:"7805 Regulator",ref:"U1",value:"7805 · 5 V",x:550,y:300,rotation:0},{id:5,kind:"Ceramic Capacitor",ref:"C2",value:"100 nF",x:660,y:220,rotation:0},{id:6,kind:"Screw Terminal 2P",ref:"J2",value:"5 V output",x:790,y:300,rotation:0},{id:7,kind:"LED",ref:"D2",value:"Power",x:680,y:450,rotation:0},{id:8,kind:"Resistor",ref:"R1",value:"1 kΩ",x:560,y:450,rotation:0}],traces:[{id:11,x1:160,y1:300,x2:300,y2:300,layer:"Top",width:.8},{id:12,x1:300,y1:300,x2:410,y2:220,layer:"Top",width:.8},{id:13,x1:410,y1:220,x2:550,y2:300,layer:"Top",width:.8},{id:14,x1:550,y1:300,x2:660,y2:220,layer:"Top",width:.5},{id:15,x1:660,y1:220,x2:790,y2:300,layer:"Top",width:.8},{id:16,x1:560,y1:450,x2:680,y2:450,layer:"Bottom",width:.3}]},
    "LED Driver Board":{components:[
     {id:1,kind:"555 Timer",ref:"U1",value:"NE555",x:450,y:300,rotation:0},{id:2,kind:"Resistor",ref:"R1",value:"10 kΩ",x:260,y:220,rotation:0},{id:3,kind:"Resistor",ref:"R2",value:"1 kΩ",x:260,y:390,rotation:0},{id:4,kind:"Electrolytic Capacitor",ref:"C1",value:"10 µF",x:450,y:450,rotation:0},{id:5,kind:"LED",ref:"D1",value:"Red LED",x:680,y:300,rotation:0},{id:6,kind:"Battery",ref:"BT1",value:"5 V DC",x:150,y:300,rotation:0},{id:7,kind:"Pin Header 1x2",ref:"J1",value:"Output",x:800,y:300,rotation:0},{id:8,kind:"Ceramic Capacitor",ref:"C2",value:"100 nF",x:450,y:170,rotation:0}],traces:[{id:11,x1:150,y1:300,x2:260,y2:220,layer:"Top",width:.5},{id:12,x1:260,y1:220,x2:450,y2:300,layer:"Top",width:.3},{id:13,x1:450,y1:300,x2:680,y2:300,layer:"Top",width:.5},{id:14,x1:680,y1:300,x2:800,y2:300,layer:"Top",width:.5},{id:15,x1:260,y1:390,x2:450,y2:450,layer:"Bottom",width:.3},{id:16,x1:450,y1:170,x2:450,y2:300,layer:"Top",width:.3}]}
   };
   const layout=examples[template.name];
   if(layout){try{localStorage.setItem("vex-v7-design-"+encodeURIComponent(template.name),JSON.stringify({...common,components:layout.components,traces:layout.traces}));}catch{}}
   setProjects(v=>[project,...v.filter(p=>p.id!==template.id)]);
   setActiveProject(project);setSection("Design Editor");setNotice("Pre-designed example opened. Explore the component placement and visual copper routes; verify the circuit before using it in hardware.");
 }
 function renameProject(id:string) {
   const current=projects.find(p=>p.id===id); if(!current) return;
   const name=prompt("New project name",current.name); if(name?.trim()) setProjects(v=>v.map(p=>p.id===id?{...p,name:name.trim(),updatedAt:"Renamed just now"}:p));
 }
 function duplicateProject(p:Project) { setProjects(v=>[{...p,id:crypto.randomUUID(),name:p.name+" Copy",updatedAt:"Duplicated just now"},...v]); setNotice("Project duplicated."); }
 function deleteProject(id:string) { if(confirm("Delete this project from this browser?")) setProjects(v=>v.filter(p=>p.id!==id)); }
 const categories=["All",...Array.from(new Set(components.map(c=>c.category)))];
 const currentCalc=Number(calcV)/Number(calcR);
 return <main className="app-shell">
  <aside className={`sidebar ${mobileNav?"sidebar-open":""}`} style={{width:sidebarWidth, flexBasis:sidebarWidth}}>
   <div className="brand"><div className="brand-mark"><CircuitBoard size={22}/></div><div><strong>VEXORIANT</strong><span>PCB STUDIO</span></div><button className="icon-btn close-nav" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
   <div className="workspace-label">WORKSPACE</div>
   <nav>{nav.map(n=><button key={n.label} className={`nav-item ${section===n.label?"active":""}`} onClick={()=>{setSection(n.label);setMobileNav(false)}}><n.icon size={18}/>{n.label}{n.label==="My Projects"&&<span className="nav-count">{projects.length}</span>}</button>)}</nav>
   <div className="sidebar-divider"/>
   <div className="workspace-label">TOOLS</div>
   <button className="nav-item" onClick={()=>{setSection("Schematic Editor");setMobileNav(false);}}><Activity size={18}/>Schematic editor <span className="soon">NEW</span></button>
   <button className="nav-item" onClick={()=>setNotice("Open a project to use the PCB layout and routing workspace.")}><CircuitBoard size={18}/>PCB layout <span className="soon">DESIGN</span></button>
   <button className="nav-item" onClick={()=>{setSection("3D Visualizer");setMobileNav(false);}}><Box size={18}/>3D visualizer <span className="soon">3D</span></button>
   <button className="nav-item" onClick={()=>{setSection("Project Tools");setMobileNav(false);}}><ShieldCheck size={18}/>Project tools <span className="soon">TOOLS</span></button>
   <div className="sidebar-bottom"><div className="sidebar-width-control"><label htmlFor="sidebar-width">Panel width <strong>{sidebarWidth}px</strong></label><input id="sidebar-width" type="range" min="180" max="320" step="5" value={sidebarWidth} onChange={e=>setSidebarWidth(Number(e.target.value))}/></div><div className="help-card"><div className="help-icon"><LifeBuoy size={17}/></div><strong>Need a hand?</strong><p>Explore the Academy to build your PCB skills.</p><button onClick={()=>setSection("PCB Academy")}>Explore lessons <ArrowUpRight size={14}/></button></div><div className="profile"><div className="avatar">V</div><div><strong>VEXORIANT User</strong><span>Local demo workspace</span></div><Settings2 size={17}/></div></div>
  </aside>
  {mobileNav&&<div className="scrim" onClick={()=>setMobileNav(false)}/>}
  <section className="main-area">
   <header className="topbar"><button className="icon-btn menu-btn" onClick={()=>setMobileNav(true)}><Menu size={20}/></button><div className="breadcrumbs">Workspace <ChevronRight size={14}/><strong>{section}</strong></div><div className="top-actions"><div className="status-pill"><span/>All changes saved</div><button className="avatar small">V</button></div></header>
   <div className="content">
    {notice&&<div className="notice"><span>{notice}</span><button onClick={()=>setNotice("")}><X size={15}/></button></div>}
    {section==="Overview"&&<><div className="welcome-row"><div><div className="eyebrow"><Sparkles size={14}/> YOUR ENGINEERING WORKSPACE</div><h1>Build something <span>brilliant.</span></h1><p className="subheading">Your ideas deserve a great circuit board. Pick up where you left off or start a fresh design.</p></div><button className="primary-btn" onClick={()=>setShowNew(true)}><Plus size={17}/> New project</button></div>
     <div className="hero-card"><div className="hero-copy"><div className="hero-tag"><Zap size={13}/> VEXORIANT PCB STUDIO</div><h2>From circuit idea<br/>to <em>real-world</em> hardware.</h2><p>A focused workspace for learning, designing and preparing your next electronics project.</p><button className="hero-btn" onClick={()=>setShowNew(true)}>Start designing <ArrowUpRight size={16}/></button></div><div className="hero-art"><div className="chip chip-one">U1</div><div className="chip chip-two">R3</div><div className="chip chip-three">C2</div><div className="trace trace-a"/><div className="trace trace-b"/><div className="trace trace-c"/><div className="board-core"><CircuitBoard size={78} strokeWidth={1}/><span>PCB / 01</span></div><div className="board-dot dot-a"/><div className="board-dot dot-b"/><div className="board-dot dot-c"/></div></div>
     <div className="section-heading"><div><h3>Workspace overview</h3><p>A quick look at your design activity.</p></div><button className="text-btn" onClick={()=>setSection("My Projects")}>View all projects <ArrowUpRight size={15}/></button></div>
     <div className="stat-grid"><Stat icon={<FolderKanban/>} label="Your projects" value={String(projects.length)} hint="Saved in this browser"/><Stat icon={<Cpu/>} label="Components" value={String(components.length)} hint="In starter catalogue"/><Stat icon={<GraduationCap/>} label="Learning paths" value="04" hint="Guided lessons"/><Stat icon={<ShieldCheck/>} label="3D visualizer" value="V4" hint="Interactive preview"/></div>
     <div className="section-heading"><div><h3>Recent projects</h3><p>Continue working on your latest ideas.</p></div><button className="text-btn" onClick={()=>setSection("My Projects")}>All projects <ArrowUpRight size={15}/></button></div>
     <div className="project-grid">{projects.slice(0,3).map(p=><ProjectCard key={p.id} project={p} onOpen={()=>{setActiveProject(p);setSection("Design Editor");setNotice("Design workspace opened.");}} onRename={()=>renameProject(p.id)} onDuplicate={()=>duplicateProject(p)} onDelete={()=>deleteProject(p.id)}/>)}
      <button className="new-card" onClick={()=>setShowNew(true)}><span><Plus size={22}/></span><strong>Create a new project</strong><small>Start with a blank workspace</small></button></div>
     <div className="lower-grid"><div className="panel"><div className="panel-title"><div><h3>Example projects for beginners</h3><p>Open a pre-designed PCB layout and explore how the parts are arranged.</p></div><span className="mini-label">3 GUIDED EXAMPLES</span></div><div className="template-list">{starterProjects.map((p,i)=><button key={p.id} className="template-row" onClick={()=>createExampleProject(p)}><div className={`template-icon t${i}`}><CircuitBoard size={19}/></div><div><strong>{p.name}</strong><span>{p.type}</span></div><Plus size={17}/></button>)}</div></div><div className="panel calculator"><div className="panel-title"><div><h3>Quick calculator</h3><p>Ohm&apos;s law · Current estimate</p></div><span className="calc-symbol">Ω</span></div><label>Voltage (V)<input value={calcV} onChange={e=>setCalcV(e.target.value)} inputMode="decimal"/></label><label>Resistance (Ω)<input value={calcR} onChange={e=>setCalcR(e.target.value)} inputMode="decimal"/></label><div className="calc-result"><span>Calculated current</span><strong>{Number.isFinite(currentCalc)&&Number(calcR)!==0?`${(currentCalc*1000).toFixed(2)} mA`:"—"}</strong></div></div></div>
    </>}
    {section==="My Projects"&&<><div className="page-heading"><div><div className="eyebrow">YOUR WORK</div><h1>My projects</h1><p className="subheading">Keep every circuit idea organised in one place.</p></div><button className="primary-btn" onClick={()=>setShowNew(true)}><Plus size={17}/> New project</button></div><div className="project-grid full">{projects.map(p=><ProjectCard key={p.id} project={p} onOpen={()=>{setActiveProject(p);setSection("Design Editor");setNotice("Opened "+p.name+" in the PCB design workspace.");}} onRename={()=>renameProject(p.id)} onDuplicate={()=>duplicateProject(p)} onDelete={()=>deleteProject(p.id)}/>)}</div>{projects.length===0&&<div className="empty-state"><FolderKanban size={30}/><h3>No projects yet</h3><p>Create your first PCB project to get started.</p><button className="primary-btn" onClick={()=>setShowNew(true)}><Plus size={16}/> Create project</button></div>}</>}
    {section==="Components"&&<><div className="page-heading"><div><div className="eyebrow">DESIGN RESOURCES</div><h1>Component library</h1><p className="subheading">Explore common electronic components for your next design.</p></div><span className="count-chip">{filtered.length} components</span></div><div className="library-toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search components..." value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="filter-row">{categories.map(c=><button key={c} className={`filter-chip ${category===c?"selected":""}`} onClick={()=>setCategory(c)}>{c}</button>)}</div></div><div className="component-grid">{filtered.map((c,i)=><div className="component-card" key={c.name}><div className="component-symbol">{c.symbol}</div><div className="component-category">{c.category}</div><h3>{c.name}</h3><p>{c.detail}</p><button onClick={()=>setNotice(`${c.name}: catalogue reference only. Verified symbols and footprints will be integrated with the EDA engine in a later version.`)}>View details <ArrowUpRight size={14}/></button></div>)}</div></>}
    {section==="PCB Academy"&&<PcbAcademy/>}
    {section==="Design Editor"&&activeProject&&<DesignEditor key={activeProject.id} projectName={activeProject.name} onBack={()=>setSection("My Projects")}/>}
    {section==="Schematic Editor"&&<SchematicEditor projectName={activeProject?.name||"New Circuit"} onBack={()=>setSection("My Projects")}/> }
    {section==="3D Visualizer"&&<Visualizer3D projectName={activeProject?.name||"VEXORIANT Demo Board"} onBack={()=>setSection("My Projects")}/> }
    {section==="Project Tools"&&<ReleaseHub/>}
    <footer>© 2026 VEXORIANT · Beyond Imagination. Into Innovation. <span>PCB Studio · Workspace</span></footer>
   </div>
  </section>
  {showNew&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowNew(false)}}><div className="modal"><div className="modal-head"><div><span className="eyebrow">NEW WORKSPACE</span><h2>Create a project</h2></div><button className="icon-btn" onClick={()=>setShowNew(false)}><X size={19}/></button></div><p>Give your electronics idea a name. You can organise its design details as the editor modules arrive.</p><label className="modal-label">Project name<input autoFocus placeholder="e.g. Smart irrigation controller" value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&newName.trim()&&createProject(newName.trim())}/></label><div className="modal-actions"><button className="secondary-btn" onClick={()=>setShowNew(false)}>Cancel</button><button className="primary-btn" disabled={!newName.trim()} onClick={()=>createProject(newName.trim())}><FilePlus2 size={16}/> Create project</button></div></div></div>}
 </main>;
}
function Stat({icon,label,value,hint}:{icon:React.ReactNode,label:string,value:string,hint:string}) { return <div className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-label">{label}</div><strong>{value}</strong><span>{hint}</span></div>; }
function ProjectCard({project:p,onOpen,onRename,onDuplicate,onDelete}:{project:Project,onOpen:()=>void,onRename:()=>void,onDuplicate:()=>void,onDelete:()=>void}) { return <article className="project-card"><div className="project-preview"><div className="preview-grid"/><div className="preview-board"><div className="preview-chip">U1</div><div className="preview-line l1"/><div className="preview-line l2"/><div className="preview-pad p1"/><div className="preview-pad p2"/><div className="preview-pad p3"/></div><span className="project-type">{p.type}</span></div><div className="project-info"><div className="project-name-row"><h3>{p.name}</h3><div className="project-menu"><button title="Rename" onClick={onRename}><Pencil size={14}/></button><button title="Duplicate" onClick={onDuplicate}><Copy size={14}/></button><button title="Delete" onClick={onDelete}><Trash2 size={14}/></button></div></div><div className="project-meta"><span><i/> {p.status}</span><span>{p.updatedAt}</span></div><button className="open-project" onClick={onOpen}>Open workspace <ArrowUpRight size={15}/></button></div></article>; }
