import { configured, prepare } from "./database";
import { cache } from "react";
import { defaultProfile, type Profile } from "./profile";

export const getWorkshop = cache(async () => {
  if (!configured) return { profile: defaultProfile, revision: 0 };
  const row = await prepare("SELECT content, revision FROM workshop_profile WHERE id = 1")
    .first<{ content: string; revision: number }>();
  const profile: Profile = row ? { ...defaultProfile, ...JSON.parse(row.content) } : defaultProfile;
  return { profile, revision: row?.revision ?? 0 };
});


