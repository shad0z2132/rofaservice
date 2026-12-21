import { pageInfo } from "../../lib/seo";
import { ContactDetails, Questions, Signature } from "../site-shell";

export function generateMetadata() {
  return pageInfo("/contact", "Contact service auto", "Vezi cum poți lua legătura cu echipa ROFA pentru informații despre atelier sau pentru o programare.");
}

export default function Contact() {
  return <>
    <section className="contact interior"><div className="container visit-grid">
      <div><ContactDetails page/><a className="button primary" href="/programare">Solicită o programare</a></div>
      <img className="sign" src="/media/firma.webp" alt="Concept pentru firma luminoasă ROFA"/>
    </div></section>
    <section className="visit section-pad"><div className="container visit-grid">
      <div><p className="kicker"><Signature/>Informații utile</p><h2>Întrebări frecvente<span>.</span></h2></div>
      <Questions items={[
        {question:"Cum aflu când pot veni la service?",answer:"Trimite o solicitare și indică data și ora preferate. Te sunăm pentru a verifica disponibilitatea."},
        {question:"Cum modific o programare?",answer:"Contactează atelierul și menționează numărul solicitării și data stabilită inițial."},
        {question:"Pot cere o estimare de preț?",answer:"Descrie lucrarea dorită și precizează marca, modelul și motorizarea. Dacă este nevoie de o verificare, îți explicăm ce presupune."}
      ]}/>
    </div></section>
  </>;
}
