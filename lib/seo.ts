import type { Metadata } from "next";
import { getWorkshop } from "./workshop";

export const base = "https://rofa-centru-tehnic-auto.heisenbergkinte.chatgpt.site";

export async function pageInfo(path: string, label: string, copy: string): Promise<Metadata> {
  const {profile} = await getWorkshop();
  const place = profile.city ? " în " + profile.city : "";
  const title = label + place + " | ROFA Service";
  const description = copy + (profile.city ? " Ne găsești în " + profile.city + "." : "");
  const url = base + path;
  const images = [base + "/media/rofa-share.jpg"];
  return {
    title, description,
    alternates: {canonical:url},
    openGraph: {title,description,url,images,locale:"ro_RO",siteName:"ROFA Service",type:"website"},
    twitter: {card:"summary_large_image",title,description,images}
  };
}
