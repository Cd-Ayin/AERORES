import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, Html } from '@react-three/drei';
import { io } from 'socket.io-client';
import { Activity, Wind, LoaderCircle, SlidersHorizontal, Play, Pause, RotateCcw, ChevronDown, ChevronUp, X, Monitor, Cloud, Settings2, Users, Thermometer, Droplets, Fan, Eye, Layers, Move, Maximize2 } from 'lucide-react';
import './style.css';

const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3001' : 'https://aerores.onrender.com');
const SHIRTS = ['#537d91', '#ad7480', '#719477', '#c38c55', '#777fb0'];

function Desk({ position, index }) {
  const wood = index % 3 === 0 ? '#c9a77f' : '#d7bb98';
  return <group position={position}>
    {/* simple student desk */}
    <mesh position={[0,.78,0]} castShadow receiveShadow><boxGeometry args={[.82,.075,.56]}/><meshStandardMaterial color={wood} roughness={.82}/></mesh>
    <mesh position={[0,.735,0]}><boxGeometry args={[.76,.018,.5]}/><meshStandardMaterial color="#ead8bf" roughness={.9}/></mesh>
    {[[-.32,.38,-.2],[.32,.38,-.2],[-.32,.38,.2],[.32,.38,.2]].map((p,i)=><mesh key={i} position={p} castShadow><cylinderGeometry args={[.018,.023,.7,8]}/><meshStandardMaterial color="#777c7d" metalness={.35} roughness={.6}/></mesh>)}
    {/* chair, kept empty */}
    <group position={[0,0,.68]}>
      <mesh position={[0,.44,0]} castShadow><boxGeometry args={[.52,.065,.45]}/><meshStandardMaterial color="#8799a2" roughness={.8}/></mesh>
      <mesh position={[0,.72,-.19]} castShadow><boxGeometry args={[.52,.52,.055]}/><meshStandardMaterial color="#8799a2" roughness={.8}/></mesh>
      {[[-.21,.22,-.16],[.21,.22,-.16],[-.21,.22,.16],[.21,.22,.16]].map((p,i)=><mesh key={i} position={p} castShadow><cylinderGeometry args={[.014,.018,.42,7]}/><meshStandardMaterial color="#707a7e"/></mesh>)}
    </group>
  </group>;
}

function WindowBay({ position, width=1.55, height=1.5 }) {
  return <group position={position} rotation={[0,Math.PI/2,0]}>
    <mesh><boxGeometry args={[width,height,.055]}/><meshPhysicalMaterial color="#b9d9dc" transparent opacity={.3} roughness={.12} metalness={.15}/></mesh>
    <mesh position={[-width/2+.035,0,.045]}><boxGeometry args={[.065,height+.1,.09]}/><meshStandardMaterial color="#e9eeea" metalness={.35}/></mesh>
    <mesh position={[width/2-.035,0,.045]}><boxGeometry args={[.065,height+.1,.09]}/><meshStandardMaterial color="#e9eeea" metalness={.35}/></mesh>
    <mesh position={[0,-height/2+.035,.045]}><boxGeometry args={[width,.065,.09]}/><meshStandardMaterial color="#e9eeea" metalness={.35}/></mesh>
    <mesh position={[0,height/2-.035,.045]}><boxGeometry args={[width,.065,.09]}/><meshStandardMaterial color="#e9eeea" metalness={.35}/></mesh>
    <mesh position={[0,0,.06]}><boxGeometry args={[.035,height,.075]}/><meshStandardMaterial color="#dfe8e4" metalness={.3}/></mesh>
    <mesh position={[0,0,.06]}><boxGeometry args={[width,.035,.075]}/><meshStandardMaterial color="#dfe8e4" metalness={.3}/></mesh>
  </group>;
}

function AeroPulse({ position, fanRef, cutaway, onSelect }) {
  const rotor = useRef();
  useFrame((_,dt)=>{ const fan=fanRef.current ?? 40; if(rotor.current) rotor.current.rotation.z -= dt*(1+fan/16); });
  return <group position={position} rotation={[0,Math.PI/2,0]} onClick={onSelect}>
    {/* anti-theft clamp frame and white enclosure */}
    <mesh position={[0,-.13,-.25]} castShadow><boxGeometry args={[1.82,.12,.56]}/><meshStandardMaterial color="#667673" metalness={.6} roughness={.35}/></mesh>
    <mesh position={[0,0,0]} castShadow receiveShadow><boxGeometry args={[1.78,1.02,.58]}/><meshStandardMaterial color="#f1f3ef" roughness={.34} metalness={.1}/></mesh>
    <mesh position={[0,.19,.305]}><boxGeometry args={[1.48,.25,.025]}/><meshStandardMaterial color="#344247" roughness={.55}/></mesh>
    {Array.from({length:8},(_,i)=><mesh key={i} position={[0,.095+i*.027,.323]}><boxGeometry args={[1.39,.012,.018]}/><meshStandardMaterial color="#aebbb7" metalness={.45}/></mesh>)}
    <mesh position={[.58,-.19,.305]}><boxGeometry args={[.31,.31,.025]}/><meshStandardMaterial color="#dfe6e2"/></mesh>
    <mesh position={[.58,-.15,.324]}><boxGeometry args={[.17,.12,.012]}/><meshStandardMaterial color="#25343a"/></mesh>
    <mesh position={[.7,-.34,.33]}><sphereGeometry args={[.035,12,8]}/><meshStandardMaterial color="#39c987" emissive="#16844f" emissiveIntensity={.65}/></mesh>
    {/* access panel with three filter stages */}
    <mesh position={[-.48,-.17,.31]}><boxGeometry args={[.48,.37,.025]}/><meshStandardMaterial color={cutaway?'#d8e0dc':'#f8faf8'} roughness={.4}/></mesh>
    {cutaway ? <group position={[-.48,-.17,.35]}>
      {['#2c3435','#f1f2ed','#333b3b'].map((c,i)=><group key={i} position={[-.17+i*.17,0,0]}><mesh><boxGeometry args={[.14,.3,.055]}/><meshStandardMaterial color={c} roughness={.95}/></mesh><mesh position={[0,0,.032]}><boxGeometry args={[.105,.26,.012]}/><meshStandardMaterial color={i===1?'#e8ece8':c} roughness={.9}/></mesh></group>)}
    </group> : <mesh position={[-.48,-.17,.34]}><boxGeometry args={[.4,.29,.018]}/><meshStandardMaterial color="#f5f7f4"/></mesh>}
    {/* centrifugal blower */}
    <group ref={rotor} position={[.12,-.19,.35]}>
      <mesh><cylinderGeometry args={[.19,.19,.075,28]}/><meshStandardMaterial color="#68787b" metalness={.65}/></mesh>
      {Array.from({length:9},(_,i)=><mesh key={i} rotation={[0,0,i*Math.PI/4.5]} position={[0,0,.045]}><boxGeometry args={[.035,.28,.022]}/><meshStandardMaterial color="#c0c9c5" metalness={.5}/></mesh>)}
      <mesh position={[0,0,.075]}><cylinderGeometry args={[.06,.06,.045,16]}/><meshStandardMaterial color="#dce2de"/></mesh>
    </group>
    {/* upper rain hood and lower intake grille */}
    <mesh position={[0,.55,-.02]} castShadow><boxGeometry args={[1.53,.12,.75]}/><meshStandardMaterial color="#e5eae6"/></mesh>
    <mesh position={[0,.55,.39]}><boxGeometry args={[1.36,.04,.04]}/><meshStandardMaterial color="#84918d"/></mesh>
    <mesh position={[0,-.56,.02]}><boxGeometry args={[1.53,.13,.7]}/><meshStandardMaterial color="#cbd4d0"/></mesh>
    {Array.from({length:5},(_,i)=><mesh key={i} position={[0,-.56+i*.018,.39]}><boxGeometry args={[1.38,.009,.025]}/><meshStandardMaterial color="#778681"/></mesh>)}
    <mesh position={[-.91,.03,-.06]} rotation={[0,0,-.18]} castShadow><boxGeometry args={[.28,.52,.54]}/><meshStandardMaterial color="#dce2de"/></mesh>
    <Html position={[0,.79,.02]} center style={{pointerEvents:'none'}}><div className="unit-tag">AEROPULSE EDU</div></Html>
  </group>;
}

function AirParticles({ fanRef, visible }) {
  const refs = useRef([]);
  const count = 42;
  useFrame((state, dt) => {
    const fan=fanRef.current ?? 40;
    const speed = .18 + (Math.max(0, Math.min(100, fan)) / 100) * .9;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.position.x += dt * speed;
      mesh.position.y = .92 + (i % 7) * .19 + Math.sin(state.clock.elapsedTime * 1.5 + i) * .035;
      mesh.position.z = -.95 + (i % 6) * .38 + Math.sin(state.clock.elapsedTime + i * .6) * .025;
      if (mesh.position.x > 3.25) mesh.position.x = -3.05;
    });
  });
  if (!visible) return null;
  return <group>
    {Array.from({ length: count }, (_, i) => <mesh key={i} ref={el => refs.current[i] = el}
      position={[-3.05 + (i % 7) * .09, .92 + (i % 7) * .19, -.95 + (i % 6) * .38]}>
      <sphereGeometry args={[i % 4 === 0 ? .035 : .025, 10, 10]}/>
      <meshBasicMaterial color={i % 8 === 0 ? '#9acde5' : '#45a9df'} transparent opacity={.78}/>
    </mesh>)}
  </group>;
}

const ClassroomScene = React.memo(function ClassroomScene({ machineEnabled, fanRef }) {
  const deskPositions = useMemo(() => Array.from({ length: 20 }, (_, i) => ({
    x: -2.35 + (i % 5) * 1.12,
    z: -.75 + Math.floor(i / 5) * 1.05
  })), []);
  return <Canvas dpr={[1, 1.15]} orthographic camera={{ position: [10, 10, 12], zoom: 65, near: .1, far: 100 }} gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}>
    <color attach="background" args={['#f5f6f7']}/>
    <ambientLight intensity={1.25}/>
    <hemisphereLight args={['#ffffff', '#d8dce0', .65]}/>
    <directionalLight position={[5, 10, 6]} intensity={1.7} color="#fffaf2" castShadow shadow-mapSize-width={1536} shadow-mapSize-height={1536}/>
    <Suspense fallback={null}>
      <group>
        {/* clean cutaway room shell */}
        <mesh position={[0,-.13,0]} rotation={[-Math.PI/2,0,0]} receiveShadow>
          <planeGeometry args={[8.4,7.4]}/><meshStandardMaterial color="#e8e6e1" roughness={.96}/>
        </mesh>
        <mesh position={[0,1.48,-3.58]} castShadow receiveShadow>
          <boxGeometry args={[8.4,3.15,.16]}/><meshStandardMaterial color="#fafafa" roughness={.95}/>
        </mesh>
        <mesh position={[-4.13,1.48,0]} castShadow receiveShadow>
          <boxGeometry args={[.16,3.15,7.35]}/><meshStandardMaterial color="#f3f4f4" roughness={.95}/>
        </mesh>
        <mesh position={[0,.06,-3.46]}><boxGeometry args={[8.25,.14,.12]}/><meshStandardMaterial color="#c9ccce"/></mesh>
        <mesh position={[-4.02,.06,0]}><boxGeometry args={[.12,.14,7.2]}/><meshStandardMaterial color="#c9ccce"/></mesh>
        {/* bright sliding windows */}
        {[-2.45,-.75,.95,2.65].map((z,i)=><WindowBay key={i} position={[-4.025,1.95,z]} width={1.52} height={1.55}/>)}
        {/* simple teaching wall */}
        <mesh position={[0,1.95,-3.475]}><boxGeometry args={[3.2,1.08,.045]}/><meshStandardMaterial color="#71828a" roughness={.9}/></mesh>
        <mesh position={[0,1.37,-3.43]}><boxGeometry args={[3.32,.065,.1]}/><meshStandardMaterial color="#c4b49d"/></mesh>
        {/* ceiling lights, ceiling omitted for inspection */}
        {[-2,0,2].map((x,i)=><group key={i} position={[x,2.98,-1.75]}>
          <mesh><boxGeometry args={[1.25,.035,.2]}/><meshStandardMaterial color="#ffffff" emissive="#fff7e7" emissiveIntensity={.35}/></mesh>
        </group>)}
        {/* existing air conditioner */}
        <group position={[3.82,2.48,-2.45]}>
          <mesh castShadow><boxGeometry args={[.38,.42,1.5]}/><meshStandardMaterial color="#f8f9f9" roughness={.45}/></mesh>
          <mesh position={[-.2,-.13,0]}><boxGeometry args={[.025,.11,1.22]}/><meshStandardMaterial color="#aab4b8"/></mesh>
        </group>
        {/* empty teacher desk */}
        <group position={[0,0,-2.65]}>
          <mesh position={[0,.76,0]} castShadow><boxGeometry args={[1.25,.09,.68]}/><meshStandardMaterial color="#c6a47d" roughness={.85}/></mesh>
          <mesh position={[0,.39,0]}><boxGeometry args={[1.12,.68,.55]}/><meshStandardMaterial color="#b58f6b" roughness={.9}/></mesh>
        </group>
        {deskPositions.map((p,i)=><Desk key={i} position={[p.x,0,p.z]} index={i}/>)}
        {/* AeroPulse mounted at the window */}
        {machineEnabled && <AeroPulse position={[-3.86,1.7,-.75]} fanRef={fanRef} cutaway={false} onSelect={()=>{}}/>}
        <AirParticles fanRef={fanRef} visible={machineEnabled}/>
      </group>

    </Suspense>
    <OrbitControls makeDefault target={[0,1,0]} enableRotate={false} enablePan={true} minZoom={45} maxZoom={85}/>
  </Canvas>;
});

function Metric({ icon:Icon, label, value, unit, warning }) { return <div className="float-metric"><div className="metric-icon"><Icon size={14}/></div><div><small>{label}</small><strong className={warning?'warning':''}>{value}<em>{unit}</em></strong></div></div>; }

function App(){
  const [s,setS]=useState(null);
  const [connected,setConnected]=useState(false);
  const [connectionError,setConnectionError]=useState('');
  const [panelOpen,setPanelOpen]=useState(true);
  const [machineOverride,setMachineOverride]=useState(null);
  const [pmOutdoorDraft,setPmOutdoorDraft]=useState(null);
  const [studentsDraft,setStudentsDraft]=useState(null);
  const [freshAirDraft,setFreshAirDraft]=useState(null);
  const [pendingCount,setPendingCount]=useState(0);
  const [calculationActive,setCalculationActive]=useState(false);
  const [modePending,setModePending]=useState(false);
  const modePendingRef=useRef(false);
  const [controlError,setControlError]=useState('');
  const [statsPulse,setStatsPulse]=useState(false);
  const pulseTimerRef=useRef(null);
  const calculationTimerRef=useRef(null);
  const fanRef=useRef(40);
  const debounceRef=useRef({});
  const [panelPos,setPanelPos]=useState({x:0,y:0});
  const drag=useRef(null);

  useEffect(()=>{
    const socket=io(API,{reconnection:true,reconnectionAttempts:Infinity,reconnectionDelay:1000,reconnectionDelayMax:10000,timeout:20000});
    socket.on('connect',()=>{setConnected(true);setConnectionError('');});
    socket.on('disconnect',()=>setConnected(false));
    socket.on('connect_error',error=>{setConnected(false);setConnectionError(error?.message||'Connection failed');});
    socket.on('telemetry',next=>{ fanRef.current=next.fan ?? 40; setS(next); });
    return()=>{ socket.disconnect(); if(pulseTimerRef.current)clearTimeout(pulseTimerRef.current); if(calculationTimerRef.current)clearTimeout(calculationTimerRef.current); };
  },[]);

  useEffect(()=>{
    const move=e=>{
      if(!drag.current)return;
      setPanelPos({
        x:drag.current.x+e.clientX-drag.current.startX,
        y:drag.current.y+e.clientY-drag.current.startY
      });
    };
    const up=()=>{drag.current=null;};
    window.addEventListener('pointermove',move);
    window.addEventListener('pointerup',up);
    return()=>{
      window.removeEventListener('pointermove',move);
      window.removeEventListener('pointerup',up);
    };
  },[]);

  const send=async body=>{
    setPendingCount(count=>count+1);
    setControlError('');
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),25000);
    try{
      const response=await fetch(API+'/api/control',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal});
      if(!response.ok)throw new Error('server rejected update');
      const next=await response.json();
      setCalculationActive(true);
      if(calculationTimerRef.current)clearTimeout(calculationTimerRef.current);
      calculationTimerRef.current=setTimeout(()=>setCalculationActive(false),2600);
      setS(current=>current?({...current,...Object.fromEntries(Object.keys(body).filter(key=>key in next).map(key=>[key,next[key]]))}):next);
      setStatsPulse(true);
      if(pulseTimerRef.current)clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current=setTimeout(()=>setStatsPulse(false),1100);
      return true;
    }catch(e){
      console.error('Control update failed',e);
      setControlError(e.name==='AbortError'?'เซิร์ฟเวอร์ใช้เวลานานเกินไป กรุณาลองอีกครั้ง':'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองอีกครั้ง');
      return false;
    }finally{clearTimeout(timeout);setPendingCount(count=>Math.max(0,count-1));}
  };

  const changeMode=async enabled=>{
    if(modePendingRef.current)return;
    modePendingRef.current=true;
    setModePending(true);
    setMachineOverride(enabled);
    try{await send({machineEnabled:enabled});}
    finally{setMachineOverride(null);modePendingRef.current=false;setModePending(false);}
  };

  const queueControl=(key,value)=>{
    // Keep slider movement local while dragging; send one committed value on release.
    debounceRef.current[key]=value;
  };

  const flushControl=(key,value)=>{
    if(debounceRef.current[key]===undefined)return;
    delete debounceRef.current[key];
    send({[key]:value});
  };

  const machineEnabled=machineOverride===null?!!s?.machineEnabled:machineOverride;
  useEffect(()=>{if(machineOverride!==null && !!s?.machineEnabled===machineOverride)setMachineOverride(null);},[machineOverride,s?.machineEnabled]);
  useEffect(()=>{if(pmOutdoorDraft!==null && Number(s?.pmOutdoor)===pmOutdoorDraft)setPmOutdoorDraft(null);},[s?.pmOutdoor,pmOutdoorDraft]);
  useEffect(()=>{if(studentsDraft!==null && Number(s?.students)===studentsDraft)setStudentsDraft(null);},[s?.students,studentsDraft]);
  useEffect(()=>{if(freshAirDraft!==null && Number(s?.manualFreshAir)===freshAirDraft)setFreshAirDraft(null);},[s?.manualFreshAir,freshAirDraft]);

  if(!s)return <div className="loading-screen">
    <div className="loading-mark"><Wind/></div>
    <b>AEROPULSE EDU</b>
    <span>{connectionError ? "เซิร์ฟเวอร์ยังไม่ตอบสนอง กำลังลองเชื่อมต่อใหม่อัตโนมัติ..." : "กำลังเชื่อมต่อระบบจำลอง..."}</span>
    {connectionError && <small style={{marginTop:8,opacity:.7}}>ตรวจสอบการตั้งค่า API และสถานะเซิร์ฟเวอร์</small>}
  </div>;

  const pmValue=Number(s.pmIndoor||0);
  const co2Value=Math.round(s.co2||0);
  const pmStatus=pmValue<=15?'ระดับฝุ่นต่ำ':pmValue<=35?'ระดับฝุ่นปานกลาง':'ระดับฝุ่นสูง';
  const co2Band=co2Value>=2000?'VERY_HIGH':co2Value>=1500?'HIGH':co2Value>=1000?'ELEVATED':'GOOD';
  const co2Message=co2Band==='VERY_HIGH'?'การระบายอากาศต่ำมาก ควรเพิ่มอากาศใหม่และตรวจสอบระบบระบายอากาศ':co2Band==='HIGH'?'การระบายอากาศค่อนข้างต่ำ อาจสัมพันธ์กับความง่วงและสมาธิลดลง':co2Band==='ELEVATED'?'เริ่มมีสัญญาณว่าอากาศใหม่ไม่เพียงพอ ควรเพิ่มการระบายอากาศ':'ระดับ CO₂ อยู่ในช่วงเฝ้าติดตามได้ ควรตรวจสอบต่อเนื่อง';

  return <main className="simulation-app thai-simulation">
    <div className="full-scene">
      <ClassroomScene machineEnabled={machineEnabled} fanRef={fanRef}/>
    </div>

    <header className="top-left-overlay">
      <div className="brand-mark"><Wind size={18}/></div>
      <div><b>AEROPULSE <span>EDU</span></b><small>ระบบจำลองคุณภาพอากาศในห้องเรียน</small></div>
      <div className={'connection-pill '+(connected?'':'disconnected')}><i/>{connected?'เชื่อมต่อแล้ว':'ออฟไลน์'}</div>
    </header>

    <div className="room-title-overlay">
      <div className="eyebrow">ห้องเรียนจำลอง</div>
      <h1>ห้องเรียน 301</h1>
      <p>ห้องเรียนตัวอย่าง · ข้อมูลจากการจำลอง</p>
    </div>

    {!panelOpen && (pendingCount>0 || calculationActive || modePending || controlError) && <div className="control-progress global-control-progress" role="status" aria-live="polite">{controlError ? <span>{controlError}</span> : <><LoaderCircle size={15} className="control-spinner"/><span>{modePending?"กำลังเปลี่ยนโหมดและคำนวณค่าใหม่...":calculationActive?"กำลังคำนวณผลลัพธ์จากค่าที่ปรับ...":"กำลังอัปเดตค่าจำลองและสถิติ..."}</span></>}</div>}

    <nav className="mode-switcher" aria-label="เลือกโหมดการจำลอง">
      <button disabled={modePending} className={!machineEnabled?'active':''} onClick={()=>changeMode(false)}>
        <span className="mode-number">1</span>
        <span><b>ไม่มีเครื่อง</b><small>สภาพอากาศพื้นฐาน</small></span>
      </button>
      <button disabled={modePending} className={machineEnabled?'active':''} onClick={()=>changeMode(true)}>
        <span className="mode-number">2</span>
        <span><b>มีเครื่อง AeroPulse</b><small>เปิดการทำงานของเครื่อง</small></span>
      </button>
    </nav>

    {panelOpen ? <aside className="floating-controls thai-controls" style={{transform:`translate(${panelPos.x}px, ${panelPos.y}px)`}}>
      <div className="float-head" onPointerDown={e=>{
        if(e.target.closest('button'))return;
        drag.current={startX:e.clientX,startY:e.clientY,x:panelPos.x,y:panelPos.y};
      }} title="ลากเพื่อย้ายแผงควบคุม">
        <div className="float-title">
          <div className="float-icon"><SlidersHorizontal size={15}/></div>
          <div><b>ตั้งค่าสภาพแวดล้อม</b><small>ลากแถบนี้เพื่อย้ายตำแหน่ง</small></div>
        </div>
        <div className="float-actions">
          <button title="ซ่อนแผงควบคุม" aria-label="ซ่อนแผงควบคุม" onClick={()=>setPanelOpen(false)}><X size={16}/></button>
        </div>
      </div>

      {(pendingCount>0 || calculationActive || modePending || controlError) && <div className={"control-progress "+(controlError?"has-error":"")} role="status" aria-live="polite">{controlError ? <><b>อัปเดตไม่สำเร็จ</b><span>{controlError}</span></> : <><LoaderCircle size={15} className="control-spinner"/><span>{modePending?"กำลังเปลี่ยนโหมดและคำนวณค่าใหม่...":"กำลังอัปเดตค่าจำลองและสถิติ..."}</span></>}</div>}
      <div className="float-body">
        <section className="float-section controls-section">
          <div className="section-label">ปรับสภาพแวดล้อม</div>
          <label className="range-label"><span>PM2.5 ภายนอก</span><b>{Math.round(pmOutdoorDraft ?? s.pmOutdoor)} µg/m³</b></label>
          <input aria-label="PM2.5 ภายนอก" type="range" min="0" max="250" step="1" value={pmOutdoorDraft ?? s.pmOutdoor} onChange={e=>{const value=Number(e.target.value);setPmOutdoorDraft(value);queueControl('pmOutdoor',value);}} onPointerUp={e=>flushControl('pmOutdoor',Number(e.currentTarget.value))} onKeyUp={e=>flushControl('pmOutdoor',Number(e.currentTarget.value))} onBlur={e=>{if(pmOutdoorDraft!==null)flushControl('pmOutdoor',Number(e.currentTarget.value));}}/>
          <label className="range-label"><span>จำนวนนักเรียน</span><b>{studentsDraft ?? s.students} คน</b></label>
          <input aria-label="จำนวนนักเรียน" type="range" min="0" max="30" step="1" value={studentsDraft ?? s.students} onChange={e=>{const value=Number(e.target.value);setStudentsDraft(value);queueControl('students',value);}} onPointerUp={e=>flushControl('students',Number(e.currentTarget.value))} onKeyUp={e=>flushControl('students',Number(e.currentTarget.value))} onBlur={e=>{if(studentsDraft!==null)flushControl('students',Number(e.currentTarget.value));}}/>
          <div className="range-ends"><span>0 คน</span><span>30 คน</span></div>
          <div className="section-label ventilation-heading">การระบายอากาศใหม่ (ตัวลด CO₂)</div>
          <div className="vent-mode-row">
            <button type="button" className={s.mode==='AUTO'?'selected':''} onClick={()=>{setFreshAirDraft(null);send({mode:'AUTO'});}}>อัตโนมัติ</button>
            <button type="button" className={s.mode==='MANUAL'?'selected':''} onClick={()=>{send({mode:'MANUAL'});}}>ปรับเอง</button>
          </div>
          <label className="range-label"><span>ปริมาณอากาศใหม่</span><b>{Math.round(s.freshAirPercent ?? 65)}%</b></label>
          <input aria-label="ปริมาณอากาศใหม่" type="range" min="0" max="100" step="1" value={freshAirDraft ?? (s.mode==='MANUAL'?s.manualFreshAir:s.freshAirPercent)} disabled={s.mode!=='MANUAL'} onChange={e=>setFreshAirDraft(Number(e.target.value))} onPointerUp={e=>{const value=Number(e.currentTarget.value);setFreshAirDraft(value);send({mode:'MANUAL',manualFreshAir:value});}} onKeyUp={e=>{const value=Number(e.currentTarget.value);setFreshAirDraft(value);send({mode:'MANUAL',manualFreshAir:value});}}/>
          <div className="range-ends"><span>อากาศใหม่น้อย</span><span>อากาศใหม่มาก</span></div>
        </section>

        <section className="float-section">
          <div className="section-label">คุณภาพอากาศภายในห้อง</div>
          <div className="thai-readings">
            <div className={"thai-reading pm-reading "+(statsPulse?"reading-updated":"")}>
              <small>PM2.5 ภายในห้อง</small>
              <strong>{pmValue.toFixed(1)} <em>µg/m³</em></strong>
              <span>{pmStatus}</span>
            </div>
            <div className={"thai-reading co2-reading "+(co2Band!=='GOOD'?'co2-'+co2Band.toLowerCase():'')}>
              <small>คาร์บอนไดออกไซด์ (CO₂)</small>
              <strong>{co2Value.toLocaleString('th-TH')} <em>ppm</em></strong>
              <span>{co2Message}</span>
              <span className="co2-footnote">เกณฑ์นี้ใช้บ่งชี้การระบายอากาศ ไม่ใช่เส้นแบ่งอันตรายหรือการวินิจฉัยผลการเรียน</span>
            </div>
          </div>
        </section>

        <section className="machine-state">
          <div className="machine-state-icon"><Wind size={17}/></div>
          <div><b>{machineEnabled?'เปิดเครื่อง AeroPulse':'ยังไม่เปิดเครื่อง AeroPulse'}</b><small>{machineEnabled?'กำลังจำลองการกรองฝุ่น PM2.5':'แสดงสภาพอากาศเมื่อไม่มีเครื่อง'}</small></div>
          <span className={machineEnabled?'state-dot on':'state-dot'}></span>
        </section>

        <div className="float-foot">ข้อมูลจำลอง · ไม่ใช่ค่าจากเซนเซอร์จริง · ผลลัพธ์จะค่อย ๆ เปลี่ยนตามแบบจำลอง</div>
      </div>
    </aside> : <button className="reopen-controls thai-reopen" onClick={()=>setPanelOpen(true)}>
      <SlidersHorizontal size={15}/> แสดงแผงควบคุม
    </button>}

    <div className="scene-credit">แบบจำลองห้องเรียน 3 มิติ · ค่าที่แสดงเป็นข้อมูลจำลอง</div>
  </main>;
}

createRoot(document.getElementById('root')).render(<App/>);
