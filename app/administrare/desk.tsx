"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Bell, RefreshCw, Phone } from "lucide-react";
import { statuses, type Appointment, type Profile } from "../../lib/profile";
import { bucharestDate } from "../../lib/atelier";

type Inbox = {
  profile: Profile;
  revision: number;
  rows: Appointment[];
  unread: number;
  latest: number | null;
  total: number;
};

async function update(data: object) {
  const response = await fetch("/api/atelier",{
    method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify(data)
  });
  if (!response.ok) {
    const message = await response.json().catch(()=>null) as {error?:string} | null;
    throw new Error(message?.error || "Modificările nu au fost salvate.");
  }
}

function AppointmentCard({row,onSaved}:{row: Appointment; onSaved:()=>void}) {
  const [status,setStatus]=useState(row.status);
  const [error,setError]=useState("");
  const [pending,setPending]=useState(false);
  const needsDate = status==="confirmata" || status==="reprogramata";
  const car=[row.vehicle,row.model,row.model_year,row.engine].filter(Boolean).join(" · ");
  const preferred=[row.preferred_date.split("-").reverse().join("."),row.preferred_time].filter(Boolean).join(" ");
  const suggested=row.preferred_date && row.preferred_time ? row.preferred_date+"T"+row.preferred_time : "";
  const created=new Date(row.created_at.replace(" ","T")+"Z").toLocaleString("ro-RO",{timeZone:"Europe/Bucharest"});
  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const slot = new FormData(event.currentTarget).get("slot");
    setPending(true);
    setError("");
    try {
      await update({kind:"appointment", id:row.id, revision:row.revision, status, scheduled:slot ?? row.scheduled});
      onSaved();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Încearcă din nou.");
    } finally { setPending(false); }
  }
  return <article className="appointment-card">
    <div>
      <small>RF-{row.id.slice(0,8).toUpperCase()} · {created}</small>
      <h3>{row.customer || "Client"} · {row.service}</h3>
      <a href={"tel:"+row.phone}><Phone size={17}/> {row.phone}</a>
      {car && <p>{car}</p>}
      {row.notes && <p>{row.notes}</p>}
      {preferred && <p>Data dorită · {preferred}</p>}
      {row.scheduled && <strong>Data stabilită · {row.scheduled.replace("T"," ")}</strong>}
    </div>
    <form onSubmit={save} className="form-panel">
      <label>Starea solicitării
        <select value={status} onChange={event=>setStatus(event.target.value as Appointment["status"])}>
          {Object.entries(statuses).map(([id,label])=><option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      {needsDate && <label>Data și ora stabilite în România
        <input type="datetime-local" name="slot" required min={bucharestDate()+"T00:00"} defaultValue={row.scheduled || suggested}/>
      </label>}
      <button type="submit" className="button primary" disabled={pending}>{pending?"Se salvează…":"Salvează starea"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  </article>;
}

const fields = {
  company:"Denumirea firmei", email:"E-mail pentru solicitări privind datele personale",
  phone:"Telefon", street:"Stradă și număr", city:"Localitate", hours:"Program de lucru",
  team:"Echipa și specializările mecanicilor", warranty:"Condiții de garanție",
  certifications:"Autorizări și certificări", brands:"Mărci deservite", maps:"Link public către profilul Google",
  embed:"Adresa din atributul src al hărții Google încorporate", retention:"Durata păstrării datelor"
};

function EditWorkshop({inbox,refresh}:{inbox:Inbox; refresh:()=>void}) {
  const [data,setData]=useState(inbox.profile);
  const [revision,setRevision]=useState(inbox.revision);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await update({kind:"profile",profile:data,revision});
      setRevision(value=>value+1);
      setMessage("Datele atelierului au fost salvate.");
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Verifică datele și încearcă din nou.");
    } finally {setBusy(false);}
  }
  return <form className="form-panel settings" onSubmit={save}>
    <h2>Datele atelierului</h2>
    <p>Informațiile salvate apar pe site. Completează doar câmpurile pentru care ai date confirmate.</p>
    <fieldset disabled={busy}>
      <div className="field-pair">{Object.entries(fields).map(([key,label])=>
        <label key={key}>{label}
          <input type={key==="email"?"email":key==="maps"||key==="embed"?"url":"text"}
            maxLength={key==="maps"||key==="embed"?2048:180}
            value={data[key as keyof typeof fields]}
            onChange={event=>setData({...data,[key]:event.target.value})}/>
        </label>)}</div>
      <h3>Lucrări</h3>
      <p>Adaugă fotografii proprii prin linkuri HTTPS publice. Ascunde plăcuțele și alte date personale înainte de publicare.</p>
      {data.projects.map((project,i)=><div className="entry" key={i}>
        {(["title","text","image"] as const).map(key=><label key={key}>
          {{title:"Titlu",text:"Ce s-a reparat",image:"Link către fotografie"}[key]}
          <input required type={key==="image"?"url":"text"} maxLength={key==="image"?2048:key==="text"?700:180}
            value={project[key]} onChange={event=>setData({...data,projects:data.projects.map((p,j)=>j===i?{...p,[key]:event.target.value}:p)})}/>
        </label>)}
        <button type="button" className="deep" onClick={()=>setData({...data,projects:data.projects.filter((_,j)=>j!==i)})}>Elimină lucrarea</button>
      </div>)}
      <button type="button" className="button secondary" disabled={data.projects.length>=12}
        onClick={()=>setData({...data,projects:[...data.projects,{title:"",text:"",image:""}]})}>Adaugă o lucrare</button>
      <h3>Recenzii</h3>
      <p>Adaugă doar recenzii autentice, cu sursa verificată și acordul autorului.</p>
      {data.reviews.map((review,i)=><div className="entry" key={i}>
        {(["author","quote","source"] as const).map(key=><label key={key}>
          {{author:"Autor",quote:"Recenzie",source:"Link către recenzia originală"}[key]}
          <input required type={key==="source"?"url":"text"} maxLength={key==="source"?2048:key==="quote"?600:180}
            value={review[key]} onChange={event=>setData({...data,reviews:data.reviews.map((r,j)=>j===i?{...r,[key]:event.target.value}:r)})}/>
        </label>)}
        <button type="button" className="deep" onClick={()=>setData({...data,reviews:data.reviews.filter((_,j)=>j!==i)})}>Elimină recenzia</button>
      </div>)}
      <button type="button" className="button secondary" disabled={data.reviews.length>=12}
        onClick={()=>setData({...data,reviews:[...data.reviews,{author:"",quote:"",source:""}]})}>Adaugă o recenzie</button>
      <div className="send-row">
        <button className="button primary" type="submit">{busy?"Se salvează…":"Salvează datele"}</button>
        <p role="status">{message}</p>
      </div>
    </fieldset>
  </form>;
}

export function Desk() {
  const [inbox,setInbox]=useState<Inbox>();
  const [edit,setEdit]=useState(false);
  const [page,setPage]=useState(0);
  const [status,setStatus]=useState("");
  const [error,setError]=useState("");
  const [saved,setSaved]=useState("");
  const [alert,setAlert]=useState("");
  const [enabled,setEnabled]=useState(false);
  const latest=useRef<number|null>(null);
  const version=useRef(0);

  const refresh=useCallback(async()=>{
    const sequence=++version.current;
    try {
      const response=await fetch("/api/atelier?page="+page,{cache:"no-store"});
      if(sequence!==version.current) return;
      if(response.status===403) {
        setInbox(undefined);
        setError("Acces rezervat proprietarului site-ului.");
        return;
      }
      if(!response.ok) throw new Error();
      const result:Inbox=await response.json();
      if(sequence!==version.current) return;
      setInbox(result);
      setError("");
      if(latest.current!==null && (result.latest??0)>latest.current){
        const text="Ai primit o solicitare nouă.";
        setAlert(text);
        if(enabled && "Notification" in window && Notification.permission==="granted"){
          try {new Notification("ROFA Service",{body:text});} catch {setEnabled(false);}
        }
      }
      latest.current=result.latest??0;
    } catch {
      if(sequence===version.current) setError("Actualizarea a eșuat. Încercăm din nou în 20 de secunde.");
    }
  },[page,enabled]);
  useEffect(()=>{
    refresh();
    const timer=window.setInterval(refresh,20000);
    window.addEventListener("focus",refresh);
    return ()=>{window.clearInterval(timer);window.removeEventListener("focus",refresh);};
  },[refresh]);

  useEffect(()=>{
    if (!saved) return;
    const timeout=window.setTimeout(()=>setSaved(""),4500);
    return ()=>window.clearTimeout(timeout);
  },[saved]);

  async function notifications() {
    if(enabled) {setEnabled(false); return;}
    if("Notification" in window && await Notification.requestPermission()==="granted") setEnabled(true);
    else setAlert("Notificările browserului sunt indisponibile. Vei vedea alertele aici.");
  }

  if(!inbox) return <p role="status">{error || "Se încarcă programările…"}</p>;
  const rows=inbox.rows.filter(row=>!status || row.status===status);
  return <>
    <div className="tools">
      <button className="button secondary" aria-pressed={!edit} onClick={()=>setEdit(false)}>Solicitări ({inbox.unread} noi)</button>
      <button className="button secondary" aria-pressed={edit} onClick={()=>setEdit(true)}>Datele atelierului</button>
      <button className="button secondary" onClick={notifications}><Bell size={17}/>{enabled?"Oprește notificările":"Activează notificările"}</button>
    </div>
    <p>Actualizare la 20 de secunde cât timp pagina este deschisă. Confirmă telefonic programarea cu clientul.</p>
    {error && <p role="alert">{error}</p>}
    {saved && <p role="status">{saved}</p>}
    {alert && <button className="deep" role="status" onClick={()=>{setPage(0);setStatus("");setEdit(false);setAlert("");}}>{alert}</button>}
    <div hidden={!edit}><EditWorkshop inbox={inbox} refresh={refresh}/></div>
    {!edit && <>
      <div className="tools">
        <select aria-label="Filtrează pagina" value={status} onChange={event=>setStatus(event.target.value)}>
          <option value="">Toate stările</option>
          {Object.entries(statuses).map(([key,value])=><option key={key} value={key}>{value}</option>)}
        </select>
        <button className="button secondary" onClick={refresh}><RefreshCw size={17}/>Actualizează</button>
      </div>
      {rows.map(row=><AppointmentCard key={row.id+":"+row.revision} row={row} onSaved={()=>{
        setSaved("Stare salvată pentru RF-"+row.id.slice(0,8).toUpperCase()+".");
        refresh();
      }}/>)}
      {!rows.length && <p>Nu există solicitări de afișat pe această pagină.</p>}
      {inbox.total>50 && <div className="tools">
        <button className="button secondary" disabled={!page} onClick={()=>setPage(page-1)}>Pagina anterioară</button>
        <span>{page+1} / {Math.ceil(inbox.total/50)}</span>
        <button className="button secondary" disabled={(page+1)*50>=inbox.total} onClick={()=>setPage(page+1)}>Pagina următoare</button>
      </div>}
    </>}
  </>;
}
