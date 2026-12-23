import React,{useEffect,useMemo,useState}from'react';
import{createRoot}from'react-dom/client';
import{io}from'socket.io-client';
import{Wind,Activity,Building2,RefreshCw,Wifi,AlertTriangle,CheckCircle2,ChevronRight}from'lucide-react';
import'./style.css';

const API=import.meta.env.VITE_API_URL||(import.meta.env.DEV?'http://localhost:3001':'https://aerores.onrender.com');
function App(){
 const[s,setS]=useState(null),[connected,setConnected]=useState(false),[error,setError]=useState(''),[tab,setTab]=useState('overview');
 useEffect(()=>{const socket=io(API,{reconnection:true,reconnectionAttempts:Infinity,reconnectionDelay:1000,reconnectionDelayMax:10000,timeout:20000});socket.on('connect',()=>{setConnected(true);setError('')});socket.on('disconnect',()=>setConnected(false));socket.on('connect_error',e=>{setConnected(false);setError(e?.message||'เชื่อมต่อไม่สำเร็จ')});socket.on('telemetry',setS);return()=>socket.disconnect()},[]);
 if(!s)return <div className="loading"><div className="loadingmark"><Wind/></div><h2>กำลังเชื่อมต่อห้องเรียนจำลอง</h2><p>กำลังรอข้อมูลจากระบบ</p>{error&&<small>ระบบจะลองเชื่อมต่อใหม่โดยอัตโนมัติ</small>}</div>;
 const co2=Math.round(s.co2||0),pm=Number(s.pmIndoor||0),temp=Number(s.temp||0),fresh=Math.round(s.freshAirPercent||0);
 const level=co2>=2000?'very-high':co2>=1500?'high':co2>=1000?'elevated':'good';
 const levelText={good:'ปกติ',elevated:'เริ่มสูง',high:'สูง — ควรเพิ่มการระบายอากาศ','very-high':'สูงมาก — ควรดำเนินการทันที'}[level];
 const advice={good:'ระดับ CO₂ อยู่ในช่วงเฝ้าติดตามได้ ควรรักษาการระบายอากาศให้ต่อเนื่อง.',elevated:'การระบายอากาศอาจไม่เพียงพอ ลองเพิ่มสัดส่วนอากาศใหม่.',high:'อากาศใหม่อาจไม่เพียงพอ ควรเพิ่มการระบายอากาศและติดตามค่าอีกครั้ง.','very-high':'ควรเพิ่มการระบายอากาศทันที และตรวจสอบระบบจ่ายอากาศใหม่.'}[level];
 const rooms=[{id:'301',name:'ห้องเรียนจำลอง',co2,pm,fan:Math.round(s.fan||0),status:s.status||'NORMAL'},{id:'302',name:'ห้องคณิตศาสตร์',co2:1240,pm:12.4,fan:82,status:'WARNING'},{id:'303',name:'ห้องภาษาอังกฤษ',co2:760,pm:6.2,fan:43,status:'NORMAL'},{id:'304',name:'ห้องคอมพิวเตอร์',co2:1580,pm:18.1,fan:100,status:'ALERT'},{id:'305',name:'ห้องประวัติศาสตร์',co2:690,pm:7.1,fan:38,status:'NORMAL'},{id:'306',name:'ห้องปฏิบัติการฟิสิกส์',co2:890,pm:9.3,fan:56,status:'NORMAL'}];
 return <div className="app">
  <aside className="sidebar"><div className="brand"><div className="brandicon"><Wind/></div><div><b>AEROPULSE EDU</b><small>ระบบติดตามคุณภาพอากาศ</small></div></div>
   <div className="school"><div className="schoolmark">A</div><div><b>โรงเรียนสาธิต</b><small>กรุงเทพมหานคร</small></div><ChevronRight size={15}/></div>
   <div className="navlabel">เมนูหลัก</div><nav>
    <button className={tab==='overview'?'selected':''} onClick={()=>setTab('overview')}><Activity size={17}/>ห้องเรียนจำลอง</button>
    <button className={tab==='rooms'?'selected':''} onClick={()=>setTab('rooms')}><Building2 size={17}/>ข้อมูลห้องเรียน<span>6</span></button>
   </nav>
   <div className="sidebarbottom"><div className="network"><span className="green-dot"/><div><b>สถานะระบบ</b><small>{connected?'เชื่อมต่อแล้ว · ข้อมูลสด':'กำลังเชื่อมต่อใหม่'}</small></div></div>
    <div className="profile"><div className="avatar">ผู้ดูแล</div><div><b>ผู้ดูแลระบบ</b><small>บัญชีทดลอง</small></div></div>
   </div>
  </aside>
  <main className="main"><header><div><div className="crumb">ระบบติดตามอากาศ <span>/</span> {tab==='overview'?'ห้องเรียนจำลอง':'ข้อมูลห้องเรียน'}</div><h1>{tab==='overview'?'ห้องเรียนจำลอง':'ข้อมูลห้องเรียนทั้งหมด'}</h1></div><div className="header-actions"><div className="connection"><span className="green-dot"/>{connected?'เชื่อมต่อแบบเรียลไทม์':'ออฟไลน์'}</div><div className="avatar">ผู้ดูแล</div></div></header>
  {tab==='overview'?<div className="simulation">
   <section className="room-banner"><div className="room-title"><div className="room-icon"><Building2/></div><div><span>ห้อง 301</span><h2>ห้องเรียนจำลอง</h2><p>ค่าคุณภาพอากาศอัปเดตอัตโนมัติ</p></div></div><div className={'room-status '+level}><i/>{levelText}</div></section>
   <section className="metrics">
    <Metric title="คาร์บอนไดออกไซด์ (CO₂)" value={co2.toLocaleString('th-TH')} unit="ppm" status={levelText} tone={level}/>
    <Metric title="ฝุ่นละออง PM2.5" value={pm.toFixed(1)} unit="µg/m³" status={pm>25?'ควรเฝ้าระวัง':'อยู่ในเกณฑ์ติดตาม'} tone={pm>25?'elevated':'good'}/>
    <Metric title="อุณหภูมิ" value={temp.toFixed(1)} unit="°C" status="อุณหภูมิภายในห้อง" tone="neutral"/>
    <Metric title="อากาศใหม่" value={fresh.toString()} unit="%" status={s.mode==='AUTO'?'ควบคุมอัตโนมัติ':s.mode==='MANUAL'?'ควบคุมด้วยตนเอง':'ตั้งเวลาระบายอากาศ'} tone="neutral"/>
   </section>
   <section className="card graph-card"><div className="cardhead"><div><h3>กราฟระดับ CO₂ ภายในห้อง</h3><p>ติดตามการเปลี่ยนแปลงแบบเรียลไทม์ · หน่วย ppm</p></div><div className="live"><span/>ข้อมูลสด</div></div><CO2Chart history={s.history||[]} current={co2}/><div className="graph-legend"><span><i className="legend-line"/>ค่า CO₂</span><span><i className="legend-dash"/>1,000 ppm เริ่มเฝ้าระวัง</span><span><i className="legend-warn"/>1,500 ppm ควรเพิ่มอากาศใหม่</span></div></section>
   <section className={'advisory '+level}><div className="advisory-icon">{level==='good'?<CheckCircle2/>:<AlertTriangle/>}</div><div><b>{levelText}</b><p>{advice}</p><small>หมายเหตุ: ค่า CO₂ ใช้เป็นตัวบ่งชี้การระบายอากาศ ไม่ใช่การวินิจฉัยผลต่อความสามารถในการเรียนโดยตรง</small></div></section>
   <section className="system-row"><div className="system-icon"><Wind/></div><div><b>ระบบระบายอากาศ</b><small>{s.mode==='AUTO'?'โหมดอัตโนมัติ':s.mode==='MANUAL'?'โหมดควบคุมด้วยตนเอง':'โหมดตั้งเวลา'} · อากาศใหม่ {fresh}% · {s.reason||'กำลังทำงาน'}</small></div><div className="system-live"><span className="green-dot"/>ทำงาน</div></section>
   <div className="footnote">ข้อมูลทั้งหมดเป็นค่าจำลองเพื่อการเรียนรู้ ไม่ใช่ข้อมูลจากเซนเซอร์จริง</div>
  </div>:<section className="card rooms-page"><div className="cardhead"><div><h3>สถานะคุณภาพอากาศรายห้อง</h3><p>ห้องเรียนจำลองและข้อมูลตัวอย่าง</p></div><span className="live"><span/>อัปเดตสด</span></div><div className="room-grid">{rooms.map(r=><div className="room-tile"><div className="tile-top"><div className="room-icon"><Building2/></div><Status value={r.status}/></div><h3>ห้อง {r.id}</h3><p>{r.name}</p><div className="tile-values"><div><small>CO₂</small><b>{Math.round(r.co2).toLocaleString('th-TH')} ppm</b></div><div><small>PM2.5</small><b>{r.pm.toFixed(1)} µg/m³</b></div><div><small>พัดลม</small><b>{r.fan}%</b></div></div></div>)}</div><p className="footnote">ห้อง 301 ใช้ข้อมูลจำลองแบบเรียลไทม์ ห้องอื่นเป็นข้อมูลตัวอย่างสำหรับการสาธิต</p></section>}
  <footer>AEROPULSE EDU <span>ระบบจำลองเพื่อการเรียนรู้</span></footer></main>
 </div>
}
function Metric({title,value,unit,status,tone}){return <div className="metric"><small>{title}</small><div className="metric-value">{value}<i>{unit}</i></div><span className={'metric-status '+tone}>{status}</span></div>}
function Status({value}){const labels={NORMAL:'ปกติ',ELEVATED:'เริ่มสูง',WARNING:'เฝ้าระวัง',ALERT:'เร่งด่วน'};return <span className={'status '+value.toLowerCase()}>{labels[value]||value}</span>}
function CO2Chart({history,current}){const data=history.slice(-48).map(x=>Number(x.co2)).filter(Number.isFinite);if(data.length<2)data.push(current);if(data.length<2)data.unshift(current);const max=2500,min=0,left=70,right=970,top=22,bottom=260;const y=v=>bottom-(Math.max(min,Math.min(max,v))-min)/(max-min)*(bottom-top);const x=i=>left+i/(Math.max(1,data.length-1))*(right-left);const path=data.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ');const ticks=[0,500,1000,1500,2000,2500];return <div className="chart-scroll"><svg className="co2-chart" viewBox="0 0 1000 300" role="img" aria-label="กราฟแสดงระดับคาร์บอนไดออกไซด์ตามเวลา"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#279b73" stopOpacity=".2"/><stop offset="100%" stopColor="#279b73" stopOpacity="0"/></linearGradient></defs>{ticks.map(t=><g><line x1={left} y1={y(t)} x2={right} y2={y(t)} stroke={t===0?'#cfdad3':'#e8efeb'} strokeWidth="1"/><text x="57" y={y(t)+4} textAnchor="end" className="axis-label">{t.toLocaleString('en-US')}</text></g>)}<line x1={left} y1={y(1000)} x2={right} y2={y(1000)} stroke="#d6a342" strokeDasharray="7 6" strokeWidth="1.5"/><line x1={left} y1={y(1500)} x2={right} y2={y(1500)} stroke="#d87952" strokeDasharray="7 6" strokeWidth="1.5"/><path d={path+' L'+right+','+bottom+' L'+left+','+bottom+' Z'} fill="url(#area)"/><path d={path} fill="none" stroke="#218e68" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/><circle cx={x(data.length-1)} cy={y(data[data.length-1])} r="5.5" fill="#218e68" stroke="white" strokeWidth="2.5"/><text x={left} y="288" className="axis-label">ก่อนหน้า</text><text x={right} y="288" textAnchor="end" className="axis-label">ล่าสุด</text><text x={right-8} y={y(1000)-7} textAnchor="end" className="threshold-label amber">1,000 ppm</text><text x={right-8} y={y(1500)-7} textAnchor="end" className="threshold-label orange">1,500 ppm</text></svg></div>}
createRoot(document.getElementById('root')).render(<App/>);
