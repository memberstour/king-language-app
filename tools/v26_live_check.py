#!/usr/bin/env python3
"""킹링고 v26(스픽 집중 말하기 3종) 라이브 점검 — 깃허브 페이지, 아이폰 390×844 + 데스크톱 1280×800
  · HTTP 200, 콘솔 에러 0, 가로 넘침 0
  · 서비스 워커 캐시 이름(kinglingo-v26)
  · 100문장 발화 카운터·지하철(무음) 모드·Learn→Practice→Apply 폭풍 발화 드릴
  · 나만의 맞춤 레슨 생성·저장·삭제·1:1 실전 대화 미션
  · 1분 사이드 퀘스트·유닛 리프레셔·성장형 말하기 레벨(Lv.1→Lv.3)
사용: python3 tools/v26_live_check.py
"""
import os
import sys

_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

ROOT_URL = os.environ.get("LIVE_ROOT", "https://memberstour.github.io/king-language-app/")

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

        # ---------- 모바일 390×844 : 킹링고 v26 ----------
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
        check("라이브 sw 캐시 kinglingo-v26",
              page.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text()).then(t => t.indexOf('kinglingo-v26') >= 0)"))
        check("루트 타이틀", "킹링고" in page.title(), page.title())
        page.evaluate("() => { window.KingStore.resetAll(); window.KingApp.__ui.speak26 = null; window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(400)
        check("v26 오늘 스픽 배너", page.locator("#skTodayBanner").count() == 1 and "스픽 집중 말하기" in page.inner_text("#skTodayBanner")
              and "오늘 0 / 100문장" in page.inner_text("#skTodayBanner"), page.inner_text("#skTodayBanner"))
        check("v26 스픽 타일", page.locator(".feature-tile", has_text="스픽 집중 말하기").count() == 1)
        overflow(page, "라이브 오늘")

        # 스픽 허브
        page.click("#skTodayBanner")
        page.wait_for_timeout(300)
        check("스픽 허브 라이브", page.evaluate("() => window.KingApp.__ui.view") == "speak26"
              and page.locator("#skCounterCard").count() == 1)
        check("허브 카운터 0 / 100", page.inner_text("#skTodayCount") == "0" and page.inner_text("#skTotalCount") == "0")
        check("허브 레벨 Lv.1·사다리 5", page.inner_text("#skLevelBadge") == "Lv.1" and "단어·인사" in page.inner_text("#skLevelName")
              and page.locator(".sk-ladder-step").count() == 5)
        check("허브 드릴 8·추천 칩 8", page.locator(".sk-drill").count() == 8 and page.locator(".sk-chip").count() == 8)
        overflow(page, "라이브 스픽 허브")

        # 지하철(무음) 모드
        page.click("#skSilentToggle")
        page.wait_for_timeout(250)
        check("무음 모드 켜짐·저장", page.get_attribute("#skSilentToggle", "aria-pressed") == "true"
              and page.evaluate("() => window.KingStore.speak26.silent()") is True)
        overflow(page, "라이브 무음 모드")

        # 폭풍 발화 드릴 — Learn → Practice(무음) → Apply
        page.click("#skDrill-cafe")
        page.wait_for_timeout(300)
        check("카페 드릴 Learn 라이브", page.evaluate("() => window.KingApp.__ui.view") == "speak26Drill"
              and page.inner_text("#skPatternText") == "I'd like ___, please."
              and "iced Americano" in page.inner_text("#skLearnModel"))
        overflow(page, "라이브 드릴 Learn")
        page.click("#skLearnNext")
        page.wait_for_timeout(300)
        check("Practice 단계·첫 문장", page.evaluate("() => window.KingApp.skState().stage") == 2
              and page.inner_text("#skPracticeLine") == "I'd like an iced Americano, please.")
        check("무음 Practice: 리듬 안내·마이크 없음", page.locator("#skSilentNote").count() == 1
              and page.locator("#skSilentBeat").count() == 1 and page.locator("#skRecBtn").count() == 0)
        overflow(page, "라이브 드릴 Practice 무음")
        page.click("#skPlayRhythm")
        page.wait_for_timeout(150)
        page.click("#skSpeakDone")
        page.wait_for_timeout(200)
        check("무음 속말 1 → 카운트 1", page.inner_text("#skDrillCounter") == "오늘 1 / 100문장"
              and page.inner_text("#skPracticeLine") == "I'd like a hot latte, please.", page.inner_text("#skDrillCounter"))
        for _ in range(4):
            page.click("#skSpeakDone")
            page.wait_for_timeout(130)
        check("Practice 5문장 완료→Apply 열림", page.evaluate("() => Object.keys(window.KingStore.speak26.drill('cafe').practice).length") == 5
              and page.locator("#skPracticeNext").count() == 1)
        page.click("#skPracticeNext")
        page.wait_for_timeout(250)
        check("Apply 단계", page.evaluate("() => window.KingApp.skState().stage") == 3 and "카페" in page.inner_text("#skApplySituation"))
        page.click("#skApplyDone")
        page.wait_for_timeout(300)
        check("Apply 완료 → 카운트 6·드릴 완주", page.evaluate("() => window.KingStore.speak26.counter().today") == 6
              and page.evaluate("() => window.KingStore.speak26.drill('cafe').done") is True
              and page.locator("#skDrillDone").count() == 1)
        overflow(page, "라이브 드릴 완료")
        page.click("#skDrillNext")
        page.wait_for_timeout(250)
        check("다음 주제(길 묻기)", page.evaluate("() => window.KingApp.skState().drillId") == "transit"
              and "길 묻기" in page.inner_text(".sk-hero-title"))
        page.click("#skDrillHome")
        page.wait_for_timeout(300)
        check("허브 복귀·Lv.2 성장", page.inner_text("#skTodayCount") == "6" and page.inner_text("#skLevelBadge") == "Lv.2"
              and "짧은 요청" in page.inner_text("#skLevelName"), page.inner_text("#skLevelBadge"))
        overflow(page, "라이브 Lv.2 허브")

        # 무음 끄기 → 일반 모드 마이크 버튼
        page.click("#skSilentToggle")
        page.wait_for_timeout(220)
        page.click("#skDrill-transit")
        page.wait_for_timeout(250)
        page.click("#skStage-2")
        page.wait_for_timeout(250)
        check("일반 모드 마이크·직접 말함 버튼", page.locator("#skRecBtn").count() == 1 and page.locator("#skSpeakDone").count() == 1
              and page.locator("#skSilentBeat").count() == 0)
        overflow(page, "라이브 드릴 Practice 일반")
        page.click("#skDrillHome")
        page.wait_for_timeout(250)

        # 나만의 맞춤 레슨
        page.fill("#skCustomInput", "해외 바이어 단가 협상")
        page.click("#skCustomGo")
        page.wait_for_timeout(350)
        check("맞춤 레슨 생성 라이브", page.evaluate("() => window.KingApp.__ui.view") == "speak26Custom"
              and page.inner_text("#skCustomTitle") == "해외 바이어 단가 협상"
              and page.locator(".sk-expr").count() == 5 and page.locator(".sk-cus-drill").count() == 3)
        check("맞춤 레슨 카테고리 단가 협상", page.evaluate("() => window.KingStore.speak26.customList()[0].catId") == "negotiation")
        overflow(page, "라이브 맞춤 레슨")
        c_ans = page.evaluate("() => window.KingStore.speak26.customList()[0].drills.map(d => d.answer)")
        for qi in range(3):
            page.click("#skCusOpt-%d-%d" % (qi, c_ans[qi]))
            page.wait_for_timeout(110)
        check("맞춤 드릴 3문항 결과", page.locator("#skCusDrillResult").count() == 1
              and "3 / 3" in page.inner_text("#skCusDrillResult"), page.inner_text("#skCusDrillResult"))
        for ti in range(3):
            page.click("#skCusSay")
            page.wait_for_timeout(130)
            if ti == 0:
                check("모범 답안 공개", page.locator("#skCusModel").count() == 1)
            page.click("#skCusNext")
            page.wait_for_timeout(140)
        check("1:1 대화 3턴 완료·카운트 9", page.locator("#skCustomDone").count() == 1
              and page.evaluate("() => window.KingStore.speak26.customList()[0].done") is True
              and page.evaluate("() => window.KingStore.speak26.counter().today") == 9)
        overflow(page, "라이브 맞춤 완료")
        page.click("#skCustomHome2")
        page.wait_for_timeout(250)
        check("맞춤 레슨 저장 목록", page.locator(".sk-custom-item").count() == 1 and page.locator("#skCustom-cus1").count() == 1)
        page.click("#skChip-1")
        page.wait_for_timeout(300)
        check("추천 칩으로 새 맞춤 레슨(환불)", page.evaluate("() => window.KingStore.speak26.customList().length") == 2
              and page.evaluate("() => window.KingStore.speak26.customList()[0].catId") == "refund")
        page.click("#skCustomHome")
        page.wait_for_timeout(250)
        page.click("#skCustomDel-cus2")
        page.wait_for_timeout(220)
        check("맞춤 레슨 삭제", page.evaluate("() => window.KingStore.speak26.customList().length") == 1
              and page.locator(".sk-custom-item").count() == 1)
        page.fill("#skCustomInput", "해외 바이어 단가 협상")
        page.click("#skCustomGo")
        page.wait_for_timeout(250)
        check("같은 주제는 기존 레슨 열기", page.evaluate("() => window.KingApp.__ui.view") == "speak26Custom"
              and page.evaluate("() => window.KingStore.speak26.customList().length") == 1)
        page.click("#skCustomHome")
        page.wait_for_timeout(250)

        # 1분 사이드 퀘스트
        page.click("#skQuestOpen")
        page.wait_for_timeout(250)
        check("퀘스트 세트 3개 라이브", page.evaluate("() => window.KingApp.__ui.view") == "speak26Quest"
              and page.locator(".sk-quest-set").count() == 3)
        overflow(page, "라이브 퀘스트 목록")
        page.click("#skQuestStart-idiom1")
        page.wait_for_timeout(280)
        check("퀘스트 타이머 표시", page.locator("#skQuestTimer").count() == 1 and "⏱" in page.inner_text("#skQuestTimer"),
              page.inner_text("#skQuestTimer"))
        overflow(page, "라이브 퀘스트 진행")
        q_ans = page.evaluate("() => window.KING_SPEAK26.QUEST_SETS[0].questions.map(q => q.answer)")
        for qi in range(4):
            page.click("#skQuestOpt-%d" % q_ans[qi])
            page.wait_for_timeout(100)
            page.click("#skQuestNext")
            page.wait_for_timeout(130)
        check("퀘스트 만점·통과", page.locator("#skQuestResult").count() == 1
              and page.inner_text("#skQuestScore") == "100점 · 4 / 4", page.inner_text("#skQuestScore"))
        check("퀘스트 기록 저장", page.evaluate("() => window.KingStore.speak26.questDoneCount()") == 1)
        overflow(page, "라이브 퀘스트 결과")
        page.click("#skQuestBack")
        page.wait_for_timeout(220)
        page.click("#skQuestHome")
        page.wait_for_timeout(250)

        # 유닛 리프레셔
        page.click("#skRefreshOpen")
        page.wait_for_timeout(250)
        check("리프레셔 팩 4개 라이브", page.evaluate("() => window.KingApp.__ui.view") == "speak26Refresh"
              and page.locator(".sk-ref-pack").count() == 4)
        overflow(page, "라이브 리프레셔 목록")
        page.click("#skRefPack-ref1")
        page.wait_for_timeout(250)
        check("리프레셔 첫 카드", page.locator("#skRefKo").count() == 1 and page.locator("#skRefAnswer").count() == 0)
        overflow(page, "라이브 리프레셔 카드")
        for ri in range(5):
            page.click("#skRefReveal")
            page.wait_for_timeout(110)
            if ri == 0:
                check("리프레셔 정답 공개", page.locator("#skRefAnswer").count() == 1 and page.locator("#skRefEn").count() == 1)
            page.click("#skRefSpeak")
            page.wait_for_timeout(130)
        check("리프레셔 5문장 완주·카운트 14", page.locator("#skRefDone").count() == 1
              and "5문장 완주" in page.inner_text("#skRefDone")
              and page.evaluate("() => window.KingStore.speak26.counter().today") == 14)
        check("리프레셔 기록 저장", page.evaluate("() => window.KingStore.speak26.refDoneCount()") == 1)
        overflow(page, "라이브 리프레셔 완료")
        page.click("#skRefHome")
        page.wait_for_timeout(300)
        check("최종 카운터 14·레벨 Lv.3 일상 대화", page.inner_text("#skTodayCount") == "14"
              and page.inner_text("#skLevelBadge") == "Lv.3" and "일상 대화" in page.inner_text("#skLevelName"),
              page.inner_text("#skLevelBadge") + " " + page.inner_text("#skTodayCount"))
        overflow(page, "라이브 스픽 허브 최종")
        page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(300)
        check("오늘 배너 갱신", "오늘 14 / 100문장" in page.inner_text("#skTodayBanner")
              and "Lv.3 일상 대화" in page.inner_text("#skTodayBanner"), page.inner_text("#skTodayBanner"))
        overflow(page, "라이브 오늘 복귀")
        check("킹링고 콘솔 에러 0", not errs, errs[:3])
        check("킹링고 페이지 예외 0", not perrs, perrs[:3])
        ctx.close()

        # ---------- 데스크톱 1280×800 ----------
        ctx3 = browser.new_context(viewport={"width": 1280, "height": 800}, locale="ko-KR")
        p3 = ctx3.new_page()
        e3 = []
        p3.on("console", lambda m: e3.append(m.text) if m.type == "error" else None)
        p3.goto(ROOT_URL, wait_until="load")
        p3.wait_for_function("window.KingApp && document.querySelector('#main .view')")
        p3.wait_for_timeout(500)
        overflow(p3, "데스크톱 루트 홈")
        p3.evaluate("() => { window.KingApp.openSpeak26(); }")
        p3.wait_for_timeout(350)
        overflow(p3, "데스크톱 스픽 허브")
        p3.evaluate("() => { window.KingApp.skOpenDrill('cafe'); }")
        p3.wait_for_timeout(300)
        overflow(p3, "데스크톱 드릴 Learn")
        p3.evaluate("() => { window.KingApp.skSetStage(2); }")
        p3.wait_for_timeout(300)
        overflow(p3, "데스크톱 드릴 Practice")
        p3.evaluate("() => { window.KingApp.openSpeak26(); window.KingApp.skCreateCustom('카페 환불 요청'); }")
        p3.wait_for_timeout(350)
        overflow(p3, "데스크톱 맞춤 레슨")
        p3.evaluate("() => { window.KingApp.openSpeak26Quest(); }")
        p3.wait_for_timeout(300)
        overflow(p3, "데스크톱 퀘스트 목록")
        p3.evaluate("() => { window.KingApp.openSpeak26Refresh(); }")
        p3.wait_for_timeout(300)
        overflow(p3, "데스크톱 리프레셔 목록")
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
