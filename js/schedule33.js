/* 킹링고 — v33 통합 학습 편성표 (초·중·고·성인 × 초·중·고급 12트랙 · 84일 · 415개 학습 블록)
 *  downloads/kinglingo-master-schedule/index.html의 12트랙 편성표를 킹링고 안 네이티브 뷰로 옮겼습니다.
 *  · 파트(초등·중등·고등·성인) / 레벨(초급·중급·고급) 탭 + ▦ 전체 한눈에 보기 12트랙 매트릭스
 *  · 요일별 완료 체크(localStorage 저장 · 주간 달성률 바 · 오늘 완료) · 이번 주 체크 초기화
 *  · 각 블록의 출처 앱(킹링고·킹아카데미·킹수학·킹한자)으로 바로 열기 · 핵심 기능 카드
 *  · A4 편성표 인쇄 (가로 7일 한 장)
 *  v32(EWA·April α)·v33(리얼딜)까지 모두 라이브 배포되어 '배포예정' 배지는 넣지 않았습니다.
 */
(function (global) {
  "use strict";

  var DATA = {"hero":{"kicker":"2026 WINTER EDITION · v33","title":"하루 20~90분, 12개의 트랙으로 이어지는 통합 커리큘럼","desc":"킹링고(v1~v33: EWA·April α·리얼딜 포함) · 킹아카데미(v4) · 킹수학 · 킹한자(v15)의 모든 학습 기능을 대상과 수준에 맞게 배치했습니다. 평일 5일은 새 배움, 토·일은 복습과 A4 출력입니다.","stats":[["12","대상 4 × 수준 3 트랙"],["84","하루하루 일일 편성"],["415","학습 블록"],["20~90분","현실적인 하루 분량"]]},"summary":[{"cls":"sum-card part-elem","en":"ELEMENTARY","title":"초등","count":"3트랙","desc":"소리·문장·교과 기본기를 짧고 자주","time":"하루 30~50분"},{"cls":"sum-card part-middle","en":"MIDDLE","title":"중등","count":"3트랙","desc":"문장 골격과 사고를 문단으로 확장","time":"하루 50~75분"},{"cls":"sum-card part-high","en":"HIGH","title":"고등","count":"3트랙","desc":"독해·에세이·토론으로 출력 완성","time":"하루 60~90분"},{"cls":"sum-card part-adult","en":"ADULT","title":"성인","count":"3트랙","desc":"하루 성과를 바로 쓰는 실전 루틴","time":"하루 20~60분"}],"matrix":[{"part":"elem","partKo":"초등","levelKo":"초급","time":"하루 35~40분","goal":"소리→단어→짧은 문장, 2학년 수학·8급 한자 습관","chips":["합성 파닉스 블렌딩","터치 스토리북·챈트","2학년 개념노트·OX","4컷 만화 8급"],"weekend":"Steady365 주말 퀴즈 · SRS · 킹수학 A4 오답지 · 8급 5자 A4","goto":"elem-beginner"},{"part":"elem","partKo":"초등","levelKo":"중급","time":"하루 40~45분","goal":"원서 읽기·탭 단어장, 청크 쓰기, 3~4학년 수학·7급 한자","chips":["EWA 탭 즉시 번역","Wordcraft·Memento","교과 문해력·개뼈노트","3~4학년 수학·7급"],"weekend":"Steady365 주말 퀴즈 · SRS · 원서 재읽기 · 7급 모의고사 · A4","goto":"elem-intermediate"},{"part":"elem","partKo":"초등","levelKo":"고급","time":"하루 45~50분","goal":"CTP 프로젝트·1분 발표, Skilled 원서, 5~6학년 수학·6급","chips":["CTP 창의 프로젝트","청크 노트테이킹","스픽 100문장 발화","플라토·백지테스트"],"weekend":"Steady365 주말 퀴즈 · 쌍둥이 A4 · 6급 모의고사 · 플라토·777","goto":"elem-advanced"},{"part":"middle","partKo":"중등","levelKo":"초급","time":"하루 55~60분","goal":"5형식 영작·문법 교정, 6학년 수학 복습, 5급 한자, 약점 클리닉","chips":["5형식 영작·문법 교정","1:1 롤플레이·맥스AI","오늘의 미션·약점 클리닉","6학년 수학·5급 한자"],"weekend":"Steady365 주말 퀴즈 · SRS · A4 오답지 · 백지테스트 · 777·생각 카드","goto":"middle-beginner"},{"part":"middle","partKo":"중등","levelKo":"중급","time":"하루 60~65분","goal":"CAFP 진단·브리핑 토론, 2중 에세이, 4급 한자·자연수 코스","chips":["CAFP 4대 진단","브리핑 토론","2중 에세이 첨삭","플라토·쌍둥이"],"weekend":"Steady365 주말 퀴즈 · 플라토 · 쌍둥이 A4 · 4급 모의고사 · 백지테스트","goto":"middle-intermediate"},{"part":"middle","partKo":"중등","levelKo":"고급","time":"하루 65~75분","goal":"CEFR Mapping·Guided Writing, 고급 브리핑 토론, 3급 한자·플라토","chips":["엘리아 Mapping·Guided","2중 에세이 완성","CAFP·브리핑 토론","플라토·클래스데이"],"weekend":"CAFP 재진단 · 플라토 · 쌍둥이 A4 · 3급 모의고사 · 777·백지","goto":"middle-advanced"},{"part":"high","partKo":"고등","levelKo":"초급","time":"하루 65~70분","goal":"5형식·문법 교정, 100문장 발화, 4급 한자, D-Day·약점 클리닉","chips":["5형식 영작·문법 교정","스픽 100문장 발화","CAFP 진단·약점 클리닉","4급 한자"],"weekend":"Steady365 주말 퀴즈 · SRS · A4 오답지 · 백지테스트 · 777·플라토","goto":"high-beginner"},{"part":"high","partKo":"고등","levelKo":"중급","time":"하루 75~80분","goal":"CEFR Mapping·Guided Writing, 브리핑 토론·2중 에세이, 3급 한자·플라토","chips":["엘리아 Mapping·Guided","브리핑 토론","2중 에세이 첨삭","영어성경·플라토"],"weekend":"플라토 · 쌍둥이 A4 · 3급 모의고사 · 777·백지 · 엘리아 리포트","goto":"high-intermediate"},{"part":"high","partKo":"고등","levelKo":"고급","time":"하루 85~90분","goal":"고급 독해·에세이·토론, 더빙·비즈니스·성경, 3급·플라토·백지","chips":["엘리아 Mapping·Guided","2중 에세이 심화","브리핑 토론·CAFP","더빙·비즈니스 사슬"],"weekend":"플라토 · 3급 모의 · 쌍둥이 A4 · 백지 2단원 · 777 · 6대 영역 리포트","goto":"high-advanced"},{"part":"adult","partKo":"성인","levelKo":"초급","time":"하루 25~30분","goal":"데일리 드롭·3초 입트기, 1:1 롤플레이, Rookie 원서·7급 한자","chips":["Steady365 데일리 드롭","3초 스피드 입트기","프락티카·롤플레이","EWA Rookie"],"weekend":"Steady365 주말 퀴즈 · SRS · 원서 재읽기 · A4 1쪽 · 28일 도장판","goto":"adult-beginner"},{"part":"adult","partKo":"성인","levelKo":"중급","time":"하루 40~45분","goal":"비즈니스 사슬영어·브리핑 토론, 리얼딜 Z1/S1, 5급 한자·12주 PT","chips":["비즈니스 사슬영어","링글 브리핑 토론","1일 1아웃풋","리얼딜 Z1·S1"],"weekend":"Steady365 주말 퀴즈 · SRS · 교과 문해력 · A4 · 777 독서","goto":"adult-intermediate"},{"part":"adult","partKo":"성인","levelKo":"고급","time":"하루 55~60분","goal":"고급 브리핑 토론·협상, 2중 에세이, CEFR Mapping·비즈니스 사슬","chips":["엘리아 Mapping·Guided","고급 브리핑 토론","2중 에세이 첨삭","비즈니스 사슬·리얼딜 S2"],"weekend":"Steady365 주말 퀴즈 · 쌍둥이 A4 · 백지 · 4급 모의 · 777 · 6대 영역 리포트","goto":"adult-advanced"}],"legend":["초등","중등","고등","성인"],"tracks":[{"id":"elem-beginner","part":"elem","level":"beginner","partKo":"초등","levelKo":"초급","title":"첫 소리와 첫 문장","sub":"파닉스로 글자를 소리로 바꾸고, 짧은 문장을 입으로 꺼내요.","code":"elem-beginner","metrics":[["권장 일일 시간","하루 35~40분"],["주간 총 학습","4시간 00분"],["하루 배분","30~38분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹수학"]],"goal":"합성 파닉스와 최소대립쌍으로 소리→단어를 연결하고, 210문장 Unit 1~4·2학년 수학·8급 한자 50자를 한 주에 익힌다.","mix":[{"mode":"listen","label":"듣기 14%","pct":14},{"mode":"speak","label":"말하기 17%","pct":17},{"mode":"read","label":"읽기 11%","pct":11},{"mode":"write","label":"쓰기 12%","pct":12},{"mode":"quiz","label":"문제 36%","pct":36},{"mode":"a4","label":"A4 10%","pct":10}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"짧은 소리 합치기로 시작해 첫 문장을 입으로","total":"38분","blocks":[{"dur":"10분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"합성 파닉스 블렌딩 c+a+t→cat","desc":"음소 버튼을 누르며 소리 합치기"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리듬 챈트로 인사 따라 말하기","desc":"박자에 맞춰 Hello 챈트"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"210문장 Unit 1~2 핵심 5문장","desc":"TTS 듣고 따라 말하기"},{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹한자","title":"4컷 만화 休 + 8급 5자","desc":"만화로 뜻을 먼저 보고 획순 익히기"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"비슷한 소리를 귀로 가르고 수의 기초를 손으로","total":"36분","blocks":[{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"소리블록 · 최소대립쌍 3쌍","desc":"cat/cap, born/barn 귀 구별 퀴즈"},{"dur":"8분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"터치 스토리북 1편 짧게 읽기","desc":"그림을 눌러 소리 듣기"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"2학년 두 자리 덧셈 개념노트·OX","desc":"개념 노트 읽고 OX·빈칸 쪽지"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"8급 한자 5자 쓰기 5회 반복","desc":"획순 애니메이션 보고 따라쓰기"}]},{"day":2,"en":"WED","ko":"수요일","focus":"오늘 배운 소리와 문장을 손으로 써 보기","total":"33분","blocks":[{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"드라마 파닉스 1편","desc":"상황 속 소리 따라 하기"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"청크 문장 쓰기 입문","desc":"I like ___ 청크 조립"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"1일 1아웃풋 패턴 영작 일기","desc":"그림 일기 3문장"},{"dur":"5분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"4컷 만화 3문항 퀴즈","desc":"틀린 한자는 SRS로 자동 저장"}]},{"day":3,"en":"THU","ko":"목요일","focus":"귀를 열고 오늘의 표현을 한 번 더 말하기","total":"35분","blocks":[{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"오늘의 표현 3개 + 도장판"},{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"블라인드 리스닝 Unit 3","desc":"소리만 듣고 단어 고르기"},{"dur":"7분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3초 스피드 입트기","desc":"3초 안에 첫 단어 꺼내기"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"2학년 동적 문제 10제","desc":"틀린 번호만 빠른 채점"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"5일의 배운 것을 한 번에 말하고 평가","total":"38분","blocks":[{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"5초 녹음 비교 따라 말하기","desc":"내 발음과 TTS 비교"},{"dur":"7분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리듬 챈트 2탄","desc":"동작과 함께 한 번 더"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"2학년 단원평가 10문항","desc":"80점 목표·오답 자동 저장"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"8급 한자 10자 4지선다","desc":"뜻·소리 고르기"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"이번 주 소리·문장·한자를 다시 꺼내기","total":"30분","blocks":[{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Steady365 주말 복습 퀴즈","desc":"이번 주 21표현 복습"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"SRS 오답노트 (영어·한자)","desc":"1·3일 간격으로 다시 풀기"},{"dur":"12분","mode":"a4","modeLabel":"A4","src":"킹수학","title":"킹수학 오답 문제 A4 출력","desc":"틀린 문제만 뽑아 종이로 풀기"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"한 주를 A4 한 장으로 마무리","total":"30분","blocks":[{"dur":"12분","mode":"a4","modeLabel":"A4","src":"킹한자","title":"A4 1쪽 학습지: 표현·8급 5자","desc":"빈칸·획순 포함 1쪽 출력"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"자연수 코스 nat1 맛보기 5제","desc":"수의 구조를 놀이처럼"},{"dur":"8분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"스트릭·도장판 점검","desc":"다음 주 목표 1줄 적기"}]}],"features":[{"src":"킹링고","title":"합성 파닉스 블렌딩","desc":"44음소 기초를 버튼으로 듣고 c+a+t→cat처럼 소리를 합쳐 읽는 합성 파닉스 드릴.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"터치 스토리북 · 리듬 챈트","desc":"잉글리쉬에그식 터치 스토리북, 리듬 챈트, 「나라면?」 확장 질문, 드라마 파닉스.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"Steady365 데일리 드롭","desc":"4개 언어 × 4주 × 하루 3표현, 주말 복습 퀴즈와 28일 도장판·완주 배지.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹수학","title":"학년별 단원 · 개념노트","desc":"2~6학년 단원별 개념 노트·OX·빈칸 쪽지, 동적 문제, 3줄 해설, 단원평가 10문항.","href":"https://memberstour.github.io/king-language-app/math/"},{"src":"킹한자","title":"4컷 만화 56편","desc":"休 쉴 휴처럼 한자 원리를 자체 제작 SVG 4컷 만화와 3문항 퀴즈로 익힌다.","href":"https://memberstour.github.io/king-language-app/hanja/"}]},{"id":"elem-intermediate","part":"elem","level":"intermediate","partKo":"초등","levelKo":"중급","title":"스토리와 문단의 첫 걸음","sub":"탭 번역 원서로 읽고, 청크로 쓰고, 교과 문해력으로 요약해요.","code":"elem-intermediate","metrics":[["권장 일일 시간","하루 40~45분"],["주간 총 학습","5시간 09분"],["하루 배분","40~47분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹수학 · 킹아카데미"]],"goal":"원서 Rookie 1편을 매주 완독하고 SRS 단어장에 담으며, 3~4학년 수학·7급 한자·교과 문해력 3줄 요약을 습관화한다.","mix":[{"mode":"listen","label":"듣기 8%","pct":8},{"mode":"speak","label":"말하기 8%","pct":8},{"mode":"read","label":"읽기 23%","pct":23},{"mode":"write","label":"쓰기 14%","pct":14},{"mode":"quiz","label":"문제 38%","pct":38},{"mode":"a4","label":"A4 9%","pct":9}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"모르는 단어를 탭하며 Rookie 1편을 읽어요","total":"44분","blocks":[{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Rookie 「The Morning Market」","desc":"탭 즉시 번역으로 단어 뜻 확인"},{"dur":"5분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"내 단어장 담기 + SRS 3단어","desc":"탭한 단어를 단어장에 저장"},{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹한자","title":"7급 한자 10자 + 4컷 만화","desc":"만화로 뜻, 획순으로 모양"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"3학년 나눗셈 개념노트·OX","desc":"개념 노트 → OX 쪽지"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"게임으로 단어를 굳히고 청크로 문장을 조립","total":"46분","blocks":[{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Wordcraft 글자 타일 조립","desc":"뜻에 맞는 단어 만들기"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Memento 카드 짝 맞추기 (쉬움)","desc":"영어↔한국어 4쌍"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"청크 문장 쓰기 5문장","desc":"청크를 골라 문장 완성"},{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"교과 문해력 1편 읽고 요약","desc":"지문 읽고 3줄 요약"},{"dur":"8분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"7급 한자 8자 쓰기 5회","desc":"지우개로 지우며 반복"}]},{"day":2,"en":"WED","ko":"수요일","focus":"내 이야기를 영어로 쓰고 수학 풀이를 말로 설명","total":"45분","blocks":[{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"1일 1아웃풋 패턴 영작→영어 일기","desc":"오늘 있었던 일 3문장"},{"dur":"7분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"맥스AI 메아리 코칭 1회","desc":"내 문장을 소리 내어 교정"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"3학년 두 자리×한 자리 12제","desc":"3줄 단계별 해설"},{"dur":"14분","mode":"write","modeLabel":"쓰기","src":"킹아카데미","title":"개뼈노트 1주제","desc":"2분 떠올리기→키워드 연결→내 말로 설명"}]},{"day":3,"en":"THU","ko":"목요일","focus":"오디오북과 딕테이션으로 귀를 넓혀요","total":"45분","blocks":[{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"오늘의 표현 + 도장"},{"dur":"10분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"영어원서 오디오북 1챕터","desc":"들으며 따라 읽기"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"4학년 각도·삼각형 10제","desc":"오답은 오답노트로"},{"dur":"7분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"7급 한자 15자 퀴즈","desc":"뜻·음 4지선다"},{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"블라인드 리스닝 Unit 5","desc":"소리만 듣고 단어 맞히기"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"이번 주 읽은 것으로 짧게 말하고 평가","total":"47분","blocks":[{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3인 AI 튜터 프리토크","desc":"세 튜터와 가볍게 수다"},{"dur":"7분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"「나라면?」 확장 질문 3개","desc":"내 생각 한 문장씩"},{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"교과 문해력 1편 + 3줄 요약","desc":"지문 1편 읽고 요약"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"3학년 단원평가 10문항","desc":"80점 목표"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"단어·한자·수학 오답을 간격 반복으로","total":"42분","blocks":[{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Steady365 주말 복습 퀴즈","desc":"이번 주 21표현"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"SRS 오답노트 (단어·한자)","desc":"틀린 것만 다시"},{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Rookie 1편 다시 읽기","desc":"탭했던 단어 뜻 확인"},{"dur":"12분","mode":"a4","modeLabel":"A4","src":"킹수학","title":"킹수학 오답 문제 A4 출력","desc":"빠른 채점 후 못 푼 것만"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"한 주를 출력물과 리포트로 점검","total":"40분","blocks":[{"dur":"15분","mode":"a4","modeLabel":"A4","src":"통합","title":"A4 1쪽 학습지 (원서·한자·수학)","desc":"단어·한자·계산 1쪽"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"7급 한자 모의고사 1회","desc":"8유형 25문항·70% 목표"},{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"킹아카데미 대시보드 점검","desc":"과목 레이더·오답 확인"}]}],"features":[{"src":"킹링고","title":"원서 탭 즉시 번역 리더","desc":"Rookie·Skilled·Advanced 스토리를 읽다가 모르는 단어를 탭해 뜻·품사·발음을 보고 SRS 단어장에 담는다.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"Wordcraft · Memento 어휘 게임","desc":"알파벳 타일로 단어를 조립하는 Wordcraft와 영한 카드 짝 맞추기 Memento.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"청크 문장 쓰기 & 노트테이킹","desc":"청크를 조립해 문장을 만들고, 짧은 융합 지식 미니 강의를 듣고 핵심 키워드·3줄 요약을 남긴다.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹아카데미","title":"개뼈노트","desc":"2분 떠올리기 → 키워드 연결 → 내 말로 설명(TTS)으로 개념의 뼈대를 세운다.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹수학","title":"학년별 단원 · 개념노트","desc":"2~6학년 단원별 개념 노트·OX·빈칸 쪽지, 동적 문제, 3줄 해설, 단원평가 10문항.","href":"https://memberstour.github.io/king-language-app/math/"},{"src":"킹한자","title":"8급~3급 급수 한자 · 모의고사","desc":"한국어문회 8급~3급 누적 1,817자, 8유형 25문항 모의고사(70% 합격), SRS 복습.","href":"https://memberstour.github.io/king-language-app/hanja/"}]},{"id":"elem-advanced","part":"elem","level":"advanced","partKo":"초등","levelKo":"고급","title":"읽고 만드는 프로젝트 영어","sub":"스토리·창의 프로젝트·발표로 영어를 내 것으로 만들어요.","code":"elem-advanced","metrics":[["권장 일일 시간","하루 45~50분"],["주간 총 학습","5시간 37분"],["하루 배분","44~50분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹수학 · 킹아카데미"]],"goal":"Skilled 원서와 CTP 창의 프로젝트를 매주 하나씩 완성하고, 5~6학년 수학·6급 한자·플라토 독서토론논술로 사고를 넓힌다.","mix":[{"mode":"listen","label":"듣기 4%","pct":4},{"mode":"speak","label":"말하기 13%","pct":13},{"mode":"read","label":"읽기 16%","pct":16},{"mode":"write","label":"쓰기 18%","pct":18},{"mode":"quiz","label":"문제 41%","pct":41},{"mode":"a4","label":"A4 7%","pct":7}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"긴 문장의 Skilled 스토리를 끊어 읽어요","total":"50분","blocks":[{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Skilled 「The Seed Library」","desc":"탭 번역 + 단어장 5개"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Memento 어려움 (6쌍)","desc":"단어-뜻 카드 짝 맞추기"},{"dur":"15분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"6급 한자 15자 쓰기 5회","desc":"획순 보며 반복 쓰기"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"5학년 약수와 배수 개념노트·OX","desc":"개념 노트 → 쪽지 시험"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"사고도구로 아이디어를 짜고 초안을 만들어요","total":"48분","blocks":[{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"CTP ① 사고도구 아이디어 짜기","desc":"베스트 초이스·마인드맵"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"CTP ② 대본·포스터·CF 초안","desc":"템플릿에 맞춰 초안 작성"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"5학년 분수 덧셈·뺄셈 12제","desc":"3줄 해설로 확인"},{"dur":"8분","mode":"read","modeLabel":"읽기","src":"킹한자","title":"6급 4컷 만화 2편","desc":"원리 만화 + 3문항 퀴즈"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3초 스피드 입트기","desc":"3초 안에 반응"}]},{"day":2,"en":"WED","ko":"수요일","focus":"말의 근육을 키우고 오늘의 생각을 발표","total":"50분","blocks":[{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"스픽 100문장 발화 (20문장)","desc":"발화 카운터로 기록"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"맞춤 레슨 생성기 1세트","desc":"약한 표현으로 레슨 생성"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"1일 1아웃풋 1분 스피치→영어 일기","desc":"패턴 영작 → 말하기 → 일기"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"5학년 분수 곱셈 12제","desc":"손가락 메모장 활용"},{"dur":"6분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"6급 한자 SRS 15자","desc":"어제 틀린 한자 복습"}]},{"day":3,"en":"THU","ko":"목요일","focus":"미니 강의를 듣고 핵심만 남기는 연습","total":"50분","blocks":[{"dur":"10분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"시네마 상황 대사 1세트","desc":"자막 토글·빈칸 퀴즈"},{"dur":"15분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"청크 노트테이킹: 과학 미니 강의","desc":"키워드 메모→3줄 요약"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"5학년 다각형 둘레·넓이 10제","desc":"문장제 포함"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"6급 한자 20자 퀴즈","desc":"뜻·음 고르기"},{"dur":"5분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"블라인드 리스닝 Unit 8","desc":"소리만 듣고 받아쓰기"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"프로젝트를 1분 발표로 마무리","total":"50분","blocks":[{"dur":"12분","mode":"a4","modeLabel":"A4","src":"킹링고","title":"CTP ③ 1분 발표 체크리스트 + A4","desc":"발표 점검표와 프로젝트 시트 출력"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 Z1 — 나를 말하는 영어","desc":"Z1 자기소개·좋아하는 것 말하기"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"크루잉 패턴 살 붙이기 1단계","desc":"짧은 패턴에 살 붙이기"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"킹아카데미 D-Day 개념 정리","desc":"시험 대비 개념→마스터"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"5학년 단원평가 10문항","desc":"80점 목표"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"틀린 것을 쌍둥이 문항으로 다시 확인","total":"44분","blocks":[{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Steady365 주말 복습 퀴즈","desc":"이번 주 21표현"},{"dur":"12분","mode":"a4","modeLabel":"A4","src":"킹아카데미","title":"쌍둥이 오답 A4 학습지","desc":"틀린 문제와 쌍둥이 문항 출력"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"5학년 오답 1·3·7일 복습","desc":"간격 반복 큐"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"6급 한자 모의고사 25문항","desc":"8유형·70% 합격"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"한 지문을 깊게 읽고 내 생각을 글로","total":"45분","blocks":[{"dur":"18분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"플라토 지문 1편: 세 번 읽기","desc":"사실·해석·평가·사색 4단계 질문"},{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"777 독서챌린지 20분","desc":"오늘의 독서 기록"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"백지테스트 1단원 + 코칭 리포트","desc":"기억만으로 빈칸 채우기"},{"dur":"5분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"주간 점검: 스트릭·도장판","desc":"다음 주 프로젝트 주제 1줄"}]}],"features":[{"src":"킹링고","title":"CTP 창의 프로젝트 스튜디오","desc":"사고도구로 아이디어를 짜고 대본·포스터·CF 초안을 쓴 뒤 1분 발표와 A4 프로젝트 시트로 마무리.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"청크 문장 쓰기 & 노트테이킹","desc":"청크를 조립해 문장을 만들고, 짧은 융합 지식 미니 강의를 듣고 핵심 키워드·3줄 요약을 남긴다.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"100문장 발화 · 맞춤 레슨","desc":"100문장 발화 카운터·무음 모드, 맞춤 레슨 생성기, 1분 퀘스트와 말하기 레벨.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹수학","title":"학년별 단원 · 개념노트","desc":"2~6학년 단원별 개념 노트·OX·빈칸 쪽지, 동적 문제, 3줄 해설, 단원평가 10문항.","href":"https://memberstour.github.io/king-language-app/math/"},{"src":"킹한자","title":"8급~3급 급수 한자 · 모의고사","desc":"한국어문회 8급~3급 누적 1,817자, 8유형 25문항 모의고사(70% 합격), SRS 복습.","href":"https://memberstour.github.io/king-language-app/hanja/"},{"src":"킹아카데미","title":"플라토 독서토론논술","desc":"세 번 읽기 → 사실·해석·평가·사색 4단계 질문 → 3단계 전략적 글쓰기 → 문해력 리포트.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹링고","title":"리얼딜 Z1·S1·S2 — 나를 말하는 영어","desc":"자기소개·경험·의견을 단계별(Z1→S1→S2)로 말해 보는 스피킹 트랙.","href":"https://memberstour.github.io/king-language-app/"}]},{"id":"middle-beginner","part":"middle","level":"beginner","partKo":"중등","levelKo":"초급","title":"문장 골격 세우기","sub":"5형식 영작과 문법 교정으로 흔들리지 않는 문장을 만들어요.","code":"middle-beginner","metrics":[["권장 일일 시간","하루 55~60분"],["주간 총 학습","6시간 33분"],["하루 배분","50~60분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹수학 · 킹아카데미"]],"goal":"5형식 영작·서술형 문법 교정으로 문장 골격을 잡고, 6학년 수학 복습·5급 한자·킹아카데미 오늘의 미션으로 전과목 공백을 메운다.","mix":[{"mode":"listen","label":"듣기 6%","pct":6},{"mode":"speak","label":"말하기 16%","pct":16},{"mode":"read","label":"읽기 13%","pct":13},{"mode":"write","label":"쓰기 26%","pct":26},{"mode":"quiz","label":"문제 35%","pct":35},{"mode":"a4","label":"A4 3%","pct":3}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"5형식으로 문장을 세우고 5급 한자를 시작","total":"60분","blocks":[{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"5형식 영작 5문장","desc":"S+V+O 뼈대로 직접 영작"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"서술형 문법 교정 25문장 중 5","desc":"틀린 부분을 고쳐 쓰기"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"210문장 Unit 6~8 핵심 10문장","desc":"TTS 듣고 따라 말하기"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"5급 한자 15자 쓰기 5회","desc":"획순 보며 반복"},{"dur":"14분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"6학년 비와 비율 개념노트·OX","desc":"개념 노트 → OX 쪽지"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"메아리 코칭과 롤플레이로 입을 열어요","total":"50분","blocks":[{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"맥스AI 메아리 코칭 + 1분 리포트","desc":"내 발화를 다시 듣고 교정"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"1:1 상황 롤플레이 (카페·식당)","desc":"즉각 교정과 플래너 처방"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"딕테이션 Unit 6","desc":"듣고 받아쓰기"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"오늘의 미션 4개 중 2개","desc":"20분 자동 편성 미션"},{"dur":"6분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"5급 한자 SRS 15자","desc":"어제 틀린 한자"}]},{"day":2,"en":"WED","ko":"수요일","focus":"영작과 수학 약점을 오늘 하나씩 해결","total":"60분","blocks":[{"dur":"15분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"1일 1아웃풋 패턴 영작→1분 스피치","desc":"패턴 영작 후 말하기"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"5형식 영작 심화 5문장","desc":"목적어·보어 확장"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"6학년 분수·소수 나눗셈 12제","desc":"3줄 해설로 확인"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"대치동 약점 클리닉 1회","desc":"처방 레슨→확인 문제"},{"dur":"8분","mode":"read","modeLabel":"읽기","src":"킹한자","title":"4컷 만화 1편","desc":"원리 만화 + 3문항"}]},{"day":3,"en":"THU","ko":"목요일","focus":"표현을 귀로 익히고 교과 지문을 읽어요","total":"60분","blocks":[{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"오늘의 표현 + 도장"},{"dur":"10분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"블라인드 리스닝 Unit 7","desc":"소리만 듣고 받아쓰기"},{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"교과 문해력 1편 읽고 요약","desc":"지문→3줄 요약"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"5급 한자 20자 퀴즈","desc":"뜻·음 4지선다"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"6학년 원의 둘레·넓이 10제","desc":"동적 생성 문제"},{"dur":"7분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"발음 파형·그림 연상 5단어","desc":"파형으로 억양 확인"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"내 이야기를 말하고 D-Day로 점검","total":"55분","blocks":[{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S1 — 나를 말하는 영어","desc":"S1 경험·취미 말하기"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3초 스피드 입트기 10문장","desc":"3초 안에 첫 단어"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"스픽 맞춤 레슨 1세트","desc":"약한 표현으로 생성"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"D-Day 단원 마스터 80점","desc":"개념 정리 → 마스터"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"5급 한자 15자 쓰기 5회","desc":"획순 보며 반복"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"틀린 것을 다시 풀고 백지로 확인","total":"58분","blocks":[{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Steady365 주말 복습 퀴즈","desc":"이번 주 21표현"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"SRS 오답노트 (문법·한자·수학)","desc":"틀린 것만 다시"},{"dur":"12분","mode":"a4","modeLabel":"A4","src":"킹수학","title":"킹수학 A4 오답지","desc":"틀린 번호만 빠른 채점"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"백지테스트 1단원","desc":"빈칸 채우고 코칭 리포트"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"주간 영단어 20개 재시험","desc":"단어장에서 무작위 20개"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"한 주를 독서와 정리로 마무리","total":"50분","blocks":[{"dur":"20분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"777 독서챌린지 20분","desc":"관리형 독서실 타이머로 20분 집중 독서"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹아카데미","title":"4단계 생각 카드 1장","desc":"하루 3분 원리 편지 + 사실→해석→평가→사색"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹아카데미","title":"구몬식 주관식 6문항 손글씨 풀이","desc":"손글씨 캔버스·오답 즉시 정정·A4"},{"dur":"8분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"주간 대시보드 점검","desc":"과목 레이더·오답 확인"}]}],"features":[{"src":"킹링고","title":"5형식 영작 · 서술형 문법 교정","desc":"케쌤식 5형식 뼈대로 직접 영작하고, 25문장 서술형 문법 교정으로 정확도를 올린다.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"1:1 상황 롤플레이","desc":"카페·식당·발표·협상 등 상황별 1:1 롤플레이와 즉각 교정, 플래너 처방.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"맥스AI 메아리 코칭","desc":"한국어 힌트와 원어민 메이트 수다, 메아리 코칭·1분 수업 리포트.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹아카데미","title":"오늘의 미션 · D-Day 챌린지","desc":"웅진 스마트올식 오늘의 미션 20분 4미션 자동 편성, 별·배지 8종, 시험 대비 D-Day 챌린지(개념→80점 마스터→약점 클리닉).","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹아카데미","title":"대치동식 약점 클리닉","desc":"틀린 문제를 70개 개념 스팟으로 묶어 처방 레슨과 확인 문제로 극복.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹링고","title":"영어인바디 · 듀얼 멘토 노트","desc":"영어인바디 진단으로 약점을 수치화하고 듀얼 멘토 노트로 보완한다.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹아카데미","title":"구몬식 100% 주관식·손글씨 풀이","desc":"13세트 78문항 주관식, 손글씨 캔버스·타임랩스, 오답 즉시 정정과 데일리 코치.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹한자","title":"8급~3급 급수 한자 · 모의고사","desc":"한국어문회 8급~3급 누적 1,817자, 8유형 25문항 모의고사(70% 합격), SRS 복습.","href":"https://memberstour.github.io/king-language-app/hanja/"}]},{"id":"middle-intermediate","part":"middle","level":"intermediate","partKo":"중등","levelKo":"중급","title":"토론과 에세이의 시작","sub":"CAFP 진단으로 약점을 찾고, 에세이와 브리핑 토론으로 말과 글을 함께 키워요.","code":"middle-intermediate","metrics":[["권장 일일 시간","하루 60~65분"],["주간 총 학습","7시간 25분"],["하루 배분","60~65분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹수학 · 킹아카데미"]],"goal":"CAFP 진단·브리핑 토론·2중 에세이로 표현을 문단으로 확장하고, 4급 한자·자연수 코스·플라토로 기초를 마무리한다.","mix":[{"mode":"listen","label":"듣기 4%","pct":4},{"mode":"speak","label":"말하기 24%","pct":24},{"mode":"read","label":"읽기 20%","pct":20},{"mode":"write","label":"쓰기 15%","pct":15},{"mode":"quiz","label":"문제 30%","pct":30},{"mode":"a4","label":"A4 7%","pct":7}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"현재 등급을 확인하고 어휘를 넓혀요","total":"65분","blocks":[{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"CAFP 4대 진단 · 예상 등급","desc":"4대 영역 진단으로 시작"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"패러프레이징 10문장","desc":"같은 뜻 다른 표현"},{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Skilled 1편 + 단어장 5개","desc":"탭 즉시 번역·단어장 담기"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"4급 한자 15자 쓰기 5회","desc":"획순 애니메이션 참고"},{"dur":"14분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"자연수 코스 nat2 계산과 법칙","desc":"법칙 정리 후 10제"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"많이 말하고 사진으로 바로 회화","total":"65분","blocks":[{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"스픽 100문장 발화 (20문장)","desc":"무음 모드로 발화 카운트"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"1분 퀘스트","desc":"주제를 1분 동안"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"프락티카 메모·사진 즉석 회화","desc":"교정 톤 3단계 선택"},{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"교과 문해력 1편","desc":"지문 읽고 3줄 요약"},{"dur":"7분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"4급 한자 SRS 15자","desc":"틀린 한자 복습"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"1일 1아웃풋 1분 스피치","desc":"어제 영작을 말로"}]},{"day":2,"en":"WED","ko":"수요일","focus":"영작 정확도와 글의 구조를 함께","total":"63분","blocks":[{"dur":"20분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"2중 에세이 첨삭 초안 1편","desc":"초안 쓰고 1차 첨삭"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"5형식 영작 5문장","desc":"뼈대 점검"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"6학년 직육면체 겉넓이·부피","desc":"12제·3줄 해설"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"대치동 약점 클리닉 1회","desc":"처방 레슨→확인 문제"},{"dur":"8분","mode":"read","modeLabel":"읽기","src":"킹한자","title":"4컷 만화 1편 + 3문항","desc":"원리로 뜻 기억"}]},{"day":3,"en":"THU","ko":"목요일","focus":"영상 대사로 귀를 열고 주제로 토론","total":"65분","blocks":[{"dur":"10분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"시네마 상황 대사 1세트","desc":"자막 토글·빈칸 퀴즈"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"링글 브리핑 토론 1주제","desc":"주장→근거→질문"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"1일 1아웃풋 1분 스피치","desc":"토론 내용을 정리해 말하기"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"7과목 자동출제 10문항","desc":"취약 과목 골라 풀기"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"4급 한자 20자 퀴즈","desc":"뜻·음 4지선다"},{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"오늘의 표현"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"내 이야기를 말하고 패턴에 살 붙이기","total":"64분","blocks":[{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S1 — 나를 말하는 영어","desc":"S1 경험·의견 말하기"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"크루잉 패턴 살 붙이기 2단계","desc":"패턴 확장 드릴"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3인 AI 튜터 프리토크","desc":"세 튜터와 자유 대화"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"D-Day 단원 마스터 80점","desc":"개념→마스터→약점"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"4급 한자 15자 쓰기 5회","desc":"반복 쓰기"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"플라토로 깊게 읽고 오답을 출력","total":"63분","blocks":[{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Steady365 주말 복습 퀴즈","desc":"이번 주 표현"},{"dur":"25분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"플라토 지문 1편 세 번 읽기","desc":"4단계 질문 토론"},{"dur":"15분","mode":"a4","modeLabel":"A4","src":"킹아카데미","title":"쌍둥이 오답 A4 학습지","desc":"오답과 쌍둥이 문항 출력"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"4급 한자 모의고사 25문항","desc":"70% 합격 목표"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"독서와 백지 점검으로 한 주 마무리","total":"60분","blocks":[{"dur":"20분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"777 독서챌린지 20분","desc":"관리형 독서실 타이머로 20분 집중 독서"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"백지테스트 1단원 + 코칭 리포트","desc":"기억만으로 정리"},{"dur":"15분","mode":"a4","modeLabel":"A4","src":"통합","title":"A4 1쪽 학습지 (에세이·한자)","desc":"에세이 1편·한자 10자"},{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"주간 성장 리포트 점검","desc":"과목 레이더·성장 확인"}]}],"features":[{"src":"킹링고","title":"CAFP 4대 진단 · 브리핑 토론","desc":"링글식 CAFP 4대 진단과 예상 등급, 패러프레이징, 브리핑 토론.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"2중 에세이 첨삭","desc":"초안을 두 번의 첨삭으로 다듬는 에세이 트랙과 어원 어휘·순환 4스킬.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"100문장 발화 · 맞춤 레슨","desc":"100문장 발화 카운터·무음 모드, 맞춤 레슨 생성기, 1분 퀘스트와 말하기 레벨.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"프락티카 즉석 회화","desc":"메모·사진을 넣어 바로 회화하고, 교정 톤 3단계·한국어 힌트 칩으로 피드백을 고른다.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹아카데미","title":"플라토 독서토론논술","desc":"세 번 읽기 → 사실·해석·평가·사색 4단계 질문 → 3단계 전략적 글쓰기 → 문해력 리포트.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹아카데미","title":"클래스데이 쌍둥이·백지·관리형 독서실","desc":"7과목 247문항 쌍둥이·유사문항, 25단원 백지테스트+1:1 코칭 리포트, 관리형 독서실 타이머.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹한자","title":"8급~3급 급수 한자 · 모의고사","desc":"한국어문회 8급~3급 누적 1,817자, 8유형 25문항 모의고사(70% 합격), SRS 복습.","href":"https://memberstour.github.io/king-language-app/hanja/"}]},{"id":"middle-advanced","part":"middle","level":"advanced","partKo":"중등","levelKo":"고급","title":"논리로 말하고 쓰는 영어","sub":"CEFR 매핑 독해와 고급 토론, 2중 에세이 완성본으로 논리를 세워요.","code":"middle-advanced","metrics":[["권장 일일 시간","하루 65~75분"],["주간 총 학습","8시간 35분"],["하루 배분","70~75분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹수학 · 킹아카데미"]],"goal":"엘리아 Mapping 독해·Guided Writing과 링글 브리핑 토론·2중 에세이로 CEFR 중상위 출력을 만들고, 3급 한자·자연수 코스·플라토를 마무리한다.","mix":[{"mode":"listen","label":"듣기 5%","pct":5},{"mode":"speak","label":"말하기 24%","pct":24},{"mode":"read","label":"읽기 27%","pct":27},{"mode":"write","label":"쓰기 17%","pct":17},{"mode":"quiz","label":"문제 22%","pct":22},{"mode":"a4","label":"A4 6%","pct":6}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"긴 지문을 구조로 읽고 단어를 저장","total":"75분","blocks":[{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"엘리아 CEFR Mapping 독해 1세트","desc":"CEFR 단계별 독해 매핑"},{"dur":"15분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"Guided Writing 1편","desc":"가이드 따라 문단 쓰기"},{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Advanced 1편 + 단어장","desc":"탭 즉시 번역·단어 저장"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"3급 한자 15자 쓰기 5회","desc":"획순 반복"},{"dur":"14분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"자연수 코스 nat3 성질과 어림","desc":"10제로 마무리"},{"dur":"7분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"맥스AI 1분 수업 리포트","desc":"어제 발화 피드백 확인"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"주장과 근거를 갖춰 말하고 반박해요","total":"75분","blocks":[{"dur":"18분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"링글 브리핑 토론 1주제","desc":"주장→근거→반박"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"패러프레이징 12문장","desc":"표현 바꿔 쓰기"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S2 — 나를 말하는 영어","desc":"S2 의견·이유 말하기"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"3급 한자 SRS 15자","desc":"틀린 한자 복습"},{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"교과 문해력 1편","desc":"지문 읽고 요약"},{"dur":"7분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3초 스피드 입트기","desc":"반응 속도 훈련"}]},{"day":2,"en":"WED","ko":"수요일","focus":"초안을 다듬고 4단계 질문으로 글을 써요","total":"75분","blocks":[{"dur":"25분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"2중 에세이 첨삭 완성본 1편","desc":"2차 첨삭까지 반영"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"5형식 영작 심화 5문장","desc":"복잡한 문장 구조"},{"dur":"20분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"플라토 4단계 질문 토론","desc":"사실·해석·평가·사색"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"대치동 약점 클리닉 1회","desc":"처방 레슨→확인 문제"},{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹한자","title":"3급 4컷 만화 2편","desc":"원리 만화 + 퀴즈"}]},{"day":3,"en":"THU","ko":"목요일","focus":"장면에 목소리를 입히고 업무 표현을 익혀요","total":"75분","blocks":[{"dur":"15분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"시네마 상황 대사 2세트","desc":"자막·빈칸·따라 말하기"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"10분 더빙 코스","desc":"억양·속도·감정 함께"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"크루잉 12주 PT 세트 3일차","desc":"감정 표현·스몰톡"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"비즈니스 사슬영어 1주제","desc":"업무 상황 7주제"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"3급 한자 20자 퀴즈","desc":"뜻·음 고르기"},{"dur":"10분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"오늘의 표현"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"1분 발표와 영어성경으로 말하기 마무리","total":"75분","blocks":[{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S2 발표형 말하기","desc":"주제를 1분 발표"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"CTP ③ 1분 발표 체크리스트","desc":"발표 자기 점검"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"영어성경 1구절 쉐도잉·리텔링","desc":"따라 말하고 내 말로"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"D-Day 단원 마스터 80점","desc":"개념→마스터"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"3급 한자 15자 쓰기 5회","desc":"반복 쓰기"},{"dur":"6분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"3급 한자 SRS 6자","desc":"짧게 복습"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"재진단과 플라토, 오답 출력","total":"70분","blocks":[{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"CAFP 4대 진단 재진단","desc":"성장 확인"},{"dur":"25분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"플라토 지문 1편","desc":"세 번 읽기→4단계 질문"},{"dur":"15분","mode":"a4","modeLabel":"A4","src":"킹아카데미","title":"쌍둥이 오답 A4 학습지","desc":"오답+쌍둥이 출력"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"3급 한자 모의고사 25문항","desc":"70% 목표"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"독서, 백지, 리포트로 한 주를 닫아요","total":"70분","blocks":[{"dur":"20분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"777 독서챌린지 20분","desc":"관리형 독서실 타이머로 20분 집중 독서"},{"dur":"20분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"백지테스트 2단원 + 코칭 리포트","desc":"기억만으로 정리"},{"dur":"15분","mode":"a4","modeLabel":"A4","src":"통합","title":"A4 에세이·한자 정리","desc":"에세이 1편·한자 10자"},{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"대시보드·엘리아 6대 영역 리포트","desc":"월간 성장 점검"}]}],"features":[{"src":"킹링고","title":"엘리아 CEFR 8단계 · 디지털 휴먼","desc":"CEFR 8단계 로드맵, Mapping 독해·Guided 라이팅, 달리는 디지털 휴먼 튜터와 월간 6대 영역 리포트.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"CAFP 4대 진단 · 브리핑 토론","desc":"링글식 CAFP 4대 진단과 예상 등급, 패러프레이징, 브리핑 토론.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"2중 에세이 첨삭","desc":"초안을 두 번의 첨삭으로 다듬는 에세이 트랙과 어원 어휘·순환 4스킬.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"CTP 창의 프로젝트 스튜디오","desc":"사고도구로 아이디어를 짜고 대본·포스터·CF 초안을 쓴 뒤 1분 발표와 A4 프로젝트 시트로 마무리.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹아카데미","title":"플라토 독서토론논술","desc":"세 번 읽기 → 사실·해석·평가·사색 4단계 질문 → 3단계 전략적 글쓰기 → 문해력 리포트.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹아카데미","title":"클래스데이 쌍둥이·백지·관리형 독서실","desc":"7과목 247문항 쌍둥이·유사문항, 25단원 백지테스트+1:1 코칭 리포트, 관리형 독서실 타이머.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹한자","title":"8급~3급 급수 한자 · 모의고사","desc":"한국어문회 8급~3급 누적 1,817자, 8유형 25문항 모의고사(70% 합격), SRS 복습.","href":"https://memberstour.github.io/king-language-app/hanja/"}]},{"id":"high-beginner","part":"high","level":"beginner","partKo":"고등","levelKo":"초급","title":"기초 공백을 메우는 실전 루틴","sub":"문법 뼈대와 말하기 근육을 동시에 키우고, 전과목 약점을 핀셋으로 잡아요.","code":"high-beginner","metrics":[["권장 일일 시간","하루 65~70분"],["주간 총 학습","8시간 08분"],["하루 배분","68~70분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹수학 · 킹아카데미"]],"goal":"5형식 영작·서술형 교정·스픽 100문장으로 고등 영어의 기본을 다지고, 4급 한자·킹수학 6학년 복습·D-Day 챌린지로 기초 공백을 메운다.","mix":[{"mode":"listen","label":"듣기 4%","pct":4},{"mode":"speak","label":"말하기 16%","pct":16},{"mode":"read","label":"읽기 18%","pct":18},{"mode":"write","label":"쓰기 21%","pct":21},{"mode":"quiz","label":"문제 37%","pct":37},{"mode":"a4","label":"A4 5%","pct":5}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"고등 영어의 첫 단추: 정확한 문장","total":"70분","blocks":[{"dur":"15분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"5형식 영작 8문장","desc":"문장 구조 직접 쓰기"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"서술형 문법 교정 25문장 중 6","desc":"틀린 부분 교정"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"210문장 Unit 9~10 핵심 10문장","desc":"TTS 듣고 따라 말하기"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"4급 한자 15자 쓰기 5회","desc":"획순 보며 반복"},{"dur":"14분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"6학년 분수·소수 나눗셈 12제","desc":"기초 계산 점검"},{"dur":"5분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"오늘의 미션 1개","desc":"짧은 20분 미션"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"양으로 입을 열고 소리로 교정","total":"68분","blocks":[{"dur":"18분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"스픽 100문장 발화 (30문장)","desc":"발화 카운터 기록"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"1분 퀘스트","desc":"주제를 1분 동안"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"맥스AI 메아리 코칭 + 1분 리포트","desc":"발화 다시 듣고 교정"},{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"교과 문해력 1편","desc":"지문→3줄 요약"},{"dur":"7분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"4급 한자 SRS 15자","desc":"틀린 한자 복습"},{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"오늘의 표현"}]},{"day":2,"en":"WED","ko":"수요일","focus":"영작과 수학, 시험 대비를 한 번에","total":"70분","blocks":[{"dur":"20분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"1일 1아웃풋 1분 스피치+영어 일기","desc":"패턴 영작 후 말하기"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"5형식 영작 5문장","desc":"복습 영작"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"D-Day 개념 정리","desc":"시험 범위 개념→마스터"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"자연수 코스 nat1 10제","desc":"수의 구조 점검"},{"dur":"8분","mode":"read","modeLabel":"읽기","src":"킹한자","title":"4컷 만화 1편+퀴즈","desc":"원리로 기억"},{"dur":"5분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3초 스피드 입트기","desc":"반응 속도"}]},{"day":3,"en":"THU","ko":"목요일","focus":"약점을 수치로 확인하고 읽기로 보완","total":"70분","blocks":[{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"CAFP 4대 진단·예상 등급","desc":"4대 영역 진단"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"패러프레이징 8문장","desc":"같은 뜻 다른 표현"},{"dur":"10분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"블라인드 리스닝 1세트","desc":"소리만 듣고 받아쓰기"},{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"교과 문해력 1편","desc":"지문 읽고 요약"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"4급 한자 20자 퀴즈","desc":"뜻·음 고르기"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"6학년 단원 10제","desc":"3줄 해설"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"내 이야기를 말하고 에세이 초안까지","total":"70분","blocks":[{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S2 — 나를 말하는 영어","desc":"S2 의견 말하기"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"영어인바디 진단·듀얼 멘토 노트","desc":"영역별 진단으로 약점 메모"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"2중 에세이 초안 1편","desc":"초안 작성"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"D-Day 단원 마스터 80점","desc":"개념→80점"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"4급 한자 15자 쓰기 5회","desc":"반복 쓰기"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3초 스피드 입트기 10문장","desc":"3초 반응"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"오답과 백지로 한 주를 점검","total":"70분","blocks":[{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Steady365 주말 복습 퀴즈","desc":"이번 주 표현"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"SRS 오답노트 (문법·한자·수학)","desc":"틀린 것만 다시"},{"dur":"12분","mode":"a4","modeLabel":"A4","src":"킹수학","title":"킹수학 오답 A4","desc":"틀린 번호만 출력"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"백지테스트 1단원","desc":"빈칸 채우고 코칭 리포트"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"4급 한자 모의고사 25문항","desc":"70% 목표"},{"dur":"5분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"주간 영단어 재시험","desc":"20개 무작위"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"긴 글 읽기와 출력으로 마무리","total":"70분","blocks":[{"dur":"20분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"777 독서챌린지 20분","desc":"관리형 독서실 타이머로 20분 집중 독서"},{"dur":"20분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"플라토 지문 1편","desc":"4단계 질문 토론"},{"dur":"10분","mode":"a4","modeLabel":"A4","src":"통합","title":"A4 1쪽 학습지 (영작·한자)","desc":"영작 5문장·한자 10자"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"말뼈사전·실수/모름 핀셋 코치","desc":"54개 말뼈사전 + 대시보드 확인"},{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"주간 대시보드 점검","desc":"과목 레이더·오답"}]}],"features":[{"src":"킹링고","title":"5형식 영작 · 서술형 문법 교정","desc":"케쌤식 5형식 뼈대로 직접 영작하고, 25문장 서술형 문법 교정으로 정확도를 올린다.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"100문장 발화 · 맞춤 레슨","desc":"100문장 발화 카운터·무음 모드, 맞춤 레슨 생성기, 1분 퀘스트와 말하기 레벨.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"맥스AI 메아리 코칭","desc":"한국어 힌트와 원어민 메이트 수다, 메아리 코칭·1분 수업 리포트.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹아카데미","title":"오늘의 미션 · D-Day 챌린지","desc":"웅진 스마트올식 오늘의 미션 20분 4미션 자동 편성, 별·배지 8종, 시험 대비 D-Day 챌린지(개념→80점 마스터→약점 클리닉).","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹링고","title":"영어인바디 · 듀얼 멘토 노트","desc":"영어인바디 진단으로 약점을 수치화하고 듀얼 멘토 노트로 보완한다.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹아카데미","title":"말뼈사전 54개·실수/모름 핀셋 코치","desc":"말뼈사전 54개와 실수 vs 진짜 모름을 갈라 주는 핀셋 코치.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹한자","title":"8급~3급 급수 한자 · 모의고사","desc":"한국어문회 8급~3급 누적 1,817자, 8유형 25문항 모의고사(70% 합격), SRS 복습.","href":"https://memberstour.github.io/king-language-app/hanja/"},{"src":"킹아카데미","title":"플라토 독서토론논술","desc":"세 번 읽기 → 사실·해석·평가·사색 4단계 질문 → 3단계 전략적 글쓰기 → 문해력 리포트.","href":"https://memberstour.github.io/king-language-app/academy/"}]},{"id":"high-intermediate","part":"high","level":"intermediate","partKo":"고등","levelKo":"중급","title":"에세이와 토론의 균형","sub":"Guided Writing과 2중 에세이, 브리핑 토론으로 수능·내신형 출력을 다져요.","code":"high-intermediate","metrics":[["권장 일일 시간","하루 75~80분"],["주간 총 학습","9시간 15분"],["하루 배분","76~82분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹수학 · 킹아카데미"]],"goal":"엘리아 Mapping 독해·Guided Writing과 링글 브리핑 토론·2중 에세이를 매주 완성하고, 3급 한자·플라토·백지테스트·영어성경으로 균형을 잡는다.","mix":[{"mode":"listen","label":"듣기 4%","pct":4},{"mode":"speak","label":"말하기 23%","pct":23},{"mode":"read","label":"읽기 24%","pct":24},{"mode":"write","label":"쓰기 20%","pct":20},{"mode":"quiz","label":"문제 24%","pct":24},{"mode":"a4","label":"A4 5%","pct":5}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"지문을 구조로 읽고 가이드 따라 쓰기","total":"78분","blocks":[{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"엘리아 Mapping 독해 1세트","desc":"CEFR 단계별 독해"},{"dur":"15분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"Guided Writing 1편","desc":"가이드 따라 문단 쓰기"},{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Advanced 1편","desc":"탭 번역+단어장 5개"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"3급 한자 15자 쓰기 5회","desc":"획순 반복"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"5형식 영작 심화 5문장","desc":"복잡한 구조"},{"dur":"14분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"자연수 코스 nat2 12제","desc":"계산 법칙 복습"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"내 의견을 근거와 함께 말하기","total":"76분","blocks":[{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S2 — 나를 말하는 영어","desc":"S2 의견·이유 말하기"},{"dur":"18분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"링글 브리핑 토론 1주제","desc":"주장→근거→반박"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"패러프레이징 12문장","desc":"표현 바꿔 쓰기"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"스픽 100문장 발화 (30문장)","desc":"발화 카운터"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"3급 한자 SRS 15자","desc":"틀린 한자"},{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"오늘의 표현"}]},{"day":2,"en":"WED","ko":"수요일","focus":"첨삭으로 글을 다듬고 질문으로 깊게","total":"82분","blocks":[{"dur":"25분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"2중 에세이 첨삭 본문 1편","desc":"1차·2차 첨삭"},{"dur":"25분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"플라토 4단계 질문→3단계 글쓰기","desc":"사실·해석·평가·사색"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"대치동 약점 클리닉 1회","desc":"처방 레슨"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"3급 한자 15자 쓰기 5회","desc":"반복 쓰기"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"7과목 자동출제 10문항","desc":"취약 과목"}]},{"day":3,"en":"THU","ko":"목요일","focus":"소리와 상황 표현을 함께","total":"80분","blocks":[{"dur":"15분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"시네마 상황 대사 2세트","desc":"자막·빈칸·따라 말하기"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"10분 더빙 코스","desc":"억양·속도·감정"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"크루잉 패턴 살 붙이기 3단계","desc":"패턴 확장"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"비즈니스 사슬영어 1주제","desc":"업무 표현 7주제"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"영어성경 1구절 쉐도잉·리텔링","desc":"따라 말하고 내 말로"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"3급 한자 20자 퀴즈","desc":"뜻·음 고르기"},{"dur":"5분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"3급 SRS 5자","desc":"짧게 복습"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"실전 말하기와 단원 마스터","total":"79분","blocks":[{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S2 면접형 말하기","desc":"질문에 구조적으로 답하기"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3인 AI 튜터 프리토크","desc":"자유 대화"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"CAFP 4대 진단 재진단","desc":"성장 확인"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"D-Day 단원 마스터 80점","desc":"개념→마스터"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"3급 한자 15자 쓰기 5회","desc":"반복 쓰기"},{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"교과 문해력 1편","desc":"지문→요약"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"플라토와 쌍둥이, 모의고사","total":"80분","blocks":[{"dur":"25분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"플라토 지문 1편","desc":"세 번 읽기→4단계 질문"},{"dur":"15분","mode":"a4","modeLabel":"A4","src":"킹아카데미","title":"쌍둥이 오답 A4 학습지","desc":"오답+쌍둥이"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"3급 한자 모의고사 25문항","desc":"70% 목표"},{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Advanced 1편+단어장","desc":"탭 번역"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Steady365 주말 복습 퀴즈","desc":"이번 주 표현"},{"dur":"5분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"주간 표현 재시험","desc":"20개 무작위"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"독서와 점검으로 한 주 닫기","total":"80분","blocks":[{"dur":"20분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"777 독서챌린지 20분","desc":"관리형 독서실 타이머로 20분 집중 독서"},{"dur":"15분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"2중 에세이 주간 첨삭 정리","desc":"첨삭 내용 복습"},{"dur":"20분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"백지테스트 2단원 + 코칭 리포트","desc":"기억만으로 정리"},{"dur":"15분","mode":"a4","modeLabel":"A4","src":"통합","title":"A4 1쪽 학습지","desc":"에세이·한자 1쪽"},{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"엘리아 6대 영역 리포트 점검","desc":"월간 성장 확인"}]}],"features":[{"src":"킹링고","title":"엘리아 CEFR 8단계 · 디지털 휴먼","desc":"CEFR 8단계 로드맵, Mapping 독해·Guided 라이팅, 달리는 디지털 휴먼 튜터와 월간 6대 영역 리포트.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"CAFP 4대 진단 · 브리핑 토론","desc":"링글식 CAFP 4대 진단과 예상 등급, 패러프레이징, 브리핑 토론.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"2중 에세이 첨삭","desc":"초안을 두 번의 첨삭으로 다듬는 에세이 트랙과 어원 어휘·순환 4스킬.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"비즈니스 사슬영어 7주제","desc":"랭스쿨식 비즈니스 사슬영어. 업무 상황을 사슬처럼 이어 말하는 표현 7주제.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"영어성경 14구절","desc":"정철어학원식 쉐도잉·빈칸 암송·리텔링으로 익히는 영어성경 14구절.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹아카데미","title":"플라토 독서토론논술","desc":"세 번 읽기 → 사실·해석·평가·사색 4단계 질문 → 3단계 전략적 글쓰기 → 문해력 리포트.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹아카데미","title":"클래스데이 쌍둥이·백지·관리형 독서실","desc":"7과목 247문항 쌍둥이·유사문항, 25단원 백지테스트+1:1 코칭 리포트, 관리형 독서실 타이머.","href":"https://memberstour.github.io/king-language-app/academy/"}]},{"id":"high-advanced","part":"high","level":"advanced","partKo":"고등","levelKo":"고급","title":"논술·토론·프레젠테이션 완성","sub":"고급 독해와 에세이, 브리핑 토론을 매일 90분으로 밀어붙여요.","code":"high-advanced","metrics":[["권장 일일 시간","하루 85~90분"],["주간 총 학습","10시간 15분"],["하루 배분","84~90분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹수학 · 킹아카데미"]],"goal":"CEFR 상위 독해·2중 에세이·브리핑 토론·비즈니스 사슬·더빙을 매주 완성하고, 3급 한자·플라토·클래스데이로 빈틈을 없앤다.","mix":[{"mode":"listen","label":"듣기 4%","pct":4},{"mode":"speak","label":"말하기 25%","pct":25},{"mode":"read","label":"읽기 22%","pct":22},{"mode":"write","label":"쓰기 22%","pct":22},{"mode":"quiz","label":"문제 23%","pct":23},{"mode":"a4","label":"A4 4%","pct":4}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"긴 지문을 읽고 에세이를 완성","total":"90분","blocks":[{"dur":"20분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"엘리아 Mapping 독해 1세트","desc":"CEFR 상위 독해"},{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Advanced 1편","desc":"탭 번역+단어장"},{"dur":"25분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"2중 에세이 첨삭 완성본 1편","desc":"2차 첨삭 반영"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"3급 한자 15자 쓰기 5회","desc":"획순 반복"},{"dur":"9분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"5형식 영작 심화 8문장","desc":"복잡한 문장"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹수학","title":"자연수 코스 nat3 10제","desc":"수의 성질·어림"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"고급 주제로 토론하고 유창성 유지","total":"90분","blocks":[{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S2 — 나를 말하는 영어","desc":"S2 토론형 말하기"},{"dur":"20분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"링글 브리핑 토론 1주제","desc":"주장→근거→반박"},{"dur":"15분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"패러프레이징 15문장","desc":"표현 바꿔 쓰기"},{"dur":"18분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"스픽 100문장 발화 (40문장)","desc":"발화 카운터"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"3급 한자 SRS 15자","desc":"틀린 한자"},{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"오늘의 표현"},{"dur":"6분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3초 스피드 입트기","desc":"반응 속도"}]},{"day":2,"en":"WED","ko":"수요일","focus":"글쓰기와 토론을 깊이 있게","total":"89분","blocks":[{"dur":"25분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"2중 에세이 심화 1편","desc":"고급 어휘·구조"},{"dur":"25분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"플라토 4단계 질문→전략적 글쓰기","desc":"사실·해석·평가·사색"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"대치동 약점 클리닉 2회","desc":"처방 레슨→확인"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"7과목 자동출제 15문항","desc":"취약 과목"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"3급 한자 15자 쓰기 5회","desc":"반복 쓰기"}]},{"day":3,"en":"THU","ko":"목요일","focus":"말의 결을 다듬고 실전 표현 확장","total":"87분","blocks":[{"dur":"15분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"시네마 상황 대사 2세트","desc":"자막·빈칸·따라 말하기"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"10분 더빙 코스","desc":"억양·속도·감정"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"비즈니스 사슬영어 1주제","desc":"업무 표현 7주제"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"크루잉 12주 PT 세트","desc":"감정·스몰톡 PT"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"영어성경 1구절 리텔링","desc":"쉐도잉·빈칸 암송"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"3급 한자 20자 퀴즈","desc":"뜻·음 고르기"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"Guided Writing 1편","desc":"가이드 쓰기"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"실전처럼 말하고 단원 마스터","total":"84분","blocks":[{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S2 토론형 말하기","desc":"입장 정하고 반박까지"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"CAFP 4대 진단","desc":"4대 영역 진단"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3인 AI 튜터 프리토크","desc":"자유 대화"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"D-Day 단원 마스터 80점","desc":"개념→마스터"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"3급 한자 15자 쓰기 5회","desc":"반복 쓰기"},{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"교과 문해력 1편","desc":"지문→요약"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"플라토, 쌍둥이, 백지, 모의","total":"88분","blocks":[{"dur":"22분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"플라토 지문 1편","desc":"세 번 읽기→4단계 질문"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"3급 한자 모의고사 25문항","desc":"70% 목표"},{"dur":"12분","mode":"a4","modeLabel":"A4","src":"킹아카데미","title":"쌍둥이 오답 A4 학습지","desc":"오답+쌍둥이"},{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Advanced 1편+단어장","desc":"탭 번역"},{"dur":"7분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Steady365 주말 복습 퀴즈","desc":"이번 주 표현"},{"dur":"20분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"백지테스트 2단원","desc":"빈칸 채우고 코칭 리포트"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"독서와 자기 첨삭으로 한 주 마무리","total":"87분","blocks":[{"dur":"20분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"777 독서챌린지 20분","desc":"관리형 독서실 타이머로 20분 집중 독서"},{"dur":"15분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"주간 에세이 셀프 첨삭","desc":"에세이 1편 다시 다듬기"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"모의 루틴: CAFP+자동출제 15문항","desc":"진단+취약 과목"},{"dur":"12분","mode":"a4","modeLabel":"A4","src":"통합","title":"A4 1쪽 학습지","desc":"에세이·한자 1쪽"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"1:1 상황 롤플레이 (면접)","desc":"즉각 교정"},{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"월간 6대 영역 리포트 점검","desc":"다음 주 플랜 1줄"}]}],"features":[{"src":"킹링고","title":"엘리아 CEFR 8단계 · 디지털 휴먼","desc":"CEFR 8단계 로드맵, Mapping 독해·Guided 라이팅, 달리는 디지털 휴먼 튜터와 월간 6대 영역 리포트.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"CAFP 4대 진단 · 브리핑 토론","desc":"링글식 CAFP 4대 진단과 예상 등급, 패러프레이징, 브리핑 토론.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"2중 에세이 첨삭","desc":"초안을 두 번의 첨삭으로 다듬는 에세이 트랙과 어원 어휘·순환 4스킬.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"비즈니스 사슬영어 7주제","desc":"랭스쿨식 비즈니스 사슬영어. 업무 상황을 사슬처럼 이어 말하는 표현 7주제.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"10분 더빙 코스","desc":"배곳식 10분 더빙 코스. 짧은 장면에 목소리를 입히며 억양·속도·감정을 통째로 따라 한다.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹아카데미","title":"플라토 독서토론논술","desc":"세 번 읽기 → 사실·해석·평가·사색 4단계 질문 → 3단계 전략적 글쓰기 → 문해력 리포트.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹아카데미","title":"클래스데이 쌍둥이·백지·관리형 독서실","desc":"7과목 247문항 쌍둥이·유사문항, 25단원 백지테스트+1:1 코칭 리포트, 관리형 독서실 타이머.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹한자","title":"8급~3급 급수 한자 · 모의고사","desc":"한국어문회 8급~3급 누적 1,817자, 8유형 25문항 모의고사(70% 합격), SRS 복습.","href":"https://memberstour.github.io/king-language-app/hanja/"}]},{"id":"adult-beginner","part":"adult","level":"beginner","partKo":"성인","levelKo":"초급","title":"하루 30분, 입부터 떼는 영어","sub":"출근 전·퇴근 후 30분, 오늘 쓸 표현만 바로 말해요.","code":"adult-beginner","metrics":[["권장 일일 시간","하루 25~30분"],["주간 총 학습","3시간 20분"],["하루 배분","20~31분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹아카데미"]],"goal":"Steady365 데일리 드롭·3초 입트기·1:1 롤플레이로 짧은 실전 문장을 만들고, EWA Rookie·7급 한자·1일 1아웃풋으로 읽고 쓰는 습관을 붙인다.","mix":[{"mode":"listen","label":"듣기 15%","pct":15},{"mode":"speak","label":"말하기 36%","pct":36},{"mode":"read","label":"읽기 14%","pct":14},{"mode":"write","label":"쓰기 10%","pct":10},{"mode":"quiz","label":"문제 18%","pct":18},{"mode":"a4","label":"A4 7%","pct":7}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"짧게 듣고 바로 말하기","total":"30분","blocks":[{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"4개 언어 중 영어 3표현"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3초 스피드 입트기 10문장","desc":"3초 안에 첫 단어"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"210문장 Unit 1~2 핵심 5문장","desc":"TTS 듣고 따라 말하기"},{"dur":"6분","mode":"read","modeLabel":"읽기","src":"킹한자","title":"7급 한자 5자","desc":"뜻·음 익히기"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"카페·식당에서 바로 쓰는 말","total":"31분","blocks":[{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"1:1 상황 롤플레이 (카페·식당)","desc":"주문하고 질문하기"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"프락티카 메모·사진 즉석 회화","desc":"오늘 본 사진으로 말하기"},{"dur":"7분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"맥스AI 메아리 코칭 1회","desc":"내 발화 다시 듣기"},{"dur":"6분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"7급 한자 4자 쓰기 5회","desc":"획순 반복"}]},{"day":2,"en":"WED","ko":"수요일","focus":"읽고, 단어장에 담고, 세 문장 쓰기","total":"29분","blocks":[{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Rookie 1편","desc":"탭 즉시 번역으로 읽기"},{"dur":"6분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Wordcraft 1라운드","desc":"글자 타일로 단어 조립"},{"dur":"8분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"1일 1아웃풋 패턴 영작 3문장","desc":"오늘 있었던 일"},{"dur":"5분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"7급 한자 8자 퀴즈","desc":"뜻·음 4지선다"}]},{"day":3,"en":"THU","ko":"목요일","focus":"귀로 듣고 세 튜터와 편하게 말하기","total":"30분","blocks":[{"dur":"6분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"복습 표현"},{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"블라인드 리스닝 1세트","desc":"소리만 듣고 단어 고르기"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3인 AI 튜터 프리토크","desc":"세 튜터와 짧은 수다"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"오늘의 미션 1개","desc":"짧은 교과 상식 미션"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"이번 주 표현을 입에 붙이기","total":"30분","blocks":[{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"100문장 발화 (10문장)","desc":"발화 카운터 기록"},{"dur":"7분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3초 스피드 입트기 10문장","desc":"3초 반응"},{"dur":"9분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"1:1 상황 롤플레이 (비즈니스 기초)","desc":"전화·약속 잡기"},{"dur":"6분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"7급 한자 5자","desc":"쓰기 5회 반복"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"이번 주 15표현과 한자를 다시","total":"30분","blocks":[{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Steady365 주말 복습 퀴즈","desc":"이번 주 21표현"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"SRS 오답노트 (표현·한자)","desc":"틀린 것만 다시"},{"dur":"8분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Rookie 1편 다시 읽기","desc":"탭했던 단어 확인"},{"dur":"6분","mode":"a4","modeLabel":"A4","src":"킹한자","title":"A4 1쪽 학습지","desc":"표현·한자 1쪽 출력"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"20분으로 한 주를 가볍게 닫기","total":"20분","blocks":[{"dur":"8분","mode":"a4","modeLabel":"A4","src":"킹링고","title":"A4 1쪽 학습지 (이번 주 15표현)","desc":"빈칸 퀴즈 1쪽"},{"dur":"4분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"28일 출석 도장판 점검","desc":"도장·배지 확인"},{"dur":"8분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"다음 주 표현 미리 듣기","desc":"예습 삼아 귀만 열기"}]}],"features":[{"src":"킹링고","title":"Steady365 데일리 드롭","desc":"4개 언어 × 4주 × 하루 3표현, 주말 복습 퀴즈와 28일 도장판·완주 배지.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"3초 스피드 입트기","desc":"3초 안에 첫 단어를 꺼내는 스피드 말하기 드릴과 짧은 반응 연습.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"프락티카 즉석 회화","desc":"메모·사진을 넣어 바로 회화하고, 교정 톤 3단계·한국어 힌트 칩으로 피드백을 고른다.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"1:1 상황 롤플레이","desc":"카페·식당·발표·협상 등 상황별 1:1 롤플레이와 즉각 교정, 플래너 처방.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"원서 탭 즉시 번역 리더","desc":"Rookie·Skilled·Advanced 스토리를 읽다가 모르는 단어를 탭해 뜻·품사·발음을 보고 SRS 단어장에 담는다.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹한자","title":"8급~3급 급수 한자 · 모의고사","desc":"한국어문회 8급~3급 누적 1,817자, 8유형 25문항 모의고사(70% 합격), SRS 복습.","href":"https://memberstour.github.io/king-language-app/hanja/"}]},{"id":"adult-intermediate","part":"adult","level":"intermediate","partKo":"성인","levelKo":"중급","title":"업무에 바로 쓰는 비즈니스 영어","sub":"비즈니스 사슬영어와 브리핑 토론, 1분 스피치로 일하는 영어를 만들어요.","code":"adult-intermediate","metrics":[["권장 일일 시간","하루 40~45분"],["주간 총 학습","5시간 05분"],["하루 배분","35~45분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹아카데미"]],"goal":"비즈니스 사슬영어·링글 브리핑 토론·리얼딜 Z1/S1을 중심으로 업무 말하기를 완성하고, EWA Skilled·5급 한자·크루잉 12주 PT를 병행한다.","mix":[{"mode":"listen","label":"듣기 5%","pct":5},{"mode":"speak","label":"말하기 32%","pct":32},{"mode":"read","label":"읽기 17%","pct":17},{"mode":"write","label":"쓰기 26%","pct":26},{"mode":"quiz","label":"문제 17%","pct":17},{"mode":"a4","label":"A4 3%","pct":3}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"업무 상황을 한 흐름으로 말하기","total":"45분","blocks":[{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"비즈니스 사슬영어 1주제","desc":"업무 상황 7주제"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 Z1 — 나를 말하는 영어","desc":"Z1 자기소개·역할 말하기"},{"dur":"6분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"오늘의 표현"},{"dur":"9분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"5급 한자 10자 쓰기 5회","desc":"획순 반복"},{"dur":"8분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Skilled 1편","desc":"탭 번역+단어장"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"주장하고 질문하고 반박하기","total":"45분","blocks":[{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"링글 브리핑 토론 1주제","desc":"주장→근거→반박"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"패러프레이징 8문장","desc":"표현 바꿔 쓰기"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"1:1 롤플레이 (프레젠테이션·협상)","desc":"즉각 교정"},{"dur":"5분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"5급 한자 SRS 15자","desc":"틀린 한자"},{"dur":"5분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Wordcraft·Memento 1라운드","desc":"업무 단어 게임"}]},{"day":2,"en":"WED","ko":"수요일","focus":"말한 것을 글로 정리","total":"45분","blocks":[{"dur":"15분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"1일 1아웃풋 1분 스피치+영어 일기","desc":"패턴 영작→말하기→일기"},{"dur":"8분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"5형식 영작 5문장","desc":"업무 문장 정확도"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"2중 에세이 첨삭 초안 1편","desc":"의견문 초안"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"5급 한자 10자 쓰기 5회","desc":"반복 쓰기"}]},{"day":3,"en":"THU","ko":"목요일","focus":"실전 말하기 소리와 피드백","total":"45분","blocks":[{"dur":"10분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"시네마 상황 대사 1세트","desc":"자막 토글·빈칸"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"10분 더빙 코스","desc":"억양·속도·감정"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"포도스피킹 화이트보드 1:1 회화","desc":"틀린 표현 복습 퀴즈"},{"dur":"7분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"맥스AI 1분 수업 리포트","desc":"어제 발화 피드백"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"5급 한자 20자 퀴즈","desc":"뜻·음 고르기"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"내 경험을 말하고 PT 세트로 체력","total":"45분","blocks":[{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S1 — 나를 말하는 영어","desc":"S1 경험·의견 말하기"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"크루잉 12주 PT 세트 1일차","desc":"감정 표현·스몰톡"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3인 AI 튜터 프리토크","desc":"자유 대화"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"대치동 약점 클리닉 1회","desc":"처방 레슨"},{"dur":"5분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"5급 한자 10자 쓰기","desc":"짧게 쓰기"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"표현 복습과 읽기 확장","total":"45분","blocks":[{"dur":"7분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Steady365 주말 복습 퀴즈","desc":"이번 주 21표현"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"SRS 오답노트","desc":"틀린 표현·단어"},{"dur":"12분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"교과 문해력 1편","desc":"지문→3줄 요약"},{"dur":"10분","mode":"a4","modeLabel":"A4","src":"킹한자","title":"A4 1쪽 학습지 (표현·한자)","desc":"1쪽 출력"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"주간 비즈니스 표현 20개 복습","desc":"무작위 재시험"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"주말 35분, 읽고 생각 정리","total":"35분","blocks":[{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"777 독서챌린지 20분","desc":"관리형 독서실 타이머 + 독서 기록"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹아카데미","title":"4단계 생각 카드 1장","desc":"하루 3분 원리 편지 + 사실→해석→평가→사색"},{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"28일 도장판·주간 점검","desc":"다음 주 업무 표현 1개 고르기"}]}],"features":[{"src":"킹링고","title":"비즈니스 사슬영어 7주제","desc":"랭스쿨식 비즈니스 사슬영어. 업무 상황을 사슬처럼 이어 말하는 표현 7주제.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"CAFP 4대 진단 · 브리핑 토론","desc":"링글식 CAFP 4대 진단과 예상 등급, 패러프레이징, 브리핑 토론.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"리얼딜 Z1·S1·S2 — 나를 말하는 영어","desc":"자기소개·경험·의견을 단계별(Z1→S1→S2)로 말해 보는 스피킹 트랙.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"1일 1아웃풋 14주제","desc":"리얼아카데미식 1일 1아웃풋. 패턴 영작에서 시작해 1분 스피치·영어 일기로 끝내는 하루 한 편의 출력.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"포도스피킹 예습 · 화이트보드 회화","desc":"포도스피킹식 8분 정석 예습·1분 요약 예습, 실시간 화이트보드 1:1 회화와 AI 진단 리포트·틀린 표현 복습 퀴즈.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"크루잉 6단계 패턴 · 12주 PT","desc":"패턴에 살을 붙이는 6단계 확장 드릴, 감정 표현·스몰톡 PT와 12주 세트 트래커·A4 영어 홈트북.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹한자","title":"8급~3급 급수 한자 · 모의고사","desc":"한국어문회 8급~3급 누적 1,817자, 8유형 25문항 모의고사(70% 합격), SRS 복습.","href":"https://memberstour.github.io/king-language-app/hanja/"},{"src":"킹아카데미","title":"라스북 3분 원리 편지·4단계 카드·777","desc":"하루 3분 원리 편지 14편, 4단계 생각 카드 12장, 777 독서챌린지와 A4 탐구 활동지.","href":"https://memberstour.github.io/king-language-app/academy/"}]},{"id":"adult-advanced","part":"adult","level":"advanced","partKo":"성인","levelKo":"고급","title":"리더의 영어: 설득하고 발표하기","sub":"고급 토론·협상·프레젠테이션을 60분 안에 압축해요.","code":"adult-advanced","metrics":[["권장 일일 시간","하루 55~60분"],["주간 총 학습","7시간 00분"],["하루 배분","60~60분 · 평일 5일 + 주말 복습 2일"],["사용 앱","킹링고 · 킹한자 · 킹아카데미"]],"goal":"CEFR Mapping·비즈니스 사슬영어·링글 고급 토론·2중 에세이·리얼딜 S2·영어성경을 매주 엮어 설득하고 발표하는 영어를 완성한다.","mix":[{"mode":"listen","label":"듣기 4%","pct":4},{"mode":"speak","label":"말하기 32%","pct":32},{"mode":"read","label":"읽기 17%","pct":17},{"mode":"write","label":"쓰기 20%","pct":20},{"mode":"quiz","label":"문제 21%","pct":21},{"mode":"a4","label":"A4 5%","pct":5}],"days":[{"day":0,"en":"MON","ko":"월요일","focus":"긴 글을 읽고 업무 상황으로 말하기","total":"60분","blocks":[{"dur":"15분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"엘리아 Mapping 독해+Guided Writing","desc":"CEFR 상위 독해·가이드 쓰기"},{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"원서 Advanced 1편+단어장","desc":"탭 번역"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"비즈니스 사슬영어 1주제 (협상)","desc":"협상 표현 7주제"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"4급 한자 10자 쓰기 5회","desc":"반복 쓰기"},{"dur":"8분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"5형식 영작 심화 5문장","desc":"정확도 유지"},{"dur":"5분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"Steady365 데일리 드롭 3표현","desc":"오늘의 표현"}]},{"day":1,"en":"TUE","ko":"화요일","focus":"주장·근거·반박을 구조로 말하기","total":"60분","blocks":[{"dur":"18분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"링글 브리핑 토론 (고급 주제)","desc":"주장→근거→반박"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S2 — 나를 말하는 영어","desc":"S2 의견·설득 말하기"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"패러프레이징 12문장","desc":"표현 바꿔 쓰기"},{"dur":"8분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"3인 AI 튜터 프리토크","desc":"자유 대화"},{"dur":"7분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"4급 한자 SRS 15자","desc":"틀린 한자"},{"dur":"5분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Wordcraft·Memento 1라운드","desc":"단어 게임"}]},{"day":2,"en":"WED","ko":"수요일","focus":"글과 진단, 토론을 한 번에","total":"60분","blocks":[{"dur":"20분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"2중 에세이 첨삭 완성본 1편","desc":"2차 첨삭 반영"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"CAFP 4대 진단","desc":"4대 영역 진단"},{"dur":"18분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"플라토 지문 1편","desc":"4단계 질문→전략적 글쓰기"},{"dur":"10분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"4급 한자 10자 쓰기 5회","desc":"반복 쓰기"}]},{"day":3,"en":"THU","ko":"목요일","focus":"소리와 즉석 회화로 말의 결 다듬기","total":"60분","blocks":[{"dur":"10분","mode":"listen","modeLabel":"듣기","src":"킹링고","title":"시네마 상황 대사 2세트","desc":"자막·빈칸·따라 말하기"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"10분 더빙 코스","desc":"억양·속도·감정"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"크루잉 패턴 살 붙이기 5단계","desc":"패턴 확장"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"영어성경 1구절 쉐도잉·리텔링","desc":"빈칸 암송"},{"dur":"8분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"4급 한자 20자 퀴즈","desc":"뜻·음 고르기"},{"dur":"10분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"프락티카 즉석 회화","desc":"교정 톤 선택"}]},{"day":4,"en":"FRI","ko":"금요일","focus":"발표하고 평가하고 보완","total":"60분","blocks":[{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"리얼딜 S2 면접·프레젠테이션형","desc":"질문에 구조적으로 답하기"},{"dur":"15분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"비즈니스 사슬영어 주제 발표","desc":"본문을 1분 발표로"},{"dur":"12분","mode":"speak","modeLabel":"말하기","src":"킹링고","title":"1:1 롤플레이 (협상)","desc":"즉각 교정"},{"dur":"10분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"D-Day 단원 마스터 80점","desc":"개념→마스터"},{"dur":"8분","mode":"write","modeLabel":"쓰기","src":"킹한자","title":"4급 한자 10자 쓰기","desc":"반복 쓰기"}]},{"day":5,"en":"SAT","ko":"토요일","focus":"오답·백지·모의고사로 점검","total":"60분","blocks":[{"dur":"6분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"Steady365 주말 복습 퀴즈","desc":"이번 주 표현"},{"dur":"12분","mode":"a4","modeLabel":"A4","src":"킹아카데미","title":"쌍둥이 오답 A4 학습지","desc":"오답+쌍둥이"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹아카데미","title":"백지테스트 1단원 + 코칭 리포트","desc":"기억만으로 정리"},{"dur":"15분","mode":"quiz","modeLabel":"문제","src":"킹한자","title":"4급 한자 모의고사 25문항","desc":"70% 목표"},{"dur":"12분","mode":"quiz","modeLabel":"문제","src":"킹링고","title":"주간 표현 20개 재시험","desc":"무작위 재시험"}]},{"day":6,"en":"SUN","ko":"일요일","focus":"읽고 말하고 점검하며 한 주 마무리","total":"60분","blocks":[{"dur":"20분","mode":"read","modeLabel":"읽기","src":"킹아카데미","title":"777 독서챌린지 20분","desc":"관리형 독서실 타이머로 20분 집중 독서"},{"dur":"12분","mode":"write","modeLabel":"쓰기","src":"킹아카데미","title":"4단계 생각 카드 + 1분 발표","desc":"하루 3분 원리 편지 + 사고 카드"},{"dur":"10분","mode":"read","modeLabel":"읽기","src":"킹링고","title":"엘리아 6대 영역 리포트 점검","desc":"월간 성장 확인"},{"dur":"8분","mode":"write","modeLabel":"쓰기","src":"킹링고","title":"다음 주 프로젝트 주제 정하기","desc":"주제·질문 1줄"},{"dur":"10분","mode":"a4","modeLabel":"A4","src":"통합","title":"A4 1쪽 학습지","desc":"표현·한자 1쪽"}]}],"features":[{"src":"킹링고","title":"엘리아 CEFR 8단계 · 디지털 휴먼","desc":"CEFR 8단계 로드맵, Mapping 독해·Guided 라이팅, 달리는 디지털 휴먼 튜터와 월간 6대 영역 리포트.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"비즈니스 사슬영어 7주제","desc":"랭스쿨식 비즈니스 사슬영어. 업무 상황을 사슬처럼 이어 말하는 표현 7주제.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"CAFP 4대 진단 · 브리핑 토론","desc":"링글식 CAFP 4대 진단과 예상 등급, 패러프레이징, 브리핑 토론.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"리얼딜 Z1·S1·S2 — 나를 말하는 영어","desc":"자기소개·경험·의견을 단계별(Z1→S1→S2)로 말해 보는 스피킹 트랙.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹링고","title":"2중 에세이 첨삭","desc":"초안을 두 번의 첨삭으로 다듬는 에세이 트랙과 어원 어휘·순환 4스킬.","href":"https://memberstour.github.io/king-language-app/"},{"src":"킹아카데미","title":"플라토 독서토론논술","desc":"세 번 읽기 → 사실·해석·평가·사색 4단계 질문 → 3단계 전략적 글쓰기 → 문해력 리포트.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹아카데미","title":"클래스데이 쌍둥이·백지·관리형 독서실","desc":"7과목 247문항 쌍둥이·유사문항, 25단원 백지테스트+1:1 코칭 리포트, 관리형 독서실 타이머.","href":"https://memberstour.github.io/king-language-app/academy/"},{"src":"킹한자","title":"8급~3급 급수 한자 · 모의고사","desc":"한국어문회 8급~3급 누적 1,817자, 8유형 25문항 모의고사(70% 합격), SRS 복습.","href":"https://memberstour.github.io/king-language-app/hanja/"}]}]};

  var PARTS = [
    { id: "elem", ko: "초등", time: "30~50분" },
    { id: "middle", ko: "중등", time: "50~75분" },
    { id: "high", ko: "고등", time: "60~90분" },
    { id: "adult", ko: "성인", time: "20~60분" }
  ];
  var LEVELS = [
    { id: "beginner", ko: "초급" },
    { id: "intermediate", ko: "중급" },
    { id: "advanced", ko: "고급" }
  ];
  var WEEKDAY_KO = ["월", "화", "수", "목", "금", "토", "일"];
  var TRACKS = DATA.tracks;
  var TRACK_BY_ID = {};
  TRACKS.forEach(function (t) { TRACK_BY_ID[t.id] = t; });

  function str(v) { return typeof v === "string" ? v : ""; }
  function trackById(id) { return TRACK_BY_ID[str(id)] || null; }
  function trackId(part, level) { return part + "-" + level; }
  function countAll() {
    var blocks = 0, days = 0;
    TRACKS.forEach(function (t) {
      days += t.days.length;
      t.days.forEach(function (d) { blocks += d.blocks.length; });
    });
    return { tracks: TRACKS.length, days: days, blocks: blocks };
  }
  var COUNTS = countAll();

  function todayIndex() {
    try { return (new Date().getDay() + 6) % 7; } catch (e) { return 0; }
  }
  function todayKey() {
    var C = global.KingCore;
    if (C && C.dateKey) return C.dateKey();
    try { return new Date().toISOString().slice(0, 10); } catch (e) { return "2026-01-01"; }
  }

  /* ---------- 상태 (KingStore.schedule33) ---------- */
  var SC = {
    deps: null, root: null, printRoot: null,
    view: "overview", part: "elem", level: "beginner", printTrack: "elem-beginner"
  };
  function S() { return global.KingStore; }
  function store() { return S() && S().schedule33 ? S().schedule33 : null; }
  function data() {
    var st = store();
    if (st && st.get) { try { return st.get(); } catch (e) { /* noop */ } }
    return { checks: {}, lastTrack: null };
  }
  function save() { var st = store(); if (st && st.save) { try { st.save(); } catch (e) { /* noop */ } } }
  function checksFor(id) {
    var d = data();
    var arr = d && d.checks && d.checks[id] ? d.checks[id] : [];
    return Array.isArray(arr) ? arr : [];
  }
  function isChecked(id, dayIdx) { return checksFor(id).indexOf(dayIdx) >= 0; }
  function progressOf(id) {
    var arr = checksFor(id), done = 0;
    for (var i = 0; i < arr.length; i++) { if (arr[i] >= 0 && arr[i] <= 6) done += 1; }
    if (done > 7) done = 7;
    return { done: done, total: 7, pct: Math.round(done / 7 * 100), complete: done >= 7 };
  }
  function overall() {
    var d = data(), done = 0;
    Object.keys(d.checks || {}).forEach(function (k) {
      if (!TRACK_BY_ID[k]) return;
      var arr = d.checks[k] || [], seen = {};
      for (var i = 0; i < arr.length; i++) { if (arr[i] >= 0 && arr[i] <= 6) seen[arr[i]] = 1; }
      done += Object.keys(seen).length;
    });
    if (done > COUNTS.days) done = COUNTS.days;
    return { done: done, total: COUNTS.days, pct: COUNTS.days ? Math.round(done / COUNTS.days * 100) : 0 };
  }
  function setDay(id, dayIdx, on) {
    var st = store();
    if (st && st.toggleDay) { try { st.toggleDay(id, dayIdx, on); } catch (e) { /* noop */ } }
  }
  function resetTrack(id) {
    var st = store();
    if (st && st.resetTrack) { try { st.resetTrack(id); } catch (e) { /* noop */ } }
  }
  function rememberTrack(id) {
    var d = data();
    if (d && d.lastTrack !== id) { d.lastTrack = id; d.lastAt = todayKey(); save(); }
  }

  /* ---------- DOM helpers ---------- */
  function el(tag, props, children) {
    var node = global.document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === null || typeof v === "undefined" || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = String(v);
        else if (k === "html") node.innerHTML = v;
        else if (k === "on") {
          Object.keys(v).forEach(function (ev) { node.addEventListener(ev, v[ev]); });
        } else if (k === "style") node.setAttribute("style", String(v));
        else if (k === "checked" || k === "disabled" || k === "selected") {
          node[k] = !!v;
          if (v) node.setAttribute(k, "");
        } else node.setAttribute(k, v === true ? "" : String(v));
      });
    }
    if (children !== null && typeof children !== "undefined" && children !== false) {
      (Array.isArray(children) ? children : [children]).forEach(function append(c) {
        if (c === null || typeof c === "undefined" || c === false) return;
        if (Array.isArray(c)) { c.forEach(append); return; }
        if (typeof c === "string" || typeof c === "number") node.appendChild(global.document.createTextNode(String(c)));
        else node.appendChild(c);
      });
    }
    return node;
  }
  function clearNode(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function toast(msg) { if (SC.deps && SC.deps.toast) { try { SC.deps.toast(msg); } catch (e) { /* noop */ } } }
  function scrollTop() {
    try {
      var m = global.document.getElementById ? global.document.getElementById("main") : null;
      if (m) m.scrollTop = 0;
    } catch (e) { /* noop */ }
  }

  function openSource(src, title, desc) {
    if (SC.deps && SC.deps.openSource) { try { SC.deps.openSource(src, title, desc); } catch (e) { /* noop */ } }
  }
  function openFeature(src, title, desc) {
    if (SC.deps && SC.deps.openFeature) { try { SC.deps.openFeature(src, title, desc); } catch (e) { /* noop */ } }
  }
  function openPrint(trackIdArg) {
    var t = trackById(trackIdArg) || trackById(trackId(SC.part, SC.level)) || TRACKS[0];
    SC.printTrack = t.id;
    if (SC.deps && SC.deps.openPrint) { try { SC.deps.openPrint(t.id); } catch (e) { /* noop */ } }
  }

  /* ---------- 이동 ---------- */
  function openOverview() { SC.view = "overview"; paint(); scrollTop(); }
  function openTrack(id) {
    var t = trackById(id);
    if (!t) return;
    SC.part = t.part; SC.level = t.level; SC.view = "track";
    rememberTrack(t.id);
    paint(); scrollTop();
  }
  function openCombo(part, level) { openTrack(trackId(part, level)); }

  function paint() {
    if (!SC.root) return;
    clearNode(SC.root);
    var node;
    if (SC.view === "track") {
      var t = trackById(trackId(SC.part, SC.level)) || TRACKS[0];
      SC.part = t.part; SC.level = t.level;
      node = viewTrack(t);
    } else {
      SC.view = "overview";
      node = viewOverview();
    }
    SC.root.appendChild(node);
  }

  /* ---------- 컨트롤 바 ---------- */
  function controls() {
    var bar = el("div", { class: "ss-control no-print", id: "ssControl" });
    var partGroup = el("div", { class: "ss-tab-group", role: "tablist", "aria-label": "대상" });
    PARTS.forEach(function (p) {
      var on = SC.view === "track" && SC.part === p.id;
      partGroup.appendChild(el("button", {
        class: "ss-tab ss-part-btn" + (on ? " is-active" : "") + " ss-part-" + p.id,
        type: "button", role: "tab", id: "ssPart-" + p.id,
        "aria-selected": on ? "true" : "false",
        on: { click: function () { openCombo(p.id, SC.level); } }
      }, [
        el("span", { class: "ss-part-dot" }),
        el("span", { text: p.ko }),
        el("span", { class: "ss-tab-time", text: p.time })
      ]));
    });
    var levelGroup = el("div", { class: "ss-tab-group ss-level-group", role: "tablist", "aria-label": "수준" });
    LEVELS.forEach(function (lv) {
      var on = SC.view === "track" && SC.level === lv.id;
      levelGroup.appendChild(el("button", {
        class: "ss-tab ss-level-btn" + (on ? " is-active" : ""),
        type: "button", role: "tab", id: "ssLevel-" + lv.id,
        "aria-selected": on ? "true" : "false",
        on: { click: function () { openCombo(SC.part, lv.id); } }
      }, [lv.ko]));
    });
    bar.appendChild(partGroup);
    bar.appendChild(levelGroup);
    bar.appendChild(el("span", { class: "ss-control-spacer" }));
    bar.appendChild(el("button", {
      class: "ss-overview-btn" + (SC.view === "overview" ? " is-active" : ""),
      type: "button", id: "ssOverviewBtn", role: "tab",
      "aria-selected": SC.view === "overview" ? "true" : "false",
      on: { click: openOverview }
    }, ["▦ 전체 한눈에 보기"]));
    return bar;
  }

  /* ---------- 전체 한눈에 보기 ---------- */
  function viewOverview() {
    var ov = overall();
    var wrap = el("div", { class: "ss-view ss-view-overview", id: "ssOverview" });
    wrap.appendChild(controls());

    var panel = el("section", { class: "ss-overview-panel" });
    panel.appendChild(el("div", { class: "ss-overview-head" }, [
      el("div", {}, [
        el("span", { class: "ss-eyebrow", text: "12 TRACKS AT A GLANCE" }),
        el("h2", { class: "ss-overview-title", id: "ssOverviewTitle", text: "전체 한눈에 보기" }),
        el("p", { class: "ss-overview-desc", text: "초등·중등·고등·성인과 초급·중급·고급을 곱한 12개 트랙입니다. 하루 분량과 주중 주력 기능, 주말 복습을 한 줄로 비교해 보세요." })
      ]),
      el("div", { class: "ss-overview-badge" }, [
        el("span", { text: "4 대상 × 3 수준" }),
        el("br"),
        el("b", { text: "12 트랙 · 84일" })
      ])
    ]));

    var sgrid = el("div", { class: "ss-summary-grid" });
    DATA.summary.forEach(function (s) {
      var partCls = str(s.cls).split(" ").filter(function (c) { return c.indexOf("part-") === 0; })[0] || "";
      sgrid.appendChild(el("div", { class: "ss-sum-card " + partCls }, [
        el("span", { class: "ss-sum-en", text: s.en }),
        el("strong", {}, [s.title + " ", el("em", { text: s.count })]),
        el("p", { text: s.desc }),
        el("span", { class: "ss-sum-time", text: s.time })
      ]));
    });
    panel.appendChild(sgrid);
    panel.appendChild(el("p", { class: "ss-matrix-hint", text: "표가 넓으면 좌우로 밀어서 볼 수 있어요." }));

    var table = el("table", { class: "ss-matrix", id: "ssMatrix" });
    var thead = el("thead", {}, [el("tr", {}, ["대상", "수준", "하루 시간", "핵심 목표", "주중 주력 기능", "주말 복습", "열기"].map(function (h, i) {
      return el("th", { class: i === 6 ? "no-print" : null, text: h });
    }))]);
    var tbody = el("tbody");
    DATA.matrix.forEach(function (row) {
      tbody.appendChild(el("tr", { class: "ss-matrix-row", "data-part": row.part }, [
        el("td", {}, [el("span", { class: "ss-part-pill ss-part-" + row.part, text: row.partKo })]),
        el("td", {}, [el("span", { class: "ss-level-pill", text: row.levelKo })]),
        el("td", { class: "ss-nowrap" }, [el("strong", { text: row.time })]),
        el("td", { class: "ss-goal-cell", text: row.goal }),
        el("td", {}, [el("div", { class: "ss-chip-wrap" }, row.chips.map(function (c) { return el("span", { class: "ss-mini-chip", text: c }); }))]),
        el("td", { class: "ss-weekend-cell", text: row.weekend }),
        el("td", { class: "ss-nowrap no-print" }, [el("button", {
          class: "ss-matrix-go", type: "button", id: "ssGo-" + row.goto,
          on: { click: function () { openTrack(row.goto); } }
        }, ["편성표 보기 →"])])
      ]));
    });
    table.appendChild(thead);
    table.appendChild(tbody);
    panel.appendChild(el("div", { class: "ss-matrix-wrap" }, [table]));

    panel.appendChild(el("div", { class: "ss-legend" }, [
      el("span", {}, [el("i", { class: "ss-dot ss-part-elem" }), "초등"]),
      el("span", {}, [el("i", { class: "ss-dot ss-part-middle" }), "중등"]),
      el("span", {}, [el("i", { class: "ss-dot ss-part-high" }), "고등"]),
      el("span", {}, [el("i", { class: "ss-dot ss-part-adult" }), "성인"])
    ]));
    panel.appendChild(el("p", { class: "ss-overall-line", id: "ssOverallLine", text: "전체 완료 " + ov.done + " / " + ov.total + "일 · " + ov.pct + "%" }));
    panel.appendChild(el("div", { class: "ss-track-note" }, [
      el("b", { text: "정직 표기 · " }),
      el("span", { text: "v32(EWA·April α)와 v33(리얼딜)까지 모두 라이브로 배포됐어요. 모든 블록의 출처 앱 버튼과 핵심 기능 카드를 누르면 해당 앱·모듈로 바로 이동합니다." })
    ]));
    wrap.appendChild(panel);
    return wrap;
  }

  /* ---------- 트랙 편성표 ---------- */
  function blockButton(dayIdx, bi, b) {
    var appName = b.src === "통합" ? "킹링고" : b.src;
    return el("button", {
      class: "ss-block-go", type: "button", id: "ssGoBlock-" + dayIdx + "-" + bi,
      "aria-label": b.title + " — " + appName + "에서 열기",
      on: { click: function () { openSource(b.src, b.title, b.desc); } }
    }, [appName + " ›"]);
  }

  function viewTrack(t) {
    var today = todayIndex();
    var pr = progressOf(t.id);
    var days = t.days;
    var todayDay = days[today] || days[0];
    var wrap = el("div", { class: "ss-view ss-view-track", id: "ssTrack-" + t.id, "data-part": t.part });
    wrap.appendChild(controls());

    var hero = el("section", { class: "ss-track-hero" });
    hero.appendChild(el("div", { class: "ss-track-top" }, [
      el("div", { class: "ss-track-heading" }, [
        el("div", { class: "ss-crumbs" }, [
          el("span", { class: "ss-part-pill ss-part-" + t.part, text: t.partKo }),
          el("span", { class: "ss-level-pill", text: t.levelKo }),
          el("span", { class: "ss-track-code", text: t.code })
        ]),
        el("h2", { class: "ss-track-title", id: "ssTrackTitle", text: t.title }),
        el("p", { class: "ss-track-sub", text: t.sub })
      ]),
      el("div", { class: "ss-track-actions no-print" }, [
        el("button", { class: "ss-btn-print", type: "button", id: "ssPrintBtn", on: { click: function () { openPrint(t.id); } } }, ["🖨️ A4 편성표 인쇄"])
      ])
    ]));
    hero.appendChild(el("div", { class: "ss-metrics" }, t.metrics.map(function (m) {
      return el("div", { class: "ss-metric" }, [el("span", { text: m[0] }), el("strong", { text: m[1] })]);
    })));
    hero.appendChild(el("div", { class: "ss-goal-row" }, [
      el("div", { class: "ss-goal-box" }, [
        el("span", { text: "이번 주 핵심 목표" }),
        el("p", { id: "ssGoal", text: t.goal })
      ]),
      el("div", { class: "ss-mix-box" }, [
        el("span", { text: "학습 방식 비중" }),
        el("div", { class: "ss-mix-bar" }, t.mix.map(function (m) {
          return el("span", { class: "ss-mix-seg ss-m-" + m.mode, style: "width:" + m.pct + "%", title: m.label });
        })),
        el("div", { class: "ss-mix-legend" }, t.mix.map(function (m) {
          return el("span", { class: "ss-mix-item" }, [el("i", { class: "ss-m-" + m.mode }), m.label]);
        }))
      ])
    ]));
    wrap.appendChild(hero);

    /* 오늘 스트립 */
    var todayOn = isChecked(t.id, today);
    var tc = el("input", { type: "checkbox", id: "ssTodayCheck", "aria-label": "오늘 완료", "data-day": String(today), checked: todayOn });
    tc.checked = todayOn;
    tc.addEventListener("change", function () { setDay(t.id, today, !!tc.checked); paint(); });
    wrap.appendChild(el("div", { class: "ss-today-strip" }, [
      el("div", { class: "ss-today-copy" }, [
        el("span", { class: "ss-today-label", text: "오늘 " + WEEKDAY_KO[today] + "요일" }),
        el("strong", { class: "ss-today-focus", id: "ssTodayFocus", text: todayDay.focus }),
        el("span", { class: "ss-today-meta", id: "ssTodayMeta", text: "블록 " + todayDay.blocks.length + "개 · 합계 " + todayDay.total })
      ]),
      el("label", { class: "ss-today-check-pill" }, [tc, el("span", { text: "오늘 완료" })])
    ]));

    /* 주간 달성률 */
    wrap.appendChild(el("div", { class: "ss-progress-card" + (pr.complete ? " is-complete" : "") }, [
      el("div", { class: "ss-progress-head" }, [
        el("span", { text: "이번 주 달성률" }),
        el("strong", { class: "ss-progress-pct", id: "ssProgressPct", text: pr.pct + "%" })
      ]),
      el("div", { class: "ss-bar" }, [el("i", { class: "ss-progress-fill", id: "ssProgressFill", style: "width:" + pr.pct + "%" })]),
      el("div", { class: "ss-progress-foot" }, [
        el("span", { class: "ss-progress-count", id: "ssProgressCount", text: pr.done + " / 7일 완료" }),
        el("button", { class: "ss-reset-btn", type: "button", id: "ssResetBtn", on: { click: function () { resetTrack(t.id); paint(); toast("체크를 초기화했어요"); } } }, ["이번 주 체크 초기화"])
      ])
    ]));

    wrap.appendChild(el("div", { class: "ss-section-head" }, [
      el("h3", { text: "월~일 하루하루 편성표" }),
      el("p", { text: "각 블록의 기능명 · 출처 앱 · 소요 시간 · 학습 방식을 그대로 따라 하면 됩니다." })
    ]));

    var grid = el("div", { class: "ss-week-grid" });
    days.forEach(function (d) {
      var isToday = d.day === today;
      var done = isChecked(t.id, d.day);
      var cb = el("input", { type: "checkbox", id: "ssDayCheck-" + d.day, "aria-label": d.ko + " 완료", "data-day": String(d.day), checked: done });
      cb.checked = done;
      cb.addEventListener("change", function () { setDay(t.id, d.day, !!cb.checked); paint(); });

      var blocks = el("ul", { class: "ss-blocks" });
      d.blocks.forEach(function (b, bi) {
        blocks.appendChild(el("li", { class: "ss-block" }, [
          el("div", { class: "ss-block-meta" }, [
            el("span", { class: "ss-dur", text: b.dur }),
            el("span", { class: "ss-mode ss-m-" + b.mode, text: b.modeLabel }),
            el("span", { class: "ss-src", text: b.src }),
            blockButton(d.day, bi, b)
          ]),
          el("div", { class: "ss-block-body" }, [
            el("strong", { text: b.title }),
            b.desc ? el("p", { text: b.desc }) : null
          ])
        ]));
      });

      grid.appendChild(el("section", { class: "ss-day-card" + (isToday ? " is-today" : "") + (done ? " is-done" : ""), id: "ssDayCard-" + d.day, "data-day": String(d.day) }, [
        el("div", { class: "ss-day-head" }, [
          el("div", { class: "ss-day-title" }, [
            el("span", { class: "ss-day-en", text: d.en }),
            el("h4", {}, [d.ko, isToday ? el("span", { class: "ss-today-chip", text: "오늘" }) : null])
          ]),
          el("label", { class: "ss-day-check" }, [cb, el("span", { text: "완료" })])
        ]),
        el("p", { class: "ss-day-focus", text: d.focus }),
        blocks,
        el("div", { class: "ss-day-total" }, [el("span", { text: "오늘 합계" }), el("strong", { text: d.total })])
      ]));
    });
    wrap.appendChild(grid);

    wrap.appendChild(el("div", { class: "ss-section-head no-print" }, [
      el("h3", { text: "이 트랙에서 쓰는 핵심 기능" }),
      el("p", { text: "카드를 누르면 킹링고 안의 해당 기능이나 출처 앱으로 바로 이동합니다." })
    ]));
    var fgrid = el("div", { class: "ss-feature-grid no-print" });
    t.features.forEach(function (f, fi) {
      fgrid.appendChild(el("button", {
        class: "ss-feature-card", type: "button", id: "ssFeat-" + fi,
        on: { click: function () { openFeature(f.src, f.title, f.desc); } }
      }, [
        el("div", { class: "ss-feature-top" }, [el("span", { class: "ss-src", text: f.src }), el("span", { class: "ss-feature-go", text: "열기 ›" })]),
        el("h4", { text: f.title }),
        el("p", { text: f.desc })
      ]));
    });
    wrap.appendChild(fgrid);

    wrap.appendChild(el("div", { class: "ss-track-note no-print" }, [
      el("b", { text: "정직 표기 · " }),
      el("span", { text: "v32(EWA·April α)와 v33(리얼딜)까지 모두 라이브로 배포됐어요. 각 블록의 출처 앱 버튼을 누르면 해당 앱·모듈로 바로 이동합니다." })
    ]));
    return wrap;
  }

  /* ---------- A4 편성표 인쇄 뷰 ---------- */
  function printPaper(t) {
    var paper = el("div", { class: "ss-paper", id: "ssPaper" });
    var metaBits = [];
    t.metrics.forEach(function (m) { metaBits.push(el("span", { text: m[0] + " " + m[1] })); });

    paper.appendChild(el("div", { class: "ss-p-head" }, [
      el("div", { class: "ss-p-brand", text: "킹링고 통합 학습 편성표 · v33 · 12트랙 × 84일 · 415블록" }),
      el("h1", { class: "ss-p-title", id: "ssPaperTitle", text: t.partKo + " · " + t.levelKo + " — " + t.title }),
      el("div", { class: "ss-p-meta" }, metaBits)
    ]));
    paper.appendChild(el("p", { class: "ss-p-goal", id: "ssPaperGoal" }, [el("b", { text: "이번 주 핵심 목표 " }), t.goal]));

    var week = el("div", { class: "ss-p-week" });
    t.days.forEach(function (d) {
      var blocks = el("ul", { class: "ss-p-blocks" });
      d.blocks.forEach(function (b) {
        blocks.appendChild(el("li", { class: "ss-p-block" }, [
          el("div", { class: "ss-p-bmeta" }, [
            el("span", { class: "ss-p-dur", text: b.dur }),
            el("span", { class: "ss-p-mode ss-m-" + b.mode, text: b.modeLabel }),
            el("span", { class: "ss-p-src", text: b.src })
          ]),
          el("strong", { text: b.title })
        ]));
      });
      week.appendChild(el("div", { class: "ss-p-day" }, [
        el("div", { class: "ss-p-day-head" }, [
          el("span", { class: "ss-p-en", text: d.en }),
          el("b", { text: d.ko })
        ]),
        el("p", { class: "ss-p-focus", text: d.focus }),
        blocks,
        el("div", { class: "ss-p-total" }, [el("span", { text: "합계 " }), el("strong", { text: d.total })])
      ]));
    });
    paper.appendChild(week);
    paper.appendChild(el("p", { class: "ss-p-foot", text: "킹링고 king-language-app · 월~일 하루하루 편성표 — 각 블록의 출처 앱(킹링고·킹아카데미·킹수학·킹한자)에서 학습하세요." }));
    return paper;
  }

  function viewPrint() {
    var t = trackById(SC.printTrack) || TRACKS[0];
    var wrap = el("div", { class: "ss-view ss-print" });

    var sel = el("select", { class: "ss-print-select", id: "ssPrintTrack", "aria-label": "트랙 선택" });
    TRACKS.forEach(function (x) {
      var o = el("option", { value: x.id, selected: x.id === t.id }, [x.partKo + " · " + x.levelKo + " — " + x.title]);
      if (x.id === t.id) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () {
      var next = trackById(sel.value);
      if (next) { SC.printTrack = next.id; paintPrint(); }
    });

    wrap.appendChild(el("div", { class: "ss-print-nav no-print" }, [
      el("button", { class: "ss-nav-btn", type: "button", id: "ssPrintBack", on: { click: function () { if (SC.deps && SC.deps.backFromPrint) SC.deps.backFromPrint(); } } }, ["‹ 편성표로 돌아가기"]),
      sel,
      el("button", { class: "ss-nav-btn ss-nav-primary", type: "button", id: "ssPrintDo", on: { click: function () { if (global.print) { try { global.print(); } catch (e) { /* noop */ } } } } }, ["🖨️ 인쇄 / PDF 저장"])
    ]));
    wrap.appendChild(printPaper(t));
    return wrap;
  }

  function paintPrint() {
    if (!SC.printRoot) return;
    clearNode(SC.printRoot);
    SC.printRoot.appendChild(viewPrint());
  }

  /* ---------- 공개 API ---------- */
  function mount(container, deps) {
    if (deps) SC.deps = deps;
    SC.root = container;
    var d = data();
    if (SC.view === "track" && !trackById(trackId(SC.part, SC.level))) SC.view = "overview";
    if (SC.view === "overview" && d && trackById(d.lastTrack)) { /* 첫 진입은 전체 보기 유지 */ }
    paint();
  }
  function mountPrint(container, deps) {
    if (deps) SC.deps = deps;
    SC.printRoot = container;
    paintPrint();
  }
  function setPrintTrack(id) { var t = trackById(id); if (t) SC.printTrack = t.id; }
  function reset() {
    SC.view = "overview"; SC.part = "elem"; SC.level = "beginner"; SC.printTrack = "elem-beginner";
    if (SC.root) paint();
    if (SC.printRoot) paintPrint();
  }
  function debug() {
    var cur = trackById(trackId(SC.part, SC.level));
    return {
      view: SC.view, part: SC.part, level: SC.level, printTrack: SC.printTrack,
      trackId: cur ? cur.id : null,
      progress: cur ? progressOf(cur.id) : null,
      overall: overall(),
      checks: data().checks || {}
    };
  }
  function stats() {
    var ov = overall();
    return { tracks: COUNTS.tracks, days: COUNTS.days, blocks: COUNTS.blocks, doneDays: ov.done, pct: ov.pct, lastTrack: data().lastTrack || null };
  }

  global.KING_SCHED33 = {
    DATA: DATA, HERO: DATA.hero, SUMMARY: DATA.summary, MATRIX: DATA.matrix,
    PARTS: PARTS, LEVELS: LEVELS, WEEKDAY_KO: WEEKDAY_KO, TRACKS: TRACKS,
    counts: COUNTS, trackById: trackById, trackId: trackId, WEEKDAY_EN: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]
  };
  global.KingSchedule33 = {
    mount: mount, mountPrint: mountPrint, reset: reset, debug: debug, stats: stats,
    openOverview: openOverview, openTrack: openTrack, openCombo: openCombo, openPrint: openPrint,
    setPrintTrack: setPrintTrack, todayIndex: todayIndex, progressOf: progressOf, overall: overall, isChecked: isChecked
  };
})(typeof window !== "undefined" ? window : globalThis);
