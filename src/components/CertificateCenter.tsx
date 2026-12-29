"use client";
import { useEffect, useMemo, useState } from "react";
import { Award, CheckCircle2, Download, LockKeyhole, ShieldCheck, ClipboardCheck } from "lucide-react";

type Props={userId:string|null;userName:string;projectCount:number;courseComplete:boolean;supabase:any};
type Certificate={certificate_id:string;issued_at:string;student_name:string};
type Task={id:string;level:string;title:string;brief:string;steps:string;proof:string};
const tasks:Task[]=[
{id:"01",level:"Beginner",title:"Explore the PCB Studio workspace",brief:"Get familiar with the design environment and its main tools.",steps:"Open PCB Studio, identify the component library, canvas, toolbar and project panel. Start a new project and save it with a clear name.",proof:"A saved project with a meaningful name."},
{id:"02",level:"Beginner",title:"Build a simple LED circuit",brief:"Place the basic parts needed for a single LED circuit.",steps:"Add one DC supply, one resistor and one LED. Arrange them neatly and set sensible component values.",proof:"A project containing a supply, resistor and LED."},
{id:"03",level:"Beginner",title:"Create and label a schematic",brief:"Practise readable schematic organisation.",steps:"Connect the LED circuit correctly, add useful labels and make sure the connections are clear and easy to follow.",proof:"A labelled schematic with connected components."},
{id:"04",level:"Beginner → Intermediate",title:"Design a voltage-divider circuit",brief:"Use two resistors to create a simple voltage divider.",steps:"Create a two-resistor divider, set the input voltage and resistor values, then calculate the expected midpoint voltage using Vout = Vin × R2 / (R1 + R2).",proof:"A saved divider schematic and a written calculated output."},
{id:"05",level:"Intermediate",title:"Create a regulated power indicator",brief:"Combine power input, regulation and visual indication.",steps:"Design a low-voltage indicator concept using an input connector, a regulator block or suitable regulator component, current-limiting resistor and LED. Label input and output nets.",proof:"A labelled power-indicator schematic."},
{id:"06",level:"Intermediate",title:"Arrange a compact PCB layout",brief:"Turn a schematic into a tidy board layout.",steps:"Open PCB layout, set a board outline, place components with sensible spacing and orient connectors for practical access.",proof:"A PCB layout with a defined board outline and placed parts."},
{id:"07",level:"Intermediate",title:"Route tracks and add ground",brief:"Practise clean routing and a ground connection.",steps:"Route the board connections using clear track paths, avoid unnecessary crossings and add a ground plane or ground net if the editor supports it.",proof:"A routed board with ground clearly identified."},
{id:"08",level:"Advanced",title:"Review design rules and fix issues",brief:"Perform a careful pre-fabrication review.",steps:"Inspect clearances, track widths, unconnected nets, component orientation and board-edge spacing. Run available design checks and correct every reported issue.",proof:"A reviewed design with no known unresolved connection or clearance errors; if automated checks are unavailable, record a manual checklist."},
{id:"09",level:"Advanced",title:"Prepare a fabrication-ready design pack",brief:"Make your design understandable to another engineer.",steps:"Add reference designators and values, confirm board dimensions, then export or prepare the available Gerber, drill, BOM or project files. If export is not supported, document the required outputs.",proof:"An organised project and available fabrication/export files or documented export checklist."},
{id:"10",level:"Capstone",title:"Complete and present your own PCB project",brief:"Demonstrate the complete learning journey in one finished design.",steps:"Create an original small PCB project, review the schematic and layout, run the available checks, save the final version and write a short note explaining its purpose and design choices.",proof:"A saved final project plus a short design summary."}
];

export default function CertificateCenter({userId,userName,projectCount,courseComplete,supabase}:Props){
 const [certificate,setCertificate]=useState<Certificate|null>(null);
 const [completed,setCompleted]=useState<string[]>([]);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [expanded,setExpanded]=useState("01");
 const [notes,setNotes]=useState<Record<string,string>>({});
 const taskCount=completed.length;
 const allTasksDone=taskCount===tasks.length;
 const eligible=Boolean(userId&&courseComplete&&allTasksDone);
 const progress=Math.round(taskCount/tasks.length*100);
 useEffect(()=>{if(!supabase||!userId)return;let live=true;(async()=>{
  const [certRes,taskRes]=await Promise.all([
   supabase.from("course_certificates").select("certificate_id,issued_at,student_name").eq("user_id",userId).eq("course_slug","pcb-design-foundations").maybeSingle(),
   supabase.from("course_task_progress").select("task_slug,completed").eq("user_id",userId)
  ]);
  if(!live)return;
  if(certRes.data)setCertificate(certRes.data);
  if(certRes.error&&certRes.error.code!=="PGRST116")setMessage("Certificate records are not available. Please contact support.");
  if(taskRes.error)setMessage("Task progress storage is not ready. Please try again later.");
  else setCompleted((taskRes.data||[]).filter((x:any)=>x.completed).map((x:any)=>x.task_slug));
 })();return()=>{live=false};},[supabase,userId]);
 async function toggleTask(id:string){
  if(!userId||!supabase){setMessage("Sign in to save task progress.");return;}
  const wasDone=completed.includes(id);setBusy(true);setMessage("");
  try{
   if(wasDone){
    const {error}=await supabase.from("course_task_progress").delete().eq("user_id",userId).eq("task_slug",id);
    if(error)throw error;setCompleted(prev=>prev.filter(x=>x!==id));
   }else{
    const {error}=await supabase.from("course_task_progress").upsert({user_id:userId,task_slug:id,completed:true,learner_note:notes[id]||null,completed_at:new Date().toISOString()},{onConflict:"user_id,task_slug"});
    if(error)throw error;setCompleted(prev=>[...prev,id]);
   }
  }catch(e){setMessage(e instanceof Error?e.message:"Could not save this task. Please retry.");}
  finally{setBusy(false);}
 }
 async function issue(){
  if(!eligible||!supabase||!userId)return;
  setBusy(true);setMessage("");
  try{
   const record={user_id:userId,course_slug:"pcb-design-foundations",student_name:userName.trim()||"PCB Academy Learner",certificate_id:`VEX-PCB-${new Date().getFullYear()}-${crypto.randomUUID().replace(/-/g,"").slice(0,10).toUpperCase()}`,issued_at:new Date().toISOString()};
   const {data,error}=await supabase.from("course_certificates").upsert(record,{onConflict:"user_id,course_slug"}).select("certificate_id,issued_at,student_name").single();
   if(error)throw error;setCertificate(data);setMessage("Your VEXORIANT certificate has been issued.");
  }catch(e){setMessage(e instanceof Error?e.message:"Unable to issue certificate. Please try again.");}
  finally{setBusy(false);}
 }
 function download(){
  if(!certificate||!courseComplete||!allTasksDone)return;
  const w=window.open("","_blank","width=1600,height=1000");
  if(!w){setMessage("Allow pop-ups to download your certificate.");return;}
  const esc=(v:string)=>v.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]||c));
  const date=new Date(certificate.issued_at).toLocaleDateString("en-IN",{day:"2-digit",month:"long",year:"numeric"});
  const name=esc(certificate.student_name),id=esc(certificate.certificate_id);
  w.document.open();
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>VEXORIANT PCB Academy Certificate</title><style>
  @page{size:16in 9in;margin:0}*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;background:#fff}
  body{font-family:Arial,Helvetica,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sheet{width:3840px;height:2160px;position:relative;overflow:hidden;background:#f7fbff;color:#102a43}
  svg{position:absolute;inset:0;width:3840px;height:2160px}
  .content{position:absolute;inset:0;text-align:center;padding:205px 300px 160px}
  .brand{font-size:76px;letter-spacing:22px;font-weight:900;color:#102d4a;margin-top:5px}
  .tag{font-size:25px;letter-spacing:9px;color:#46708a;margin-top:24px}
  .title{font-size:100px;letter-spacing:13px;font-weight:800;margin:155px 0 35px;color:#173b5a}
  .sub{font-size:39px;color:#5b7184;letter-spacing:4px}
  .name{font-family:Georgia,serif;font-size:112px;font-style:italic;font-weight:bold;color:#102f50;margin:65px auto 50px;padding:0 180px 32px;display:table;border-bottom:4px solid #c69a3b}
  .course{font-size:61px;font-weight:800;color:#087eaa;margin:48px 0 24px}
  .desc{font-size:31px;color:#526a7e;letter-spacing:1px}
  .meta{position:absolute;left:310px;right:310px;bottom:235px;display:flex;justify-content:space-between;text-align:left;border-top:3px solid #d8c38c;padding-top:42px;font-size:25px;color:#29445b}
  .meta b{display:block;font-size:19px;letter-spacing:5px;color:#73869a;margin-bottom:14px}
  .seal{position:absolute;right:310px;top:245px;width:260px;height:260px;border:8px double #bd9132;border-radius:50%;display:grid;place-content:center;color:#9a7424;font-size:25px;font-weight:900;letter-spacing:4px;line-height:1.5}
  .footer{position:absolute;bottom:92px;left:0;right:0;text-align:center;font-size:21px;letter-spacing:13px;color:#1485a4}
  @media print{html,body{width:16in;height:9in}}
  </style></head><body><main class="sheet">
  <svg viewBox="0 0 3840 2160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#eaf3fa"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e8cf87"/><stop offset=".5" stop-color="#b88a2c"/><stop offset="1" stop-color="#f2dfaa"/></linearGradient></defs>
  <rect width="3840" height="2160" fill="url(#bg)"/><rect x="65" y="65" width="3710" height="2030" rx="10" fill="none" stroke="url(#gold)" stroke-width="18"/><rect x="95" y="95" width="3650" height="1970" fill="none" stroke="#173b5a" stroke-width="4"/>
  <path d="M65 390V65H390 M3450 65H3775V390 M65 1770V2095H390 M3450 2095H3775V1770" fill="none" stroke="#c49a36" stroke-width="22"/>
  <circle cx="1920" cy="1080" r="820" fill="none" stroke="#0b87a5" stroke-opacity=".045" stroke-width="5"/><circle cx="1920" cy="1080" r="730" fill="none" stroke="#c49a36" stroke-opacity=".07" stroke-width="3"/>
  <path d="M1820 1380l100-180 100 180-100-70z" fill="#0c8ca9" opacity=".08"/>
  </svg>
  <div class="content"><div class="brand">VEXORIANT</div><div class="tag">BEYOND IMAGINATION. INTO INNOVATION. · PCB STUDIO</div><div class="seal">VEXORIANT<br>ACADEMY<br>✦ CERTIFIED ✦</div>
  <h1 class="title">CERTIFICATE OF COMPLETION</h1><div class="sub">THIS CERTIFICATE IS PROUDLY PRESENTED TO</div><div class="name">${name}</div><div class="sub">FOR SUCCESSFULLY COMPLETING THE LEARNING PATHWAY</div><div class="course">PCB DESIGN FUNDAMENTALS</div><div class="desc">PCB Academy lessons · 10 practical tasks · Design and layout learning pathway</div>
  <div class="meta"><div><b>DATE OF ISSUE</b>${esc(date)}</div><div><b>CERTIFICATE ID</b>${id}</div><div><b>ISSUED BY</b>VEXORIANT PCB Academy</div></div><div class="footer">LEARN · DESIGN · INNOVATE</div></div></main><script>window.addEventListener('load',()=>setTimeout(()=>window.print(),500));</script></body></html>`);
  w.document.close();
 }
 const statusText=useMemo(()=>!courseComplete?"Complete all four Academy lessons first.":!allTasksDone?`Complete the remaining ${tasks.length-taskCount} practical task(s) to unlock your certificate.`:"All learning and practical requirements completed. Your certificate is unlocked.",[courseComplete,allTasksDone,taskCount]);
 return <section className="panel" style={{marginTop:22,padding:22,border:"1px solid #31536a",background:"linear-gradient(135deg,#101f31,#0b1727)"}}>
  <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}><ClipboardCheck size={25} color="#70f0d0"/><div style={{flex:1,minWidth:190}}><div className="eyebrow">VEXORIANT · PRACTICAL CHALLENGES</div><h2 style={{margin:"4px 0"}}>PCB Studio Tasks</h2><p className="subheading">Complete these 10 tasks in order, from beginner to capstone. Tick a task only after you have completed the work in PCB Studio.</p></div><strong style={{color:"#70f0d0"}}>{taskCount}/10 done</strong></div>
  <div style={{height:9,background:"#20374b",borderRadius:99,overflow:"hidden",margin:"16px 0 7px"}}><div style={{height:"100%",width:progress+"%",background:"linear-gradient(90deg,#20b6bd,#70f0d0)",transition:"width .25s"}}/></div><div style={{fontSize:12,color:"#a8bdcc",marginBottom:14}}>{progress}% practical tasks completed</div>
  <div style={{display:"grid",gap:9}}>{tasks.map((t,i)=>{const isDone=completed.includes(t.id),open=expanded===t.id;return <article key={t.id} style={{border:"1px solid "+(isDone?"#287c70":"#29465d"),borderRadius:12,background:"#102338",overflow:"hidden"}}>
   <button type="button" onClick={()=>setExpanded(open?"":t.id)} style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"14px 15px",textAlign:"left",background:"transparent",border:0,color:"inherit",cursor:"pointer"}}>
    <span style={{fontWeight:800,color:"#70f0d0",minWidth:25}}>{t.id}</span><span style={{flex:1}}><strong style={{display:"block",fontSize:14}}>{t.title}</strong><small style={{color:"#9bb2c4"}}>{t.level} · {isDone?"Completed":"Not completed"}</small></span>{isDone?<CheckCircle2 size={19} color="#70f0d0"/>:<span style={{fontSize:12,color:"#9bb2c4"}}>{open?"−":"+"}</span>}
   </button>
   {open&&<div style={{padding:"0 15px 15px 52px"}}><p style={{fontSize:13,color:"#c2d2df",margin:"0 0 8px"}}>{t.brief}</p><p style={{fontSize:13,color:"#a9bdcc",lineHeight:1.6,margin:"0 0 8px"}}>{t.steps}</p><p style={{fontSize:12,color:"#70d9d0",margin:"0 0 12px"}}><b>Completion evidence:</b> {t.proof}</p><label style={{display:"block",fontSize:11,color:"#9bb2c4",marginBottom:10}}>Optional note about your work<textarea value={notes[t.id]||""} onChange={e=>setNotes(v=>({...v,[t.id]:e.target.value}))} rows={2} placeholder="What did you build or learn?" style={{display:"block",width:"100%",marginTop:5,padding:9,borderRadius:7,background:"#0a1929",color:"#eaf4fa",border:"1px solid #34516a"}}/></label><button type="button" className="primary-btn" disabled={busy||!userId} onClick={()=>toggleTask(t.id)}>{isDone?"Mark as not completed":"Mark task completed"}</button></div>}
  </article>})}</div>
  {!userId&&<p className="auth-message"><LockKeyhole size={15}/> Sign in to save your task progress and earn your individual certificate.</p>}
  <div style={{marginTop:22,padding:18,border:"1px solid #3b6078",borderRadius:12,background:"#0b1a2a"}}><div className="eyebrow">CERTIFICATE ELIGIBILITY</div><h2 style={{margin:"5px 0 8px"}}>Your VEXORIANT PCB Academy Certificate</h2><p style={{fontSize:13,color:"#b3c7d5"}}>{statusText}</p><div style={{display:"flex",gap:9,flexWrap:"wrap",fontSize:12,color:"#9db5c7",margin:"12px 0"}}><span>Academy: {courseComplete?"Complete":"Incomplete"}</span><span>·</span><span>Practical tasks: {taskCount}/10</span><span>·</span><span>Account: {userId?"Signed in":"Sign in required"}</span></div>
  {!userId?<p className="auth-message"><LockKeyhole size={15}/> Sign in to continue.</p>:!courseComplete?<p className="academy-v7-disclaimer">Finish all four Academy lessons before certificate access is unlocked.</p>:!allTasksDone?<p className="academy-v7-disclaimer">Complete all 10 practical tasks above. Certificate download remains locked until every task is completed.</p>:!certificate?<button className="primary-btn" disabled={busy} onClick={issue}>{busy?"Issuing certificate…":"Claim my certificate"}</button>:<div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}><strong style={{color:"#70f0d0"}}>{certificate.student_name}</strong><span style={{fontSize:11,color:"#9db3c6"}}>{certificate.certificate_id}</span><button className="primary-btn" onClick={download}><Download size={16}/> Download 4K certificate</button></div>}</div>
  {message&&<p className="auth-message">{message}</p>}
  <p className="academy-v7-disclaimer">Task completion is learner-reported and saved to your signed-in account. The certificate confirms completion of VEXORIANT's own learning pathway; it is not a government or university accreditation.</p>
 </section>;
}
