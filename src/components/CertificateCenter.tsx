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
  @page{size:16in 10.667in;margin:0}*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;background:#020b1b}
  body{font-family:Arial,Helvetica,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sheet{width:3840px;height:2560px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,#10294a 0%,#071a34 48%,#020a19 100%);color:#f7fbff}
  .sheet:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,transparent 0 170px,rgba(0,116,255,.08) 172px 176px,transparent 178px 320px)}
  .sheet:after{content:"";position:absolute;inset:35px;border:10px solid #e9bd48;box-shadow:inset 0 0 0 8px #071b35,inset 0 0 0 14px #0879dc;pointer-events:none}
  svg{position:absolute;inset:0;width:3840px;height:2560px}
  .content{position:absolute;inset:0;text-align:center;padding:125px 260px 120px;z-index:1}
  .brand{position:absolute;left:210px;top:115px;display:flex;align-items:center;gap:45px;text-align:left;color:#f7fbff}
  .brand-mark{width:300px;height:240px;display:grid;place-items:center}
  .brand-copy{border-left:5px solid #e5edf8;padding-left:42px}
  .brand-name{font-size:94px;letter-spacing:3px;font-weight:600}
  .tag{font-size:31px;letter-spacing:1px;color:#d6e5f5;margin-top:14px}
  .category{font-size:25px;letter-spacing:8px;text-align:center;margin-top:28px;color:#d6e5f5}
  .title{font-size:112px;letter-spacing:7px;font-weight:900;margin:430px 0 30px;color:#f8fbff}
  .sub{font-size:43px;color:#e5edf8;letter-spacing:5px}
  .name{font-family:Georgia,serif;font-size:145px;font-style:italic;font-weight:bold;color:#fff;margin:70px auto 50px;padding:0 160px 30px;display:table;border-bottom:6px solid #dcb746;text-shadow:0 0 24px rgba(25,143,255,.5)}
  .course{font-size:75px;font-weight:800;color:#20c2f3;margin:48px 0 24px}
  .desc{font-size:35px;color:#edf5ff;letter-spacing:1px}
  .rank{font-size:62px;color:#ffdb59;margin:65px auto 55px;font-weight:900;border:7px solid #168fe8;border-radius:45px;padding:35px 65px;max-width:1800px;background:rgba(2,14,34,.8);text-shadow:0 0 18px rgba(0,136,255,.5)}
  .legend{position:absolute;left:160px;right:160px;bottom:385px;display:flex;justify-content:space-around;align-items:center;flex-wrap:nowrap;border:7px solid #e9bd48;border-radius:65px;padding:28px 18px;background:rgba(2,12,28,.9);font-size:31px;color:#f5f8ff}
  .legend span{flex:1;text-align:center;white-space:nowrap;border-right:2px solid #d5b85d;padding:12px 8px}.legend span:last-child{border:0}.legend b{display:block;font-size:64px;color:#29bfff;margin-bottom:8px}
  .meta{position:absolute;left:250px;right:250px;bottom:115px;display:flex;justify-content:space-between;align-items:center;text-align:center;border:0;padding-top:0;font-size:28px;color:#f7fbff;gap:25px}
  .meta b{display:block;font-size:23px;letter-spacing:3px;color:#d5e7f8;margin-bottom:12px}
  .seal{width:250px;height:250px;border:9px double #e9bd48;border-radius:50%;display:grid;place-content:center;color:#ffdc62;font-size:26px;font-weight:900;letter-spacing:3px;line-height:1.5;background:rgba(2,12,28,.8)}
  .footer{position:absolute;bottom:55px;left:0;right:0;text-align:center;font-size:24px;letter-spacing:13px;color:#25bde9}
  @media print{html,body{width:16in;height:10.667in}}
  </style></head><body><main class="sheet">
  <svg viewBox="0 0 3840 2160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#eaf3fa"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e8cf87"/><stop offset=".5" stop-color="#b88a2c"/><stop offset="1" stop-color="#f2dfaa"/></linearGradient></defs>
  <rect width="3840" height="2160" fill="url(#bg)"/><rect x="65" y="65" width="3710" height="2030" rx="10" fill="none" stroke="url(#gold)" stroke-width="18"/><rect x="95" y="95" width="3650" height="1970" fill="none" stroke="#173b5a" stroke-width="4"/>
  <path d="M65 390V65H390 M3450 65H3775V390 M65 1770V2095H390 M3450 2095H3775V1770" fill="none" stroke="#c49a36" stroke-width="22"/>
  <circle cx="1920" cy="1080" r="820" fill="none" stroke="#0b87a5" stroke-opacity=".045" stroke-width="5"/><circle cx="1920" cy="1080" r="730" fill="none" stroke="#c49a36" stroke-opacity=".07" stroke-width="3"/>
  <path d="M1820 1380l100-180 100 180-100-70z" fill="#0c8ca9" opacity=".08"/>
  </svg>
  <div class="content"><div class="brand"><div class="brand-mark"><svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="vgrad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#00c9ff"/><stop offset=".55" stop-color="#2874ff"/><stop offset="1" stop-color="#bd4cff"/></linearGradient></defs><path d="M55 70 C105 18 185 25 250 55 C205 48 155 75 133 112 L205 190 L260 65 L310 70 L235 220 L190 240 L100 145 C60 110 38 90 55 70Z" fill="url(#vgrad)"/><path d="M45 105 C70 30 155 8 250 40" fill="none" stroke="#20b9ff" stroke-width="13" stroke-linecap="round"/><path d="M255 22l14 28 31 4-23 20 6 30-28-15-27 15 6-30-23-20 31-4z" fill="#36bfff"/></svg></div><div class="brand-copy"><div class="brand-name">VEXORIANT</div><div class="tag">Beyond Imagination. Into Innovation.</div><div class="category">GAMING • APPS • TECH</div></div></div><div class="tag">BEYOND IMAGINATION. INTO INNOVATION. · PCB STUDIO</div><div class="seal">VEXORIANT<br>ACADEMY<br>✦ CERTIFIED ✦</div>
  <h1 class="title">CERTIFICATE OF COMPLETION</h1><div class="sub">THIS CERTIFICATE IS PROUDLY PRESENTED TO</div><div class="name">${name}</div><div class="sub">FOR SUCCESSFULLY COMPLETING THE LEARNING PATHWAY</div><div class="course">PCB DESIGN FUNDAMENTALS</div><div class="desc">PCB Academy lessons · 10 assessed tasks · Design and layout learning pathway</div><div class="rank">ACHIEVEMENT RANK: ${esc(grade)} — ${esc(meaning)}</div><div class="legend"><span><b>O</b> Excellent (90–100%)</span><span><b>A</b> Very Good (80–89%)</span><span><b>B</b> Good (70–79%)</span><span><b>C</b> Satisfactory (60–69%)</span><span><b>D</b> Pass (50–59%)</span><span><b>U</b> Fail (0–49%)</span></div>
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
