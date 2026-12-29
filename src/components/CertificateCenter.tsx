"use client";
import { useEffect, useState } from "react";
import { Award, Download, LockKeyhole, ShieldCheck } from "lucide-react";

type Props={userId:string|null;userName:string;projectCount:number;courseComplete:boolean;supabase:any};
type Certificate={certificate_id:string;issued_at:string;student_name:string};
const makeId=()=>`VEX-PCB-${new Date().getFullYear()}-${crypto.randomUUID().replace(/-/g,"").slice(0,10).toUpperCase()}`;

export default function CertificateCenter({userId,userName,projectCount,courseComplete,supabase}:Props){
 const [certificate,setCertificate]=useState<Certificate|null>(null);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const eligible=Boolean(userId&&courseComplete&&projectCount>0);
 useEffect(()=>{if(!supabase||!userId)return;let live=true;supabase.from("course_certificates").select("certificate_id,issued_at,student_name").eq("user_id",userId).eq("course_slug","pcb-design-foundations").maybeSingle().then(({data,error}:any)=>{if(!live)return;if(data)setCertificate(data);else if(error&&error.code!=="PGRST116")setMessage("Certificate storage is not ready. Apply the certificate database migration.");});return()=>{live=false};},[supabase,userId]);
 async function issue(){
  if(!eligible||!supabase||!userId)return;
  setBusy(true);setMessage("");
  try{
   const record={user_id:userId,course_slug:"pcb-design-foundations",student_name:userName.trim()||"PCB Academy Learner",certificate_id:makeId(),issued_at:new Date().toISOString()};
   const {data,error}=await supabase.from("course_certificates").upsert(record,{onConflict:"user_id,course_slug"}).select("certificate_id,issued_at,student_name").single();
   if(error)throw error;setCertificate(data);setMessage("Your VEXORIANT certificate has been issued.");
  }catch(e){setMessage(e instanceof Error?e.message:"Unable to issue certificate. Please try again.");}
  finally{setBusy(false);}
 }
 function download(){
  if(!certificate)return;
  const printWindow=window.open("","_blank","width=1200,height=850");
  if(!printWindow){setMessage("Allow pop-ups to download your certificate.");return;}
  const safe=(v:string)=>v.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]||c));
  const date=new Date(certificate.issued_at).toLocaleDateString("en-IN",{day:"2-digit",month:"long",year:"numeric"});
  printWindow.document.write(`<!doctype html><html><head><title>VEXORIANT Certificate</title><style>@page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{margin:0;background:#fff;font-family:Arial,sans-serif}.cert{height:185mm;border:5px double #c49a36;padding:13mm 17mm;color:#10253c;text-align:center;position:relative;background:linear-gradient(135deg,#fff 0%,#f5f9fc 100%)}.brand{font-size:25px;font-weight:900;letter-spacing:5px;color:#102b49}.tag{font-size:10px;letter-spacing:2px;color:#44718d;margin-top:5px}.seal{position:absolute;right:18mm;top:15mm;border:3px solid #c49a36;border-radius:50%;width:30mm;height:30mm;display:grid;place-content:center;color:#9a7424;font-size:10px;font-weight:bold}.title{margin:17mm 0 5mm;font-size:30px;letter-spacing:4px;color:#173b5a}.small{font-size:14px;color:#506779}.name{font-family:Georgia,serif;font-size:34px;font-style:italic;font-weight:bold;margin:8mm 0 4mm;color:#122e4c;border-bottom:1px solid #c49a36;display:inline-block;padding:0 30mm 4mm}.course{font-size:22px;font-weight:bold;color:#087fa9;margin:5mm}.desc{font-size:13px;color:#41576a}.meta{display:flex;justify-content:space-between;margin-top:17mm;border-top:1px solid #d5bd7b;padding-top:7mm;font-size:11px;text-align:left}.foot{position:absolute;bottom:8mm;left:0;right:0;font-size:10px;letter-spacing:3px;color:#197e9b}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body><main class="cert"><div class="brand">VEXORIANT</div><div class="tag">BEYOND IMAGINATION. INTO INNOVATION. · PCB STUDIO</div><div class="seal">VEXORIANT<br>CERTIFIED<br>✦ ✦ ✦</div><h1 class="title">CERTIFICATE OF COMPLETION</h1><div class="small">This is to certify that</div><div class="name">${safe(certificate.student_name)}</div><div class="small">has successfully completed the learning pathway</div><div class="course">PCB Design Fundamentals</div><div class="desc">including schematic concepts, component placement, copper routing and fabrication review.</div><div class="meta"><div><b>ISSUE DATE</b><br>${safe(date)}</div><div><b>CERTIFICATE ID</b><br>${safe(certificate.certificate_id)}</div><div><b>ISSUED BY</b><br>VEXORIANT PCB Academy</div></div><div class="foot">LEARN · DESIGN · INNOVATE</div></main><script>window.onload=()=>setTimeout(()=>window.print(),350)</script></body></html>`);
  printWindow.document.close();
 }
 return <section className="panel" style={{marginTop:20,padding:20,border:"1px solid #31536a",background:"linear-gradient(135deg,#101f31,#0b1727)"}}>
  <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}><Award size={25} color="#70f0d0"/><div style={{flex:1,minWidth:180}}><div className="eyebrow">VEXORIANT · ACHIEVEMENTS</div><h2 style={{margin:"4px 0"}}>Your PCB Academy Certificate</h2><p className="subheading">Earn your personalized certificate after completing all four lessons and creating at least one PCB project.</p></div>{certificate&&<span style={{color:"#70f0d0",fontSize:11}}><ShieldCheck size={14}/> ISSUED</span>}</div>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:9,margin:"16px 0"}}><div className="stat-card"><strong>{courseComplete?"4/4":"Course in progress"}</strong><span>Academy lessons</span></div><div className="stat-card"><strong>{projectCount}</strong><span>PCB projects created</span></div><div className="stat-card"><strong>{userId?"Signed in":"Sign in required"}</strong><span>Certificate account</span></div></div>
  {!userId?<p className="auth-message"><LockKeyhole size={15}/> Sign in to your VEXORIANT account to issue and save a personal certificate.</p>:!courseComplete?<p className="academy-v7-disclaimer">Complete all four Academy lessons, including the theory, three-question quiz and feedback step for each lesson.</p>:projectCount<1?<p className="academy-v7-disclaimer">Practical task remaining: create at least one PCB project in My Projects.</p>:!certificate?<button className="primary-btn" disabled={busy} onClick={issue}>{busy?"Issuing certificate…":"Issue my certificate"}</button>:<div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}><strong style={{color:"#70f0d0"}}>{certificate.student_name}</strong><span style={{fontSize:11,color:"#9db3c6"}}>{certificate.certificate_id}</span><button className="primary-btn" onClick={download}><Download size={16}/> Download certificate PDF</button></div>}
  {message&&<p className="auth-message">{message}</p>}
 </section>;
}
