"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CalendarDays, Check, CircleHelp, ScanLine, Droplets, Wrench } from "lucide-react";
import { normalizePhone, serviceOptions } from "../lib/atelier";

type Props = {
  service: string;
  setService: (value: string) => void;
  today: string;
  initialNotes?: string;
};

const icons = [ScanLine, Droplets, Wrench, CircleHelp];
const steps = ["Serviciu", "Mașină", "Contact"];

export function AppointmentForm({ service, setService, today, initialNotes = "" }: Props) {
  const [step, setStep] = useState(service ? 1 : 0);
  const [receipt, setReceipt] = useState("");
  const [notes, setNotes] = useState(initialNotes);
  const [edited, setEdited] = useState(false);
  const [details, setDetails] = useState<Record<string,string>>({});
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [phoneError, setPhoneError] = useState(false);
  const [error, setError] = useState("");
  const pendingId = useRef("");
  const sending = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const selected = serviceOptions.find(item => item.id === service);

  function choose(id: string) {
    if (service !== id && !edited) setNotes("");
    setService(id);
    setError("");
    const url = new URL(location.href);
    if (id) url.searchParams.set("serviciu", id);
    else url.searchParams.delete("serviciu");
    if (service !== id) {
      url.searchParams.delete("situatie");
      url.searchParams.delete("sistem");
    }
    history.replaceState(history.state, "", url);
  }

  function go(next: number) {
    setError("");
    setStep(next);
    requestAnimationFrame(() => {
      title.current?.focus({preventScroll:true});
      const panel = document.getElementById("programare");
      if (panel && (panel.getBoundingClientRect().top < 90 || panel.getBoundingClientRect().bottom > innerHeight))
        panel.scrollIntoView({block:"start"});
    });
  }

  function capture() {
    if (formRef.current) setDetails(Object.fromEntries(new FormData(formRef.current)) as Record<string,string>);
  }

  useEffect(() => {
    if (receipt) title.current?.focus();
  }, [receipt]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    if (step < 2) {
      if (step === 0 && !service) { setError("Alege un serviciu pentru a continua."); return; }
      if (step === 1 && !event.currentTarget.querySelector<HTMLInputElement>("#an")?.reportValidity()) return;
      capture();
      go(step + 1);
      return;
    }
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (values.preferred_time && !values.preferred_date) {
      setError("Alege și data pentru ora dorită.");
      document.getElementById("data")?.focus();
      return;
    }
    if (!normalizePhone(String(values.phone ?? ""))) {
      setPhoneError(true);
      setError("Verifică numărul de telefon. Folosește între 7 și 15 cifre.");
      form.querySelector<HTMLInputElement>("#telefon")?.focus();
      return;
    }
    if (!pendingId.current) pendingId.current = crypto.randomUUID();
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...values, id: pendingId.current }),
      });
      if (!response.headers.get("content-type")?.includes("application/json")) {
        throw new Error("Nu am putut verifica dacă am primit solicitarea. Încearcă din nou.");
      }
      const result = await response.json() as { reference?: unknown; error?: unknown } | null;
      if (!response.ok || typeof result?.reference !== "string") {
        if (response.status === 409) pendingId.current = "";
        throw new Error(typeof result?.error === "string" ? result.error : "Nu am putut înregistra solicitarea. Încearcă din nou.");
      }
      pendingId.current = "";
      setReceipt(result.reference);
      choose("");
    } catch (problem) {
      setError(problem instanceof TypeError ? "Verifică conexiunea la internet și încearcă din nou." :
        problem instanceof Error ? problem.message : "Nu am putut înregistra solicitarea. Încearcă din nou.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }


  const vehicle = [details.vehicle, details.model, details.model_year, details.engine].filter(Boolean).join(" · ");
  return (
    <div className="form-panel wizard" id="programare" tabIndex={-1} aria-labelledby="titlu-programare">
      {receipt ? (
        <div className="receipt" role="status">
          <img className="receipt-brand" alt="ROFA" src="/media/rofa-header.svg" width="151" height="30"/>
          <span className="receipt-icon"><Check size={27}/></span>
          <h2 id="titlu-programare" tabIndex={-1} ref={title}>Am primit solicitarea ta.</h2>
          <p>Numărul solicitării este <strong>{receipt}</strong>. Te sunăm pentru a confirma ziua și ora programării.</p>
          <button type="button" className="deep" onClick={()=>{
            setReceipt(""); setDate(""); setNotes(""); setDetails({}); setEdited(false); go(0);
          }}>Solicită o altă programare</button>
        </div>
      ) : (
        <>
          <ol className="progress-steps">{steps.map((label,i)=>
            <li key={label} aria-current={step===i?"step":undefined} data-past={step>i}>
              <button type="button" disabled={busy || step<=i} onClick={()=>go(i)}>{i+1}. {label}</button>
            </li>)}
          </ol>
          <h2 id="titlu-programare" tabIndex={-1} ref={title}>{["Alege serviciul", "Despre mașină", "Când vrei să vii?"][step]}</h2>
          <form noValidate={step<2} action="/api/programari" method="post" ref={formRef} onSubmit={submit} onInvalidCapture={event=>{
            const el=event.target as HTMLInputElement;
            if (el.name==="model_year" && step!==1) go(1);
          }}>
            <fieldset disabled={busy}>
              <div className="wizard-part" data-active={step===0}>
                <div className="service-options">
                  {serviceOptions.map((option,i)=>{
                    const Icon=icons[i];
                    return <label key={option.id}>
                      <Icon aria-hidden="true"/>
                      {option.name}
                      <input type="radio" name="service" value={option.id} checked={service===option.id}
                        onChange={()=>choose(option.id)} required/>
                    </label>;
                  })}
                </div>
              </div>
              <div className="wizard-part" data-active={step===1}>
                <p className="form-intro">Completează detaliile pe care le cunoști. Toate câmpurile de aici sunt opționale.</p>
                <div className="field-pair">
                  <div><label htmlFor="marca">Marcă</label><input id="marca" name="vehicle" placeholder="Dacia" maxLength={100}/></div>
                  <div><label htmlFor="model">Model</label><input id="model" name="model" placeholder="Duster" maxLength={100}/></div>
                  <div><label htmlFor="an">Anul fabricației</label><input id="an" name="model_year" type="number" min="1886" max={Number(today.slice(0,4))+1} placeholder="2019"/></div>
                  <div><label htmlFor="motor">Motorizare</label><input id="motor" name="engine" placeholder="1.5 dCi" maxLength={100}/></div>
                </div>
                <label htmlFor="detalii">Ce ai observat?</label>
                <textarea id="detalii" name="notes" rows={3} value={notes} onChange={event=>{
                  setEdited(true); setNotes(event.target.value);
                }} maxLength={800} placeholder={service==="revizie"?"Kilometrajul și data ultimei revizii":"Ex. Aud un scârțâit când frânez."}/>
              </div>
              <div className="wizard-part" data-active={step===2}>
                <div className="field-pair">
                  <div><label htmlFor="data">Data dorită <span>(opțional)</span></label>
                    <input id="data" name="preferred_date" type="date" min={today} value={date}
                      onChange={event=>setDate(event.target.value)}/></div>
                  <div><label htmlFor="ora">Ora dorită <span>(opțional)</span></label>
                    <input id="ora" name="preferred_time" type="time"/></div>
                  <div><label htmlFor="nume">Nume <span>(opțional)</span></label>
                    <input id="nume" name="customer" autoComplete="name" maxLength={100}/></div>
                  <div><label htmlFor="telefon">Telefon</label>
                    <input id="telefon" name="phone" type="tel" autoComplete="tel" placeholder="07xx xxx xxx" minLength={7} maxLength={28} required={step===2}
                      aria-invalid={phoneError || undefined} aria-describedby={phoneError?"eroare-cerere":undefined}
                      onChange={()=>{setPhoneError(false);setError("");}}/></div>
                </div>
                <div className="review-request">
                  <strong>{selected?.name}</strong>
                  {vehicle && <p>{vehicle}</p>}
                  {notes && <p>{notes}</p>}
                  <p>Te sunăm pentru a confirma data și ora. <a href="/confidentialitate" target="_blank" rel="noopener">Cum folosim datele tale</a></p>
                </div>
              </div>
              {error && <p className="form-error" id="eroare-cerere" role="alert">{error}</p>}
              <div className="send-row">
                {step>0 && <button className="wizard-back" type="button" onClick={()=>go(step-1)}>Înapoi</button>}
                <button className="button primary" type="submit">
                  {step===2 && <CalendarDays size={18}/>}
                  <span className="js-label">{step<2?"Continuă":busy?"Se trimite…":"Solicită programarea"}</span>
                  <noscript>Solicită programarea</noscript>
                </button>
              </div>
            </fieldset>
          </form>
        </>
      )}
    </div>
  );
}
