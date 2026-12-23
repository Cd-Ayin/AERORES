import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';

const allowedOrigins = new Set([
  ...(process.env.ALLOWED_ORIGINS || '').split(',').map(v => v.trim()).filter(Boolean),
  'https://aerores-classroom.onrender.com',
  'https://aerores-dashboard.onrender.com',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174'
]);
const corsOptions = { origin: (origin, callback) => { if (!origin || allowedOrigins.has('*') || allowedOrigins.has(origin)) return callback(null, true); callback(new Error('Origin not allowed by AeroPulse API')); } };
const app = express(); app.use(cors(corsOptions)); app.use(express.json());
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: corsOptions });
const clamp = (v,min,max)=>Math.max(min,Math.min(max,v));
const initial = () => ({
  running:true, mode:'AUTO', scenario:'normal', machineEnabled:false, students:25, teacher:true, activity:'lecture',
  co2:690, outdoorCo2:425, pmOutdoor:28, pmIndoor:20.16, temp:25.2, humidity:56,
  fan:42, rpm:620, airflow:1040, freshAirPercent:65, manualFreshAir:65, pressure:38, filterLife:94, energy:0.18,
  predictedCo2:760, occupancyEstimate:26, dco2:0, status:'NORMAL', reason:'Maintaining baseline fresh-air delivery',
  timestamp:Date.now(), history:[], setpoint:1000, manualFan:45
});
let state = initial();
let last = Date.now();
let lastBroadcast = 0;
function tick(){
  const now=Date.now(), dt=clamp((now-last)/1000,0.1,2); last=now;
  if(state.running){
    const people=state.students+(state.teacher?1:0);
    const generation=people*(state.activity==='group'?0.0052:state.activity==='exam'?0.0042:0.0046); // ppm*m3/s equivalent after room normalization below
    const outdoor=state.outdoorCo2;
    const filterFactor=clamp(state.filterLife/100,0.55,1);
    const targetFan=state.mode==='MANUAL'?state.manualFan:state.mode==='SCHEDULE'?(state.activity==='break'?95:state.activity==='lecture'?52:70):null;
    const rise=state.co2;
    // Fresh-air exchange is the control that removes CO2; the particle filter does not.
    if(state.mode==='AUTO'){
      const desiredFreshAir=clamp(70+(state.co2-800)/10+(people-20)*0.6,55,100);
      state.freshAirPercent=clamp(state.freshAirPercent+(desiredFreshAir-state.freshAirPercent)*0.16,0,100);
    } else if(state.mode==='MANUAL') state.freshAirPercent=state.manualFreshAir;
    else state.freshAirPercent=state.activity==='break'?100:state.activity==='lecture'?72:85;
    state.airflow=state.freshAirPercent*16;
    // Accelerated demo clock: show occupancy and ventilation effects within a classroom session.
    // This is an educational simulation, not a real-time calibrated indoor-air model.
    const co2Dt=dt*10;
    const rate=(generation*1000/168) - ((state.airflow/3600)/168)*(state.co2-outdoor)*0.9;
    state.co2=clamp(state.co2+rate*co2Dt, outdoor, 5000);
    state.dco2=(state.co2-rise)/dt*60;
    state.occupancyEstimate=clamp(Math.round(Math.max(0,state.dco2)/8),0,31);
    state.predictedCo2=clamp(state.co2+state.dco2*5/60, outdoor,5000);
    if(state.mode==='AUTO'){
      let desired=35 + clamp((state.predictedCo2-750)/10,0,55);
      if(state.pmOutdoor>100) desired=Math.min(desired,65);
      if(state.activity==='break') desired=Math.max(desired,75);
      state.fan=clamp(state.fan+(desired-state.fan)*0.12,20,100);
      state.reason=state.predictedCo2>state.setpoint?'Forecast rising CO₂ — increasing fresh-air delivery':state.pmOutdoor>75?'Outdoor particle load elevated — limiting intake while filtering':'Maintaining ventilation against current occupancy';
    } else state.fan=clamp(targetFan,0,100);
    // Keep fresh-air airflow independent from the particle-filter fan.
    state.rpm=Math.round(350+state.fan*23);
    state.pressure=Math.round(22+(100-state.filterLife)*1.25+state.fan*0.22);
    // Teaching-demo assumption: the machine reduces the simulated indoor PM2.5 target.
    // CO2 remains driven by occupancy and ventilation; the purifier does not remove CO2.
    const indoorPmTarget=state.pmOutdoor*(state.machineEnabled?0.18:0.72);
    const pmResponse=1-Math.exp(-dt/3.5);
    state.pmIndoor=clamp(state.pmIndoor+(indoorPmTarget-state.pmIndoor)*pmResponse,0,300);
    state.temp=clamp(state.temp+(25.5-state.temp)*0.006*dt+((30-state.temp)*(state.airflow/3600/168)*0.02*dt),18,38);
    state.humidity=clamp(state.humidity+(56-state.humidity)*0.004*dt,25,85);
    state.energy+=(0.025+Math.pow(state.fan/100,2)*0.16)*dt/3600;
    state.filterLife=clamp(state.filterLife-(state.pmOutdoor/1000)*(state.airflow/3600)*dt/180,5,100);
    state.status=state.co2>=2000?'ALERT':state.co2>=1500?'WARNING':state.co2>=1000?'ELEVATED':'NORMAL';
  }
  state.timestamp=now;
  if(Math.floor(now/1000)!==Math.floor((now-dt*1000)/1000)){
    state.history.push({t:now,co2:Math.round(state.co2),pm:Math.round(state.pmIndoor*10)/10,fan:Math.round(state.fan)});
    if(state.history.length>120) state.history.shift();
  }
  if(now-lastBroadcast>=500){lastBroadcast=now;io.emit('telemetry',state);}
}
setInterval(tick,250);
app.get('/api/health',(_,res)=>res.json({ok:true,service:'AeroPulse simulation server',clients:io.engine.clientsCount}));
app.get('/api/state',(_,res)=>res.json(state));
app.post('/api/control',(req,res)=>{
  const b=req.body||{};
  if(['AUTO','MANUAL','SCHEDULE'].includes(b.mode)) state.mode=b.mode;
  if(typeof b.machineEnabled==='boolean') state.machineEnabled=b.machineEnabled;
  if(Number.isFinite(b.students)) state.students=clamp(Math.round(b.students),0,30);
  if(typeof b.teacher==='boolean') state.teacher=b.teacher;
  if(['lecture','group','exam','break'].includes(b.activity)) state.activity=b.activity;
  if(Number.isFinite(b.manualFan)) state.manualFan=clamp(b.manualFan,0,100);
  if(Number.isFinite(b.manualFreshAir)) state.manualFreshAir=clamp(b.manualFreshAir,0,100);
  if(Number.isFinite(b.pmOutdoor)) state.pmOutdoor=clamp(b.pmOutdoor,0,300);
  if(b.scenario==='smog'){state.pmOutdoor=165;state.scenario='smog';}
  if(b.scenario==='normal'){state.pmOutdoor=28;state.scenario='normal';}
  if(b.scenario==='break'){state.students=0;state.activity='break';state.scenario='break';}
  if(b.scenario==='full'){state.students=30;state.teacher=true;state.activity='lecture';state.scenario='full';}
  if(b.scenario==='dirty-filter'){state.filterLife=35;state.scenario='dirty-filter';}
  if(b.action==='reset'){state=initial();last=Date.now();}
  if(b.running!==undefined) state.running=!!b.running;
  io.emit('telemetry',state); res.json(state);
});
io.on('connection',socket=>{socket.emit('telemetry',state);});
const PORT=process.env.PORT || 3001; httpServer.listen(PORT,'0.0.0.0',()=>console.log(`AeroPulse simulation server on :${PORT}`));
