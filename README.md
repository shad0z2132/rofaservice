# ROFA Service

Site în limba română pentru atelierul ROFA. Sigla aprobată și imaginile optimizate sunt în `public/media`.

## Conținutul atelierului

În `lib/atelier.ts` poți actualiza serviciile, întrebările frecvente și datele de contact. Cât timp telefonul, adresa sau programul au valoarea `null`, pagina afișează texte provizorii. Un număr complet activează apelarea de pe mobil.

## Cereri de programare

Formularul salvează cererile în baza D1 a site-ului, în tabela `appointment_requests`. Proprietarul poate consulta această tabelă prin Sites. Codul afișat clientului conține primele opt caractere ale câmpului `id`. Echipa stabilește data și ora telefonic. Formularul nu trimite notificări automate.

## Dezvoltare locală

Cu Node.js 22.13 sau mai nou, instalează dependențele și construiește proiectul.

```sh
npm run install:ci
npm run build
```

La prima pornire, aplică migrarea în baza locală, apoi pornește serverul. Cererile de test ajung în baza locală.

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_appointment_requests.sql
npm start
```
