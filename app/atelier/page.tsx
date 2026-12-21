import { pageInfo } from "../../lib/seo";
import { Signature, Questions } from "../site-shell";
import { Workshop } from "../scenes";
import { Portfolio, Reviews, WorkshopFacts, Advantages } from "../experience";
import { Steps } from "../showcase";

export function generateMetadata() {
  return pageInfo("/atelier", "Atelier auto", "Descoperă atelierul ROFA, etapele unei vizite și informațiile de care ai nevoie înainte să aduci mașina.");
}

export default function Garage() {
  return <>
    <section className="cover team">
      <img src="/media/echipa.webp" alt="Mecanic în uniforma ROFA, concept vizual"/>
      <div className="container"><p className="kicker"><Signature/>Centru tehnic auto</p>
        <h1 className="page-title">Atelierul <em>ROFA.</em></h1>
        <p className="lead">Ai venit pentru o revizie sau ai auzit un zgomot neobișnuit? Verificăm mașina și discutăm cu tine despre lucrările necesare și costuri.</p>
        <a className="button primary" href="/programare">Programează-te</a>
      </div>
    </section>
    <Advantages/>
    <WorkshopFacts/>
    <Portfolio/>
    <Steps/>
    <Reviews/>
    <section className="visit section-pad"><div className="container visit-grid">
      <div><p className="kicker"><Signature/>Întrebări frecvente</p><h2>Înainte de a veni la service<span>.</span></h2><Questions items={[
        {question:"Ce ar fi util să aduc la atelier?",answer:"Dacă ai cartea de service sau facturile de la ultimele intervenții, adu-le cu tine. Ne ajută să vedem ce piese și consumabile au fost deja schimbate."},
        {question:"Cum descriu o problemă care apare doar uneori?",answer:"Notează când apare, cât durează și dacă motorul este rece sau cald. Dacă ai deja o fotografie cu martorii aprinși în bord, ne-o poți arăta la atelier."},
        {question:"Ce se întâmplă dacă apar lucrări suplimentare?",answer:"Te contactăm, îți explicăm ce am găsit și discutăm costurile. Începem lucrările suplimentare după ce ne dai acordul."}
      ]}/>
      <a className="deep" href="/contact">Date de contact</a></div><Workshop/>
    </div></section>
  </>;
}
