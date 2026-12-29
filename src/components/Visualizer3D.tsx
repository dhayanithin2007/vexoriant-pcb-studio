"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Box, Eye, EyeOff, RotateCcw, Layers3, Cpu, Route, CircleDot } from "lucide-react";
import * as THREE from "three";
import PcbLayerStackup from "./PcbLayerStackup";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type Part={id:number;kind:string;ref:string;value?:string;x:number;y:number;rotation:number};
type Track={id:number;x1:number;y1:number;x2:number;y2:number;layer:"Top"|"Inner1"|"Inner2"|"Inner3"|"Inner4"|"Inner5"|"Inner6"|"Bottom";width:number};
type Via={id:number;x:number;y:number;from?:"Top"|"Inner1"|"Inner2"|"Inner3"|"Inner4"|"Inner5"|"Inner6"|"Bottom";to?:"Top"|"Inner1"|"Inner2"|"Inner3"|"Inner4"|"Inner5"|"Inner6"|"Bottom"};
type Wire={id:number;from:number;to:number;offsetX?:number;offsetY?:number};
type Design={project?:string;board?:{widthMm?:number;heightMm?:number;layers?:number};components?:Part[];traces?:Track[];vias?:Via[];wires?:Wire[]};
type LayerKind = "silk-top"|"mask-top"|"copper-top"|"inner"|"core"|"copper-bottom"|"mask-bottom"|"silk-bottom";
type StackConfig={count:number;exploded:boolean;visible:Record<LayerKind,boolean>;innerLayers:boolean[];copperThickness:number;dielectricThickness:number;opacity:{top:number;inner:number;bottom:number;core:number}};
type Props={projectName:string;onBack:()=>void};

export default function Visualizer3D({projectName,onBack}:Props){
 const host=useRef<HTMLDivElement>(null);
 const [design,setDesign]=useState<Design|null>(null);
 const [topCopper,setTopCopper]=useState(true);
 const [bottomCopper,setBottomCopper]=useState(true);
 const [components,setComponents]=useState(true);
 const [traces,setTraces]=useState(true);
 const [resetKey,setResetKey]=useState(0);
 const [stack,setStack]=useState<StackConfig>({count:2,exploded:false,visible:{"silk-top":true,"mask-top":true,"copper-top":true,inner:true,core:true,"copper-bottom":true,"mask-bottom":true,"silk-bottom":true},innerLayers:[true,true,true,true,true,true],copperThickness:.035,dielectricThickness:1.6,opacity:{top:1,inner:1,bottom:1,core:1}});
 const storageKey="vex-v7-design-"+encodeURIComponent(projectName);
 useEffect(()=>{try{const raw=localStorage.getItem(storageKey);setDesign(raw?JSON.parse(raw) as Design:null);}catch{setDesign(null);}},[storageKey]);

 useEffect(()=>{
  const root=host.current;if(!root)return;
  const data=design||{};
  const width=Math.max(20,Math.min(300,Number(data.board?.widthMm)||100))*1.6;
  const height=Math.max(20,Math.min(300,Number(data.board?.heightMm)||65))*1.6;
  const mapX=(x:number)=>(x-500)/840*width;
  const mapZ=(y:number)=>(y-325)/540*height;
  const scene=new THREE.Scene();scene.background=new THREE.Color("#091522");
  const camera=new THREE.PerspectiveCamera(42,root.clientWidth/Math.max(root.clientHeight,1),.1,1500);
  camera.position.set(width*1.05,height*1.25,width*1.25);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setSize(root.clientWidth,root.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  root.replaceChildren(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.target.set(0,0,0);controls.minDistance=Math.min(width,height)*.65;controls.maxDistance=Math.max(width,height)*5;controls.maxPolarAngle=Math.PI*.48;
  scene.add(new THREE.AmbientLight(0xffffff,1.15));
  const key=new THREE.DirectionalLight(0xffffff,2.1);key.position.set(width,height*2,height);key.castShadow=true;scene.add(key);
  const fill=new THREE.PointLight(0x65d9b4,Math.max(width,height)*1.2,Math.max(width,height)*5);fill.position.set(-width,height,-height);scene.add(fill);
  const exploded=stack.exploded;
  const coreHeight=Math.max(1.2,stack.dielectricThickness*1.5);
  const foilHeight=Math.max(.08,stack.copperThickness*5.15);
  const layerY=(i:number)=>exploded?(stack.count-1-i)*3.0-(stack.count-1)*1.5:i===0?coreHeight/2+foilHeight/2:i===stack.count-1?-coreHeight/2-foilHeight/2:coreHeight/2-(coreHeight/(stack.count-1))*i;
  if(stack.visible.core){
   const boardMat=new THREE.MeshStandardMaterial({color:"#174f43",roughness:.7,metalness:.1,transparent:exploded||stack.opacity.core<1,opacity:exploded?Math.min(.5,stack.opacity.core):stack.opacity.core});
   const board=new THREE.Mesh(new THREE.BoxGeometry(width,coreHeight,height),boardMat);board.receiveShadow=true;board.castShadow=true;scene.add(board);
  }
  const copperColors=["#d9a34f","#bd7c43","#c58a4b","#d3a35d","#b77c45","#d4a85f","#72b5ed","#6aa9d7"];
  for(let i=0;i<stack.count;i++){
   const shown=i===0?stack.visible["copper-top"]:i===stack.count-1?stack.visible["copper-bottom"]:stack.visible.inner&&stack.innerLayers[i-1];
   if(!shown)continue;
   const y=layerY(i);
   const foil=new THREE.Mesh(new THREE.BoxGeometry(width-.65,foilHeight,height-.65),new THREE.MeshStandardMaterial({color:copperColors[i]||"#bd884c",metalness:.72,roughness:.27,transparent:(i===0?stack.opacity.top:i===stack.count-1?stack.opacity.bottom:stack.opacity.inner)<1,opacity:i===0?stack.opacity.top:i===stack.count-1?stack.opacity.bottom:stack.opacity.inner}));
   foil.position.y=y;scene.add(foil);
   if(i===0&&stack.visible["mask-top"]){const mask=new THREE.Mesh(new THREE.BoxGeometry(width-.35,.045,height-.35),new THREE.MeshStandardMaterial({color:"#25835f",transparent:true,opacity:.35,roughness:.55}));mask.position.y=exploded?y+foilHeight*1.7:coreHeight/2+foilHeight*1.5;scene.add(mask);}
   if(i===stack.count-1&&stack.visible["mask-bottom"]){const mask=new THREE.Mesh(new THREE.BoxGeometry(width-.35,.045,height-.35),new THREE.MeshStandardMaterial({color:"#1e7358",transparent:true,opacity:.35,roughness:.55}));mask.position.y=exploded?y-foilHeight*1.7:-coreHeight/2-foilHeight*1.5;scene.add(mask);}
  }
  if(stack.visible["silk-top"]){const silk=new THREE.Mesh(new THREE.BoxGeometry(width*.52,.035,.5),new THREE.MeshBasicMaterial({color:"#e7f3df"}));silk.position.set(0,exploded?layerY(0)+foilHeight*3:coreHeight/2+foilHeight*2.5,-height*.3);scene.add(silk);}
  if(stack.visible["silk-bottom"]){const silk=new THREE.Mesh(new THREE.BoxGeometry(width*.42,.035,.5),new THREE.MeshBasicMaterial({color:"#dce8e2"}));silk.position.set(0,exploded?layerY(stack.count-1)-foilHeight*3:-coreHeight/2-foilHeight*2.5,height*.3);scene.add(silk);}
  if(exploded){for(let i=0;i<stack.count-1;i++){const spacer=new THREE.Mesh(new THREE.BoxGeometry(width-.9,Math.max(.12,stack.dielectricThickness*.55),height-.9),new THREE.MeshStandardMaterial({color:"#d6c6a1",transparent:true,opacity:.5}));spacer.position.y=(layerY(i)+layerY(i+1))/2;scene.add(spacer);}}
  if(stack.visible.core){const edge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(width+.3,coreHeight+.2,height+.3)),new THREE.LineBasicMaterial({color:"#a5e5ca"}));scene.add(edge);}
  const grid=new THREE.GridHelper(Math.max(width,height),Math.max(10,Math.round(Math.max(width,height)/5)),0x4f9d85,0x347965);grid.position.y=1.22;
  const gridMats=Array.isArray(grid.material)?grid.material:[grid.material];gridMats.forEach(m=>{m.transparent=true;m.opacity=.13;});scene.add(grid);
  const gold=new THREE.MeshStandardMaterial({color:"#e7bd69",metalness:.72,roughness:.3});
  const silver=new THREE.MeshStandardMaterial({color:"#c4d4d2",metalness:.82,roughness:.24});
  const dark=new THREE.MeshStandardMaterial({color:"#17252b",roughness:.48,metalness:.18});
  const viaMat=new THREE.MeshStandardMaterial({color:"#f0d18b",metalness:.72,roughness:.25});
  const topMat=new THREE.MeshStandardMaterial({color:"#e8b65f",metalness:.58,roughness:.35,transparent:stack.opacity.top<1,opacity:stack.opacity.top});
  const bottomMat=new THREE.MeshStandardMaterial({color:"#72b4f0",metalness:.48,roughness:.38,transparent:stack.opacity.bottom<1,opacity:stack.opacity.bottom});
  const holeX=width/2-5,holeZ=height/2-5;
  [[-holeX,-holeZ],[holeX,-holeZ],[-holeX,holeZ],[holeX,holeZ]].forEach(([x,z])=>{
   const ring=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,2.8,24),gold);ring.position.set(x,0,z);scene.add(ring);
   const bore=new THREE.Mesh(new THREE.CylinderGeometry(1,1,3,20),dark);bore.position.set(x,0,z);scene.add(bore);
  });
  const addTrace=(x1:number,z1:number,x2:number,z2:number,material:THREE.Material,radius:number,y:number)=>{
   const points=[new THREE.Vector3(x1,y,z1),new THREE.Vector3((x1+x2)/2,y,z1),new THREE.Vector3((x1+x2)/2,y,z2),new THREE.Vector3(x2,y,z2)];
   const curve=new THREE.CatmullRomCurve3(points);const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,24,Math.max(.25,radius),8,false),material);mesh.castShadow=true;scene.add(mesh);
  };
  const innerTraceColors=["#c58bdf","#8bc5ff","#e58ab6","#a6d98a","#d7a66e","#8ed7d1"];
  const allTracks=data.traces||[];
  if(traces){
   allTracks.forEach(t=>{const index=t.layer==="Top"?0:t.layer==="Bottom"?stack.count-1:Number(t.layer.replace("Inner",""));const valid=index>=0&&index<stack.count;const shown=t.layer==="Top"?topCopper&&stack.visible["copper-top"]:t.layer==="Bottom"?bottomCopper&&stack.visible["copper-bottom"]:stack.visible.inner&&stack.innerLayers[index-1];if(valid&&shown){const y=layerY(index)+(exploded?(index===0?foilHeight:index===stack.count-1?-foilHeight:0):(index===0?foilHeight*.6:index===stack.count-1?-foilHeight*.6:0));const material=t.layer==="Top"?topMat:t.layer==="Bottom"?bottomMat:new THREE.MeshStandardMaterial({color:innerTraceColors[Math.max(0,index-1)]||"#c58bdf",metalness:.6,roughness:.32,transparent:stack.opacity.inner<1,opacity:stack.opacity.inner});addTrace(mapX(t.x1),mapZ(t.y1),mapX(t.x2),mapZ(t.y2),material,Math.max(.35,t.width*1.6),y);}});
  }
  (data.vias||[]).forEach(v=>{
   const layerIndex=(name:Via["from"])=>name==="Top"?0:name==="Bottom"?stack.count-1:Number((name||"Top").replace("Inner",""));
   const fromIndex=Math.max(0,Math.min(stack.count-1,layerIndex(v.from)));
   const toIndex=Math.max(0,Math.min(stack.count-1,layerIndex(v.to)));
   const high=Math.max(fromIndex,toIndex),low=Math.min(fromIndex,toIndex);
   const topY=exploded?layerY(low)+foilHeight:coreHeight/2+foilHeight;
   const bottomY=exploded?layerY(high)-foilHeight:-coreHeight/2-foilHeight;
   const span=Math.max(.35,topY-bottomY);
   const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,span,18),viaMat);
   mesh.position.set(mapX(v.x),(topY+bottomY)/2,mapZ(v.y));scene.add(mesh);
  });
  const partMap=new Map<number,Part>();
  (data.components||[]).forEach(p=>partMap.set(p.id,p));
  if(components){
   (data.components||[]).forEach(p=>{
    const x=mapX(p.x),z=mapZ(p.y);
    const isLed=/LED/i.test(p.kind),isConnector=/connector|header|terminal|USB|jack|battery/i.test(p.kind),isRound=/capacitor|inductor|buzzer|motor|crystal/i.test(p.kind);
    const w=Math.max(3,(/ESP|Arduino|Raspberry|STM32/i.test(p.kind)?12:/IC|Timer|Op-Amp|Regulator|Driver/i.test(p.kind)?10:7));
    const d=Math.max(3,(/ESP|Arduino|Raspberry|STM32/i.test(p.kind)?9:6));
    const h=isLed?5:isConnector?4:isRound?5:3.6;
    const body=new THREE.Mesh(isLed?new THREE.CylinderGeometry(2.6,2.6,h,24):isRound?new THREE.CylinderGeometry(2.6,2.6,h,24):new THREE.BoxGeometry(w,h,d),isLed?new THREE.MeshStandardMaterial({color:"#71e8bd",emissive:"#145b45",emissiveIntensity:.55}):dark);
    body.position.set(x,coreHeight/2+foilHeight*2+h/2,z);body.rotation.y=-(p.rotation||0)*Math.PI/180;body.castShadow=true;scene.add(body);
    if(!isLed&&!isRound){
     [-1,1].forEach(side=>{const pad=new THREE.Mesh(new THREE.BoxGeometry(2,.7,d+1),silver);pad.position.set(x+side*(w/2+1),coreHeight/2+foilHeight*2.5,z);scene.add(pad);});
     if(isConnector){for(let i=0;i<4;i++){const pin=new THREE.Mesh(new THREE.BoxGeometry(1,.7,1),gold);pin.position.set(x-w*.3+i*w*.2,coreHeight/2+foilHeight*2.5,z+d/2+1);scene.add(pin);}}
    }else if(isRound){const pad1=new THREE.Mesh(new THREE.BoxGeometry(1,.7,3),silver);pad1.position.set(x-2,coreHeight/2+foilHeight*2.5,z);scene.add(pad1);const pad2=pad1.clone();pad2.position.x=x+2;scene.add(pad2);}
   });
  }
  // The editor's component-to-component visual links are also shown in the 3D preview.
  if(traces&&data.wires?.length){const wireMat=new THREE.MeshStandardMaterial({color:"#79e7ce",metalness:.4,roughness:.3});data.wires.forEach(w=>{const a=partMap.get(w.from),b=partMap.get(w.to);if(!a||!b)return;addTrace(mapX(a.x),mapZ(a.y),mapX(b.x),mapZ(b.y),wireMat,.42,coreHeight/2+foilHeight*3);});}
  const resize=()=>{const w=Math.max(root.clientWidth,1),h=Math.max(root.clientHeight,1);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
  const observer=new ResizeObserver(resize);observer.observe(root);
  let frame=0;const animate=()=>{frame=requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);};animate();
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();controls.dispose();scene.traverse(obj=>{if(obj instanceof THREE.Mesh||obj instanceof THREE.LineSegments){obj.geometry.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>m.dispose());}});renderer.dispose();renderer.domElement.remove();};
 },[design,topCopper,bottomCopper,components,traces,resetKey,stack]);

 const partCount=design?.components?.length||0,traceCount=design?.traces?.length||0,viaCount=design?.vias?.length||0;
 return <div className="visualizer-wrap">
  <div className="visualizer-head"><button className="secondary-btn" onClick={onBack}><ArrowLeft size={16}/> Back to workspace</button><div className="visualizer-title"><span className="eyebrow">LIVE PCB MODEL · 3D VIEW</span><h2>{design?.project||projectName}</h2></div><button className="secondary-btn" onClick={()=>setResetKey(v=>v+1)}><RotateCcw size={15}/> Reset view</button></div>
  <div className="visualizer-note"><Box size={16}/> This model is generated from your saved PCB editor design. Drag to orbit, scroll to zoom, and toggle the layers or components to inspect your actual layout.</div>
  <div className="visualizer-layout"><div className="visualizer-stage"><div className="visualizer-canvas" ref={host}/><div className="canvas-hint">DRAG TO ROTATE · SCROLL TO ZOOM</div></div>
   <aside className="visualizer-controls"><PcbLayerStackup projectName={projectName} initialLayers={design?.board?.layers || 2} onConfigChange={setStack}/><div className="visualizer-divider"/><h3><Eye size={15}/> Display controls</h3>
    <Toggle label="Top copper" detail="Gold routing" value={topCopper} onChange={setTopCopper}/><Toggle label="Bottom copper" detail="Blue routing" value={bottomCopper} onChange={setBottomCopper}/>
    <Toggle label="Components" detail="Your placed parts" value={components} onChange={setComponents}/><Toggle label="Copper traces" detail="Your routed tracks" value={traces} onChange={setTraces}/>
    <div className="visualizer-divider"/><div className="visualizer-stat"><Layers3 size={16}/><span>Board size</span><strong>{design?.board?.widthMm||100} × {design?.board?.heightMm||65} mm</strong></div>
    <div className="visualizer-stat"><Cpu size={16}/><span>Components</span><strong>{partCount}</strong></div><div className="visualizer-stat"><Route size={16}/><span>Copper traces</span><strong>{traceCount}</strong></div><div className="visualizer-stat"><CircleDot size={16}/><span>Vias</span><strong>{viaCount}</strong></div>
    {!design&&<p>No saved editor design was found for this project. Return to the PCB editor, place components or route tracks, then select 3D Visualizer.</p>}
    <p>Preview only: visual geometry is generated from editor positions. It is not an electrical, thermal, DRC or manufacturing validation.</p>
   </aside>
  </div>
 </div>;
}
function Toggle({label,detail,value,onChange}:{label:string;detail:string;value:boolean;onChange:(v:boolean)=>void}){
 return <button className="visualizer-toggle" onClick={()=>onChange(!value)} aria-pressed={value}><span className="toggle-copy"><strong>{label}</strong><small>{detail}</small></span><span className={`toggle-switch ${value?"on":""}`}>{value?<Eye size={13}/>:<EyeOff size={13}/>}</span></button>;
}