"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, ChevronUp, Droplets, ScanLine, Wrench, CalendarDays, Clock3, MapPin, Menu, Phone, Plus, X } from "lucide-react";
import { visitQuestions, services, normalizePhone } from "../lib/atelier";
import { address, defaultProfile, directions } from "../lib/profile";

const WorkshopContext = createContext(defaultProfile);

export function WorkshopProvider({profile,children}:{profile:typeof defaultProfile; children:React.ReactNode}) {
  return <WorkshopContext.Provider value={profile}>{children}</WorkshopContext.Provider>;
}
export function useWorkshop() {
  return useContext(WorkshopContext);
}

const serviceIcons = [ScanLine, Droplets, Wrench];

function ServiceLinks() {
  return <div className="service-menu">
    {services.map((item,index)=>{
      const Icon = serviceIcons[index];
      return <a key={item.id} href={"/servicii/"+item.id}><Icon size={18}/>{item.name}</a>;
    })}
    <a href="/servicii#ghid">Ajută-mă să aleg</a>
  </div>;
}

const navigation = [
  { id: "", label: "Acasă" },
  { id: "servicii", label: "Servicii" },
  { id: "atelier", label: "Atelierul nostru" },
  { id: "contact", label: "Contact" },
];

function Logo() {
  return (
    <a className="logo-link" href="/" aria-label="ROFA Service, pagina principală">
      <img className="logo" src="/media/rofa.svg" width="1470" height="320" alt="ROFA – Centru Tehnic Auto" />
    </a>
  );
}

export function Signature() {
  return <span className="signature" aria-hidden="true"><i /><i /><i /></span>;
}

export function Header() {
  const menu = useRef<HTMLDetailsElement>(null);
  const dropdown = useRef<HTMLDetailsElement>(null);
  const {phone}=useWorkshop();
  const active = usePathname()?.split("/")[1] || "";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    let target: HTMLElement | null = null;
    function reset() {
      target?.style.removeProperty("translate");
      target = null;
    }
    function follow(event: PointerEvent) {
      const button = event.target instanceof Element
        ? event.target.closest<HTMLElement>("a.button.primary") : null;
      if (target !== button) reset();
      if (!button || !motion.matches) return;
      target = button;
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      button.style.translate = (x * 9) + "px " + (y * 6) + "px";
    }
    document.addEventListener("pointermove", follow, {passive:true});
    document.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", reset, {passive:true});
    return () => {
      reset();
      document.removeEventListener("pointermove", follow);
      document.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", reset);
    };
  }, []);

  useEffect(() => {
    function updateHeader() {
      setScrolled(window.scrollY > 26);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && dropdown.current?.open) {
        dropdown.current.open=false;
        dropdown.current.querySelector("summary")?.focus();
      }
      if (event.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    }
    function outside(event: Event) {
      if (dropdown.current?.open && !dropdown.current.contains(event.target as Node)) dropdown.current.open=false;
      if (menu.current?.open && !menu.current.contains(event.target as Node)) menu.current.open = false;
    }
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("resize", updateHeader);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      window.removeEventListener("scroll", updateHeader);
      window.removeEventListener("resize", updateHeader);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);

  function links(mobile=false) {
    return navigation.map(({id,label})=>{
      const link=<a key={id} href={"/"+id} aria-current={active===id?"page":undefined}>{label}</a>;
      if (id!=="servicii") return link;
      return <div className="service-nav" key={id}>
        {link}
        {mobile ? <ServiceLinks/> : <details ref={dropdown}>
          <summary aria-label="Deschide lista serviciilor"><ChevronDown size={16}/></summary>
          <ServiceLinks/>
        </details>}
      </div>;
    });
  }
  return (
    <>
    <header className="site-header" data-scrolled={scrolled}>
      <a className="skip" href="#continut">Sari la conținut</a>
      <div className="container header-inner">
        <Logo />
        <nav className="desktop-nav" aria-label="Navigație principală">{links()}</nav>
        <div className="header-actions">
          {phone && <a className="header-phone" href={"tel:"+normalizePhone(phone)}><Phone size={16}/>{phone}</a>}
          <a className="button primary header-cta" href="/programare" aria-current={active === "programare" ? "page" : undefined}><CalendarDays size={18} aria-hidden="true" />Programare</a>
          <details className="mobile-menu" ref={menu}>
            <summary aria-label="Meniu de navigare">
              <Menu className="menu-icon" size={25} aria-hidden="true" />
              <X className="close-icon" size={24} aria-hidden="true" />
            </summary>
            <nav aria-label="Navigație mobilă" onClick={() => { if (menu.current) menu.current.open = false; }}>
              {links(true)}
              {phone && <a href={"tel:"+normalizePhone(phone)}>Sună la {phone}</a>}
              <a className="menu-book" href="/programare">Solicită o programare</a>
            </nav>
          </details>
        </div>
      </div>
      <div aria-hidden="true" className="page-progress" />
    </header>
    </>
  );
}


export function Questions({ items = visitQuestions }: { items?: typeof visitQuestions }) {
  return (
    <div className="faq">
      {items.map(({ question, answer }) => (
        <details className="faq-item" key={question}>
          <summary><span>{question}</span><Plus size={20} strokeWidth={1.8} aria-hidden="true" /></summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}

export function ContactDetails({ page = false }: { page?: boolean }) {
  const workshopContact=useWorkshop();
  return (
    <div className="contact-info">
      {!page && <p className="kicker"><Signature />Contact</p>}
      {page ? <h1 className="page-title" id="titlu-contact">Contact <em>ROFA</em></h1> :
        <h2 id="titlu-contact">Unde ne găsești</h2>}
      <dl className="contact-list">
        <div><dt><Phone aria-hidden="true" />Telefon</dt><dd>{workshopContact.phone ?
          <a href={"tel:" + workshopContact.phone.replace(/[^\d+]/g, "")}>{workshopContact.phone}</a> : "07xx xxx xxx"}</dd></div>
        <div><dt><MapPin aria-hidden="true" />Adresă</dt><dd>{address(workshopContact) || "[Stradă și număr], [oraș]"}</dd></div>
        <div><dt><Clock3 aria-hidden="true" />Program</dt><dd>{workshopContact.hours || "[Zile și ore de lucru]"}</dd></div>
      </dl>
      <MapLinks/>
      {(!workshopContact.phone || !workshopContact.city || !workshopContact.street || !workshopContact.hours) && <p className="contact-note">Vom publica aici datele de contact ale atelierului.</p>}
    </div>
  );
}

export function Footer() {
  const profile = useWorkshop();
  const route = directions(profile);
  const location = address(profile);
  return (
    <footer>
      <div className="container">
        <div className="footer-main">
          <div className="footer-identity">
            <Logo />
            <a className="button primary" href="/programare">Programează-te <ArrowUpRight size={19} aria-hidden="true" /></a>
          </div>
          <nav aria-label="Servicii auto">
            <h2>Servicii</h2>
            {services.map(service => (
              <a key={service.id} href={"/servicii/" + service.id}>{service.name}</a>
            ))}
          </nav>
          <nav aria-label="Atelierul ROFA">
            <h2>Atelier</h2>
            <a href="/atelier">Despre ROFA</a>
            <a href="/atelier#lucrari">Lucrări</a>
            <a href="/#vizita">Întrebări frecvente</a>
          </nav>
          <div className="footer-contact">
            <h2>Contact</h2>
            {profile.phone && <a href={"tel:" + normalizePhone(profile.phone)}><Phone size={17}/>{profile.phone}</a>}
            <a href={route || "/contact"} target={route ? "_blank" : undefined} rel="noreferrer">
              <MapPin size={17}/>{location || "Date de contact"}
            </a>
            {profile.hours && <p><Clock3 size={17}/>{profile.hours}</p>}
            {profile.maps && <a href={profile.maps} target="_blank" rel="noreferrer">ROFA pe Google <ArrowUpRight size={15}/></a>}
            {route && <a href="/contact">Pagina de contact <ArrowUpRight size={15}/></a>}
          </div>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} ROFA Service</span>
          <a href="/confidentialitate">Confidențialitate</a>
          <a href="#continut" className="back-top">Înapoi sus <ChevronUp size={18} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}

function MapLinks() {
  const profile=useWorkshop();
  const url=directions(profile);
  const [open,setOpen]=useState(false);
  return <div className="map-links">
    {url && <a className="deep" target="_blank" rel="noreferrer" href={url}><MapPin size={18}/>Deschide traseul</a>}
    {profile.maps && <a className="deep" target="_blank" rel="noreferrer" href={profile.maps}>Vezi profilul Google</a>}
    {profile.embed && (open?<iframe title="Localizarea atelierului ROFA" loading="lazy" src={profile.embed} referrerPolicy="no-referrer"/>:
      <button className="deep" onClick={()=>setOpen(true)}>Încarcă harta Google</button>)}
  </div>;
}
