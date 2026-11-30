# Teretana

Mobilna web aplikacija za evidenciju treninga: vođeni trening serija po serija, kalendar, aktivnost i statistika.

- **Kod:** GitHub `qrqic/teretana`
- **Hosting:** Vercel, automatska objava na svaki push na `main` (statične datoteke, bez koraka izgradnje)
- **Baza i prijava:** Supabase, projekt `frwxlpbgbuzauidysyse` (Frankfurt)
- **Specifikacija:** `docs/superpowers/specs/2026-11-30-teretana-v1-design.md`

## Jednokratno postavljanje Supabasea

1. **Tablice:** Supabase → SQL Editor → New query → zalijepi cijeli `db/schema.sql` → Run.
2. **Korisnik (PIN):** Authentication → Users → Add user → Create new user
   - Email: `trening@teretana.app` (isti kao `OWNER_EMAIL` u `js/config.js`)
   - Password: tvoj šesteroznamenkasti PIN
   - Uključi **Auto Confirm User**
3. **Zatvori registraciju:** Authentication → Sign In / Providers → isključi **Allow new users to sign up**.

## Struktura

| Mapa | Sadržaj |
| --- | --- |
| `js/data` | Katalog vježbi i plan (plan mijenja Claude) |
| `js/logic` | Datumi, program po tjednima, statistika (čiste funkcije) |
| `js/store` | Spremište: `supabase.js` (produkcija), `memory.js` (demo i testovi) |
| `js/anim` | SVG figurica i obrasci pokreta |
| `js/ui` | Ekrani: Danas, vođeni trening, kalendar, statistika, naknadni upis, PIN |
| `db/schema.sql` | Shema baze s Row Level Securityjem |
| `tests` | Jedinični testovi, E2E test, galerija animacija |

## Demo i testovi

- Demo bez baze (podaci samo u pregledniku): `/?demo=1`, uz `&today=2026-12-01` za određeni datum.
- Jedinični testovi: `node --test tests/logic.test.mjs`
- E2E (Playwright): `python3 -m http.server 8765` pa `python3 tests/e2e.py /tmp`
- Galerija animacija: `/tests/gallery.html`
