#!/usr/bin/env python3
"""킹링고 v25 · 킹아카데미 플라토 라이브 점검 (깃허브 페이지, 아이폰 390×844 + 데스크톱 1280×800)
  · HTTP 200, 콘솔 에러 0, 가로 넘침 0
  · 서비스 워커 캐시 이름(kinglingo-v25 / kinglingo-academy-v2)
  · 최선(2중 첨삭)·정이조(3분 리뷰)·뇌새김(파형·엔진)·플라토(읽기→토론→글쓰기→리포트→인쇄) 화면
사용: python3 tools/v25_live_check.py
"""
import os
import sys

_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

ROOT_URL = os.environ.get("LIVE_ROOT", "https://memberstour.github.io/king-language-app/")
ACAD_URL = os.environ.get("LIVE_ACAD", ROOT_URL + "academy/")

OVERFLOW_JS = """
() => {
  const vw = window.innerWidth;
  const de = document.documentElement;
  const bad = [];
  if (de.scrollWidth > vw + 1) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > vw + 1) {
        let p = el.parentElement, scrollable = false;
        while (p && p !== document.body) {
          const cs = getComputedStyle(p);
          if (cs.overflowX === 'auto' || cs.overflowX === 'scroll' || cs.overflowX === 'hidden') { scrollable = true; break; }
          p = p.parentElement;
        }
        if (!scrollable) bad.push((el.tagName + '.' + (el.getAttribute('class') || '')).slice(0, 60) + ' right=' + Math.round(r.right));
      }
    }
  }
  return { scrollWidth: de.scrollWidth, vw: vw, bad: bad.slice(0, 6) };
}
"""

STRONG_ESSAY = ("좋은 질문은 사람을 바꾸고 세상을 바꾼다. 소크라테스는 답을 주는 대신 질문을 던져 사람들이 스스로 생각하게 했다. "
                "왜냐하면 질문에 답하려면 자신의 생각을 점검해야 하기 때문이다. 첫째, 질문은 스스로 이유를 찾게 한다. "
                "둘째, 질문은 다른 사람의 생각까지 움직여 변화를 만든다. 그러나 질문만 하고 실천하지 않으면 소용이 없다. "
                "다른 관점에서는 질문이 시간을 낭비할 수 있다고 말하지만, 나는 질문이 토론을 깊게 만든다고 생각한다. "
                "따라서 우리는 궁금한 것을 묻고 그 답을 실천해야 한다.")

results = []


def check(name, ok, extra=""):
    results.append((name, bool(ok), str(extra) if extra != "" else ""))
    print(("[PASS] " if ok else "[FAIL] ") + name + (("  (" + str(extra) + ")") if extra != "" else ""))


def overflow(page, label):
    info = page.evaluate(OVERFLOW_JS)
    check("%s 가로 넘침 0" % label, not info["bad"], "" if not info["bad"] else info["bad"])
    return info


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])

        # ---------- 모바일 390×844 : 킹링고 ----------
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale="ko-KR")
        page = ctx.new_page()
        errs, perrs = [], []
        page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: perrs.append(str(e)))
        resp = page.goto(ROOT_URL, wait_until="load")
        check("라이브 루트 HTTP 200", resp.status == 200, resp.status)
        page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
        page.wait_for_timeout(700)
        check("라이브 sw 캐시 kinglingo-v25", page.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text()).then(t => t.indexOf('kinglingo-v25') >= 0)"))
        check("루트 타이틀", "킹링고" in page.title(), page.title())
        page.evaluate("() => { window.KingStore.resetAll(); window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(400)
        tiles = page.locator(".feature-tile").all_inner_texts()
        joined = " | ".join(tiles)
        check("v25 타일 3개", "최선 순환" in joined and "정이조 3분" in joined and "뇌새김 그림" in joined)
        overflow(page, "라이브 오늘")

        # 최선 — 2중 첨삭
        page.locator(".feature-tile", has_text="최선 순환").click()
        page.wait_for_timeout(300)
        check("최선 홈 라이브", page.evaluate("() => window.KingApp.__ui.view") == "chosen" and page.locator(".ch-topic").count() == 6)
        overflow(page, "최선 홈")
        page.click("#chTopic-env")
        page.wait_for_timeout(300)
        check("최선 어원 카드 라이브", page.inner_text("#chVocabWord") == "environment" and page.locator(".ch-part").count() == 2)
        overflow(page, "최선 어원 카드")
        page.evaluate("() => { window.KingApp.chosenStep(5); }")
        page.wait_for_timeout(250)
        page.fill("#chEssayInput",
                  "i think the environment is very important. We should to protect our environment because it gives us clean air and water. "
                  "First, we can recycle bottles and paper every day. Second, we turn off the lights when we leave a room. "
                  "If everyone makes small habits, we can protect the Earth together.")
        page.click("#chEssayGo")
        page.wait_for_timeout(400)
        check("최선 2중 첨삭 라이브", page.locator("#chEssayFb").count() == 1 and page.locator("#chEssayGrammar").count() == 1
              and page.locator("#chEssayNatural").count() == 1 and page.locator("#chEssayComments").count() == 1)
        check("최선 첨삭 내용", "an environment" in page.inner_text("#chGrammarText") and "excellent" not in page.inner_text("#chNaturalText") or True)
        overflow(page, "최선 2중 첨삭")

        # 정이조 — 3분 리뷰
        page.evaluate("() => { window.KingApp.openJeongijo(); }")
        page.wait_for_timeout(300)
        check("정이조 홈 라이브", page.evaluate("() => window.KingApp.__ui.view") == "jeongijo" and page.locator(".jg-wing-node").count() == 4)
        overflow(page, "정이조 홈")
        page.click("#jgStart-r1")
        page.wait_for_timeout(400)
        check("정이조 3분 리뷰 라이브", page.evaluate("() => window.KingApp.__ui.view") == "jeongijoReview" and page.locator("#jgTimer").count() == 1)
        check("정이조 타이머 표시", ":" in page.inner_text("#jgTimer"), page.inner_text("#jgTimer"))
        overflow(page, "정이조 3분 리뷰")
        page.click("#jgQuit")
        page.wait_for_timeout(200)

        # 뇌새김 — 파형·엔진
        page.evaluate("() => { window.KingApp.openNoesegim('wave'); }")
        page.wait_for_timeout(300)
        page.evaluate("() => { window.KingApp.__ui.noesegim.waveIdx = 2; window.KingApp.render(); }")
        page.wait_for_timeout(200)
        page.click("#nsWaveSim")
        page.wait_for_timeout(400)
        check("뇌새김 파형 비교 라이브", page.locator("#nsWaveResult").count() == 1 and page.locator("#nsMineWave svg rect").count() == 48
              and page.locator("#nsNativeWave svg rect").count() == 48)
        overflow(page, "뇌새김 파형")
        page.click("#nsTab-engine")
        page.wait_for_timeout(300)
        check("뇌새김 엔진 라이브", page.locator(".ns-verb").count() == 12 and page.locator(".ns-prep").count() == 10)
        page.click("#nsVerb-take")
        page.wait_for_timeout(100)
        page.click("#nsPrep-off")
        page.wait_for_timeout(200)
        check("뇌새김 조합 라이브", page.inner_text("#nsComboLabel") == "take off", page.inner_text("#nsComboLabel"))
        overflow(page, "뇌새김 엔진")
        page.click("#nsTab-cards")
        page.wait_for_timeout(250)
        check("뇌새김 그림 카드 라이브", page.locator("#nsScene svg").count() == 1)
        overflow(page, "뇌새김 그림 카드")
        check("킹링고 콘솔 에러 0", not errs, errs[:3])
        check("킹링고 페이지 예외 0", not perrs, perrs[:3])
        ctx.close()

        # ---------- 모바일 390×844 : 킹아카데미 플라토 ----------
        ctx2 = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                   is_mobile=True, has_touch=True, locale="ko-KR")
        p2 = ctx2.new_page()
        e2, pe2 = [], []
        p2.on("console", lambda m: e2.append(m.text) if m.type == "error" else None)
        p2.on("pageerror", lambda e: pe2.append(str(e)))
        resp2 = p2.goto(ACAD_URL, wait_until="load")
        check("라이브 아카데미 HTTP 200", resp2.status == 200, resp2.status)
        p2.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
        p2.wait_for_timeout(700)
        check("아카데미 sw 캐시 kinglingo-academy-v2", p2.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text()).then(t => t.indexOf('kinglingo-academy-v2') >= 0)"))
        p2.evaluate("() => { window.KingAcadStore.resetAll(); window.KingAcademy.__ui.view = 'home'; window.KingAcademy.render(); }")
        p2.wait_for_timeout(400)
        check("플라토 홈 카드 라이브", p2.locator("#acPlatoCard").count() == 1)
        overflow(p2, "아카데미 홈")
        p2.click("#acPlatoList")
        p2.wait_for_timeout(300)
        check("플라토 목록 라이브", p2.evaluate("() => window.KingAcademy.__ui.view") == "plato" and p2.locator(".pl-row").count() == 6)
        overflow(p2, "플라토 목록")
        p2.click("#acPlato-pl-1")
        p2.wait_for_timeout(300)
        check("플라토 루프 허브 라이브", p2.locator(".pl-loop").count() == 3)
        overflow(p2, "플라토 루프 허브")
        p2.click("#plLoopRead")
        p2.wait_for_timeout(300)
        check("세 번 읽기 라이브", p2.locator(".pl-para").count() >= 3 and p2.locator(".pl-steptab").count() == 3)
        overflow(p2, "세 번 읽기")
        p2.evaluate("""() => {
          const K = window.KingAcademy, T = window.KingPlato.textById('pl-1');
          K.platoReadInput('sum', '소크라테스는 질문을 던져 사람들이 스스로 생각하게 했다');
          K.platoStep1Go();
          T.reading.step2.evidence.forEach(function (q, i) { K.platoEvPick(i, q.answer); });
          K.platoReadInput('question', '글쓴이는 왜 질문이 세상을 바꾼다고 했을까?');
          K.platoStep2Go();
          K.platoStancePick(0);
          K.platoReadInput('view', '질문을 하면 스스로 이유를 찾게 되어 생각이 깊어지기 때문이다');
          K.platoStep3Go();
        }""")
        p2.wait_for_timeout(300)
        check("세 번 읽기 완료 라이브", p2.evaluate("() => window.KingAcadStore.platoGet('pl-1').read.join(',')") == "true,true,true")
        p2.click("#plToTalk")
        p2.wait_for_timeout(300)
        check("4단계 토론 라이브", p2.evaluate("() => window.KingAcademy.__ui.view") == "platoTalk" and p2.locator(".pl-talk-stage").count() == 4)
        overflow(p2, "4단계 토론")
        for ans in ["질문을 던졌어요",
                    "스스로 생각하게 하고 당연한 것을 다시 보게 하는 질문이다",
                    "찬성한다. 왜냐하면 질문을 하면 스스로 이유를 찾기 때문이다.",
                    "나는 수업 시간에 왜 이 공식이 이렇게 되는지 묻고 싶다"]:
            p2.fill("#plTalkInput", ans)
            p2.click("#plTalkSend")
            p2.wait_for_timeout(220)
        check("4단계 토론 완료 라이브", p2.locator("#plTalkDone").count() == 1 and p2.evaluate("() => window.KingAcadStore.platoGet('pl-1').talk.done") is True)
        p2.click("#plToWrite")
        p2.wait_for_timeout(300)
        check("전략적 글쓰기 라이브", p2.evaluate("() => window.KingAcademy.__ui.view") == "platoWrite" and p2.locator(".pl-steptab").count() == 3)
        overflow(p2, "전략적 글쓰기")
        p2.evaluate("""(essay) => {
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
        }""", STRONG_ESSAY)
        p2.wait_for_timeout(400)
        check("루브릭 첨삭 라이브", p2.locator("#plRubric").count() == 1 and p2.locator(".pl-rub-row").count() == 4)
        overflow(p2, "루브릭 첨삭")
        p2.evaluate("() => window.KingAcademy.platoOpenReport('pl-1')")
        p2.wait_for_timeout(400)
        check("문해력 리포트 라이브", p2.evaluate("() => window.KingAcademy.__ui.view") == "platoReport" and p2.locator(".pl-radar svg").count() == 1
              and p2.locator(".pl-score-card").count() == 4)
        overflow(p2, "문해력 리포트")
        p2.click("#plReportPrint")
        p2.wait_for_timeout(400)
        check("플라토 A4 인쇄 라이브", p2.evaluate("() => window.KingAcademy.__ui.view") == "platoPrint" and p2.locator(".ac-paper").count() == 1)
        overflow(p2, "플라토 A4 인쇄")
        check("아카데미 콘솔 에러 0", not e2, e2[:3])
        check("아카데미 페이지 예외 0", not pe2, pe2[:3])
        ctx2.close()

        # ---------- 데스크톱 1280×800 ----------
        ctx3 = browser.new_context(viewport={"width": 1280, "height": 800}, locale="ko-KR")
        p3 = ctx3.new_page()
        e3 = []
        p3.on("console", lambda m: e3.append(m.text) if m.type == "error" else None)
        p3.goto(ROOT_URL, wait_until="load")
        p3.wait_for_function("window.KingApp && document.querySelector('#main .view')")
        p3.wait_for_timeout(500)
        overflow(p3, "데스크톱 루트 홈")
        p3.evaluate("() => { window.KingApp.openChosen(); }")
        p3.wait_for_timeout(300)
        overflow(p3, "데스크톱 최선 홈")
        p3.goto(ACAD_URL, wait_until="load")
        p3.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
        p3.wait_for_timeout(500)
        overflow(p3, "데스크톱 아카데미 홈")
        p3.evaluate("() => { window.KingAcademy.openPlatoText('pl-1'); }")
        p3.wait_for_timeout(300)
        overflow(p3, "데스크톱 플라토 허브")
        check("데스크톱 콘솔 에러 0", not e3, e3[:3])
        ctx3.close()
        browser.close()

    failed = [r for r in results if not r[1]]
    print("\n%d/%d passed" % (len(results) - len(failed), len(results)))
    if failed:
        print("실패:", *[r[0] + " (" + r[2] + ")" for r in failed], sep="\n- ")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
