"use client";

import { useState, useRef } from "react";
import { CalendarDays, PhoneCall, ScanLine, KeyRound, ChevronDown } from "lucide-react";
import { services } from "../lib/atelier";
import { guides, situations } from "../lib/guide";
import { Signature } from "./site-shell";
import { AppointmentForm } from "./appointment-form";

export function Steps() {
  const icons = [CalendarDays, PhoneCall, ScanLine, KeyRound];
  const steps = [
    ["Solicită o programare", "Alege un serviciu sau descrie problema mașinii. Lasă-ne un număr de telefon."],
    ["Stabilim data", "Te sunăm și alegem împreună ziua și ora."],
    ["Verificăm mașina", "Îți explicăm ce am găsit și cât ar costa lucrările. Tu decizi ce reparăm."],
    ["Îți ridici mașina", "Îți arătăm ce am reparat și când e bine să revii la verificare."],
  ];
  return <section className="steps section-pad"><div className="container">
    <h2>Cum decurge vizita</h2>
    <ol className="tracks">{steps.map(([label, copy], i) => {
      const Icon = icons[i];
      return <li key={label}><article>
        <Icon size={28} aria-hidden="true"/><h3>{label}</h3><p>{copy}</p>
      </article></li>;
    })}</ol>
  </div></section>;
}

export function Catalogue() {
  return <div className="catalogue">{services.map(item =>
    <article key={item.id} className="chapter">
      <img src={"/media/"+item.photo+".webp"} alt="" />
      <div>
        <h2>{item.name}</h2><p>{guides[item.id].intro}</p>
        <a className="button primary" href={"/servicii/"+item.id}>Vezi detalii</a>
        <a className="deep" href={"/programare?serviciu="+item.id}>Programare</a>
      </div>
    </article>)}</div>;
}

export function Finder() {
  const [index, setIndex] = useState(0);
  const result = useRef<HTMLElement>(null);

  function pick(i: number) {
    setIndex(i);
    if (window.matchMedia("(max-width: 53.125rem)").matches) {
      requestAnimationFrame(()=>{
        result.current?.focus({preventScroll:true});
        result.current?.scrollIntoView({block:"center"});
      });
    }
  }
  const [key,,service] = situations[index];
  return <section className="visit section-pad finder" id="ghid">
    <div className="container visit-grid">
      <div><p className="kicker"><Signature/>Alegerea serviciului</p><h2>Ce problemă ai observat<span>?</span></h2>
      <div className="choices">{situations.map(([id,label],i)=>
        <button key={id} onClick={()=>pick(i)} aria-pressed={i===index}>{label}<ChevronDown size={18}/></button>)}</div></div>
      <article ref={result} tabIndex={-1} aria-live="polite"><h3>{services.find(s=>s.id===service)?.name}</h3>
        <p>{guides[service].tip}</p><a className="button primary" href={"/programare?serviciu="+service+"&situatie="+key}>Solicită o programare</a>
        <a className="deep" href="/programare?serviciu=alta">Am altă problemă</a>
      </article>
    </div></section>;
}

export function Booking({initial, today, note}: {initial:string; today:string; note:string}) {
  const [service,setService]=useState(initial);
  const item=services.find(s=>s.id===service);
  return <section className="booking interior contact"><div className="container contact-grid">
    <div><h1 className="page-title">Programare <em>online</em></h1>
    <p className="lead">Alege serviciul și spune-ne când poți veni. Te sunăm ca să stabilim ziua și ora.</p>
    <a className="deep" href="/servicii#ghid">Ajută-mă să aleg serviciul</a>
    <div className="tip" key={service}><img src={"/media/"+(item?.photo ?? "atelier-rofa")+".webp"} alt=""/>
    <p>{item ? guides[item.id].tip : "Poți descrie problema în cuvintele tale. Stabilim împreună ce verificări sunt necesare."}</p></div></div>
    <AppointmentForm service={service} setService={setService} today={today} initialNotes={note}/>
  </div></section>;
}
