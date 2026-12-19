"use client";
import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpRight, BookOpen, Box, CircuitBoard, Cpu, FilePlus2, FolderKanban, GraduationCap, LayoutDashboard, LifeBuoy, Menu, Plus, Search, Settings2, ShieldCheck, Sparkles, Trash2, X, Zap, Copy, Pencil, ChevronRight } from "lucide-react";
import { components, lessons, starterProjects, type Project } from "@/lib/data";
import DesignEditor from "@/components/DesignEditor";
import SchematicEditor from "@/components/SchematicEditor";
import Visualizer3D from "@/components/Visualizer3D";
import ReleaseHub from "@/components/ReleaseHub";

const initialProjects: Project[] = [
 {id:"p1",name:"Smart Energy Meter",type:"IoT · 2-layer PCB",updatedAt:"Edited today",status:"In progress"},
 {id:"p2",name:"Transformer Temperature Monitor",type:"Monitoring · 2-layer PCB",updatedAt:"Edited yesterday",status:"In progress"}
];
const nav = [
 {label:"Overview",icon:LayoutDashboard},{label:"My Projects",icon:FolderKanban},
 {label:"Components",icon:Cpu},{label:"PCB Academy",icon:GraduationCap},{label:"V5–V7",icon:ShieldCheck}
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
 useEffect(()=>{ try { const saved=localStorage.getItem("vex-pcb-projects"); if(saved) setProjects(JSON.parse(saved)); } catch {} },[]);
 useEffect(()=>{ try { localStorage.setItem("vex-pcb-projects",JSON.stringify(projects)); } catch {} },[projects]);
 const filtered = useMemo(()=>components.filter(c=>(category==="All"||c.category===category)&&(`${c.name} ${c.category} ${c.detail}`).toLowerCase().includes(query.toLowerCase())),[category,query]);
 function createProject(name:string,type="Custom PCB") {
   const p={id:crypto.randomUUID(),name,type,updatedAt:"Created just now",status:"Draft"};
   setProjects(v=>[p,...v]); setShowNew(false); setNewName(""); setActiveProject(p); setSection("Design Editor"); setNotice("Project created. Open the V3 multi-layer PCB layout and routing workspace.");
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
  <aside className={`sidebar ${mobileNav?"sidebar-open":""}`}>
   <div className="brand"><div className="brand-mark"><CircuitBoard size={22}/></div><div><strong>VEXORIANT</strong><span>PCB STUDIO</span></div><button className="icon-btn close-nav" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
   <div className="workspace-label">WORKSPACE</div>
   <nav>{nav.map(n=><button key={n.label} className={`nav-item ${section===n.label?"active":""}`} onClick={()=>{setSection(n.label);setMobileNav(false)}}><n.icon size={18}/>{n.label}{n.label==="My Projects"&&<span className="nav-count">{projects.length}</span>}</button>)}</nav>
   <div className="sidebar-divider"/>
   <div className="workspace-label">TOOLS</div>
   <button className="nav-item" onClick={()=>{setSection("Schematic Editor");setMobileNav(false);}}><Activity size={18}/>Schematic editor <span className="soon">NEW</span></button>
   <button className="nav-item" onClick={()=>setNotice("PCB layout and routing are planned for V3.")}><CircuitBoard size={18}/>PCB layout <span className="soon">V7</span></button>
   <button className="nav-item" onClick={()=>{setSection("3D Visualizer");setMobileNav(false);}}><Box size={18}/>3D visualizer <span className="soon">V4</span></button>\n   <button className="nav-item" onClick={()=>{setSection("V5–V7");setMobileNav(false);}}><ShieldCheck size={18}/>V5–V7 <span className="soon">NEW</span></button>
   <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><LifeBuoy size={17}/></div><strong>Need a hand?</strong><p>Explore the Academy to build your PCB skills.</p><button onClick={()=>setSection("PCB Academy")}>Explore lessons <ArrowUpRight size={14}/></button></div><div className="profile"><div className="avatar">V</div><div><strong>VEXORIANT User</strong><span>Local demo workspace</span></div><Settings2 size={17}/></div></div>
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
     <div className="lower-grid"><div className="panel"><div className="panel-title"><div><h3>Start with a template</h3><p>Jump into a practical electronics project.</p></div><span className="mini-label">STARTER KITS</span></div><div className="template-list">{starterProjects.map((p,i)=><button key={p.id} className="template-row" onClick={()=>createProject(p.name,p.type)}><div className={`template-icon t${i}`}><CircuitBoard size={19}/></div><div><strong>{p.name}</strong><span>{p.type}</span></div><Plus size={17}/></button>)}</div></div><div className="panel calculator"><div className="panel-title"><div><h3>Quick calculator</h3><p>Ohm&apos;s law · Current estimate</p></div><span className="calc-symbol">Ω</span></div><label>Voltage (V)<input value={calcV} onChange={e=>setCalcV(e.target.value)} inputMode="decimal"/></label><label>Resistance (Ω)<input value={calcR} onChange={e=>setCalcR(e.target.value)} inputMode="decimal"/></label><div className="calc-result"><span>Calculated current</span><strong>{Number.isFinite(currentCalc)&&Number(calcR)!==0?`${(currentCalc*1000).toFixed(2)} mA`:"—"}</strong></div></div></div>
    </>}
    {section==="My Projects"&&<><div className="page-heading"><div><div className="eyebrow">YOUR WORK</div><h1>My projects</h1><p className="subheading">Keep every circuit idea organised in one place.</p></div><button className="primary-btn" onClick={()=>setShowNew(true)}><Plus size={17}/> New project</button></div><div className="project-grid full">{projects.map(p=><ProjectCard key={p.id} project={p} onOpen={()=>{setActiveProject(p);setSection("Design Editor");setNotice("Opened "+p.name+" in the PCB design workspace.");}} onRename={()=>renameProject(p.id)} onDuplicate={()=>duplicateProject(p)} onDelete={()=>deleteProject(p.id)}/>)}</div>{projects.length===0&&<div className="empty-state"><FolderKanban size={30}/><h3>No projects yet</h3><p>Create your first PCB project to get started.</p><button className="primary-btn" onClick={()=>setShowNew(true)}><Plus size={16}/> Create project</button></div>}</>}
    {section==="Components"&&<><div className="page-heading"><div><div className="eyebrow">DESIGN RESOURCES</div><h1>Component library</h1><p className="subheading">Explore common electronic components for your next design.</p></div><span className="count-chip">{filtered.length} components</span></div><div className="library-toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search components..." value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="filter-row">{categories.map(c=><button key={c} className={`filter-chip ${category===c?"selected":""}`} onClick={()=>setCategory(c)}>{c}</button>)}</div></div><div className="component-grid">{filtered.map((c,i)=><div className="component-card" key={c.name}><div className="component-symbol">{c.symbol}</div><div className="component-category">{c.category}</div><h3>{c.name}</h3><p>{c.detail}</p><button onClick={()=>setNotice(`${c.name}: catalogue reference only. Verified symbols and footprints will be integrated with the EDA engine in a later version.`)}>View details <ArrowUpRight size={14}/></button></div>)}</div></>}
    {section==="PCB Academy"&&<><div className="page-heading"><div><div className="eyebrow">LEARN BY BUILDING</div><h1>PCB Academy</h1><p className="subheading">Build strong fundamentals before you route your first board.</p></div><div className="academy-badge"><GraduationCap size={18}/> Student & Pro tracks</div></div><div className="academy-hero"><div><span className="hero-tag"><BookOpen size={13}/> LEARNING HUB</span><h2>Good hardware starts<br/>with <em>good fundamentals.</em></h2><p>Practical learning paths for electronics students, makers and working engineers.</p></div><div className="academy-orbit"><div className="orbit-ring"/><div className="orbit-core"><CircuitBoard size={42}/></div><span className="orbit-node n1">R</span><span className="orbit-node n2">C</span><span className="orbit-node n3">U</span></div></div><div className="lesson-grid">{lessons.map((l,i)=><div className="lesson-card" key={l.title}><div className="lesson-top"><span className="lesson-number">0{i+1}</span><span className="mini-label">{l.level}</span></div><h3>{l.title}</h3><p>{l.description}</p><div className="lesson-foot"><span><BookOpen size={14}/>{l.time}</span><button onClick={()=>setNotice(`“${l.title}” lesson content is being prepared for the Academy release.`)}>Explore lesson <ArrowUpRight size={14}/></button></div></div>)}</div></>}
    {section==="Design Editor"&&activeProject&&<DesignEditor key={activeProject.id} projectName={activeProject.name} onBack={()=>setSection("My Projects")}/>}
    {section==="Schematic Editor"&&<SchematicEditor projectName={activeProject?.name||"New Circuit"} onBack={()=>setSection("My Projects")}/> }
    {section==="3D Visualizer"&&<Visualizer3D projectName={activeProject?.name||"VEXORIANT Demo Board"} onBack={()=>setSection("My Projects")}/> }\n    {section==="V5–V7"&&<ReleaseHub/>}
    <footer>© 2026 VEXORIANT · Beyond Imagination. Into Innovation. <span>PCB Studio V7 · Preview</span></footer>
   </div>
  </section>
  {showNew&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowNew(false)}}><div className="modal"><div className="modal-head"><div><span className="eyebrow">NEW WORKSPACE</span><h2>Create a project</h2></div><button className="icon-btn" onClick={()=>setShowNew(false)}><X size={19}/></button></div><p>Give your electronics idea a name. You can organise its design details as the editor modules arrive.</p><label className="modal-label">Project name<input autoFocus placeholder="e.g. Smart irrigation controller" value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&newName.trim()&&createProject(newName.trim())}/></label><div className="modal-actions"><button className="secondary-btn" onClick={()=>setShowNew(false)}>Cancel</button><button className="primary-btn" disabled={!newName.trim()} onClick={()=>createProject(newName.trim())}><FilePlus2 size={16}/> Create project</button></div></div></div>}
 </main>;
}
function Stat({icon,label,value,hint}:{icon:React.ReactNode,label:string,value:string,hint:string}) { return <div className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-label">{label}</div><strong>{value}</strong><span>{hint}</span></div>; }
function ProjectCard({project:p,onOpen,onRename,onDuplicate,onDelete}:{project:Project,onOpen:()=>void,onRename:()=>void,onDuplicate:()=>void,onDelete:()=>void}) { return <article className="project-card"><div className="project-preview"><div className="preview-grid"/><div className="preview-board"><div className="preview-chip">U1</div><div className="preview-line l1"/><div className="preview-line l2"/><div className="preview-pad p1"/><div className="preview-pad p2"/><div className="preview-pad p3"/></div><span className="project-type">{p.type}</span></div><div className="project-info"><div className="project-name-row"><h3>{p.name}</h3><div className="project-menu"><button title="Rename" onClick={onRename}><Pencil size={14}/></button><button title="Duplicate" onClick={onDuplicate}><Copy size={14}/></button><button title="Delete" onClick={onDelete}><Trash2 size={14}/></button></div></div><div className="project-meta"><span><i/> {p.status}</span><span>{p.updatedAt}</span></div><button className="open-project" onClick={onOpen}>Open workspace <ArrowUpRight size={15}/></button></div></article>; }
