"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Expand, X } from "lucide-react";
import { useWorkshop } from "./site-shell";
import { systems } from "../lib/systems";


export function Inspection() {
  const [index, setIndex] = useState(0);
  const item = systems[index];
  return <section className="inspection section-pad" id="masina" aria-labelledby="scan-title">
    <div className="container">
      <h2 id="scan-title">Ce vrei să <span>verificăm?</span></h2>
      <div className="scan-layout">
        <div className="scan-map">
          <img src="/media/sisteme.webp" srcSet="/media/sisteme-850.webp 850w, /media/sisteme.webp 1600w"
            sizes="(max-width: 900px) 100vw, 60vw" width="1600" height="900" loading="lazy"
            alt="Vedere în secțiune a mașinii, cu motorul, transmisia și suspensia la vedere"/>
          <div className="component-focus" aria-hidden="true" style={{left:item.x+"%",top:item.y+"%"}}>
            <span className={item.x > 65 ? "reverse" : ""}>{item.label}</span>
          </div>
          {systems.map((part,i)=><button type="button" className="sensor" key={part.id}
            style={{left:part.x+"%",top:part.y+"%"}} aria-label={part.label} aria-pressed={i===index}
            onClick={()=>setIndex(i)}><span/></button>)}
        </div>
        <div className="scan-selector">
          <div className="parts">{systems.map((part,i)=><button type="button" key={part.id}
            aria-pressed={i===index} onClick={()=>setIndex(i)}>{part.label}</button>)}</div>
          <div aria-live="polite">
            <article key={item.id}>
              <h3>{item.title}</h3><p>{item.text}</p>
              <a className="button primary" href={"/programare?serviciu="+item.service+"&sistem="+item.id}>
                <CalendarDays size={18}/>Solicită o programare
              </a>
              <a className="deep" href={"/servicii/"+item.service}>Ce include serviciul?</a>
            </article>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

export function Advantages() {
  const { brands } = useWorkshop();
  return brands ? <div className="advantages"><p className="container brands">Mărci deservite · {brands}</p></div> : null;
}

export function WorkshopFacts() {
  const {team, warranty, certifications} = useWorkshop();
  if (!team && !warranty && !certifications) return null;
  return <section className="container workshop-facts section-pad">
    {team && <article><h2>Echipa ROFA</h2><p>{team}</p></article>}
    {certifications && <article><h2>Autorizări și certificări</h2><p>{certifications}</p></article>}
    {warranty && <article><h2>Garanția lucrărilor</h2><p>{warranty}</p></article>}
  </section>;
}

const examples = [
  {
    title: "Schimb de ulei și filtru",
    text: "Verificăm ce tip de ulei recomandă producătorul pentru motorul tău. Schimbăm uleiul și filtrul, apoi verificăm nivelul și dacă există scurgeri.",
    image: "/media/revizie.webp",
  },
  {
    title: "Martor aprins în bord",
    text: "Un cod de eroare ne arată de unde să începem. Verificăm valorile senzorilor și conexiunile electrice înainte să îți propunem să schimbi o piesă.",
    image: "/media/diagnoza.webp",
  },
  {
    title: "Zgomote la rulare",
    text: "Ne ajută să știm dacă zgomotul apare în viraje sau când treci peste denivelări. Ridicăm mașina pe elevator și verificăm articulațiile, bucșele și amortizoarele.",
    image: "/media/mecanica.webp",
  },
];

export function Portfolio() {
  const {projects} = useWorkshop();
  const work = projects.length ? projects : examples;
  const [index, setIndex] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const entry = work[index] ?? work[0];
  const move = (delta: number) => setIndex(current => (current + delta + work.length) % work.length);
  const controls = work.length > 1 && <div className="gallery-controls">
    <button type="button" aria-label="Lucrarea anterioară" onClick={() => move(-1)}><ArrowLeft/></button>
    <span>{index + 1} / {work.length}</span>
    <button type="button" aria-label="Lucrarea următoare" onClick={() => move(1)}><ArrowRight/></button>
  </div>;

  return <section className="portfolio section-pad" id="lucrari">
    <div className="container work-feature">
      <div>
        <h2>{projects.length ? "Lucrări recente" : "Exemple de lucrări"}</h2>
        <article key={index} aria-live="polite">
          <h3>{entry.title}</h3>
          <p>{entry.text}</p>
        </article>
        {controls}
      </div>
      <button className="work-image" type="button" onClick={() => viewer.current?.showModal()}
        aria-label={"Mărește imaginea pentru " + entry.title}>
        <img key={entry.image} src={entry.image} alt="" loading="lazy" referrerPolicy="no-referrer"/>
        <Expand aria-hidden="true" />
      </button>
    </div>
    <dialog ref={viewer} className="gallery-viewer" aria-label="Galerie de lucrări"
      onClick={event => { if (event.target === event.currentTarget) viewer.current?.close(); }}
      onKeyDown={event => {
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowLeft") move(-1);
      }}>
      <button className="close-viewer" type="button" aria-label="Închide galeria" onClick={() => viewer.current?.close()}><X/></button>
      <img src={entry.image} alt={entry.title} loading="lazy" referrerPolicy="no-referrer"/>
      <div className="gallery-caption"><strong aria-live="polite">{entry.title}</strong>{controls}</div>
    </dialog>
  </section>;
}

export function Reviews() {
  const { reviews, maps }=useWorkshop();
  if (!reviews.length && !maps) return null;
  return <section className="section-pad reviews"><div className="container">
    <h2>{reviews.length ? "Ce spun clienții" : "ROFA pe Google"}</h2>
    <div className="work-grid">{reviews.map(({author,quote,source},i)=><blockquote key={i}>
      <p>„{quote}”</p><cite>{author}</cite><a href={source} className="deep" rel="noopener noreferrer" target="_blank">Vezi recenzia</a>
    </blockquote>)}</div>
    {maps && <a className="button secondary" href={maps} target="_blank" rel="noopener noreferrer">Profilul ROFA pe Google</a>}
  </div></section>;
}
