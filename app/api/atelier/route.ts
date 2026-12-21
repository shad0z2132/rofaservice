import { env } from "cloudflare:workers";
import { z } from "zod";
import { authorized, getWorkshop } from "../../../lib/workshop";
import { normalizePhone, bucharestDate } from "../../../lib/atelier";

export const dynamic = "force-dynamic";
const short = z.string().trim().max(180);
const link = z.string().url().max(2048).startsWith("https://");
const profileSchema = z.object({
  company: short,
  email: short.email().or(z.literal("")),
  phone: short.refine(value => !value || !!normalizePhone(value)),
  street: short, city: short, hours: short, brands: short, retention: short,
  team: short.default(""), warranty: short.default(""), certifications: short.default(""),
  maps: link.or(z.literal("")),
  embed: link.refine(url => /^https:\/\/www\.google\.com\/maps\/embed\?/.test(url)).or(z.literal("")),
  projects: z.array(z.object({title:short.min(1),text:z.string().trim().min(1).max(700), image:link})).max(12),
  reviews: z.array(z.object({author:short.min(1),quote:z.string().trim().min(1).max(600),source:link})).max(12)
});
const revision = z.number().int().nonnegative();
const update = z.discriminatedUnion("kind", [
  z.object({kind:z.literal("profile"), revision, profile:profileSchema}),
  z.object({
    kind:z.literal("appointment"), id:z.string().uuid(), revision,
    status:z.enum(["noua","confirmata","reprogramata","finalizata","anulata"]),
    scheduled:z.string().max(16)
  })
]);

function reply(data: unknown, status=200) {
  return Response.json(data, {status, headers:{"Cache-Control":"private, no-store"}});
}

export async function GET(request: Request) {
  if (!authorized(request)) return reply({error:"Acces rezervat administratorului."},403);
  const url = new URL(request.url);
  const page = Math.max(0, Math.min(100000, Math.floor(Number(url.searchParams.get("page")) || 0)));
  const [settings, records, stats] = await Promise.all([
    getWorkshop(),
    env.DB.prepare("SELECT rowid AS seq, * FROM appointment_requests ORDER BY rowid DESC LIMIT 50 OFFSET ?")
      .bind(page*50).all(),
    env.DB.prepare("SELECT count(*) AS total, max(rowid) AS latest, count(*) FILTER (WHERE status='noua') AS unread FROM appointment_requests").first()
  ]);
  return reply({...settings,...stats,rows:records.results});
}

export async function PATCH(request: Request) {
  if (!authorized(request) || request.headers.get("origin") !== new URL(request.url).origin)
    return reply({error:"Acces refuzat."},403);
  const parsed = update.safeParse(await request.json().catch(()=>null));
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path.join(" / ");
    return reply({error:"Verifică datele introduse. Câmp invalid — " + field},400);
  }
  const data = parsed.data;
  let result;
  if (data.kind === "profile") {
    const content = JSON.stringify(data.profile);
    result = data.revision === 0
      ? await env.DB.prepare("INSERT OR IGNORE INTO workshop_profile (id, content, revision) VALUES (1, ?, 1)").bind(content).run()
      : await env.DB.prepare("UPDATE workshop_profile SET content=?, revision=revision+1 WHERE id=1 AND revision=?").bind(content,data.revision).run();
  } else {
    const needsDate = data.status === "confirmata" || data.status === "reprogramata";
    const slot = needsDate || data.status === "finalizata" ? data.scheduled : "";
    const date = new Date(slot+"Z");
    if ((needsDate && slot.slice(0,10) < bucharestDate()) ||
        (slot && (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,16) !== slot))) {
      return reply({error:"Alege o dată și o oră valide pentru programare."},400);
    }
    result = await env.DB.prepare(
      "UPDATE appointment_requests SET status=?, scheduled=?, revision=revision+1 WHERE id=? AND revision=?"
    ).bind(data.status,slot,data.id,data.revision).run();
  }
  if (!result.meta.changes) return reply({error:"Datele s-au schimbat. Reîncarcă pagina înainte de a salva."},409);
  return reply({saved:true});
}
