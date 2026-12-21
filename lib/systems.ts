export const systems = [
  { id: "motor", label: "Motor", request: "Aș dori o verificare a motorului.", service: "diagnoza", x: 25, y: 41,
    title: "Pornire și funcționare", text: "Dacă motorul pornește greu sau pierde putere, citim erorile și verificăm valorile senzorilor." },
  { id: "frane", label: "Frâne", request: "Aș dori să verificați frânele.", service: "mecanica", x: 37, y: 69,
    title: "Discuri și plăcuțe", text: "Verificăm uzura discurilor și a plăcuțelor, precum și starea etrierelor. Spune-ne dacă auzi zgomote la frânare." },
  { id: "suspensie", label: "Suspensie", request: "Aș dori o verificare a suspensiei.", service: "mecanica", x: 84, y: 41,
    title: "Arcuri și amortizoare", text: "Căutăm urme de uzură la amortizoare, bucșe și articulații. Ne ajută să știm unde se aud bătăile." },
  { id: "transmisie", label: "Transmisie", request: "Aș dori o verificare a transmisiei.", service: "mecanica", x: 49, y: 57,
    title: "Ambreiaj și cutie de viteze", text: "Descrie ce simți la schimbarea treptelor sau la plecarea de pe loc. Stabilim împreună ce verificări sunt necesare." },
  { id: "electrica", label: "Electrică", request: "Aș dori să verificați sistemul electric.", service: "diagnoza", x: 60, y: 32,
    title: "Sistem electric", text: "Spune-ne ce martor s-a aprins sau ce echipament nu mai funcționează. Confirmăm telefonic ce putem diagnostica la modelul tău." },
  { id: "intretinere", label: "Întreținere", request: "Aș dori o revizie pentru schimbul de ulei și filtre.", service: "revizie", x: 13, y: 50,
    title: "Ulei, filtre și lichide", text: "În funcție de kilometraj și istoricul mașinii, îți spunem ce consumabile sunt necesare la următoarea revizie." },
] as const;
