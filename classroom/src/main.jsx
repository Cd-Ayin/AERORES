import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, Html } from '@react-three/drei';
import { io } from 'socket.io-client';
import { Activity, Wind, SlidersHorizontal, Play, Pause, RotateCcw, ChevronDown, ChevronUp, X, Monitor, Cloud, Settings2, Users, Thermometer, Droplets, Fan, Eye, Layers, Move, Maximize2 } from 'lucide-react';
import './style.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';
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

function AeroPulse({ position, fan, cutaway, onSelect }) {
  const rotor = useRef();
  useFrame((_,dt)=>{ if(rotor.current) rotor.current.rotation.z -= dt*(1+fan/16); });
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
    <Html position={[0,.79,.02]} center distanceFactor={9} style={{pointerEvents:'none'}}><div className="unit-tag">AEROPULSE EDU</div></Html>
  </group>;
}

function AirParticles({ fan, visible }) {
  const refs = useRef([]);
  const count = 42;
  useFrame((state, dt) => {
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

function ClassroomScene({ telemetry, view, cutaway, onUnit }) {
  const deskPositions = useMemo(() => Array.from({ length: 20 }, (_, i) => ({
    x: -2.35 + (i % 5) * 1.12,
    z: -.75 + Math.floor(i / 5) * 1.05
  })), []);
  const fan = telemetry?.fan ?? 40;
  return <Canvas shadows dpr={[1, 1.5]} orthographic camera={{ position: [10, 10, 12], zoom: 65, near: .1, far: 100 }} gl={{ antialias: true, alpha: false }}>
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
        <AeroPulse position={[-3.86,1.7,-.75]} fan={fan} cutaway={cutaway} onSelect={onUnit}/>
        <AirParticles fan={fan} visible={view==='air'||view==='room'}/>
        {view==='air'&&<Html position={[0,2.75,0]} center><div className="scene-hint">FRESH AIRFLOW · SPEED RESPONDS TO FAN OUTPUT</div></Html>}
        {view==='unit'&&<Html position={[-3.1,2.75,-.6]} center><div className="scene-hint">AEROPULSE FILTER AND FAN INSPECTION</div></Html>}
      </group>
      <ContactShadows position={[0,-.105,0]} opacity={.2} scale={14} blur={2.5} far={5}/>
    </Suspense>
    <OrbitControls makeDefault target={[0,1,0]} enableRotate={false} enablePan={true} minZoom={45} maxZoom={85}/>
  </Canvas>;
}

function Metric({ icon:Icon, label, value, unit, warning }) { return <div className="float-metric"><div className="metric-icon"><Icon size={14}/></div><div><small>{label}</small><strong className={warning?'warning':''}>{value}<em>{unit}</em></strong></div></div>; }

function App(){
  const [s,setS]=useState(null),[connected,setConnected]=useState(false),[view,setView]=useState('room'),[cut,setCut]=useState(false),[panelOpen,setPanelOpen]=useState(true),[panelMin,setPanelMin]=useState(false),[panelPos,setPanelPos]=useState({x:0,y:0});
  const drag=useRef(null);
  useEffect(()=>{const socket=io(API);socket.on('connect',()=>setConnected(true));socket.on('disconnect',()=>setConnected(false));socket.on('telemetry',setS);return()=>socket.disconnect()},[]);
  useEffect(()=>{const move=e=>{if(!drag.current)return;setPanelPos({x:drag.current.x+e.clientX-drag.current.startX,y:drag.current.y+e.clientY-drag.current.startY})};const up=()=>{drag.current=null};window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);return()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up)}},[]);
  const send=async body=>{try{await fetch(API+'/api/control',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}catch(e){console.error('Control update failed',e)}};
  if(!s)return <div className="loading-screen"><div className="loading-mark"><Wind/></div><b>AEROPULSE EDU</b><span>CONNECTING TO CLASSROOM SIMULATION…</span></div>;
  return <main className="simulation-app">
    <div className="full-scene"><ClassroomScene telemetry={s} view={view} cutaway={cut} onUnit={()=>setCut(v=>!v)}/></div>
    <header className="top-left-overlay"><div className="brand-mark"><Wind size={18}/></div><div><b>AEROPULSE <span>EDU</span></b><small>CLASSROOM SIMULATION</small></div><div className={'connection-pill '+(connected?'':'disconnected')}><i/>{connected?'CONNECTED':'OFFLINE'}</div></header>
    <div className="room-title-overlay"><div className="eyebrow">DIGITAL TWIN</div><h1>Classroom 301</h1><p>8 × 7 × 3 m · 168 m³</p></div>
    <nav className="view-switcher"><button className={view==='room'?'active':''} onClick={()=>setView('room')}><Eye size={14}/> ROOM</button><button className={view==='air'?'active':''} onClick={()=>setView('air')}><Wind size={14}/> AIRFLOW</button><button className={view==='unit'?'active':''} onClick={()=>{setView('unit');setCut(true)}}><Layers size={14}/> UNIT</button></nav>
    <div className="bottom-status minimal-status"><div><span className="status-led"/> {s.running?'RUNNING':'PAUSED'} <small>· {s.mode}</small></div><a href="http://localhost:5174" target="_blank" rel="noreferrer"><Monitor size={14}/> DASHBOARD ↗</a></div>
    {panelOpen ? <aside className={'floating-controls minimal-controls '+(panelMin?'minimized':'')} style={{transform:`translate(${panelPos.x}px, ${panelPos.y}px)`}}>
      <div className="float-head" onPointerDown={e=>{if(e.target.closest('button'))return;drag.current={startX:e.clientX,startY:e.clientY,x:panelPos.x,y:panelPos.y}}} title="Drag to move controls"><div className="float-title"><div className="float-icon"><SlidersHorizontal size={15}/></div><div><b>ROOM CONTROLS</b><small><Move size={9}/> MOVE PANEL</small></div></div><div className="float-actions"><button title={panelMin?'Expand':'Minimize'} onClick={()=>setPanelMin(v=>!v)}>{panelMin?<ChevronDown size={16}/>:<ChevronUp size={16}/>}</button><button title="Hide controls" onClick={()=>setPanelOpen(false)}><X size={16}/></button></div></div>
      {!panelMin&&<div className="float-body">
        <div className="float-section"><div className="section-label">ESSENTIAL READINGS <span className="live-text">● {connected?'LIVE':'LOCAL'}</span></div><div className="float-metrics"><Metric icon={Activity} label="CO₂" value={Math.round(s.co2).toLocaleString()} unit="ppm" warning={s.co2>1000}/><Metric icon={Cloud} label="PM2.5" value={s.pmIndoor.toFixed(1)} unit="µg/m³"/><Metric icon={Fan} label="FAN" value={Math.round(s.fan)} unit="%"/><Metric icon={Users} label="OCCUPANCY" value={s.activity==='break'?0:s.students+(s.teacher?1:0)} unit="people"/></div></div>
        <div className="float-section"><div className="section-label">AIR DELIVERY</div><div className="fan-line"><div className="fan-symbol"><Fan size={19}/></div><div><b>{Math.round(s.airflow)} <small>m³/h</small></b><small>ESTIMATED FRESH AIRFLOW</small></div></div><div className="thin-track"><i style={{width:s.fan+'%'}}/></div><div className="mini-stat"><span>Filter life estimate</span><b>{Math.round(s.filterLife)}%</b></div><button className="inspect-button" onClick={()=>{setCut(v=>!v);setView('unit')}}><Layers size={13}/>{cut?'CLOSE INSPECTION':'INSPECT AEROPULSE UNIT'}</button></div>
        <div className="float-section controls-section"><div className="section-label">SIMULATION INPUTS</div><label className="range-label"><span><Users size={13}/> STUDENTS</span><b>{s.students} / 30</b></label><input type="range" min="0" max="30" value={s.students} onChange={e=>send({students:+e.target.value})}/><label className="range-label"><span>OUTDOOR PM2.5</span><b>{Math.round(s.pmOutdoor)} µg/m³</b></label><input type="range" min="0" max="250" value={s.pmOutdoor} onChange={e=>send({pmOutdoor:+e.target.value})}/><label className="range-label"><span>CONTROL MODE</span></label><div className="mode-buttons">{['AUTO','MANUAL','SCHEDULE'].map(m=><button key={m} className={s.mode===m?'selected':''} onClick={()=>send({mode:m})}>{m}</button>)}</div>{s.mode==='MANUAL'&&<><label className="range-label"><span>FAN OUTPUT</span><b>{s.manualFan}%</b></label><input type="range" min="0" max="100" value={s.manualFan} onChange={e=>send({manualFan:+e.target.value})}/></>}<div className="scenario-buttons"><button onClick={()=>send({scenario:'full'})}>FULL CLASS</button><button onClick={()=>send({scenario:'smog'})}>SMOG</button><button onClick={()=>send({scenario:'break'})}>BREAK</button><button onClick={()=>send({scenario:'dirty-filter'})}>DIRTY FILTER</button></div><div className="control-actions"><button onClick={()=>send({running:!s.running})}>{s.running?<Pause size={14}/>:<Play size={14}/>} {s.running?'PAUSE':'RESUME'}</button><button onClick={()=>send({action:'reset'})}><RotateCcw size={14}/> RESET</button></div></div>
        <div className="float-foot">SIMULATED DATA · NOT PHYSICAL HARDWARE</div>
      </div>}
    </aside> : <button className="reopen-controls" onClick={()=>setPanelOpen(true)}><SlidersHorizontal size={15}/> CONTROLS</button>}
    <div className="scene-credit">CONCEPTUAL DIGITAL TWIN · SIMULATED VALUES</div>
  </main>;
}

createRoot(document.getElementById('root')).render(<App/>);
