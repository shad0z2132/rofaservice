"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Plus, ScanLine, Droplets, Wrench } from "lucide-react";
import { services } from "../lib/atelier";
import { AppointmentForm } from "./appointment-form";
import { HeroCar, Workshop } from "./scenes";
import { ContactDetails, Questions } from "./site-shell";
import { Steps } from "./showcase";
import { Advantages, Inspection, Portfolio, Reviews, WorkshopFacts } from "./experience";

const suppliers = [
  ["Inter Cars România", "inter-cars.png", "https://intercars.ro/"],
  ["UNIX Auto", "unix.svg", "https://www.unixauto.ro/"],
  ["Autonet", "autonet.svg", "https://www.autonet.ro/"],
  ["Augsburg International", "augsburg.png", "https://www.augsburg.ro/"],
];

function Partners() {
  return (
    <section className="partners" aria-labelledby="parteneri">
      <div className="container">
        <h2 id="parteneri">Partenerii noștri</h2>
        <ul>
          {suppliers.map(([name, file, url]) => (
            <li key={file}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <img src={`/media/${file}`} alt={name} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Hero() {
  return (
    <section className="hero" id="acasa" aria-labelledby="titlu">
      <HeroCar />
      <div className="container hero-inner">
        <div className="hero-copy">
          <h1 id="titlu"><span>Service auto</span> <span>multimarcă.</span></h1>
          <p className="hero-intro">Diagnoză, întreținere și reparații auto. Îți explicăm ce trebuie reparat și cât costă, înainte de a începe lucrările.</p>
          <div className="hero-actions">
            <a className="button primary" href="/programare">Programează-te <ArrowUpRight size={20} aria-hidden="true"/></a>
            <a className="tour-link" href="/atelier">Vezi atelierul <ArrowUpRight size={17} aria-hidden="true"/></a>
          </div>
        </div>
      </div>
      <div className="container hero-foot">
        <a className="scroll-cue" href="#servicii"><ArrowDown aria-hidden="true" size={18}/>Serviciile noastre</a>
      </div>
    </section>
  );
}

type ChooseService = (event: MouseEvent<HTMLAnchorElement>, id: string) => void;

const serviceIcons = [ScanLine, Droplets, Wrench];

function Services({ choose }: { choose: ChooseService }) {
  const [current, setCurrent] = useState(0);
  return (
    <section className="repair-index section-pad" id="servicii" aria-labelledby="titlu-servicii">
      <div className="container">
        <div className="repair-heading">
          <h2 id="titlu-servicii">Ce facem în atelier</h2>
          <a className="tour-link" href="/servicii#ghid">Ajută-mă să aleg <ArrowRight size={18}/></a>
        </div>
        <div className="repair-layout">
          <div className="repair-photo">
            {services.map((item, index) => (
              <img key={item.id} alt="" loading="lazy" src={"/media/" + item.photo + ".webp"}
                srcSet={`/media/${item.photo}-640.webp 640w, /media/${item.photo}.webp ${item.id === "mecanica" ? 1060 : 1150}w`}
                sizes="(max-width: 912px) 90vw, 44vw" data-active={index === current} width="1150" height="863"/>
            ))}
          </div>
          <div className="repair-list">
            {services.map((item, index) => {
              const Icon = serviceIcons[index];
              return (
                <details key={item.id} className="repair" name="tip-serviciu" open={index === 0}
                  onToggle={event => {
                    if (event.currentTarget.open) setCurrent(index);
                  }}>
                  <summary><Icon aria-hidden="true"/>{item.name}<Plus aria-hidden="true"/></summary>
                  <div className="repair-description">
                    <p>{item.description}</p>
                    <div className="repair-links">
                      <a className="tour-link" href={"/servicii/" + item.id}>Detalii <ArrowUpRight size={17}/></a>
                      <a className="service-action" href={"/?serviciu=" + item.id + "#programare"}
                        onClick={event => choose(event, item.id)}>{item.action}</a>
                    </div>
                  </div>
                </details>
              );
            })}
            <a className="deep" href="/?serviciu=alta#programare" onClick={event => choose(event, "alta")}>
              Descrie o altă problemă <ArrowRight size={18}/>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Visit() {
  return (
    <section className="visit section-pad" id="atelier" aria-labelledby="titlu-vizita">
      <div className="container visit-grid" id="vizita">
        <div className="visit-copy" data-reveal="">
          <h2 id="titlu-vizita">Înainte de vizită</h2>
          <Questions/>
          <a className="deep" href="/contact">Date de contact</a>
        </div>
        <Workshop />
      </div>
    </section>
  );
}

export function Atelier({ initialService, today }: { initialService: string; today: string }) {
  const [service, setService] = useState(initialService);
  const [selectionVersion, setSelectionVersion] = useState(0);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("entered");
        reveal.unobserve(entry.target);
      }
    }, { threshold: 0.08 });
    document.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));
    return () => reveal.disconnect();
  }, []);

  function chooseService(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setService(id);
    setSelectionVersion((version) => version + 1);
    history.replaceState(history.state, "", "/?serviciu=" + id + "#programare");
  }

  useEffect(() => {
    if (!selectionVersion) return;
    const form = document.getElementById("programare");
    form?.focus({ preventScroll: true });
    form?.scrollIntoView();
  }, [selectionVersion]);

  return (
    <>
      <Hero />
      <Partners />
      <Services choose={chooseService} />
      <Advantages/>
      <Inspection/>
      <section className="story" aria-labelledby="estimate">
        <img src="/media/echipa.webp" srcSet="/media/echipa-820.webp 820w, /media/echipa.webp 1600w"
          sizes="100vw" loading="lazy" alt="" className="story-picture" />
        <div className="container">
          <h2 id="estimate">Cât costă reparația?</h2>
          <p className="lead">După verificare, îți spunem cât costă piesele și manopera. Dacă găsim o altă problemă, te sunăm înainte să facem lucrări suplimentare.</p>
          <a className="button secondary" href="/atelier">Descoperă atelierul <ArrowUpRight size={19}/></a>
        </div>
      </section>
      <WorkshopFacts/>
      <Portfolio/>
      <Steps/>
      <Reviews/>
      <Visit />
        <section id="contact" className="contact section-pad" aria-labelledby="titlu-contact">
          <div className="container contact-grid">
            <ContactDetails />
            <AppointmentForm service={service} setService={setService} key={selectionVersion} today={today} />
          </div>
        </section>

    </>
  );
}
