export const guides = {
  diagnoza: {
    faq: [
      { question: "De ce aveți nevoie de model și motorizare?", answer: "Aceste informații ne ajută să identificăm sistemele de pe mașină și să pregătim verificările potrivite." },
      { question: "Codul de eroare spune ce piesă trebuie schimbată?", answer: "Codul indică unde a fost detectată o problemă. Verificăm componenta și conexiunile ei înainte de a recomanda o înlocuire." }
    ],
    title: "Diagnoză", end: "auto",
    intro: "Dacă s-a aprins un martor în bord sau motorul pornește greu, folosim testerul pentru a identifica posibilele cauze.",
    points: [
      ["Mesajele din bord", "Te întrebăm ce mesaj a apărut în bord, când l-ai văzut prima dată și cât de des apare."],
      ["Citirea erorilor", "Citim codurile de eroare memorate de calculatorul mașinii și verificăm în ce condiții au apărut."],
      ["Testarea componentelor", "Verificăm valorile transmise de senzori și testăm componentele suspecte. Îți explicăm rezultatele și ce mai trebuie verificat."]
    ],
    question: "Mai are rost să fac o diagnoză dacă martorul s-a stins?",
    answer: "Da. Unele erori pot rămâne în memoria mașinii. Dacă ai deja o fotografie a mesajului, arată-ne-o la vizită.",
    tip: "Spune-ne dacă problema apare la rece, după încălzirea motorului sau doar ocazional."
  },
  revizie: {
    faq: [
      { question: "Cum știu ce ulei să aleg?", answer: "Spune-ne marca, modelul, anul și motorizarea. Verificăm specificația din documentația producătorului." },
      { question: "Trebuie să schimb toate filtrele la fiecare revizie?", answer: "Intervalele diferă în funcție de filtru și de model. Verificăm ce s-a schimbat ultima dată și ce prevede planul de întreținere." }
    ],
    title: "Revizii și", end: "întreținere",
    intro: "În funcție de motorizare, kilometraj și lucrările anterioare, stabilim ce filtre și lichide trebuie schimbate.",
    points: [
      ["Istoricul mașinii", "Consultăm istoricul de service și verificăm ce operațiuni recomandă producătorul la kilometrajul actual."],
      ["Uleiul și filtrul de ulei", "Schimbăm uleiul de motor și filtrul de ulei folosind produse care respectă specificațiile producătorului."],
      ["Filtrele și lichidele", "Verificăm nivelul lichidelor și stabilim dacă trebuie înlocuite filtrele de aer, de habitaclu sau de combustibil."]
    ],
    question: "Ce fac dacă am cumpărat recent mașina?",
    answer: "Spune-ne kilometrajul și ce informații ai primit de la fostul proprietar. Orice factură sau înregistrare de service poate ajuta la stabilirea priorităților.",
    tip: "Spune-ne câți kilometri are mașina și când ai schimbat ultima dată uleiul, dacă știi."
  },
  mecanica: {
    faq: [
      { question: "Cum estimați costul lucrării?", answer: "Identificăm piesele necesare și estimăm manopera. Discutăm cu tine costurile înainte de reparație." },
      { question: "Cât timp va rămâne mașina în service?", answer: "Durata depinde de lucrare și de disponibilitatea pieselor. Îți putem da o estimare după verificare." }
    ],
    title: "Reparații", end: "mecanice",
    intro: "Dacă auzi zgomote la frânare sau simți vibrații în volan, spune-ne când apar. Așa știm ce să verificăm mai întâi.",
    points: [
      ["Frâne", "Verificăm starea plăcuțelor, a discurilor și a componentelor vizibile ale sistemului de frânare."],
      ["Direcție și suspensie", "Căutăm jocuri și urme de uzură la articulații, bucșe și amortizoare, în funcție de zona din care se aude zgomotul."],
      ["Ambreiaj și transmisie", "Discutăm cum se comportă pedala și când apar dificultăți la schimbarea treptelor. Stabilim ce componente trebuie inspectate."]
    ],
    question: "Trebuie să știu dinainte ce piesă trebuie schimbată?",
    answer: "E suficient să ne povestești ce s-a schimbat la mașină. După verificare, discutăm piesele necesare și manopera.",
    tip: "Spune-ne de unde se aude zgomotul și dacă simți vibrații în volan sau în pedala de frână."
  }
};

export const situations = [
  ["martor", "S-a aprins un martor în bord.", "diagnoza"],
  ["pornire", "Motorul pornește greu.", "diagnoza"],
  ["ulei", "Vreau să schimb uleiul și filtrele.", "revizie"],
  ["frane", "Aud un zgomot la frânare.", "mecanica"],
  ["suspensie", "Se aud bătăi pe denivelări.", "mecanica"],
] as const;
