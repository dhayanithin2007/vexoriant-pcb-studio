"use client";
import { useEffect, useMemo, useState } from "react";
import { Award, CheckCircle2, Download, LockKeyhole, ShieldCheck, ClipboardCheck } from "lucide-react";

type Props={userId:string|null;userName:string;projectCount:number;courseComplete:boolean;supabase:any};
type Certificate={certificate_id:string;issued_at:string;student_name:string;earned_marks:number;rank:string};
type Task={id:string;kind:"quiz"|"build";level:string;title:string;brief:string;steps:string;proof:string;marks:number;question?:string;options?:string[];answer?:string};
const tasks:Task[]=[
{id:"01",kind:"quiz",marks:5,level:"Beginner",title:"PCB fundamentals check",brief:"Answer the knowledge question to unlock this task.",steps:"Choose the correct answer. You can review the lesson before submitting.",proof:"Correct answer required.",question:"What does PCB stand for?",options:["Printed Circuit Board","Power Control Battery","Primary Connection Block","Programmed Circuit Base"],answer:"Printed Circuit Board"},
{id:"02",kind:"quiz",marks:5,level:"Beginner",title:"Component identification",brief:"Check your understanding of basic components.",steps:"Select the component that limits current through an LED.",proof:"Correct answer required.",question:"Which component is commonly used to limit current through an LED?",options:["Capacitor","Resistor","Inductor","Fuse"],answer:"Resistor"},
{id:"03",kind:"quiz",marks:10,level:"Beginner → Intermediate",title:"Schematic symbols",brief:"Test your schematic reading knowledge.",steps:"Choose the correct meaning of the symbol.",proof:"Correct answer required.",question:"In a circuit schematic, what does GND usually represent?",options:["Signal output","Ground reference","High-voltage input","Clock signal"],answer:"Ground reference"},
{id:"04",kind:"quiz",marks:10,level:"Intermediate",title:"PCB routing knowledge",brief:"Understand the purpose of copper tracks.",steps:"Select the best description of a PCB trace.",proof:"Correct answer required.",question:"What is the main purpose of a copper trace on a PCB?",options:["To connect electrical points","To cool the enclosure","To label components","To hold the board"],answer:"To connect electrical points"},
{id:"05",kind:"quiz",marks:10,level:"Intermediate",title:"Design review knowledge",brief:"Check your understanding before fabrication.",steps:"Choose the best practice for a reliable board.",proof:"Correct answer required.",question:"What should you do before sending a PCB for fabrication?",options:["Ignore unconnected nets","Run design checks and review clearances","Remove all labels","Make every track the same length"],answer:"Run design checks and review clearances"},
{id:"06",kind:"build",marks:10,level:"Beginner",title:"Build an LED indicator PCB",brief:"Create a real circuit and PCB layout in VEXORIANT PCB Studio.",steps:"Create a new project. Add a DC input connector, one LED and a current-limiting resistor. Connect the circuit, set component values, place the parts inside a board outline and save the project.",proof:"Saved project with connector, LED, resistor, connected nets and board outline."},
{id:"07",kind:"build",marks:10,level:"Beginner → Intermediate",title:"Build a voltage-divider PCB",brief:"Design a two-resistor voltage-divider board.",steps:"Create a project with an input connector, two resistors and an output connector. Connect R1 and R2 in series, label Vin, Vout and GND, arrange the components and save the layout.",proof:"Saved voltage-divider schematic/layout with labelled input, output and ground."},
{id:"08",kind:"build",marks:10,level:"Intermediate",title:"Build a regulated 5V power board",brief:"Create a basic regulated power-supply layout.",steps:"Create a low-voltage 5V regulator concept using an input connector, regulator component/block, input/output capacitors and output connector. Add correct net labels, arrange components and route the connections. Review component pinouts before any real-world build.",proof:"Saved regulator board with input/output labels, capacitors and routed connections."},
{id:"09",kind:"build",marks:15,level:"Advanced",title:"Build a sensor interface PCB",brief:"Design a compact sensor interface board.",steps:"Create a board with a microcontroller/module block, sensor connector, power input, decoupling capacitor and status LED with resistor. Place connectors at board edges, keep decoupling close to the module supply and route the nets.",proof:"Saved sensor-interface layout with placed parts, connectors and routed nets."},
{id:"10",kind:"build",marks:15,level:"Capstone",title:"Build and present an original PCB",brief:"Apply your Academy learning in a complete original design.",steps:"Create an original small PCB project. Include a clear schematic, board outline, component references and values, sensible placement, routed connections and a ground strategy. Run available design checks, save the project and add a short design summary.",proof:"Saved original PCB project with schematic/layout, design review and a short summary."}
];

export default function CertificateCenter({userId,userName,projectCount,courseComplete,supabase}:Props){
 const [certificate,setCertificate]=useState<Certificate|null>(null);
 const [completed,setCompleted]=useState<string[]>([]);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [expanded,setExpanded]=useState("01");
 const [notes,setNotes]=useState<Record<string,string>>({});
 const [buildRatings,setBuildRatings]=useState<Record<string,string>>({});
 const taskCount=completed.length;
 const earnedMarks=tasks.reduce((sum,t)=>sum+(completed.includes(t.id)?(t.kind==="quiz"?t.marks:Math.round(t.marks*Number(buildRatings[t.id]||"1"))):0),0);
 const rank=earnedMarks>=90?"O":earnedMarks>=80?"A":earnedMarks>=70?"B":earnedMarks>=60?"C":earnedMarks>=50?"D":"U";
 const rankMeaning:Record<string,string>={O:"Excellent",A:"Very Good",B:"Good",C:"Satisfactory",D:"Pass",U:"Fail"};
 const allTasksDone=taskCount===tasks.length;
 const eligible=Boolean(userId&&courseComplete&&allTasksDone);
 const progress=Math.round(taskCount/tasks.length*100);
 useEffect(()=>{if(!supabase||!userId)return;let live=true;(async()=>{
  const [certRes,taskRes]=await Promise.all([
   supabase.from("course_certificates").select("certificate_id,issued_at,student_name,earned_marks,rank").eq("user_id",userId).eq("course_slug","pcb-design-foundations").maybeSingle(),
   supabase.from("course_task_progress").select("task_slug,completed,earned_marks").eq("user_id",userId)
  ]);
  if(!live)return;
  if(certRes.data)setCertificate(certRes.data);
  if(certRes.error&&certRes.error.code!=="PGRST116")setMessage("Certificate records are not available. Please contact support.");
  if(taskRes.error)setMessage("Task progress storage is not ready. Please try again later.");
  else {const rows=taskRes.data||[];setCompleted(rows.filter((x:any)=>x.completed).map((x:any)=>x.task_slug));setBuildRatings(Object.fromEntries(rows.filter((x:any)=>x.completed&&String(x.task_slug)>="06").map((x:any)=>{const task=tasks.find(t=>t.id===x.task_slug);return [x.task_slug,String(task?.marks?Number(x.earned_marks||0)/task.marks:1)]})));}
 })();return()=>{live=false};},[supabase,userId]);
 async function toggleTask(task:Task){
  if(!userId||!supabase){setMessage("Sign in to save task progress.");return;}
  if(task.kind==="quiz"&&notes[task.id]!==task.answer){setMessage("That answer is not correct yet. Review the lesson and try again.");return;}
  const wasDone=completed.includes(task.id);setBusy(true);setMessage("");
  try{
   if(wasDone){
    const {error}=await supabase.from("course_task_progress").delete().eq("user_id",userId).eq("task_slug",task.id);
    if(error)throw error;setCompleted(prev=>prev.filter(x=>x!==task.id));
   }else{
    const {error}=await supabase.from("course_task_progress").upsert({user_id:userId,task_slug:task.id,completed:true,learner_note:notes[task.id]||null,earned_marks:task.kind==="quiz"?task.marks:Math.round(task.marks*Number(buildRatings[task.id]||"1")),completed_at:new Date().toISOString()},{onConflict:"user_id,task_slug"});
    if(error)throw error;setCompleted(prev=>[...prev,task.id]);
   }
  }catch(e){setMessage(e instanceof Error?e.message:"Could not save this task. Please retry.");}
  finally{setBusy(false);}
 }
 async function issue(){
  if(!eligible||!supabase||!userId)return;
  setBusy(true);setMessage("");
  try{
   const record={user_id:userId,course_slug:"pcb-design-foundations",student_name:userName.trim()||"PCB Academy Learner",earned_marks:earnedMarks,rank,certificate_id:`VEX-PCB-${new Date().getFullYear()}-${crypto.randomUUID().replace(/-/g,"").slice(0,10).toUpperCase()}`,issued_at:new Date().toISOString()};
   const {data,error}=await supabase.from("course_certificates").upsert(record,{onConflict:"user_id,course_slug"}).select("certificate_id,issued_at,student_name,earned_marks,rank").single();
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
  const marks=Number(certificate.earned_marks??earnedMarks),grade=certificate.rank||rank;
  const meaning=({O:"Excellent",A:"Very Good",B:"Good",C:"Satisfactory",D:"Pass",U:"Fail"} as Record<string,string>)[grade]||"Not graded";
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
  .desc{font-size:29px;color:#526a7e;letter-spacing:1px}.score{font-size:42px;color:#173b5a;margin:30px 0 8px;font-weight:800}.rank{font-size:34px;color:#087eaa;margin:8px 0 20px;font-weight:800}.legend{position:absolute;left:180px;right:180px;bottom:405px;display:flex;justify-content:center;gap:20px;flex-wrap:wrap;font-size:20px;color:#29445b}.legend span{white-space:nowrap}.legend b{color:#087eaa}
  .meta{position:absolute;left:310px;right:310px;bottom:185px;display:flex;justify-content:space-between;text-align:left;border-top:3px solid #d8c38c;padding-top:42px;font-size:25px;color:#29445b}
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
  <h1 class="title">CERTIFICATE OF COMPLETION</h1><div class="sub">THIS CERTIFICATE IS PROUDLY PRESENTED TO</div><div class="name">${name}</div><div class="sub">FOR SUCCESSFULLY COMPLETING THE LEARNING PATHWAY</div><div class="course">PCB DESIGN FUNDAMENTALS</div><div class="desc">PCB Academy lessons · 10 assessed tasks · Design and layout learning pathway</div><div class="score">SCORE: ${marks} / 100</div><div class="rank">RANK: ${esc(grade)} — ${esc(meaning)}</div><div class="legend"><span><b>O</b> Excellent (90–100)</span><span><b>A</b> Very Good (80–89)</span><span><b>B</b> Good (70–79)</span><span><b>C</b> Satisfactory (60–69)</span><span><b>D</b> Pass (50–59)</span><span><b>U</b> Fail (0–49)</span></div>
  <div class="meta"><div><b>DATE OF ISSUE</b>${esc(date)}</div><div><b>CERTIFICATE ID</b>${id}</div><div><b>ISSUED BY</b>VEXORIANT PCB Academy</div></div><div class="footer">LEARN · DESIGN · INNOVATE</div></div></main><script>window.addEventListener('load',()=>setTimeout(()=>window.print(),500));</script></body></html>`);
  w.document.close();
 }
 const statusText=useMemo(()=>!courseComplete?"Complete all four Academy lessons first.":!allTasksDone?`Complete the remaining ${tasks.length-taskCount} practical task(s) to unlock your certificate.`:"All learning and practical requirements completed. Your certificate is unlocked.",[courseComplete,allTasksDone,taskCount]);
 return <section className="panel" style={{marginTop:22,padding:22,border:"1px solid #31536a",background:"linear-gradient(135deg,#101f31,#0b1727)"}}>
  <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}><ClipboardCheck size={25} color="#70f0d0"/><div style={{flex:1,minWidth:190}}><div className="eyebrow">VEXORIANT · PRACTICAL CHALLENGES</div><h2 style={{margin:"4px 0"}}>PCB Studio Tasks</h2><p className="subheading">Complete 5 knowledge questions and answers, then build 5 progressively harder PCB projects in the design workspace.</p></div><strong style={{color:"#70f0d0"}}>{taskCount}/10 done</strong></div>
  <div style={{height:9,background:"#20374b",borderRadius:99,overflow:"hidden",margin:"16px 0 7px"}}><div style={{height:"100%",width:progress+"%",background:"linear-gradient(90deg,#20b6bd,#70f0d0)",transition:"width .25s"}}/></div><div style={{fontSize:12,color:"#a8bdcc",marginBottom:14}}>{progress}% tasks completed · Current score {earnedMarks}/100 · Rank {rank} ({rankMeaning[rank]})</div>
  <div style={{display:"grid",gap:9}}>{tasks.map(t=>{const isDone=completed.includes(t.id),open=expanded===t.id;return <article key={t.id} style={{border:"1px solid "+(isDone?"#287c70":"#29465d"),borderRadius:12,background:"#102338",overflow:"hidden"}}>
   <button type="button" onClick={()=>setExpanded(open?"":t.id)} style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"14px 15px",textAlign:"left",background:"transparent",border:0,color:"inherit",cursor:"pointer"}}>
    <span style={{fontWeight:800,color:"#70f0d0",minWidth:25}}>{t.id}</span><span style={{flex:1}}><strong style={{display:"block",fontSize:14}}>{t.title}</strong><small style={{color:"#9bb2c4"}}>{t.kind==="quiz"?"QUESTION & ANSWER":"BUILD A PCB"} · {t.level} · {t.marks} marks · {isDone?"Completed":"Not completed"}</small></span>{isDone?<CheckCircle2 size={19} color="#70f0d0"/>:<span style={{fontSize:12,color:"#9bb2c4"}}>{open?"−":"+"}</span>}
   </button>
   {open&&<div style={{padding:"0 15px 15px 52px"}}>
    <p style={{fontSize:13,color:"#c2d2df",margin:"0 0 8px"}}>{t.brief}</p>
    {t.kind==="quiz"?<><p style={{fontSize:14,fontWeight:700,color:"#e5f2fa",margin:"12px 0 10px"}}>{t.question}</p><div style={{display:"grid",gap:7}}>{t.options?.map(option=><label key={option} style={{display:"flex",alignItems:"center",gap:9,padding:"9px 11px",border:"1px solid "+(notes[t.id]===option?"#4db9aa":"#34516a"),borderRadius:8,cursor:"pointer",fontSize:13,color:"#c2d2df"}}><input type="radio" name={"task-"+t.id} value={option} checked={notes[t.id]===option} onChange={()=>setNotes(v=>({...v,[t.id]:option}))}/>{option}</label>)}</div><p style={{fontSize:12,color:"#70d9d0",margin:"10px 0"}}>Marks: {t.marks}. Correct answer is required to earn these marks.</p></>:<><p style={{fontSize:13,color:"#a9bdcc",lineHeight:1.65,margin:"0 0 8px"}}>{t.steps}</p><p style={{fontSize:12,color:"#70d9d0",margin:"0 0 12px"}}><b>Required PCB evidence:</b> {t.proof}</p><button type="button" className="secondary-btn" onClick={()=>window.dispatchEvent(new CustomEvent("vexoriant:open-pcb-task",{detail:{taskId:t.id,title:t.title}}))}>Open PCB design workspace</button><label style={{display:"block",fontSize:11,color:"#9bb2c4",margin:"12px 0 10px"}}>Task score rubric ({t.marks} marks maximum)<select value={buildRatings[t.id]||"1"} onChange={e=>setBuildRatings(v=>({...v,[t.id]:e.target.value}))} style={{display:"block",width:"100%",marginTop:5,padding:9,borderRadius:7,background:"#0a1929",color:"#eaf4fa",border:"1px solid #34516a"}}><option value="0.5">Basic completion — 50% ({Math.round(t.marks*.5)} marks)</option><option value="0.75">Good quality — 75% ({Math.round(t.marks*.75)} marks)</option><option value="1">Excellent quality — 100% ({t.marks} marks)</option></select></label><label style={{display:"block",fontSize:11,color:"#9bb2c4",margin:"12px 0 10px"}}>Project name / short design summary<textarea value={notes[t.id]||""} onChange={e=>setNotes(v=>({...v,[t.id]:e.target.value}))} rows={2} placeholder="Enter the project you built and what you completed…" style={{display:"block",width:"100%",marginTop:5,padding:9,borderRadius:7,background:"#0a1929",color:"#eaf4fa",border:"1px solid #34516a"}}/></label></>}
    <button type="button" className="primary-btn" disabled={busy||!userId||(!isDone&&t.kind==="build"&&!(notes[t.id]||"").trim())} onClick={()=>toggleTask(t)}>{isDone?"Mark as not completed":t.kind==="quiz"?"Submit answer":"Submit completed PCB task"}</button>
   </div>}
  </article>})}</div>
  {!userId&&<p className="auth-message"><LockKeyhole size={15}/> Sign in to save your task progress and earn your individual certificate.</p>}
  <div style={{marginTop:22,padding:18,border:"1px solid #3b6078",borderRadius:12,background:"#0b1a2a"}}><div className="eyebrow">CERTIFICATE ELIGIBILITY</div><h2 style={{margin:"5px 0 8px"}}>Your VEXORIANT PCB Academy Certificate</h2><p style={{fontSize:13,color:"#b3c7d5"}}>{statusText}</p><div style={{display:"flex",gap:9,flexWrap:"wrap",fontSize:12,color:"#9db5c7",margin:"12px 0"}}><span>Academy: {courseComplete?"Complete":"Incomplete"}</span><span>·</span><span>Practical tasks: {taskCount}/10</span><span>·</span><span>Score: {earnedMarks}/100</span><span>·</span><span>Provisional rank: {rank} — {rankMeaning[rank]}</span><span>·</span><span>Account: {userId?"Signed in":"Sign in required"}</span></div>
  {!userId?<p className="auth-message"><LockKeyhole size={15}/> Sign in to continue.</p>:!courseComplete?<p className="academy-v7-disclaimer">Finish all four Academy lessons before certificate access is unlocked.</p>:!allTasksDone?<p className="academy-v7-disclaimer">Complete all 10 practical tasks above. Certificate download remains locked until every task is completed.</p>:!certificate?<button className="primary-btn" disabled={busy} onClick={issue}>{busy?"Issuing certificate…":"Claim my certificate"}</button>:<div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}><strong style={{color:"#70f0d0"}}>{certificate.student_name}</strong><span style={{fontSize:11,color:"#9db3c6"}}>{certificate.certificate_id}</span><button className="primary-btn" onClick={download}><Download size={16}/> Download 4K certificate</button></div>}</div>
  {message&&<p className="auth-message">{message}</p>}
  <p className="academy-v7-disclaimer">Quiz answers are checked automatically. PCB build tasks require a project summary and are learner-submitted; the saved design should be reviewed before real-world fabrication. The certificate confirms completion of VEXORIANT's own learning pathway; it is not a government or university accreditation.</p>
 </section>;
}
