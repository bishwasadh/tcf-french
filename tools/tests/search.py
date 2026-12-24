"""Search and dictionary: what is typed finds the right thing, at 390 and 360 px. Good result: PASS. Needs the server on port 8000."""
import sys, os
from playwright.sync_api import sync_playwright
OUT = '/tmp/tcf-shots'; os.makedirs(OUT, exist_ok=True); bad = []
WORDS = [('water', 'eau'), ('to eat', 'manger'), ('mangeons', 'manger'), ('ecole', 'école'), ("l'eau", 'eau'), ('la maison', 'maison'), ('पानी', 'eau'), ('पानि', 'eau'), ('pani', 'eau'), ('paani', 'eau'),
         ('किताब', 'livre'), ('kitab', 'livre'), ('khana', 'nourriture'), ('house', 'maison'), ('bonjour', 'bonjour'), ('bonjoor', 'bonjour'), ('depanneur', 'dépanneur'), ('tuque', 'tuque'), ('thank you', 'merci'), ('धन्यवाद', 'merci'), ('ghar', 'maison'), ('red', 'rouge'), ('doctor', 'médecin')]
PAGES = [('settings', 'Settings'), ('mock', 'Full mock test'), ('grammar', 'Grammar lessons'), ('व्याकरण', 'Grammar lessons'), ('alphabet', 'Beginner course'), ('dictation', 'Type what you hear'), ('progress', 'Progress')]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for wide in (390, 360):
        c = b.new_context(viewport={'width': wide, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2, service_workers='block'); g = c.new_page()
        g.on('pageerror', lambda e: bad.append(f'error: {e}')); g.on('console', lambda m: m.type == 'error' and bad.append('console: ' + m.text))
        reqs = []; g.on('request', lambda r: reqs.append(r.url))
        g.goto('http://localhost:8000/'); g.wait_for_selector('#findBtn', state='visible'); g.wait_for_timeout(1200)
        g.screenshot(path=f'{OUT}/home-{wide}.png')
        if any('dict.json' in u for u in reqs): bad.append('dictionary loaded at start')
        g.tap('#findBtn'); g.wait_for_selector('#sq'); g.wait_for_timeout(1500)
        if g.evaluate("document.activeElement.id") != 'sq': bad.append('box not focused')
        g.screenshot(path=f'{OUT}/search-empty-{wide}.png')
        for q, want in WORDS:
            g.fill('#sq', q); got = g.locator('.words .wfr').all_inner_texts()[:3]
            if want not in got: bad.append(f'word {q}: {got}')
        for q, want in PAGES:
            g.fill('#sq', q); got = [t.split('\n')[0] for t in g.locator('#sr ul:not(.words) .grow').all_inner_texts()[:4]]
            if want not in got: bad.append(f'page {q}: {got}')
        g.fill('#sq', 'water')
        if g.locator('.words .wfr').first.inner_text() != 'eau': bad.append('eau is not first for water')
        g.fill('#sq', 'zzqxv'); assert 'Nothing found' in g.inner_text('#sr')
        for q in ('water', 'पानी', 'gram', 'doctor'):
            g.fill('#sq', q); g.wait_for_timeout(500); g.screenshot(path=f'{OUT}/search-{q}-{wide}.png')
            if g.evaluate('document.documentElement.scrollWidth>innerWidth'): bad.append(f'{q} too wide at {wide}')
        g.fill('#sq', 'manger'); g.locator('.words a').first.tap(); g.wait_for_selector('.wordcard'); g.wait_for_timeout(500)
        g.screenshot(path=f'{OUT}/word-manger-{wide}.png', full_page=True)
        g.tap('#sv'); g.wait_for_timeout(300)
        if not g.evaluate("JSON.stringify(localStorage).includes('my-manger')"): bad.append('word not saved')
        g.tap('#backBtn'); g.wait_for_selector('#sq')
        if g.input_value('#sq') != 'manger': bad.append('search text lost after back')
        g.tap('#backBtn'); g.wait_for_timeout(500)
        if 'today' not in g.url and not g.url.endswith('/'): bad.append('back from search went to ' + g.url)
        for w in ('dépanneur', 'frette', "s'il vous plaît", 'pomme de terre', 'attache ta tuque'):
            g.goto('http://localhost:8000/#/word/' + w); g.wait_for_timeout(500)
            if not g.locator('.wordcard').count(): bad.append('no page for ' + w)
            if g.evaluate('document.documentElement.scrollWidth>innerWidth'): bad.append(f'{w} too wide at {wide}')
        g.goto('http://localhost:8000/#/dictionary'); g.wait_for_timeout(500); g.screenshot(path=f'{OUT}/dictionary-{wide}.png')
        # address opened twice, a page that hides the button
        g.goto('http://localhost:8000/#/zero/' + g.evaluate("fetch('data/v2/zero.json').then(r=>r.json()).then(z=>z.lessons[0].id)")); g.wait_for_timeout(600)
        if g.locator('#findBtn').is_visible(): bad.append('button visible inside a lesson')
        # the tap-a-word sheet shows Nepali
        g.goto('http://localhost:8000/#/word/maison'); g.wait_for_timeout(500); g.locator('.tapfr').first.tap(); g.wait_for_timeout(500)
        print('sheet:', g.locator('.sheet').inner_text().replace('\n', ' | ') if g.locator('.sheet').count() else 'none')
        g.screenshot(path=f'{OUT}/sheet-{wide}.png'); c.close()
    # the dictionary works offline
    c = b.new_context(viewport={'width': 390, 'height': 844}); g = c.new_page(); g.goto('http://localhost:8000/'); g.evaluate('navigator.serviceWorker.ready'); g.wait_for_timeout(8000); c.set_offline(True)
    g.goto('http://localhost:8000/#/search'); g.reload(); g.wait_for_selector('#sq'); g.fill('#sq', 'पानी'); g.wait_for_timeout(1500)
    if 'eau' not in g.inner_text('#sr'): bad.append('offline: ' + g.inner_text('#sr')[:100])
    b.close()
print('\n'.join(bad) or 'PASS'); sys.exit(bool(bad))
