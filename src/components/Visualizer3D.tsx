"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Box, Eye, EyeOff, RotateCcw, Layers3, Cpu, Route } from "lucide-react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type Props = { projectName: string; onBack: () => void };

export default function Visualizer3D({ projectName, onBack }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [topCopper, setTopCopper] = useState(true);
  const [bottomCopper, setBottomCopper] = useState(true);
  const [components, setComponents] = useState(true);
  const [traces, setTraces] = useState(true);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1720");
    const camera = new THREE.PerspectiveCamera(42, root.clientWidth / Math.max(root.clientHeight, 1), 0.1, 1000);
    camera.position.set(145, 135, 175);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(root.clientWidth, root.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    root.replaceChildren(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 0, 0);
    controls.minDistance = 90;
    controls.maxDistance = 360;
    controls.maxPolarAngle = Math.PI * 0.48;

    scene.add(new THREE.AmbientLight(0xffffff, 1.15));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(90, 150, 80);
    keyLight.castShadow = true;
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x65d9b4, 90, 260);
    fillLight.position.set(-90, 70, -70);
    scene.add(fillLight);

    const boardMat = new THREE.MeshStandardMaterial({ color: "#17634f", roughness: 0.72, metalness: 0.12 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(160, 3, 100), boardMat);
    board.receiveShadow = true;
    board.castShadow = true;
    scene.add(board);

    const grid = new THREE.GridHelper(160, 32, 0x4f9d85, 0x347965);
    grid.position.y = 1.56;
    const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMaterials.forEach(m => { m.transparent = true; m.opacity = 0.16; });
    scene.add(grid);

    const gold = new THREE.MeshStandardMaterial({ color: "#e7bd69", metalness: 0.72, roughness: 0.3 });
    const silver = new THREE.MeshStandardMaterial({ color: "#c4d4d2", metalness: 0.82, roughness: 0.24 });
    const dark = new THREE.MeshStandardMaterial({ color: "#17252b", roughness: 0.48, metalness: 0.18 });
    const white = new THREE.MeshStandardMaterial({ color: "#e3eee8", roughness: 0.65 });
    const viaMat = new THREE.MeshStandardMaterial({ color: "#f0d18b", metalness: 0.72, roughness: 0.25 });

    // Four mounting holes and plated through-vias.
    const holePositions: [number, number][] = [[-70,-40],[70,-40],[-70,40],[70,40]];
    holePositions.forEach(([x,z]) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(5,5,3.4,32), gold);
      ring.position.set(x, 0, z); scene.add(ring);
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,3.8,24), dark);
      bore.position.set(x, 0, z); scene.add(bore);
    });

    if (topCopper || bottomCopper) {
      const addTrack = (points: THREE.Vector3[], material: THREE.Material, radius = 0.8) => {
        const curve = new THREE.CatmullRomCurve3(points);
        const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, radius, 8, false), material);
        mesh.castShadow = true; scene.add(mesh);
      };
      if (topCopper) {
        const top = new THREE.MeshStandardMaterial({ color: "#e8b65f", metalness: 0.58, roughness: 0.35 });
        addTrack([new THREE.Vector3(-55,2.1,-25),new THREE.Vector3(-30,2.1,-25),new THREE.Vector3(-12,2.1,-8),new THREE.Vector3(28,2.1,-8),new THREE.Vector3(48,2.1,12)],top,1.05);
        addTrack([new THREE.Vector3(-52,2.1,22),new THREE.Vector3(-25,2.1,22),new THREE.Vector3(-10,2.1,8),new THREE.Vector3(12,2.1,8),new THREE.Vector3(32,2.1,30)],top,0.85);
        addTrack([new THREE.Vector3(12,2.1,-38),new THREE.Vector3(12,2.1,-22),new THREE.Vector3(28,2.1,-8)],top,0.7);
      }
      if (bottomCopper) {
        const bottom = new THREE.MeshStandardMaterial({ color: "#72b4f0", metalness: 0.48, roughness: 0.38 });
        addTrack([new THREE.Vector3(-60,-2.1,0),new THREE.Vector3(-35,-2.1,0),new THREE.Vector3(-20,-2.1,15),new THREE.Vector3(20,-2.1,15),new THREE.Vector3(55,-2.1,-15)],bottom,0.9);
        addTrack([new THREE.Vector3(-35,-2.1,-35),new THREE.Vector3(-15,-2.1,-35),new THREE.Vector3(0,-2.1,-20),new THREE.Vector3(42,-2.1,-20)],bottom,0.75);
      }
    }

    // Demo through-vias.
    [[-35,-25],[12,8],[48,12],[-20,15]].forEach(([x,z]) => {
      const via = new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,5.2,20), viaMat);
      via.position.set(x,0,z); scene.add(via);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,5.4,16), dark);
      inner.position.set(x,0,z); scene.add(inner);
    });

    if (components) {
      const addSmd = (x:number,z:number,w:number,d:number,h:number,label:string) => {
        const body = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),dark);
        body.position.set(x,3+h/2,z); body.castShadow = true; scene.add(body);
        [-1,1].forEach(side => {
          const pad = new THREE.Mesh(new THREE.BoxGeometry(3,0.8,d+1),silver);
          pad.position.set(x+side*(w/2+1),3.2,z); scene.add(pad);
        });
        const mark = new THREE.Mesh(new THREE.BoxGeometry(Math.max(3,w*0.32),0.35,1.2),white);
        mark.position.set(x,3+h+0.2,z); scene.add(mark);
      };
      addSmd(-28,-12,25,19,8,"U1");
      addSmd(35,-5,15,12,5,"U2");
      addSmd(-45,27,12,7,4,"R1");
      addSmd(-22,31,12,7,4,"R2");
      addSmd(5,32,12,7,4,"R3");
      addSmd(48,28,10,10,5,"C1");
      // Connector body and pins.
      const connector = new THREE.Mesh(new THREE.BoxGeometry(34,13,13),white);
      connector.position.set(0,9,-39); connector.castShadow = true; scene.add(connector);
      for(let i=0;i<5;i++){
        const pin = new THREE.Mesh(new THREE.BoxGeometry(2,7,2),gold);
        pin.position.set(-12+i*6,3,-39); scene.add(pin);
      }
      // Small LED package.
      const led = new THREE.Mesh(new THREE.CylinderGeometry(4,4,5,24),new THREE.MeshStandardMaterial({color:"#70e8c0",emissive:"#145b45",emissiveIntensity:0.45}));
      led.position.set(56,6,0); scene.add(led);
    }

    // Board edge highlight.
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(160.5,3.5,100.5)),new THREE.LineBasicMaterial({color:"#a5e5ca"}));
    scene.add(edge);

    const resize = () => {
      if (!root) return;
      const w = Math.max(root.clientWidth,1), h = Math.max(root.clientHeight,1);
      camera.aspect = w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    let frame = 0;
    const animate = () => { frame = requestAnimationFrame(animate); controls.update(); renderer.render(scene,camera); };
    animate();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); controls.dispose();
      scene.traverse(obj => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach(mat => mat.dispose());
        }
      });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [topCopper,bottomCopper,components,traces,resetKey]);

  return <div className="visualizer-wrap">
    <div className="visualizer-head">
      <button className="secondary-btn" onClick={onBack}><ArrowLeft size={16}/> Back to workspace</button>
      <div className="visualizer-title"><span className="eyebrow">V4 · INTERACTIVE 3D VIEWER</span><h2>{projectName}</h2></div>
      <button className="secondary-btn" onClick={()=>setResetKey(v=>v+1)}><RotateCcw size={15}/> Reset view</button>
    </div>
    <div className="visualizer-note"><Box size={16}/> Explore a 3D demonstration board. Drag to orbit, scroll to zoom, and use the display controls to inspect copper layers and components. This sample model is not generated from the 2D editor yet.</div>
    <div className="visualizer-layout">
      <div className="visualizer-stage"><div className="visualizer-canvas" ref={host}/><div className="canvas-hint">DRAG TO ROTATE · SCROLL TO ZOOM</div></div>
      <aside className="visualizer-controls">
        <h3><Eye size={15}/> Display controls</h3>
        <Toggle label="Top copper" detail="Gold routing" value={topCopper} onChange={setTopCopper}/>
        <Toggle label="Bottom copper" detail="Blue routing" value={bottomCopper} onChange={setBottomCopper}/>
        <Toggle label="Components" detail="SMD parts, IC and connector" value={components} onChange={setComponents}/>
        <div className="visualizer-divider"/>
        <div className="visualizer-stat"><Layers3 size={16}/><span>Board stack</span><strong>2 copper layers</strong></div>
        <div className="visualizer-stat"><Cpu size={16}/><span>Demo components</span><strong>7 packages</strong></div>
        <div className="visualizer-stat"><Route size={16}/><span>Demo routing</span><strong>5 trace paths</strong></div>
        <p>V4 adds an interactive 3D visual preview. It does not provide electrical validation, 3D manufacturing checks, thermal analysis, or fabrication output.</p>
      </aside>
    </div>
  </div>;
}

function Toggle({label,detail,value,onChange}:{label:string;detail:string;value:boolean;onChange:(v:boolean)=>void}) {
  return <button className="visualizer-toggle" onClick={()=>onChange(!value)} aria-pressed={value}>
    <span className="toggle-copy"><strong>{label}</strong><small>{detail}</small></span>
    <span className={`toggle-switch ${value?"on":""}`}>{value?<Eye size={13}/>:<EyeOff size={13}/>}</span>
  </button>;
}
