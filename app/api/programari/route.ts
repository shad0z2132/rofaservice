import { prepare } from "../../../lib/database";
import { bucharestDate, normalizePhone, serviceOptions } from "../../../lib/atelier";

export const dynamic = "force-dynamic";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < bucharestDate()) return false;
  const parsed = new Date(value + "T12:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export async function POST(request: Request) {
  const json = (request.headers.get("accept") ?? "").includes("application/json");
  function answer(status: number, message: string, reference?: string) {
    const headers = { "Cache-Control": "no-store" };
    if (json) return Response.json(reference ? { reference } : { error: message }, { status, headers });
    // Both message and reference are generated on the server.
    const title = reference ? "Cerere înregistrată" : "Verifică solicitarea";
    return new Response(`<!doctype html><html lang="ro"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | ROFA Service</title><body style="font:18px/1.6 system-ui;max-width:40rem;margin:10vh auto;padding:24px;color:#f4f2ef;background:#1a1b20"><img src="/media/rofa.svg" width="180" alt="ROFA"><h1>${title}</h1><p>${message}</p>${reference ? "<p>Codul cererii: <strong>" + reference + "</strong></p>" : ""}<a style="color:#ca9bff" href="/#programare">Înapoi la formular</a></body></html>`, {
      status, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
    });
  }

  const origin = request.headers.get("origin");
  if (origin && new URL(request.url).origin !== origin) return answer(403, "Trimite cererea din pagina atelierului.");
  if (Number(request.headers.get("content-length")) > 8192) return answer(413, "Scurtează descrierea și încearcă din nou.");
  let data: Record<string, unknown>;
  try {
    const body = await request.text();
    if (body.length > 8192) return answer(413, "Scurtează descrierea și încearcă din nou.");
    const type = (request.headers.get("content-type") ?? "").split(";")[0];
    if (type === "application/json") {
      const parsed = JSON.parse(body);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return answer(400, "Verifică datele cererii.");
      data = parsed;
    } else if (type === "application/x-www-form-urlencoded") {
      data = Object.fromEntries(new URLSearchParams(body));
    } else return answer(415, "Trimite cererea folosind formularul atelierului.");
  } catch {
    return answer(400, "Verifică datele și încearcă din nou.");
  }
  const field = (name: string) => typeof data[name] === "string" ? (data[name] as string).trim() : "";
  const service = serviceOptions.find((option) => option.id === field("service"));
  const phone = normalizePhone(field("phone"));
  const vehicle = field("vehicle");
  const preferred = field("preferred_date");
  const notes = field("notes");
  const customer = field("customer");
  const model = field("model");
  const year = field("model_year");
  const engine = field("engine");
  const time = field("preferred_time");
  const id = field("id") || crypto.randomUUID();
  if (!uuid.test(id)) return answer(400, "Reîncarcă formularul pentru o cerere nouă.");
  if (!service) return answer(422, "Alege un serviciu pentru a continua.");
  if (!phone) return answer(422, "Verifică numărul de telefon. Folosește între 7 și 15 cifre.");
  if (preferred && !isValidDate(preferred)) return answer(422, "Alege data de azi sau o zi ulterioară.");
  if (year && (!/^\d{4}$/.test(year) || +year < 1886 || +year > +bucharestDate().slice(0,4)+1))
    return answer(422, "Verifică anul de fabricație.");
  if (time && (!preferred || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)))
    return answer(422, "Alege o dată și o oră valide.");
  if ([customer, model, engine].some(value => value.length > 100)) return answer(422, "Scurtează numele sau datele mașinii.");
  if (vehicle.length > 100 || notes.length > 800) return answer(422, "Scurtează marca, modelul sau descrierea.");

  try {
    const row = await prepare(
      `INSERT INTO appointment_requests (id, service, phone, vehicle, preferred_date, notes,
          customer, model, model_year, engine, preferred_time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET id = excluded.id
       WHERE appointment_requests.service = excluded.service AND appointment_requests.phone = excluded.phone
         AND appointment_requests.vehicle = excluded.vehicle AND appointment_requests.preferred_date = excluded.preferred_date
         AND appointment_requests.notes = excluded.notes
         AND appointment_requests.customer = excluded.customer AND appointment_requests.model = excluded.model
         AND appointment_requests.model_year = excluded.model_year AND appointment_requests.engine = excluded.engine
         AND appointment_requests.preferred_time = excluded.preferred_time
       RETURNING id`,
    ).bind(id, service.name, phone, vehicle, preferred, notes, customer, model, year, engine, time).first<{ id: string }>();
    if (!row) return answer(409, "Cererea anterioară a fost înregistrată cu alte detalii. Trimite din nou pentru o cerere separată.");
    return answer(200, "Te sunăm pentru a confirma ziua și ora programării.", "RF-" + row.id.slice(0, 8).toUpperCase());
  } catch {
    return answer(503, "Nu am putut înregistra solicitarea. Încearcă din nou peste câteva minute.");
  }
}

