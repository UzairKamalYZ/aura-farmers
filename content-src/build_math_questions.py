# Source for src/data/questions/mathematics.json: personal "Aura Booster" word problems.
# Style: Dutch "vergelijkingsvraagstukken" solved with a strokenschema (strip diagram),
# based on Hamdan's school worksheets. Every answer is computed here, never typed by hand.
#
# Run: python3 content-src/build_math_questions.py
#
# A question with "players": [...] is personal: it never appears in the normal quest or
# bonus missions, only as an Aura Booster for the listed players. To give boosters to
# another player, add their id to PLAYERS below (or write a new list for them).
import json, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'questions', 'mathematics.json')
PLAYERS = ['hamdan']
CAT = 'mathematics'
questions = []


def add(sub, diff, text, answer, wrong, expl, hint, unit='', players=PLAYERS, source=None):
    fmt = lambda v: v if isinstance(v, str) else (f'{v} {unit}'.strip())
    ans = fmt(answer)
    opts = [ans]
    for w in wrong:
        f = fmt(w)
        if f not in opts and (isinstance(w, str) or w > 0):
            opts.append(f)
    step = max(1, (answer if isinstance(answer, int) else 10) // 10)
    k = 1
    while len(opts) < 4:  # pad with nearby values if mistakes collide
        for cand in (answer + step * k, answer - step * k):
            f = fmt(cand)
            if len(opts) < 4 and f not in opts and cand > 0:
                opts.append(f)
        k += 1
    opts = opts[:4]
    # Deterministic, non-alphabetical order; the app shuffles again per player.
    opts = sorted(opts, key=lambda o: (hash_str(o + text) % 97))
    n = len(questions) + 1
    questions.append({
        'id': f'{CAT}_h{n:03d}', 'category': CAT, 'subcategory': sub, 'difficulty': diff,
        'type': 'multiple-choice', 'question': text, 'image': None, 'audio': None,
        'options': opts, 'correctAnswer': ans, 'explanation': expl, 'hint': hint,
        'weight': 1, 'language': 'nl', 'tags': ['strokenschema', sub], 'active': True,
        'bonusEligible': False, 'players': players, 'source': source,
    })


def hash_str(s):
    h = 7
    for ch in s:
        h = (h * 31 + ord(ch)) % 1000003
    return h


# ---------------------------------------------------------------- from the worksheets
add('vergelijken', 'medium',
    'Een bloemenzaak verkoopt bloempotten in 3 groottes. De kleinste pot kost 1/3 van de prijs van de middelgrote pot. '
    'Voor de grootste pot betaal je 180 euro. Dat is dubbel zoveel als voor de middelgrote pot. '
    'Hoeveel betaal je als je 1 pot van elke soort koopt?',
    300, ['337,50 euro', 270, 360],
    'Grootste pot = 180 euro. Dat is dubbel zoveel als de middelgrote: 180 : 2 = 90 euro. '
    'De kleinste kost 1/3 van de middelgrote: 90 : 3 = 30 euro. Samen: 180 + 90 + 30 = 300 euro.',
    'Begin bij de pot waarvan je de prijs kent. "Dubbel zoveel" betekent: deel door 2.', unit='euro', source='Toetsvraag 4')

add('breuk_van', 'easy',
    'Een tuincentrum heeft 245 plantjes. Voor de middag verkopen ze 3/5 van de plantjes. '
    'Hoeveel plantjes blijven er na de middag over?',
    98, [147, 49, 196],
    'Teken een strook in 5 gelijke delen: 245 : 5 = 49 per deel. Verkocht: 3 delen = 49 x 3 = 147. '
    'Over: 2 delen = 49 x 2 = 98 plantjes.',
    'Verdeel de strook in 5 delen. Hoeveel delen blijven er over?', unit='plantjes', source='Toetsvraag 3')

add('breuk_meer', 'hard',
    'Jente heeft 300 postzegels met dieren erop. Dat is 3/7 meer dan zijn aantal postzegels zonder dieren erop. '
    'Hoeveel postzegels zonder dieren heeft Jente?',
    210, [700, 129, 390],
    '"3/7 meer dan zonder" betekent: zonder = 7 delen, met = 7 + 3 = 10 delen. '
    '300 : 10 = 30 per deel. Zonder dieren: 7 x 30 = 210 postzegels.',
    'De strook "zonder" heeft 7 delen. De strook "met" is 3 delen langer.', unit='postzegels', source='Extra toetsvraag')

add('ketting', 'hard',
    'Jente heeft 300 postzegels met dieren en 210 zonder dieren. Die 300 is de helft van het totale aantal postzegels dat Kim heeft. '
    'Kim heeft in totaal 1/3 van het aantal postzegels dat Mo heeft. Mo zegt: "Ik heb het grootste aantal." '
    'Heeft hij gelijk, en hoeveel postzegels hebben de 3 kinderen samen?',
    'Ja · samen 2910 postzegels',
    ['Nee · samen 2910 postzegels', 'Ja · samen 2700 postzegels', 'Nee · samen 1410 postzegels'],
    'Jente: 300 + 210 = 510. 300 is de helft van Kim: Kim = 300 x 2 = 600. Kim is 1/3 van Mo: Mo = 600 x 3 = 1800. '
    'Mo heeft het meest, dus hij heeft gelijk. Samen: 510 + 600 + 1800 = 2910 postzegels.',
    'Reken eerst Kim uit (de helft van Kim = 300), dan Mo (Kim is 1/3 van Mo).', source='Extra toetsvraag')

# ---------------------------------------------------------------- variations
# "Hoeveel blijft er over?" — fraction of a total (easy)
for total, thing, a, b, ctx in [
    (320, 'stickers', 3, 8, 'Lina heeft {t} stickers. Ze geeft 3/8 ervan weg aan haar vrienden.'),
    (180, 'knikkers', 2, 9, 'In een pot zitten {t} knikkers. Hamdan haalt er 2/9 uit.'),
    (360, 'euro', 5, 12, 'Papa heeft {t} euro. Hij geeft 5/12 uit aan boodschappen.'),
    (420, 'kaartjes', 4, 7, 'Voor een voetbalmatch zijn er {t} kaartjes. In de voorverkoop gaat 4/7 van de kaartjes weg.'),
    (150, 'bladzijden', 2, 5, 'Een boek heeft {t} bladzijden. Ahmed heeft al 2/5 van het boek gelezen.'),
    (264, 'appels', 5, 6, 'Een boer plukt {t} appels. Hij verkoopt 5/6 ervan op de markt.'),
]:
    part = total // b
    used, left = part * a, part * (b - a)
    q = 'Hoeveel blijft er over?' if thing != 'bladzijden' else 'Hoeveel bladzijden moet hij nog lezen?'
    add('breuk_van', 'easy', ctx.format(t=total) + ' ' + q, left, [used, part, total - part],
        f'Strook in {b} gelijke delen: {total} : {b} = {part} per deel. Weg: {a} delen = {used}. '
        f'Over: {b - a} delen = {part} x {b - a} = {left} {thing}.',
        f'Deel eerst {total} door {b}.', unit=thing)

# "k keer zoveel, samen S" (easy/medium)
for s, k, a_name, b_name, thing in [
    (96, 3, 'Noor', 'Sam', 'snoepjes'), (150, 4, 'de grote klas', 'de kleine klas', 'boeken'),
    (84, 2, 'Hamdan', 'Muhammad', 'punten'), (240, 5, 'de vrachtwagen', 'de bestelwagen', 'dozen'),
]:
    small = s // (k + 1)
    big = small * k
    add('keer_zoveel', 'easy' if k <= 3 else 'medium',
        f'{a_name[0].upper() + a_name[1:]} heeft {k} keer zoveel {thing} als {b_name}. Samen hebben ze {s} {thing}. '
        f'Hoeveel {thing} heeft {a_name}?',
        big, [small, s // k, s - k],
        f'Strokenschema: {b_name} = 1 strook, {a_name} = {k} stroken. Samen {k + 1} stroken = {s}. '
        f'1 strook = {s} : {k + 1} = {small}. {a_name[0].upper() + a_name[1:]}: {small} x {k} = {big} {thing}.',
        f'Tel alle stroken samen: 1 + {k}.', unit=thing)

# "samen S, A heeft D meer dan B" (medium)
for s, d, a_name, b_name, thing in [
    (120, 20, 'Yasmin', 'Lotte', 'kralen'), (75, 15, 'het rode team', 'het blauwe team', 'doelpunten'),
    (500, 140, 'de bakker', 'de slager', 'euro'), (230, 46, 'Uzair', 'Hamdan', 'kaartjes'),
]:
    b_val = (s - d) // 2
    a_val = b_val + d
    add('verschil', 'medium',
        f'{a_name[0].upper() + a_name[1:]} en {b_name} hebben samen {s} {thing}. {a_name[0].upper() + a_name[1:]} heeft er {d} meer dan {b_name}. '
        f'Hoeveel {thing} heeft {b_name}?',
        b_val, [a_val, s // 2, s - d],
        f'Haal eerst het verschil weg: {s} - {d} = {s - d}. Nu zijn de twee stroken even lang: '
        f'{s - d} : 2 = {b_val}. {b_name[0].upper() + b_name[1:]} heeft {b_val} {thing} (en {a_name} {a_val}).',
        'Haal het verschil eerst van het totaal af.', unit=thing)

# Three sizes, like the flower pots (medium)
for big, thing, item, mult, frac in [
    (240, 'euro', 'fietsen', 2, 4), (150, 'euro', 'tenten', 3, 5), (96, 'euro', 'rugzakken', 2, 3),
    (420, 'euro', 'televisies', 3, 7),
]:
    mid = big // mult
    small = mid // frac
    total = big + mid + small
    word = 'dubbel' if mult == 2 else 'drie keer'
    add('vergelijken', 'medium',
        f'Een winkel verkoopt {item} in 3 groottes. De kleinste kost 1/{frac} van de prijs van de middelgrote. '
        f'De grootste kost {big} euro. Dat is {word} zoveel als de middelgrote. '
        f'Hoeveel betaal je voor 1 van elke soort?',
        total, [big + mid, big + big // frac + mid, big * 2],
        f'Grootste = {big}. Middelgrote = {big} : {mult} = {mid}. Kleinste = 1/{frac} van {mid} = {mid} : {frac} = {small}. '
        f'Samen: {big} + {mid} + {small} = {total} euro.',
        f'Begin bij de grootste. "{word.capitalize()} zoveel" betekent: deel door {mult}.', unit='euro')

# "X is a/b meer dan Y" (hard)
for x, a, b, thing, x_desc, y_desc in [
    (240, 1, 5, 'knikkers', 'Lisa heeft 240 knikkers', 'Tom'),
    (360, 2, 7, 'kaarten', 'Hamdan heeft 360 voetbalkaarten', 'zijn neef'),
    (330, 4, 7, 'euro', 'De nieuwe fiets kost 330 euro', 'de oude fiets'),
    (156, 5, 8, 'leerlingen', 'Er zitten 156 leerlingen in het 5de leerjaar', 'het 4de leerjaar'),
]:
    part = x // (a + b)
    y = part * b
    verb = 'kost' if thing == 'euro' else 'heeft'
    add('breuk_meer', 'hard',
        f'{x_desc}. Dat is {a}/{b} meer dan {y_desc}. Hoeveel {verb} {y_desc}?'.replace('Hoeveel heeft het 4de leerjaar', 'Hoeveel leerlingen zitten er in het 4de leerjaar'),
        y, [x - x * a // b if x * a % b == 0 else x - part, part * a, x + part * a],
        f'{y_desc[0].upper() + y_desc[1:]} = {b} delen. "{a}/{b} meer" = {b} + {a} = {a + b} delen = {x}. '
        f'1 deel = {x} : {a + b} = {part}. {y_desc[0].upper() + y_desc[1:]}: {b} x {part} = {y} {thing}.',
        f'De kleinere strook heeft {b} delen, de grotere {a + b}.', unit=thing)

# "X is a/b minder dan Y" (hard)
for x, a, b, thing, x_desc, y_desc, ask in [
    (150, 1, 4, 'euro', 'In de solden kost een jas 150 euro', 'de gewone prijs', 'Wat is de gewone prijs?'),
    (210, 3, 10, 'bezoekers', 'Op zondag kwamen er 210 bezoekers naar het museum', 'zaterdag', 'Hoeveel bezoekers kwamen er op zaterdag?'),
    (96, 2, 5, 'punten', 'Muhammad scoorde 96 punten', 'Hamdan', 'Hoeveel punten scoorde Hamdan?'),
]:
    part = x // (b - a)
    y = part * b
    add('breuk_minder', 'hard', f'{x_desc}. Dat is {a}/{b} minder dan {y_desc}. {ask}',
        y, [x + part * a - part, x + x * a // b if x * a % b == 0 else x + part, x - part * a],
        f'{y_desc[0].upper() + y_desc[1:]} = {b} delen. "{a}/{b} minder" = {b} - {a} = {b - a} delen = {x}. '
        f'1 deel = {x} : {b - a} = {part}. {y_desc[0].upper() + y_desc[1:]}: {b} x {part} = {y} {thing}.',
        f'De grote strook heeft {b} delen, de kleine {b - a}.', unit=thing)

# Chains like the stamps question (hard)
for start, half_name, third_name, thing in [
    (120, 'Sara', 'Jonas', 'stickers'), (250, 'Ali', 'Emma', 'punten'),
]:
    second = start * 2
    third = second * 3
    total = start + second + third
    add('ketting', 'hard',
        f'Mila heeft {start} {thing}. Dat is de helft van wat {half_name} heeft. '
        f'{half_name} heeft 1/3 van het aantal {thing} van {third_name}. Hoeveel {thing} hebben ze samen?',
        total, [start + second, start + start // 2 + start // 6, start + second + second // 3],
        f'{half_name}: {start} x 2 = {second}. {third_name}: {second} x 3 = {third}. '
        f'Samen: {start} + {second} + {third} = {total} {thing}.',
        f'"De helft van {half_name}" is {start}, dus {half_name} heeft het dubbele.', unit=thing)

ids = [q['id'] for q in questions]
assert len(ids) == len(set(ids))
for q in questions:
    assert q['correctAnswer'] in q['options'] and len(set(q['options'])) == 4, q
with open(OUT, 'w', encoding='utf-8') as f:
    json.dump({'category': CAT, 'questions': questions}, f, ensure_ascii=False, indent=1)
print(f'{len(questions)} questions -> {OUT}')
