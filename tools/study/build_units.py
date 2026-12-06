# -*- coding: utf-8 -*-
"""훈련장 단원 데이터 빌드 — 원본(에듀개발실 v2.0) + 신규 단원 + 지문 다시 쓰기 → shinsi-study/data/study/

사용: python -I -X utf8 tools/study/build_units.py <에듀개발실 zip 을 푼 data/study 경로>
- 1~7단원: 원본 그대로 + rewrite_uXX.py 의 지문 덮어쓰기(문제 · 보기 · 정답은 손대지 않음)
- 8단원: 원본 _staging b1 + b2 (Q01~30) + src/u08_rest.py (Q31~50)
- 9~11단원: src/u09.py · u10.py · u11.py
- 검사: 마커 = target, 단서 구절 = 본문 부분 문자열, 보기 4, 배점 합 100, 난이도 10/30/10, 어휘 중복 없음
"""
import json, os, re, sys, importlib.util, collections

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(REPO, 'shinsi-study', 'data', 'study')
MARK = re.compile(r'\[\[(V\d+)\]\]')
PTS = {'easy': 1, 'medium': 2, 'hard': 3}

DISCLAIMER = "본 학습 콘텐츠는 교육 목적의 자체 창작 문항으로 구성되어 있으며, 국사편찬위원회 및 한국사능력검정시험과 어떠한 공식 제휴·승인 관계도 없습니다."
STORAGE = {"progress": "shinsi_study_progress_v2", "wrong_queue": "shinsi_wrong_queue_v2", "vocab_mastery": "shinsi_vocab_mastery_v2",
           "hero_unlocks": "shinsi_hero_unlocks_v2", "revive_talisman": "shinsi_danbi_talisman_count"}


def load_src(name):
    p = os.path.join(HERE, 'src', name + '.py')
    if not os.path.exists(p):
        return None
    spec = importlib.util.spec_from_file_location(name, p)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def vocab_item(t, era, hero):
    vid, word, hanja, meaning, distract, tip, brk = t
    br = []
    if hanja != '-' and brk:
        for part in brk.split('|'):
            ch, he = part.split(':', 1)
            br.append({"char": ch, "hun_eum": he})
    return {"vid": vid, "word": word, "hanja": hanja, "era_code": era, "hero_tag": hero,
            "easy_meaning": meaning, "distractor_meanings": list(distract),
            "puzzle_hanja_eligible": hanja != '-' and 2 <= len(hanja) <= 3,
            "hanja_breakdown": br, "danbi_tip": tip}


def question(unit_no, n, t, era, hero):
    diff, topic, prompt, easy, clues, q, choices, ans, hint, expl = t
    return {"qid": "SH_U%02d_Q%02d" % (unit_no, n), "number": n, "difficulty": diff, "points": PTS[diff],
            "era_code": era, "hero_tag": hero, "topic_keyword": topic,
            "asset_meta": {"type": "none", "path": None, "license": None, "credit": None},
            "step1_decode": {"prompt_context": prompt, "easy_translation": easy,
                             "target_vocab_ids": MARK.findall(prompt), "clue_highlight_phrases": list(clues)},
            "step2_quiz": {"question": q, "choices": list(choices), "answer_index": ans, "danbi_hint": hint, "explanation": expl}}


def wrap(meta, vocab, qs):
    meta = dict(meta)
    meta.update({"total_questions": len(qs), "total_points": sum(q['points'] for q in qs), "total_vocab": len(vocab), "storage_keys": STORAGE})
    return {"schema_version": "2.0", "program_name": "신시 초등 한국사 실력 훈련", "disclaimer": DISCLAIMER,
            "unit_meta": meta, "vocab_items": vocab, "questions": qs}


def render(prompt, vmap):
    return MARK.sub(lambda m: vmap[m.group(1)]['word'] if m.group(1) in vmap else m.group(0), prompt)


def check(units):
    errs = []
    vmap, seen_q = {}, set()
    for u in units:
        for v in u['vocab_items']:
            if v['vid'] in vmap:
                errs.append('어휘 중복 ' + v['vid'])
            vmap[v['vid']] = v
            if v['hanja'] != '-' and len(v['hanja_breakdown']) != len(v['hanja']):
                errs.append(v['vid'] + ' 한자 분해 길이')
    for u in units:
        uid = u['unit_meta']['unit_id']
        qs = u['questions']
        c = collections.Counter(q['difficulty'] for q in qs)
        if len(qs) != 50 or sum(q['points'] for q in qs) != 100:
            errs.append('%s 문항 %d · 배점 %d · %s' % (uid, len(qs), sum(q['points'] for q in qs), dict(c)))
        own = {v['vid'] for v in u['vocab_items']}
        for q in qs:
            s1, s2 = q['step1_decode'], q['step2_quiz']
            if q['qid'] in seen_q:
                errs.append('문항 중복 ' + q['qid'])
            seen_q.add(q['qid'])
            found = MARK.findall(s1['prompt_context'])
            if sorted(found) != sorted(s1['target_vocab_ids']) or not (1 <= len(found) <= 3):
                errs.append(q['qid'] + ' 마커 ' + ','.join(found))
            for v in found:
                if v not in vmap:
                    errs.append(q['qid'] + ' 모르는 어휘 ' + v)
                elif v not in own:
                    errs.append(q['qid'] + ' 다른 단원 어휘 ' + v)
            text = render(s1['prompt_context'], vmap)
            if '단비' in text:
                errs.append(q['qid'] + ' 지문에 단비')
            for cl in s1['clue_highlight_phrases']:
                if cl not in text:
                    errs.append(q['qid'] + ' 단서 불일치 「' + cl + '」')
            if len(s2['choices']) != 4 or not (0 <= s2['answer_index'] < 4) or len(set(s2['choices'])) != 4:
                errs.append(q['qid'] + ' 보기/정답')
            if MARK.search(s1['easy_translation'] or ''):
                errs.append(q['qid'] + ' 쉬운 풀이 마커')
    return errs


def apply_rewrite(qs, rw):
    """지문 · 단서(· 쉬운 풀이 · 질문 문장)만 덮어쓴다. 보기 · 정답은 그대로. 대상 어휘는 새 지문의 마커에서 다시 뽑는다."""
    if not rw:
        return
    for q in qs:
        r = rw.R.get(q['number'])
        if r:
            s1 = q['step1_decode']
            s1['prompt_context'] = r[0]
            s1['target_vocab_ids'] = MARK.findall(r[0])
            s1['clue_highlight_phrases'] = list(r[1])
            if len(r) > 2 and r[2]:
                s1['easy_translation'] = r[2]
            if len(r) > 3 and r[3]:
                q['step2_quiz']['question'] = r[3]


def main(src_dir):
    units = []
    for n in range(1, 8):
        d = json.load(open(os.path.join(src_dir, 'unit_%02d.json' % n), encoding='utf-8'))
        apply_rewrite(d['questions'], load_src('rewrite_u%02d' % n))
        units.append(d)

    # 8단원
    st = os.path.join(src_dir, '_staging')
    b1 = json.load(open(os.path.join(st, 'unit_08_b1.json'), encoding='utf-8'))
    b2 = json.load(open(os.path.join(st, 'unit_08_b2.json'), encoding='utf-8'))
    rest = load_src('u08_rest')
    era8, hero8 = 'ERA_06_JOSEON_LATE', 'HERO_YISUNSHIN'
    qs8 = b1['questions_part1'] + b2['questions_part2'] + [question(8, 31 + i, t, era8, hero8) for i, t in enumerate(rest.QS)]
    apply_rewrite(qs8, load_src('rewrite_u08'))
    units.append(wrap({"unit_id": "unit_08", "unit_number": 8, "title": "조선 후기의 변화와 새로운 움직임", "era_code": era8, "hero_tag": hero8},
                      b1['vocab_items_part1'] + b2['vocab_items_part2'], qs8))

    for n in (9, 10, 11):
        m = load_src('u%02d' % n)
        if not m:
            continue
        vocab = [vocab_item(t, m.ERA, m.HERO) for t in m.VOCAB]
        qs = [question(n, i + 1, t, m.ERA, m.HERO) for i, t in enumerate(m.QS)]
        units.append(wrap({"unit_id": "unit_%02d" % n, "unit_number": n, "title": m.TITLE, "era_code": m.ERA, "hero_tag": m.HERO}, vocab, qs))

    errs = check(units)
    for e in errs:
        print('  ✗', e)
    tq = sum(len(u['questions']) for u in units)
    tv = sum(len(u['vocab_items']) for u in units)
    left = sum(1 for u in units for q in u['questions'] if '단비' in q['step1_decode']['prompt_context'])
    print('단원 %d · 문항 %d · 어휘 %d · 지문 단비 남음 %d · 오류 %d' % (len(units), tq, tv, left, len(errs)))
    if '--write' in sys.argv:
        os.makedirs(OUT, exist_ok=True)
        for u in units:
            with open(os.path.join(OUT, u['unit_meta']['unit_id'] + '.json'), 'w', encoding='utf-8', newline='\n') as f:
                json.dump(u, f, ensure_ascii=False, indent=2)
        with open(os.path.join(OUT, 'manifest.json'), 'w', encoding='utf-8', newline='\n') as f:
            json.dump({"schema_version": "2.0", "units": [u['unit_meta']['unit_id'] for u in units]}, f, ensure_ascii=False)
        print('→', OUT)


if __name__ == '__main__':
    main(sys.argv[1])
