import { useEffect, useState } from "react";

const readStore = (key, fallback) => {
  try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; }
};
const todayKey = () => new Date().toLocaleDateString("en-CA");
const goals = [
  { id:"lesson", title:"Voltooi 1 typeles", target:1, unit:"les" },
  { id:"practice", title:"Doe 2 oefenpogingen", target:2, unit:"pogingen" },
  { id:"accuracy", title:"Behaal minstens 90% nauwkeurigheid", target:90, unit:"%" }
];
const awards = [
  { id:"first", icon:"🌱", title:"Eerste stap", desc:"Voltooi je eerste typeles.", test:s=>s.completed.length>=1 },
  { id:"five", icon:"🔥", title:"Doorzetter", desc:"Voltooi 5 typelessen.", test:s=>s.completed.length>=5 },
  { id:"ten", icon:"🏅", title:"Type-enthousiast", desc:"Voltooi 10 typelessen.", test:s=>s.completed.length>=10 },
  { id:"speed", icon:"⚡", title:"Snelheidsmaker", desc:"Bereik 30 WPM.", test:s=>s.bestWpm>=30 },
  { id:"precise", icon:"🎯", title:"Precisie", desc:"Bereik 95% nauwkeurigheid.", test:s=>s.bestAccuracy>=95 },
  { id:"marathon", icon:"🏆", title:"Trainingskampioen", desc:"Voltooi 25 typelessen.", test:s=>s.completed.length>=25 }
];

export default function AcademyPro({ stats, lessons, user, onStartLesson }) {
  const storageKey = "tac-pro-" + (user?.id || "guest");
  const [tab,setTab] = useState("overzicht");
  const [records,setRecords] = useState(()=>readStore(storageKey,{ errors:{}, bests:[], daily:{date:todayKey(),attempts:0,lessons:0,accuracy:0}, claimed:[] }));
  const [showCertificate,setShowCertificate] = useState(false);
  useEffect(()=>{ localStorage.setItem(storageKey,JSON.stringify(records)); },[records,storageKey]);
  useEffect(()=>{ if(records.daily.date!==todayKey()) setRecords(r=>({...r,daily:{date:todayKey(),attempts:0,lessons:0}})); },[records.daily.date]);
  const xp = stats.completed.length*100 + stats.attempts*20 + stats.games*15 + Math.floor(stats.words/10);
  const level = Math.floor(xp/250)+1;
  const levelStart=(level-1)*250;
  const levelProgress=Math.min(100,Math.round((xp-levelStart)/250*100));
  const unlocked=awards.filter(a=>a.test(stats));
  const nextAward=awards.find(a=>!a.test(stats));
  const errorRows=Object.entries(records.errors).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const dailyProgress=(id)=>id==="lesson"?Math.min(goals[0].target,records.daily.lessons):id==="practice"?Math.min(goals[1].target,records.daily.attempts):Math.min(90,stats.bestAccuracy);
  const certificateReady=stats.completed.length>=20 && stats.bestWpm>=30 && stats.bestAccuracy>=90;
  function saveRecord(){
    const item={date:new Date().toLocaleDateString("nl-BE"),wpm:stats.bestWpm,accuracy:stats.bestAccuracy,lessons:stats.completed.length};
    setRecords(r=>({...r,bests:[...r.bests,item].sort((a,b)=>b.wpm-a.wpm).slice(0,5)}));
  }
  const tabs=[["overzicht","✦","Overzicht"],["levels","⚡","XP & levels"],["badges","🏅","Badges"],["analyse","⌨","Foutenanalyse"],["uitdagingen","🎯","Uitdagingen"],["competitie","🏆","Competitie"],["certificaat","🎓","Certificaat"]];
  return <div className="pro-page">
    <div className="pro-hero"><div><span className="pro-kicker">TYPE ACADEMY · PRO TRAINING</span><h2>Jouw groei. <em>Jouw records.</em></h2><p>Train gericht, verdien XP en ontdek hoe je steeds beter leert typen.</p></div><div className="pro-level-orb"><strong>{level}</strong><span>LEVEL</span></div></div>
    <div className="pro-tabs">{tabs.map(([id,icon,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{icon} {label}</button>)}</div>
    {tab==="overzicht"&&<>
      <div className="pro-stat-grid"><div><small>TOTALE XP</small><strong>{xp.toLocaleString("nl-BE")}</strong><span>Ervaring opgebouwd</span></div><div><small>HUIDIG LEVEL</small><strong>{level}</strong><span>Elke 250 XP een level</span></div><div><small>BADGES</small><strong>{unlocked.length}/{awards.length}</strong><span>Prestaties ontgrendeld</span></div><div><small>LESSEN</small><strong>{stats.completed.length}/{lessons.length}</strong><span>Opleidingsvoortgang</span></div></div>
      <section className="pro-panel"><div className="pro-panel-head"><div><h3>Volgende level</h3><p>{xp-levelStart} van 250 XP naar level {level+1}</p></div><b>{levelProgress}%</b></div><div className="pro-progress"><span style={{width:levelProgress+"%"}}/></div></section>
      <div className="pro-columns"><section className="pro-panel"><h3>Volgende badge</h3>{nextAward?<div className="pro-award"><span>{nextAward.icon}</span><div><b>{nextAward.title}</b><p>{nextAward.desc}</p></div></div>:<p>Alle badges ontgrendeld. Fantastisch werk!</p>}</section><section className="pro-panel"><h3>Vandaag</h3><p>Voltooide lessen: <b>{records.daily.lessons}</b></p><p>Oefenpogingen: <b>{records.daily.attempts}</b></p><button className="pro-button" onClick={()=>setTab("uitdagingen")}>Bekijk uitdagingen →</button></section></div>
    </>}
    {tab==="levels"&&<section className="pro-panel"><h3>XP en levels</h3><p>Je verdient XP door echt te oefenen. Je XP wordt berekend uit je bestaande Type Academy-resultaten.</p><div className="pro-xp-list"><div><b>+100 XP</b><span>Een typeles voltooien</span></div><div><b>+20 XP</b><span>Een oefenpoging doen</span></div><div><b>+15 XP</b><span>Een typgame spelen</span></div><div><b>+1 XP</b><span>Per 10 getypte woorden</span></div></div><div className="pro-progress"><span style={{width:levelProgress+"%"}}/></div><p className="pro-muted">{xp.toLocaleString("nl-BE")} XP totaal · Level {level} · nog {250-(xp-levelStart)} XP tot het volgende level.</p></section>}
    {tab==="badges"&&<section className="pro-panel"><h3>Jouw prestaties</h3><div className="pro-badge-grid">{awards.map(a=><div key={a.id} className={"pro-badge "+(a.test(stats)?"earned":"locked")}><span>{a.test(stats)?a.icon:"🔒"}</span><b>{a.title}</b><p>{a.desc}</p><small>{a.test(stats)?"Ontgrendeld":"Nog te behalen"}</small></div>)}</div></section>}
    {tab==="analyse"&&<section className="pro-panel"><h3>Persoonlijke foutenanalyse</h3><p>Hier zie je welke tekens tijdens je oefeningen het vaakst fout gingen. De meting begint vanaf nu.</p>{errorRows.length?<div className="pro-error-list">{errorRows.map(([char,count])=><div key={char}><b>{char===" "?"spatie":char}</b><span className="pro-error-track"><i style={{width:Math.min(100,count/Math.max(...errorRows.map(x=>x[1]))*100)+"%"}}/></span><strong>{count} fouten</strong></div>)}</div>:<div className="pro-empty">Nog geen foutgegevens verzameld. Start een typeles of typtekst; daarna verschijnt hier je persoonlijke analyse.</div>}</section>}
    {tab==="uitdagingen"&&<section className="pro-panel"><h3>Dagelijkse uitdagingen</h3><p>Nieuwe doelen verschijnen elke dag. Je voortgang wordt automatisch bijgehouden.</p><div className="pro-challenges">{goals.map(g=>{const value=dailyProgress(g.id);const done=g.id==="accuracy"?(records.daily.accuracy||0)>=g.target:value>=g.target;const pct=g.id==="accuracy"?Math.min(100,Math.round(value/g.target*100)):Math.round(value/g.target*100);return <div className="pro-challenge" key={g.id}><div><b>{g.title}</b><span>{g.id==="accuracy"?value+"%":value+" / "+g.target+" "+g.unit}</span></div><div className="pro-progress"><span style={{width:pct+"%"}}/></div><small>{done?"✓ Voltooid":"Nog bezig"}</small></div>})}</div><button className="pro-button" onClick={onStartLesson}>Start een typeles →</button></section>}
    {tab==="competitie"&&<section className="pro-panel"><h3>Competitie & persoonlijke records</h3><p>Vergelijk je eigen beste resultaten en probeer ze te verbeteren. Dit zijn persoonlijke records op dit toestel, geen openbare ranglijst.</p><div className="pro-record-current"><span>JOUW BESTE SNELHEID</span><strong>{stats.bestWpm} WPM</strong><span>Beste nauwkeurigheid: {stats.bestAccuracy}%</span></div><button className="pro-button" onClick={saveRecord}>Bewaar huidige recordmomentopname</button><div className="pro-record-list">{records.bests.length?records.bests.map((r,i)=><div key={i}><b>#{i+1}</b><span>{r.date}</span><strong>{r.wpm} WPM</strong><small>{r.accuracy}% nauwkeurig · {r.lessons} lessen</small></div>):<p className="pro-empty">Je hebt nog geen recordmomentopname bewaard.</p>}</div></section>}
    {tab==="certificaat"&&<section className="pro-panel"><h3>Type Academy-certificaat</h3><p>Verdien je certificaat door de volgende meetbare doelen te halen:</p><ul className="pro-checks"><li className={stats.completed.length>=20?"done":""}>Voltooi minstens 20 typelessen ({stats.completed.length}/20)</li><li className={stats.bestWpm>=30?"done":""}>Behaal minstens 30 WPM ({stats.bestWpm}/30)</li><li className={stats.bestAccuracy>=90?"done":""}>Behaal minstens 90% nauwkeurigheid ({stats.bestAccuracy}/90)</li></ul>{certificateReady?<button className="pro-button" onClick={()=>setShowCertificate(true)}>Bekijk en print je certificaat →</button>:<p className="pro-muted">Je kunt het certificaat openen zodra alle drie de doelen behaald zijn.</p>}{showCertificate&&<div className="pro-certificate"><span>TYPE ACADEMY COLE</span><h2>Certificaat van typevaardigheid</h2><p>Dit certificaat wordt uitgereikt aan</p><h3>{user?.user_metadata?.display_name||user?.email?.split("@")[0]||"Type Academy-deelnemer"}</h3><p>voor het voltooien van de Type Academy-doelen.</p><strong>{stats.bestWpm} WPM · {stats.bestAccuracy}% nauwkeurigheid</strong><small>{new Date().toLocaleDateString("nl-BE")}</small><button className="pro-button no-print" onClick={()=>window.print()}>Print / Bewaar als PDF</button></div>}</section>}
    <p className="pro-footnote">Gratis Pro-functies. XP en badges worden berekend uit je bestaande voortgang. Foutenanalyse en persoonlijke recordmomentopnamen worden lokaal op dit toestel bewaard.</p>
  </div>;
}

export function recordTypingErrors(storageKey, target, typed) {
  if (!target || !typed) return;
  const key="tac-pro-"+storageKey;
  const data=readStore(key,{errors:{},bests:[],daily:{date:todayKey(),attempts:0,lessons:0},claimed:[]});
  const errors={...data.errors};
  for(let i=0;i<Math.min(target.length,typed.length);i++) if(target[i]!==typed[i]) { const c=target[i]; errors[c]=(errors[c]||0)+1; }
  localStorage.setItem(key,JSON.stringify({...data,errors,daily:{date:todayKey(),attempts:(data.daily?.date===todayKey()?data.daily.attempts:0)+1,lessons:(data.daily?.date===todayKey()?data.daily.lessons:0),accuracy:Math.max(data.daily?.date===todayKey()?(data.daily.accuracy||0):0,accuracy)}}));
}
export function recordCompletedLesson(storageKey) {
  const key="tac-pro-"+storageKey;
  const data=readStore(key,{errors:{},bests:[],daily:{date:todayKey(),attempts:0,lessons:0},claimed:[]});
  localStorage.setItem(key,JSON.stringify({...data,daily:{date:todayKey(),attempts:data.daily?.date===todayKey()?data.daily.attempts:0,lessons:(data.daily?.date===todayKey()?data.daily.lessons:0)+1,accuracy:data.daily?.date===todayKey()?(data.daily.accuracy||0):0}}));
}

export function recordTypingAttempt(storageKey, accuracy=0) {
  const key="tac-pro-"+storageKey;
  const data=readStore(key,{errors:{},bests:[],daily:{date:todayKey(),attempts:0,lessons:0},claimed:[]});
  localStorage.setItem(key,JSON.stringify({...data,daily:{date:todayKey(),attempts:(data.daily?.date===todayKey()?data.daily.attempts:0)+1,lessons:data.daily?.date===todayKey()?data.daily.lessons:0,accuracy:Math.max(data.daily?.date===todayKey()?(data.daily.accuracy||0):0,accuracy)}}));
}
