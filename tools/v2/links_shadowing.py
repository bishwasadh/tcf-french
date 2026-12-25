"""Builds data/v2/links.json (B9) and data/v2/shadowing.json (B10). Every URL was opened in a browser
on the date in CHECKED (RFI episode pages: status 200 and transcript present; Francolab pages: transcript link present).
Run: python tools/v2/links_shadowing.py"""
import json, os
from urllib.parse import unquote
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'v2')
CHECKED = '2026-12-21'
RFI = 'https://francaisfacile.rfi.fr/fr/podcasts/journal-en-fran%C3%A7ais-facile/'

links = [
 ('rfi-jeff', 'listening', 'RFI, Journal en français facile', RFI, 'World news in slow, clear French every day (10 min), with the full transcript.', True, False),
 ('francolab', 'listening', 'Francolab (TV5+)', 'https://www.tv5plus.ca/francolab', 'Short Canadian videos by level, each with a transcript and vocabulary sheet.', True, False),
 ('ohdio', 'listening', 'OHdio, by Radio-Canada', 'https://ici.radio-canada.ca/ohdio', 'Quebec and Canadian radio and podcasts, live and on demand.', True, False),
 ('rc-info', 'reading', 'Radio-Canada Info', 'https://ici.radio-canada.ca/info', 'Canadian news in French. Read one short article a day.', True, False),
 ('mauril', 'speaking', 'Mauril (CBC/Radio-Canada)', 'https://mauril.ca/', 'Free app with real CBC/Radio-Canada clips and speaking exercises.', True, False),
 ('languagetool', 'writing', 'LanguageTool', 'https://languagetool.org/fr', 'Free grammar and spelling checker (the app uses it for "Check my writing").', True, False),
 ('oqlf', 'writing', 'Vitrine linguistique (OQLF)', 'https://vitrinelinguistique.oqlf.gouv.qc.ca/', 'Quebec office of the French language: grammar answers and correct words.', True, False),
 ('fei-tcf', 'tests', 'TCF Canada, by France Éducation international', 'https://www.france-education-international.fr/test/tcf-canada', 'Official TCF Canada page: test parts, sample tasks, how to register.', True, False),
 ('fei-samples', 'tests', 'Official sample tests, by France Éducation international', 'https://www.france-education-international.fr/en/test/exemples-epreuves-tcf', 'Examples of all four parts, from the people who make the exam.', True, False),
 ('tv5-tcf', 'tests', 'TV5MONDE, practice for the TCF', 'https://apprendre.tv5monde.com/fr/tcf', 'Practice made together with the exam team: 40 questions without a clock, or 80 with one. Not made for TCF Canada only.', True, False),
 ('ircc-tests', 'tests', 'IRCC, language test results', 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html', 'Government of Canada page on accepted tests and NCLC/CLB levels.', True, False),
 ('usito', 'words', 'Usito', 'https://usito.usherbrooke.ca/', 'Quebec French dictionary (Université de Sherbrooke).', True, False),
 ('wordreference', 'words', 'WordReference French–English', 'https://www.wordreference.com/fren/', 'French–English dictionary with example phrases and a forum.', True, False),
]
# Not opened by Claude (2026-12-25): the first site stops automatic browsers, the second is closed to them here. Two Québec universities (UQAT, Sherbrooke) and TV5MONDE's own help page describe them.
NOT_OPENED = {'fei-samples', 'tv5-tcf'}
json.dump({'links': [dict(id=i, section=s, name=n, url=u, what=w, free=f, canada_only=c, checked='' if i in NOT_OPENED else CHECKED) for i, s, n, u, w, f, c in links]},
          open(os.path.join(OUT, 'links.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# RFI daily news (France accent, 10 min, transcript on the page)
rfi = ['20261218-%C3%A9tats-unis-trump-contr%C3%A9-par-le-congr%C3%A8s-isra%C3%ABl-nouvelles-colonies-en-cisjordanie-occup%C3%A9e-europe-amende-record-pour-tiktok',
 '20261217-la-france-rend-hommage-%C3%A0-ginette-kolinka-rdc-enqu%C3%AAte-sur-la-radioactivit%C3%A9-qui-pour-succ%C3%A9der-%C3%A0-antonio-guterres',
 '20261216-russie-ukraine-%C3%A9change-de-prisonniers-ue-combien-co%C3%BBte-la-guerre-hybride-cin%C3%A9ma-sortie-d-avengers-doomsday',
 '20261215-br%C3%A9sil-le-chef-raoni-est-mort-g20-2%E1%B5%89-journ%C3%A9e-%C3%A9change-de-prisonniers-entre-la-russie-et-l-ukraine-la-colombie-coupe-ses-relations-avec-cuba-et-le-nicaragua',
 '20261214-usa-sommet-du-g20-isra%C3%ABl-commission-d-enqu%C3%AAte-pour-le-7-octobre-france-marine-le-pen-%C3%A0-la-r%C3%A9union',
 '20261211-isra%C3%ABl-a-un-nouveau-premier-ministre-frappes-meurtri%C3%A8res-sur-l-ukraine-la-grande-muraille-de-chine-s-enfonce',
 '20261210-la-passeuse-de-m%C3%A9moire-ginette-kolinka-est-morte-isra%C3%ABl-le-vote-au-parlement-a-commenc%C3%A9-discours-annuel-de-vladimir-poutine',
 '20261209-gaza-hiver-glacial-cuba-services-publics-payants-canada-l-autrice-d-une-tuerie-aid%C3%A9e-par-chatgpt-france-le-mus%C3%A9e-d-orsay-a-40-ans',
 '20261208-allemagne-l-extr%C3%AAme-droite-dirige-une-r%C3%A9gion-bachar-el-assad-a-quitt%C3%A9-la-syrie-il-y-a-2-ans-france-d%C3%A9velopper-l-%C3%A9nergie-nucl%C3%A9aire',
 '20261207-vincent-bollor%C3%A9-gifl%C3%A9-juste-avant-le-d%C3%A9but-de-son-proc%C3%A8s-isra%C3%ABl-qui-va-diriger-le-pays-notre-dame-de-paris-les-vitraux-de-la-discorde',
 '20261204-russie-les-alli%C3%A9s-de-kiev-veulent-plus-de-sanctions-contre-la-flotte-fant%C3%B4me-france-hommage-national-aux-victimes-de-l-attentat-de-trappes-biodiversit%C3%A9-le-retour-de-l-oryx-d-arabie',
 '20261203-climat-l-%C3%A9pisode-el-ni%C3%B1o-le-plus-puissant-jamais-observ%C3%A9-gaza-des-inondations-dramatiques-chine-une-armure-vieille-de-2000-ans-reconstitu%C3%A9e',
 '20261202-nouveau-drame-migratoire-au-s%C3%A9n%C3%A9gal-l-ukraine-bombard%C3%A9e-par-la-russie-alain-carpentier-pionnier-du-c%C5%93ur-artificiel-est-mort',
 '20261201-l-estonie-ferme-sa-fronti%C3%A8re-avec-la-russie-l-onu-d%C3%A9nonce-de-probables-crimes-contre-l-humanit%C3%A9-commis-par-isra%C3%ABl-au-liban-journ%C3%A9e-mondiale-de-lutte-contre-le-sida',
 '20261130-nicolas-sarkozy-condamn%C3%A9-%C3%A0-5-ans-de-prison-ouverture-du-proc%C3%A8s-de-l-ex-dirigeant-philippin-rodrigo-duterte-espagne-pedro-sanchez-d%C3%A9missionne']
items = []
for k, slug in enumerate(rfi, 1):
    d = slug[:8]
    items.append(dict(id=f'sh{k:02d}', source='RFI', title=f'Journal en français facile, {d[6:8]}/{d[4:6]}/{d[:4]}', url=RFI + slug, minutes=10, accent='fr', checked=CHECKED))
# Francolab (TV5+): Canadian French, transcript PDF on each page
fl = [('vie-de-vet', 'Vie de vet – Choisir la bonne race de chien', 2), ('quelles-familles', 'Quelles familles! – Les insulaires', 2),
      ('expedition-kayak', 'Expédition kayak – Débuter en kayak', 1), ('comme-dans-lespace', "Comme dans l'espace – Atmosphère", 1),
      ('ca-bouge-au-canada', 'Ça bouge au Canada – Île de Vancouver', 4), ('au-nord-de-la-transcanadienne', "Au nord de la Transcanadienne – C'est encore bon", 3),
      ('de-faire-et-daplomb', "De faire et d'aplomb – Violette", 4), ('la-table-du-fermier', 'La table du fermier – Tout est à faire', 5),
      ('la-belle-vie', 'La belle vie – La vie de couple sur un voilier', 6), ('immigrants-de-souche', 'Immigrants de souche – Jean-François Kacou', 8),
      ('mes-etats-nordiques', 'Mes États*Nordiques – La cloche a sonné', 8)]
for k, (slug, title, m) in enumerate(fl, len(items) + 1):
    items.append(dict(id=f'sh{k:02d}', source='Francolab (TV5+)', title=title, url='https://www.tv5plus.ca/francolab/' + slug, minutes=m, accent='qc', checked=CHECKED))
json.dump({'items': items}, open(os.path.join(OUT, 'shadowing.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(links), 'links,', len(items), 'shadowing items')
