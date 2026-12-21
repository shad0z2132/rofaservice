import { env } from "cloudflare:workers";
import { cache } from "react";
import { defaultProfile, type Profile } from "./profile";

export const getWorkshop = cache(async () => {
  const row = await env.DB.prepare("SELECT content, revision FROM workshop_profile WHERE id = 1")
    .first<{ content: string; revision: number }>();
  const profile: Profile = row ? { ...defaultProfile, ...JSON.parse(row.content) } : defaultProfile;
  return { profile, revision: row?.revision ?? 0 };
});

export function authorized(request: Request) {
  // The development server is loopback-only and uses its own local database.
  if (process.env.NODE_ENV === "development" && new URL(request.url).hostname === "127.0.0.1") return true;
  const owner = env.ROFA_OWNER_EMAIL?.trim().toLowerCase();
  return Boolean(owner && request.headers.get("oai-authenticated-user-id") &&
    request.headers.get("oai-authenticated-user-email")?.trim().toLowerCase() === owner);
}
