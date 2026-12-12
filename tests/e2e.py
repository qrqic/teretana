"""E2E test u demo načinu (lokalni podaci). Pokretanje: python3 -m http.server 8765 & python3 tests/e2e.py"""
import asyncio
import sys
from playwright.async_api import async_playwright

BASE = 'http://localhost:8765/'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
errors = []


async def shot(pg, name):
    await pg.wait_for_timeout(250)
    await pg.screenshot(path=f'{OUT}/{name}.png', full_page=True)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        pg = await ctx.new_page()
        pg.on('console', lambda m: errors.append(f'{m.type}: {m.text}') if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))

        # 1. Danas (utorak 1.12.)
        await pg.goto(BASE + '?demo=1&today=2026-12-01#/danas')
        await pg.wait_for_selector('#start')
        await shot(pg, '01-danas')
        assert 'Noge A' in await pg.inner_text('#app')

        # 2. Vođeni trening
        await pg.click('#start')
        await pg.wait_for_selector('.check-row')
        await shot(pg, '02-zagrijavanje')
        await pg.click('#all')
        await pg.click('#next')
        await pg.wait_for_selector('text=Blok koljena')
        await pg.click('.check-row >> nth=0')
        await pg.click('#next')
        await pg.wait_for_selector('#done')
        await shot(pg, '03-serija')

        sets_done = 0
        skipped_ex = False
        filled_kg = False
        for _ in range(80):
            if await pg.query_selector('#finish'):
                break
            if await pg.query_selector('#done'):
                name = await pg.inner_text('.ex-name')
                if 'Leg curl' in name and not skipped_ex:
                    await pg.click('#skipEx')
                    skipped_ex = True
                    await pg.wait_for_timeout(150)
                    continue
                if await pg.query_selector('#reps'):
                    val = await pg.input_value('#reps')
                    if not val:
                        await pg.fill('#reps', '8')
                if not filled_kg and await pg.query_selector('#kg'):
                    filled_kg = True
                    await pg.fill('#kg', '62,5')
                    await pg.fill('#reps', '9')
                    await shot(pg, '04-serija-upis')
                await pg.click('#done')
                sets_done += 1
                await pg.wait_for_timeout(120)
                if sets_done == 4:
                    await shot(pg, '05-pauza')
                continue
            # popis (core, mobilnost)
            if await pg.query_selector('#next'):
                if 'Core' in await pg.inner_text('.ex-name'):
                    await shot(pg, '06-core')
                await pg.click('#next')
                await pg.wait_for_timeout(120)
        await shot(pg, '07-kraj')
        assert await pg.query_selector('#finish'), 'nije došao do kraja'
        assert skipped_ex, 'leg curl nije preskočen'
        await pg.click('#finish')
        await pg.wait_for_selector('text=Odrađeno')
        await shot(pg, '08-danas-gotovo')

        # 3. Kalendar i detalji dana
        await pg.goto(BASE + '?demo=1&today=2026-12-03#/kalendar')
        await pg.wait_for_selector('.cal-day')
        await shot(pg, '09-kalendar')
        await pg.click('[data-d="2026-12-01"]')
        await pg.wait_for_selector('.sheet')
        await shot(pg, '10-dan')
        await pg.click('.sheet [data-close]')

        # 4. Naknadni upis za srijedu 2.12.
        await pg.click('[data-d="2026-12-02"]')
        await pg.wait_for_selector('#addManual')
        await pg.click('#addManual')
        await pg.wait_for_selector('#save')
        await shot(pg, '11-upis')
        # popuni prazna polja
        for el in await pg.query_selector_all('[data-val]'):
            if not await el.input_value():
                await el.fill('5')
        await pg.click('[data-skip="9-2"]')
        await pg.click('#save')
        await pg.wait_for_selector('.cal-day')
        await shot(pg, '12-kalendar-nakon-upisa')
        cls = await pg.get_attribute('[data-d="2026-12-02"]', 'class')
        assert 'st-done' in cls, cls

        # 5. Ponedjeljak sa supersetom i četvrtak s vježbama na vrijeme
        await pg.goto(BASE + '?demo=1&today=2026-12-03#/danas')
        await pg.wait_for_selector('#start')
        await pg.click('#start')
        await pg.wait_for_selector('.check-row')
        await pg.click('#next')
        await pg.click('#next')
        found_timer = False
        for _ in range(60):
            if await pg.query_selector('#tbtn'):
                found_timer = True
                await shot(pg, '13-na-vrijeme')
                await pg.click('#tbtn')
                await pg.wait_for_timeout(1300)
                await pg.click('#tbtn')
                v = await pg.input_value('#sec')
                assert v in ('1', '2'), v
                break
            if await pg.query_selector('#done'):
                if await pg.query_selector('#reps') and not await pg.input_value('#reps'):
                    await pg.fill('#reps', '6')
                await pg.click('#done')
                await pg.wait_for_timeout(100)
        assert found_timer, 'nema vježbe na vrijeme u četvrtak'
        # zatvori i provjeri "Nastavi trening"
        await pg.click('#close')
        await pg.wait_for_selector('#resume')
        await shot(pg, '14-nastavi')
        await pg.click('#resume')
        await pg.wait_for_selector('#tbtn')

        # 6. Statistika
        await pg.goto(BASE + '?demo=1&today=2026-12-03#/statistika')
        await pg.wait_for_selector('.heat')
        await shot(pg, '15-statistika')
        await pg.select_option('#exSel', 'hip_thrust')
        await shot(pg, '16-napredak')

        # 7. Animacija u informaciji popisa
        await pg.goto(BASE + '?demo=1&today=2026-12-07#/danas')
        await pg.wait_for_selector('#discard')
        await pg.click('#discard')
        await pg.wait_for_selector('#start')
        await shot(pg, '17-ponedjeljak')
        await pg.click('#start')
        await pg.wait_for_selector('[data-info]')
        await pg.click('[data-info] >> nth=2')
        await pg.wait_for_selector('.sheet svg')
        await shot(pg, '18-info')

        # 8. Full body preko "Promijeni trening"
        await pg.goto(BASE + '?demo=1&today=2026-12-12#/danas')
        await pg.wait_for_selector('.card-hero')
        if await pg.query_selector('#discard'):
            await pg.click('#discard')
        await pg.wait_for_selector('#change')
        await pg.click('#change')
        await pg.wait_for_selector('[data-k="full"]')
        await shot(pg, '19-odabir')
        await pg.click('[data-k="full"]')
        await pg.wait_for_selector('.check-row')
        await pg.click('#next')
        await pg.wait_for_selector('#done')
        await shot(pg, '20-full-leg-press')
        assert 'Leg press' in await pg.inner_text('.ex-name')
        for _ in range(60):
            if await pg.query_selector('#finish'):
                break
            if await pg.query_selector('#done'):
                if await pg.query_selector('#kg') and not await pg.input_value('#kg'):
                    await pg.fill('#kg', '20')
                await pg.click('#done')
            elif await pg.query_selector('#next'):
                await pg.click('#next')
            await pg.wait_for_timeout(100)
        assert await pg.query_selector('#finish')
        await shot(pg, '21-full-kraj')
        await pg.click('#finish')
        await pg.wait_for_selector('text=Full body')
        await shot(pg, '22-full-gotovo')

        await b.close()


asyncio.run(main())
print('GREŠKE U KONZOLI:' if errors else 'Bez grešaka u konzoli.')
for e in errors:
    print(' ', e)
