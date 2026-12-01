import React,{useEffect,useState,useMemo} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas} from '@react-three/fiber';
import {OrbitControls,Grid,Html,Line} from '@react-three/drei';
import './style.css';
import Experience from './Experience';
import './experience.css';

function Node({x,label,color}){
 return <group position={[x,0,0]}>
 <mesh position={[0,.07,0]}><cylinderGeometry args={[.95,1.02,.14,48]}/><meshStandardMaterial color="#252f2b" metalness={.7} roughness={.32}/></mesh>
 <mesh position={[0,.16,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.85,.88,48]}/><meshBasicMaterial color={color}/></mesh>
 {[0,1,2].map(i=><group key={i} position={[0,.32+i*.36,0]}>
 <mesh><boxGeometry args={[1.25,.31,.91]}/><meshStandardMaterial color="#34423d" metalness={.7} roughness={.28}/></mesh>
 <mesh position={[0,0,.46]}><boxGeometry args={[1.14,.24,.025]}/><meshStandardMaterial color="#101a17" roughness={.55}/></mesh>
 {Array.from({length:7},(_,j)=><mesh key={j} position={[-.43+j*.075,0,.48]}><boxGeometry args={[.035,.12,.018]}/><meshStandardMaterial color="#64766b" metalness={.5}/></mesh>)}
 <mesh position={[.43,0,.48]}><sphereGeometry args={[.035,12,12]}/><meshBasicMaterial color={color}/></mesh>
 </group>)}
 <Html position={[0,1.65,0]} center><span className="node-label">{label}</span></Html></group>
}
function Packet({record,progress}){
 const ack=record.packet_type==='ACK', direction=ack?-1:1;
 const x=direction*(-3+6*Math.min(progress,record.dropped ? 0 : 1));
 return <mesh position={[x,.8,ack?-.25:.25]}><sphereGeometry args={[.12,20,20]}/><meshBasicMaterial color={record.dropped?'#ff637e':ack?'#ffbd70':'#4de4ff'}/></mesh>
}
function Scene({records,time,delay}){
 const active=records.filter(r=>r.time_ms<=time && time-r.time_ms<=Math.max(delay,1)).slice(-150);
 return <><ambientLight intensity={.45}/><directionalLight position={[-4,7,3]} intensity={2.4} color="#e8f5de"/><directionalLight position={[4,3,-5]} intensity={1.6} color="#8da9d1"/><pointLight position={[0,5,3]} intensity={45} color="#73bfff"/><Grid args={[20,20]} cellSize={.5} sectionSize={2} cellColor="#182b3e" sectionColor="#28465b" fadeDistance={22}/><Node x={-3.6} label="SENDER" color="#4de4ff"/><Node x={3.6} label="RECEIVER" color="#a995ff"/><Line points={[[-3,.8,.25],[3,.8,.25]]} color="#275a70"/><Line points={[[-3,.8,-.25],[3,.8,-.25]]} color="#705637"/>{[.65,1.05,1.45].map(r=><mesh key={r} rotation={[-Math.PI/2,0,0]} position={[0,.03,0]}><ringGeometry args={[r,r+.018,64]}/><meshBasicMaterial color="#31778b" transparent opacity={.6}/></mesh>)}{active.map((r,i)=><Packet key={i} record={r} progress={(time-r.time_ms)/Math.max(delay,1)}/>)}<OrbitControls enablePan={false} minDistance={5} maxDistance={18}/></>
}
const defaults={scenario:'baseline',packets:20,loss:.1,delay_ms:25,rto_ms:100,seed:7,signal_dbm:-65,queue_delay_ms:0,loss_mode:'shared',channel_model:'independent'};
function App(){
 const [config,setConfig]=useState(defaults),[result,setResult]=useState(null),[time,setTime]=useState(0),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState(1),[busy,setBusy]=useState(false),[error,setError]=useState(''),[delay,setDelay]=useState(25);
 const records=result?.channel_transmission_records??[], history=result?.window_history??[];
 const end=useMemo(()=>Math.max(history.reduce((m,r)=>Math.max(m,r[0]),1),records.reduce((m,r)=>Math.max(m,r.time_ms+(r.dropped?0:Math.max(delay,1))),1)),[result,delay]);
 useEffect(()=>{if(!playing)return;let last=performance.now(),id;function tick(now){const dt=now-last;last=now;setTime(t=>Math.min(end,t+dt*speed*.15));id=requestAnimationFrame(tick)}id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)},[playing,speed,end]);
 useEffect(()=>{if(time>=end)setPlaying(false)},[time,end]);
 async function run(e){e.preventDefault();setBusy(true);setPlaying(false);setError('');try{const response=await fetch('/api/simulate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(config)});if(!response.ok)throw Error('Simulation request failed: '+response.status);const data=await response.json();setResult(data);setDelay(config.delay_ms);setTime(0);setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){setError(e.message)}finally{setBusy(false)}}
 const field=(key,label,min,max,step=1)=><label>{label}<input type="number" min={min} max={max} step={step} value={config[key]} required onChange={e=>setConfig(c=>({...c,[key]:e.target.valueAsNumber}))}/></label>;
 const select=(key,label,options)=><label>{label}<select value={config[key]} onChange={e=>setConfig(c=>({...c,[key]:e.target.value}))}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>;
 const visible=history.filter(r=>r[0]<=time), ymax=history.reduce((m,r)=>Math.max(m,r[1]),1);
 return <><main><section className="intro"><div className="eyebrow">CONTROL / OBSERVE / COMPARE</div><h1>Run the experiment.</h1><p>Explore wireless TCP behavior through interactive, event-driven network visualization.</p></section><div className="layout"><form onSubmit={run} className="panel controls"><div className="section-index">01 / INPUT</div><h2>Configuration</h2>{select('scenario','Recovery policy',[['baseline','NewReno baseline'],['adaptive_wireless','Adaptive wireless'],['adaptive_congestion','Adaptive congestion']])}{select('channel_model','Channel model',[['independent','Independent loss'],['burst','Burst loss']])}{field('packets','DATA packets',1,500)}{field('loss','Loss probability',0,1,.01)}{field('delay_ms','One-way delay (ms)',0,10000)}{field('rto_ms','Timeout (ms)',1,60000)}{field('seed','Random seed',0,2147483647)}{field('signal_dbm','Signal (dBm)',-150,0)}{field('queue_delay_ms','Queue delay (ms)',0,10000)}<button disabled={busy}>{busy?'Running…':'Run simulation ↗'}</button>{error&&<p role="alert">{error}</p>}</form><section className="workspace"><div className="panel"><div className="panelhead"><div><div className="section-index">02 / OBSERVE</div><h2>Network topology</h2></div><span className="tag">{result?'RECORDED TRACE':'READY'}</span></div><div className="scene"><Canvas frameloop="demand" camera={{position:[8,5,9],fov:45}} dpr={[1,1.5]} fallback={<p>WebGL is unavailable. Use the event log below.</p>}><Scene records={records} time={time} delay={delay}/></Canvas></div><div className="legend">● DATA <span>● ACK</span><b>● LOSS</b></div><div className="playback"><button disabled={!result} onClick={()=>{if(time>=end)setTime(0);setPlaying(!playing)}}>{playing?'Pause':'Play'}</button><input aria-label="Simulation timeline" type="range" min="0" max={end} step=".1" value={time} onChange={e=>{setPlaying(false);setTime(+e.target.value)}}/><output>{time.toFixed(1)} ms</output><select aria-label="Playback speed" value={speed} onChange={e=>setSpeed(+e.target.value)}>{[.5,1,2,4].map(v=><option key={v}>{v}</option>)}</select></div></div><div className="metrics">{[['Delivered (final)',result?.packets_delivered],['Goodput Mbps (final)',result?.goodput_mbps?.toFixed(3)],['Retransmissions (final)',result?.retransmissions],['Timeouts (final)',result?.timeouts]].map(([l,v])=><div className="panel metric" key={l}><small>{l}</small><strong>{v??'—'}</strong></div>)}</div><div className="panel chart"><div className="section-index">03 / ANALYZE</div><h2>Congestion window</h2><svg viewBox="0 0 600 150" role="img" aria-label="Congestion window over simulation time"><path d="M 30 10 V 130 H 590" stroke="#34465a" fill="none"/><polyline points={visible.map(r=>[30+r[0]/end*560,130-r[1]/ymax*115].join(',')).join(' ')} fill="none" stroke="#4de4ff" strokeWidth="2"/></svg><small>Current cwnd: {visible.at(-1)?.[1]?.toFixed(2)??'—'} packets</small></div><div className="panel log"><div className="section-index">04 / INSPECT</div><h2>Transmission log</h2>{records.filter(r=>r.time_ms<=time).slice(-20).reverse().map((r,i)=><div key={i}>{r.time_ms.toFixed(2)} ms · {r.packet_type} #{r.sequence_number} · attempt {r.attempt_number} · {r.dropped?'DROPPED':'SENT'}</div>)}{!result&&<p>Run a simulation to inspect recorded events.</p>}</div>{result?.error&&<p role="alert">{result.error}</p>}</section></div></main></>
}
createRoot(document.getElementById('root')).render(<Experience><App/></Experience>);
