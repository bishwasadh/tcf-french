"""Checked texts and recordings (js/feedback.js) with a pretend microphone. Needs a server on port 8000 (see README) and a recording to "speak":
  WAV=/path/one-sentence.wav SAYS="the sentence in it" python3 feedback.py      LT=http://localhost:8099 asks a LanguageTool of your own, otherwise a small saved answer is used.
CHROME=/path/to/chrome if it is not at /usr/bin/google-chrome. Good result: PASS."""
import json, os, sys, urllib.request, urllib.parse
from common import *
WAV, SAYS, LT = os.environ.get('WAV'), os.environ.get('SAYS', ''), os.environ.get('LT'); bad = []
def ok(c, what): print(('ok   ' if c else 'BAD  ') + what); c or bad.append(what)
TEXT = "Salut Paul, comment ça va ? Je t'écris parce que je veut t'inviter à mon anniversaire samedi prochain. La fête est a sept heures chez moi. Ma femme va préparer le repas et les enfants va jouer dans le jardin. Tu peux apporter un gateau. Je suis 25 ans et je habite à Toronto. A bientôt, Sam."
def saved(t):      # what LanguageTool says about TEXT, cut down
    M = []
    for w, good, rule, cat in [('je veut', 'je veux', 'ACCORD_R_PERS_VERBE', 'CAT_GRAMMAIRE'), (' a sept', ' à sept', 'A_ACCENT', 'CAT_GRAMMAIRE'), ('gateau', 'gâteau', 'FR_SPELLING_RULE', 'TYPOS'), ('Je suis 25', "J'ai 25", 'WRONG_ETRE_VPPA', 'CAT_GRAMMAIRE'), ('je habite', "j'habite", 'ELISION', 'CAT_ELISION')]:
        i = t.find(w)
        if i >= 0: M.append({'offset': i, 'length': len(w), 'message': '', 'replacements': [{'value': good}], 'rule': {'id': rule, 'category': {'id': cat}}})
    return {'matches': M}
asked = []
def answer(route):
    t = urllib.parse.parse_qs(route.request.post_data)['text'][0]; asked.append(t)
    body = urllib.request.build_opener(urllib.request.ProxyHandler({})).open(LT + '/v2/check', urllib.parse.urlencode({'text': t, 'language': 'fr'}).encode()).read() if LT else json.dumps(saved(t)).encode()
    route.fulfill(status=200, headers={'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json'}, body=body)
def wide(p): return p.evaluate("document.documentElement.scrollWidth-innerWidth")
with sync_playwright() as pw:
    args = ['--no-sandbox', '--headless=new', '--disable-gpu', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] + ([f'--use-file-for-fake-audio-capture={WAV}%noloop'] if WAV else [])
    b = pw.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome', args=args)
    st = state(41, path='some', createdAt='2026-12-01')
    for w, h, name in [(390, 844, 'phone'), (1280, 800, 'desktop')]:
        p = page(b, st, dark=True, w=w, h=h); p.route('**/api.languagetool.org/**', answer); p.goto(U + '#/writing/t1'); p.wait_for_selector('#txt')
        # ---------- writing ----------
        p.fill('#txt', TEXT); asked.clear(); p.wait_for_timeout(300); ok(not asked, f'{name}: nothing is sent before a tap')
        ok('LanguageTool' in p.inner_text('#ltOut'), f'{name}: says where the text goes'); p.click('#ltOut [data-check]'); p.wait_for_selector('#ltOut .fb'); t = p.inner_text('#ltOut')
        ok(asked[0] == TEXT and len(asked) <= 3, f'{name}: asked {len(asked)} times'); ok('to fix' in t, f'{name}: mistakes are counted'); ok('je veux' in t.replace('\n', ' ') or 'veux' in t, f'{name}: shows the right form')
        better = p.inner_text('#ltOut .fb-text.good'); ok("J'ai 25 ans et j'habite" in better and 'gâteau' in better and 'les enfants vont jouer' in better, f'{name}: corrected version'); ok('Rough level' in t and '6,569' in p.inner_html('#ltOut'), f'{name}: rough level with its reason'); print('     ', p.inner_text('#ltOut .fb-level')[:160].replace('\n', ' | '))
        p.screenshot(path=S + f'fb-writing-{name}.png', full_page=True); ok(wide(p) <= 0, f'{name}: fits the screen')
        p.click('#ltOut mark >> nth=0'); p.wait_for_timeout(200); ok(p.locator('#ltOut li.lit').count() == 1, f'{name}: a marked word leads to its reason')
        p.click('#ltOut [data-put]'); ok("J'ai 25 ans" in p.input_value('#txt'), f'{name}: use this version'); p.click('#save'); p.wait_for_selector('.mtext'); s = p.evaluate("JSON.parse(localStorage.getItem('tcf-french-state-v1')).writings.at(-1)"); ok(s.get('mark', 0) > 0 and bool(s.get('lvl')), f'{name}: the level of the first try is saved with the text ({s.get("lvl")}, {s.get("mark")})')
        ok(not p.errs, f'{name}: no errors {p.errs[:2]}')
        # ---------- speaking ----------
        if WAV and name == 'phone':
            p.goto(U + '#/questions'); p.wait_for_selector('[data-rec]'); p.click('[data-rec]'); p.wait_for_selector('[data-stop]'); p.wait_for_timeout(5200); p.click('[data-stop]'); p.wait_for_selector('[data-go]:not(.tabs2 *)'); p.click('[data-chk] [data-go]'); p.wait_for_selector('.fb-get'); ok('59 MB' in p.inner_text('.fb-get'), 'says how big the download is'); p.screenshot(path=S + 'fb-get.png', full_page=True)
            p.click('[data-get]'); p.wait_for_selector('[data-chk] .fb', timeout=90000); t = p.inner_text('[data-chk]'); print('      heard:', p.inner_text('[data-chk] .fb-text')); p.screenshot(path=S + 'fb-answer.png', full_page=True); ok('heard' in t, 'free answer: shows what it heard'); ok('Talk for at least 30 seconds' in t, 'free answer: no level for a short answer')
            p.click('.fb-mine summary'); p.fill('.fb-mine textarea', SAYS + ' Bonjour chocolat.'); p.click('[data-cmp]'); p.wait_for_selector('[data-out] .fb-list'); o = p.inner_text('[data-out]'); ok('chocolat' in p.inner_text('[data-out] .fb-list'), 'free answer: a word that was not said is found'); p.screenshot(path=S + 'fb-compare.png', full_page=True); ok(wide(p) <= 0, 'free answer: fits the screen')
            p.goto(U + '#/settings'); p.click('[data-pane=hear] > summary'); p.click('#hearBox [data-try]'); p.wait_for_function("document.querySelector('#hearBox [data-st]').textContent.includes('The app said')", timeout=60000); ok('It works on this device' in p.inner_text('#hearBox'), 'Me: Test it understands the voice of the app')
            ok(not p.errs, f'speaking: no errors {p.errs[:2]}')
    b.close()
print('PASS' if not bad else f'FAILED: {bad}'); sys.exit(bool(bad))
