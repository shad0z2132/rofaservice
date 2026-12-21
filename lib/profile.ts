export const defaultProfile = {
  company: "", email: "", phone: "", street: "", city: "", hours: "",
  maps: "", embed: "", brands: "", retention: "",
  team: "", warranty: "", certifications: "",
  reviews: [] as { author: string; quote: string; source: string }[],
  projects: [] as { title: string; text: string; image: string }[],
};

export type Profile = typeof defaultProfile;
export const statuses = {
  noua: "Nouă",
  confirmata: "Confirmată",
  reprogramata: "Reprogramată",
  finalizata: "Finalizată",
  anulata: "Anulată",
};

export type Appointment = {
  id: string;
  created_at: string;
  service: string;
  customer: string;
  phone: string;
  vehicle: string;
  model: string;
  model_year: string;
  engine: string;
  preferred_date: string;
  preferred_time: string;
  notes: string;
  status: keyof typeof statuses;
  scheduled: string;
  revision: number;
};

export function address(profile: Profile) {
  return [profile.street, profile.city].filter(Boolean).join(", ");
}

export function directions(profile: Profile) {
  if (!profile.street || !profile.city) return "";
  return "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(address(profile) + ", România");
}
