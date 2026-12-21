export const services = [
  {
    id: "diagnoza",
    name: "Diagnoză auto",
    symptom: "S-a aprins un martor în bord?",
    description: "Citim codurile de eroare cu testerul și verificăm componentele care ar putea cauza problema.",
    photo: "test-baterie",
    action: "Solicită o diagnoză",
  },
  {
    id: "revizie",
    name: "Revizii și întreținere",
    symptom: "E timpul pentru revizie?",
    description: "Schimbăm uleiul și filtrele și verificăm nivelul lichidelor. Ținem cont de kilometraj și de recomandările producătorului.",
    photo: "revizie",
    action: "Solicită o revizie",
  },
  {
    id: "mecanica",
    name: "Reparații mecanice",
    symptom: "Auzi zgomote sau simți vibrații?",
    description: "Verificăm frânele, direcția sau suspensia, în funcție de momentul în care apare zgomotul ori vibrația.",
    photo: "mecanica",
    action: "Solicită o verificare",
  },
] as const;

export const serviceOptions = [
  ...services.map(({ id, name }) => ({ id, name })),
  { id: "alta", name: "Nu știu ce serviciu să aleg" },
];


export function normalizePhone(value: string) {
  const phone = value.replace(/[\s().-]/g, "");
  return /^\+?\d{7,15}$/.test(phone) ? phone : "";
}

export const visitQuestions = [
  {
    question: "Pot face o programare dacă nu știu ce are mașina?",
    answer: "Da. Alege „Nu știu ce serviciu să aleg” în formular și descrie ce ai observat. De exemplu, ne poți spune că auzi o bătaie când treci peste denivelări.",
  },
  {
    question: "Ce informații despre mașină vă sunt utile?",
    answer: "Ne ajută să știm marca, modelul, motorizarea și kilometrajul. Dacă vii pentru o revizie, spune-ne și când ai schimbat ultima dată uleiul și filtrele.",
  },
  {
    question: "Când este confirmată programarea?",
    answer: "După ce trimiți formularul, te sunăm pentru a stabili ziua și ora. Programarea este confirmată în urma discuției telefonice.",
  },
];

export function bucharestDate() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Bucharest", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}
