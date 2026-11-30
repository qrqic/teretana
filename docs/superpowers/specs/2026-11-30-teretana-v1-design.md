# Teretana v1 – dizajn

Datum: 30.11.2026. Status: odobreno ("za sada da, ako što treba popraviti, popravimo").

## Cilj

Mobilna web aplikacija za jednog korisnika koja vodi kroz trening u teretani po fiksnom planu
(Faza 1, lakši tjedan, Faza 2 do 14.1.2027.) i bilježi stvarno odrađene serije. Iz evidencije
pokazuje kalendar, aktivnost i statistiku.

Izvan opsega v1: označavanje dana "ne mogu" i nadoknada (tablica `day_overrides` već postoji u bazi),
uređivanje plana u aplikaciji, tjelesna težina, RIR, štoperica za pauzu, prehrana, trčanje.

## Odluke

| Tema | Odluka |
| --- | --- |
| Plan | Fiksni, u kodu (`js/data/plan.js`). Mijenja ga Claude. |
| Tjedni | Automatski po datumu: Faza 1 tjedan 1–4 (30.11.–27.12.), lakši tjedan (28.12.–3.1.), Faza 2 (4.1.–14.1.). Nakon 14.1. nema plana. |
| Faza 2 | Još nije definirana; privremeno koristi vrijednosti tjedna 3. |
| Vođenje | Serija po serija. Superset (A1/A2) se izmjenjuje po serijama. |
| Upis | Kile i ponavljanja, popunjeno s prošlim putem (prvi put: gornja granica cilja, kile prazne). Bez RIR-a. |
| Vrijeme | Odbrojavanje za vježbe na vrijeme, ukupno trajanje treninga. Pauza samo kao tekst ("Pauza 90 s"). |
| Preskakanje | Gumbi "Preskoči seriju" i "Preskoči vježbu", bez razloga. |
| Animacije | Vlastita SVG figurica, poze s ključnim kadrovima. |
| Blokovi | Zagrijavanje, Blok koljena (uto, čet), core i mobilnost kao popis za odkvačiti. |
| Zamjena dana | Po zadanom trening po rasporedu, može se odabrati bilo koji dan iz plana. |
| Naknadni upis | Iz kalendara za prošli dan, bez vođenja i vremena. |
| Kalendar | Zeleno ≥ 75 % serija, žuto < 75 %, crveno propušten dan, sivo nedjelja. |
| Aktivnost | GitHub mreža, nijansa po trajanju treninga (kasnije se može promijeniti). |
| Statistika | Tjedni i mjesečni sažetak, volumen po mišićnoj skupini, napredak po vježbi, izvještaj "Višak" (često preskočeno, ispod/iznad cilja). |
| Zaštita | PIN jednom po uređaju: Supabase prijava fiksnim mailom i PIN-om kao lozinkom, sesija ostaje spremljena. |
| Izgled | Paleta B: tamno plava pozadina, ljubičasti naglasak, zeleni odrađeni dani. Hrvatski jezik. |
| Tehnika | Čisti JavaScript (ES moduli) bez koraka izgradnje, Vercel poslužuje statične datoteke, Supabase preko CDN-a. |

## Ekrani

- **Danas**: faza i tjedan, kartica treninga (naziv, fokus, broj vježbi, procjena trajanja), "Odradi trening",
  "Promijeni trening", traka tjedna. Nedjelja: odmor i opcija treninga. Nedovršen trening: "Nastavi trening".
- **Vođeni trening**: zagrijavanje → Blok koljena → serije → core → mobilnost → sažetak. Traka napretka,
  ukupno vrijeme, gumb Natrag. Svaka serija se sprema odmah; trenutni korak se sprema u bazu.
- **Kalendar**: mjesečni prikaz s bojama, budući dani s kratkim nazivom treninga, detalji dana na klik.
- **Statistika**: aktivnost, sažetak (tjedan/mjesec), volumen, napredak po vježbi, višak, izvoz podataka.

## Podaci (Supabase)

- `workouts`: datum, dan iz plana, faza, tjedan, početak, kraj, trajanje, status, ručni upis,
  planirane i odrađene serije, trenutni korak.
- `set_logs`: trening, vježba, redni broj serije, cilj, kile, ponavljanja, sekunde, preskočeno.
- `checklist_logs`: trening, blok, stavka, odrađeno.
- `day_overrides`: za v2 (ne mogu / nadoknada).
- Row Level Security: svaki red pripada `auth.uid()`.

## Arhitektura

- `js/data`: katalog vježbi i plan.
- `js/logic`: datumi, program (plan za datum, koraci treninga), statistika. Čiste funkcije, testirane u Nodeu.
- `js/store`: jedno sučelje, dvije izvedbe: Supabase (produkcija) i lokalna memorija (testovi, `?demo=1`).
- `js/anim`: SVG figurica i obrasci pokreta.
- `js/ui`: ekrani.

## Greške

- Neuspjelo spremanje serije: poruka na dnu ekrana i ponovni pokušaj; korak se ne mijenja dok spremanje ne uspije.
- Pogrešan PIN: poruka ispod polja.
- Nema plana za datum (nakon 14.1.): poruka na ekranu Danas.

## Testiranje

- Jedinični testovi (Node `node:test`) za program i statistiku.
- E2E (Playwright, lokalna memorija): PIN preskočen u demo načinu, cijeli trening, kalendar, statistika, naknadni upis.
