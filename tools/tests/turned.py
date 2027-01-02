# Word cards the other way round, in real Chrome: the page fits the phone, and the French is not to be seen.   python3 turned.py
# Needs the server on port 8000, about 10 seconds. Good result: PASS. Logic: fast/turned.mjs.
import json
from common import *
bad = []
def ok(name, x):
    print('ok ' if x else 'BAD', name)
    if not x: bad.append(name)
W = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../data/words.json'))); W = W['words'] if isinstance(W, dict) else W
pic = next(w for w in W if w['fr'] == 'le passeport'); long = max(W, key=lambda w: len(w.get('en') or ''))
card = {'due': '2026-01-01T00:00:00.000Z', 'stability': 20, 'difficulty': 5, 'scheduled_days': 8, 'learning_steps': 0, 'reps': 5, 'lapses': 0, 'state': 2, 'last_review': '2025-12-24T00:00:00.000Z'}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome')
    for name, w, size in [('picture', next(x for x in W if x['fr'] == 'le pain') if any(x['fr'] == 'le pain' for x in W) else pic, (440, 956)), ('long', long, (320, 568))]:
        st = state(20); st['cards'] = {w['id']: card}
        p = b.new_context(viewport={'width': size[0], 'height': size[1]}, service_workers='block').new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e))); p.add_init_script(MOCK % 20)
        p.add_init_script("localStorage.setItem('tcf-french-hello','1');if(!localStorage.getItem('tcf-french-state-v1'))localStorage.setItem('tcf-french-state-v1',%s)" % json.dumps(json.dumps(st)))
        p.goto(U + '#/words'); p.wait_for_selector('#show'); p.wait_for_timeout(1500)
        ok(name + ': asks for the French', p.locator('#turned').count() == 1 and w['fr'] not in p.inner_text('.flash')); p.screenshot(path=S + f'turned-{name}.png')
        ok(name + ': fits the width', p.evaluate('document.documentElement.scrollWidth<=innerWidth')); box = p.locator('#show').bounding_box(); ok(name + ': the button is on the screen', box['y'] + box['height'] <= size[1])
        p.click('#show'); p.wait_for_timeout(500); ok(name + ': then the French', w['fr'] in p.inner_text('.flash')); ok(name + ': no errors', not errs)
print('FAIL: ' + ', '.join(bad) if bad else 'PASS')
raise SystemExit(bool(bad))
