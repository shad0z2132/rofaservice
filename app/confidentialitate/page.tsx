import { getWorkshop } from "../../lib/workshop";
import { address } from "../../lib/profile";
import { pageInfo } from "../../lib/seo";

export function generateMetadata() {
  return pageInfo("/confidentialitate", "Confidențialitate", "Cum folosim datele din cererile de programare la ROFA Service.");
}

export default async function Privacy() {
  const {profile}=await getWorkshop();
  return <section className="privacy interior">
    <article className="container">
      <h1>Confidențialitatea datelor</h1>
      <h2>Cine îți folosește datele?</h2>
      <p>{profile.company || "ROFA Service · [Denumirea firmei]"} · {address(profile) || "[Adresa atelierului]"} · {profile.email || "[E-mail de contact]"}</p>
      <h2>Solicitarea unei programări</h2>
      <p>Avem nevoie de un număr de telefon și de serviciul dorit pentru a discuta despre vizită. Numele, datele mașinii, descrierea problemei și preferințele privind data și ora sunt opționale. Evită să incluzi documente sau informații personale fără legătură cu mașina.</p>
      <p>Folosim aceste informații pentru a răspunde cererii tale și a pregăti prestarea serviciului solicitat. Temeiul avut în vedere este efectuarea demersurilor cerute de tine înainte de încheierea unui contract.</p>
      <h2>Acces și păstrare</h2>
      <p>Cererile sunt salvate în baza de date a site-ului găzduit prin ChatGPT Sites și Cloudflare. Administratorul atelierului le consultă pentru a stabili, modifica sau închide programările.</p>
      <p>Durata păstrării datelor din formular — {profile.retention || "[Perioada stabilită de operator]"}.</p>
      <h2>Preferințe și servicii externe</h2>
      <p>Fila browserului reține dacă ai văzut animația de început. Dacă deschizi harta sau un link către Google, serviciul respectiv poate primi date de conectare, inclusiv adresa IP.</p>
      <h2>Cum ne contactezi</h2>
      <p>Poți solicita accesul la datele tale, rectificarea, ștergerea, restricționarea prelucrării sau portabilitatea, după caz. Pentru întrebări și solicitări, folosește <a href="/contact">datele de contact ale atelierului</a>. Poți depune o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal.</p>
    </article>
  </section>;
}
