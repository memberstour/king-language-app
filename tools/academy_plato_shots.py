#!/usr/bin/env python3
"""라이브 킹아카데미 플라토 독서토론논술 대표 화면을 아이폰 390×844로 찍습니다.
결과: /workspace/downloads/kinglingo-v25/
  04-plato-talk.png    4단계 플라톤식 질문 토론(단계 트랙 + AI 튜터 대화)
  05-plato-report.png  문해력 리포트(레이더 · 4영역 점수 · 강점/보완 · 내 논술)

사용:
  python3 tools/academy_plato_shots.py
  ACAD_BASE=http://127.0.0.1:8799/academy/ python3 tools/academy_plato_shots.py
"""
import os

_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

BASE = os.environ.get("ACAD_BASE", "https://memberstour.github.io/king-language-app/academy/")
OUT = os.environ.get("LINGO_SHOT_OUT", "/workspace/downloads/kinglingo-v25")
os.makedirs(OUT, exist_ok=True)
errors = []


def shot(page, name, scroll=None, top=False, wait=2400, pad=86):
    page.wait_for_timeout(wait)
    if scroll:
        page.evaluate("""([sel, pad]) => {
          const m = document.getElementById('main');
          const n = document.querySelector(sel);
          if (m && n) m.scrollTop = Math.max(0, n.offsetTop - pad);
        }""", [scroll, pad])
        page.wait_for_timeout(250)
    elif top:
        page.evaluate("() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")
        page.wait_for_timeout(150)
    path = os.path.join(OUT, name)
    page.screenshot(path=path)
    print("saved", path)


STRONG_ESSAY = ("좋은 질문은 사람을 바꾸고 세상을 바꾼다. 소크라테스는 답을 주는 대신 질문을 던져 사람들이 스스로 생각하게 했다. "
                "왜냐하면 질문에 답하려면 자신의 생각을 점검해야 하기 때문이다. 첫째, 질문은 스스로 이유를 찾게 한다. "
                "둘째, 질문은 다른 사람의 생각까지 움직여 변화를 만든다. 그러나 질문만 하고 실천하지 않으면 소용이 없다. "
                "다른 관점에서는 질문이 시간을 낭비할 수 있다고 말하지만, 나는 질문이 토론을 깊게 만든다고 생각한다. "
                "따라서 우리는 궁금한 것을 묻고 그 답을 실천해야 한다.")

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE, wait_until="load")
    page.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
    page.wait_for_timeout(600)
    page.evaluate("() => { window.KingAcadStore.resetAll(); }")
    page.wait_for_timeout(200)

    # 세 번 읽기 완료 (API로 빠르게)
    page.evaluate("""() => {
      const K = window.KingAcademy, T = window.KingPlato.textById('pl-1');
      K.openPlatoText('pl-1');
      K.__ui.view = 'platoRead'; K.render();
      K.platoReadInput('sum', '소크라테스는 질문을 던져 사람들이 스스로 생각하게 했다');
      K.platoStep1Go();
      T.reading.step2.evidence.forEach(function (q, i) { K.platoEvPick(i, q.answer); });
      K.platoReadInput('question', '글쓴이는 왜 질문이 세상을 바꾼다고 했을까?');
      K.platoStep2Go();
      K.platoStancePick(0);
      K.platoReadInput('view', '질문을 하면 스스로 이유를 찾게 되어 생각이 깊어지기 때문이다');
      K.platoStep3Go();
    }""")
    page.wait_for_timeout(400)
    page.click("#plToTalk")
    page.wait_for_timeout(400)

    for ans in [
        "질문을 던졌어요",
        "스스로 생각하게 하고 당연한 것을 다시 보게 하는 질문이다",
        "찬성한다. 왜냐하면 질문을 하면 스스로 이유를 찾기 때문이다.",
    ]:
        page.fill("#plTalkInput", ans)
        page.click("#plTalkSend")
        page.wait_for_timeout(300)
    shot(page, "04-plato-talk.png", scroll=".pl-talk-track", pad=86)

    # 4번째 대답 → 토론 완료 → 글쓰기 → 루브릭 → 리포트
    page.fill("#plTalkInput", "나는 수업 시간에 왜 이 공식이 이렇게 되는지 묻고 싶다")
    page.click("#plTalkSend")
    page.wait_for_timeout(300)
    page.evaluate("""(essay) => {
      const K = window.KingAcademy;
      K.platoKwToggle(0); K.platoKwToggle(1);
      K.platoWriteInput('brain', '질문은 스스로 생각하게 하므로 중요하고, 다른 사람의 생각까지 움직인다');
      K.platoWrite1Go();
      K.platoWriteInput('intro', '좋은 질문은 사람을 바꾸고 세상을 바꾼다.');
      K.platoWriteInput('body', '소크라테스는 답을 주는 대신 질문을 던져 스스로 생각하게 했다. 왜냐하면 질문은 자신의 생각을 점검하게 하기 때문이다.');
      K.platoWriteInput('conclusion', '따라서 우리는 궁금한 것을 묻고 그 답을 실천해야 한다.');
      K.platoWrite2Go();
      K.platoWriteInput('essay', essay);
      K.platoWrite3Go();
      K.platoOpenReport('pl-1');
    }""", STRONG_ESSAY)
    page.wait_for_timeout(500)
    shot(page, "05-plato-report.png", top=True)

    print("console errors:", errors[:5])
    b.close()
print("done")
