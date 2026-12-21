/* 킹아카데미 — 🏫 클래스데이(Classday) 전과목 팩 자료
 *  1) 전과목 '쌍둥이 문항 & 유사문제' 보정 자료(fix) — 연동 과목·개념 문항·받아쓰기
 *  2) '백지테스트' 모범 백지 노트 25단원 (키워드 + 모범 정리)
 *  3) '온라인 관리형 독서실' 오늘의 전과목 미션
 */
(function (global) {
  "use strict";
  var ACAD = global.KING_ACADEMY = global.KING_ACADEMY || {};

  /* ---------------- 쌍둥이 문항 보정 자료 ----------------
   * { q, correct, wrong:[3], why, tag:"개념"|"원리"|"응용", note }
   *  - twin: 원문과 같은 개념·풀이 구조를 유지하고 숫자·지문·보기·상황만 바꾼 문항
   *  - similar: 같은 단원의 다른 각도에서 한 번 더 확인하는 유사 문항
   */
  var fix = {
    /* ----- 수학 개념 문항 (숫자 변형이 어려운 고정 사실) ----- */
    "math-6": {
      twin: { q: "사각형의 네 각의 합은?", correct: "360도", wrong: ["180도", "540도", "270도"], why: "사각형은 삼각형 두 개로 나뉘므로 180도×2=360도입니다.", tag: "개념", note: "삼각형 180도 → 사각형 360도" },
      similar: { q: "오각형의 다섯 각의 합은?", correct: "540도", wrong: ["360도", "450도", "720도"], why: "오각형은 삼각형 세 개로 나뉘므로 180도×3=540도입니다.", tag: "응용", note: "도형을 하나 더 늘려 확인" }
    },
    "math-7": {
      twin: { q: "직사각형의 성질로 알맞은 것은?", correct: "네 각이 모두 90도이다", wrong: ["네 변의 길이가 모두 같다", "두 변만 같다", "대각선이 없다"], why: "직사각형은 마주 보는 변의 길이가 같고 네 각이 모두 90도입니다.", tag: "개념", note: "정사각형 → 직사각형으로 바꾼 쌍둥이" },
      similar: { q: "마름모의 성질로 알맞은 것은?", correct: "네 변의 길이가 모두 같다", wrong: ["네 각이 모두 90도이다", "두 변만 같다", "대각선이 없다"], why: "마름모는 네 변의 길이가 모두 같고 마주 보는 각이 같습니다.", tag: "개념", note: "사각형 가족을 하나 더 확인" }
    },
    "math-9": {
      twin: { q: "1m는 몇 cm인가요?", correct: "100cm", wrong: ["10cm", "1000cm", "10000cm"], why: "1m는 100cm입니다.", tag: "개념", note: "길이 단위를 한 칸 아래로 내려 확인" },
      similar: { q: "1kg은 몇 g인가요?", correct: "1000g", wrong: ["100g", "10g", "10000g"], why: "1kg은 1000g입니다.", tag: "개념", note: "길이 → 무게 단위로 바꿔 확인" }
    },
    "math-21": {
      twin: { q: "정육면체의 모서리의 수는?", correct: "12개", wrong: ["6개", "8개", "10개"], why: "정육면체는 면 6개, 모서리 12개, 꼭짓점 8개입니다.", tag: "개념", note: "면 → 모서리로 바꾼 쌍둥이" },
      similar: { q: "정육면체의 꼭짓점의 수는?", correct: "8개", wrong: ["6개", "12개", "4개"], why: "정육면체의 꼭짓점은 8개입니다.", tag: "개념", note: "면·모서리·꼭짓점을 함께 확인" }
    },

    /* ----- 영어 확인 20문항 ----- */
    "eng-0": {
      twin: { q: "‘She ___ a student.’에 알맞은 것은?", correct: "is", wrong: ["am", "are", "be"], why: "주어 She(3인칭 단수) 뒤에는 is를 씁니다.", tag: "개념", note: "주어만 I → She로 바꾼 쌍둥이" },
      similar: { q: "‘They ___ students.’에 알맞은 것은?", correct: "are", wrong: ["is", "am", "be"], why: "복수 주어 They 뒤에는 are를 씁니다.", tag: "개념", note: "복수 주어로 확인" }
    },
    "eng-1": {
      twin: { q: "‘오렌지’를 영어로 하면?", correct: "orange", wrong: ["apple", "banana", "grape"], why: "오렌지는 orange입니다.", tag: "개념", note: "낱말만 바꾼 쌍둥이" },
      similar: { q: "‘포도’를 영어로 하면?", correct: "grape", wrong: ["apple", "orange", "banana"], why: "포도는 grape입니다.", tag: "개념", note: "과일 낱말 한 번 더 확인" }
    },
    "eng-2": {
      twin: { q: "‘Nice to meet you.’에 알맞은 대답은?", correct: "Nice to meet you, too.", wrong: ["I'm fine, thank you.", "See you tomorrow.", "Yes, I do."], why: "처음 만난 인사에는 ‘Nice to meet you, too.’로 답합니다.", tag: "개념", note: "안부 → 처음 만남 인사로 상황 변형" },
      similar: { q: "‘How old are you?’에 알맞은 대답은?", correct: "I'm ten years old.", wrong: ["I'm fine, thank you.", "It's a book.", "Yes, I do."], why: "나이를 묻는 말에는 ‘I'm ten years old.’처럼 답합니다.", tag: "개념", note: "나이를 묻는 말로 확인" }
    },
    "eng-3": {
      twin: { q: "‘She likes ___.’에 들어갈 수 없는 것은?", correct: "very", wrong: ["music", "soccer", "apples"], why: "very는 부사라 목적어 자리에 쓸 수 없습니다.", tag: "원리", note: "주어만 I → She로 바꾼 쌍둥이" },
      similar: { q: "‘I want ___.’에 들어갈 수 없는 것은?", correct: "very", wrong: ["a book", "some water", "to study"], why: "very는 부사라 ‘I want’ 뒤 목적어로 쓸 수 없습니다.", tag: "원리", note: "동사를 want로 바꿔 확인" }
    },
    "eng-4": {
      twin: { q: "‘Where is the bank?’의 뜻은?", correct: "은행이 어디예요?", wrong: ["은행에 가요.", "은행은 커요.", "은행이 좋아요."], why: "Where는 ‘어디’를 묻고 bank는 ‘은행’입니다.", tag: "개념", note: "장소 낱말만 바꾼 쌍둥이" },
      similar: { q: "‘Where is the post office?’의 뜻은?", correct: "우체국이 어디예요?", wrong: ["우체국에 가요.", "우체국은 커요.", "우체국이 좋아요."], why: "post office는 ‘우체국’입니다.", tag: "개념", note: "다른 장소로 확인" }
    },
    "eng-5": {
      twin: { q: "‘He ___ to school every day.’에 알맞은 말은?", correct: "goes", wrong: ["go", "going", "gone"], why: "주어 He(3인칭 단수)라 동사에 -es를 붙여 goes입니다.", tag: "원리", note: "주어만 She → He로 바꾼 쌍둥이" },
      similar: { q: "‘My brother ___ TV every day.’에 알맞은 말은?", correct: "watches", wrong: ["watch", "watching", "watched"], why: "3인칭 단수 주어라 watch에 -es를 붙여 watches입니다.", tag: "원리", note: "다른 동사로 확인" }
    },
    "eng-6": {
      twin: { q: "‘What day is it?’에 대한 대답은?", correct: "It's Monday.", wrong: ["It's seven o'clock.", "It's sunny.", "It's in the box."], why: "요일을 묻는 말에는 ‘It's Monday.’처럼 답합니다.", tag: "개념", note: "묻는 대상(시각 → 요일)을 바꾼 쌍둥이" },
      similar: { q: "‘What's the weather like?’에 대한 대답은?", correct: "It's sunny.", wrong: ["It's Monday.", "It's seven o'clock.", "It's a book."], why: "날씨를 묻는 말에는 ‘It's sunny.’처럼 답합니다.", tag: "개념", note: "날씨 묻기로 확인" }
    },
    "eng-7": {
      twin: { q: "‘I'm sleepy.’의 뜻은?", correct: "졸려요.", wrong: ["배고파요.", "바빠요.", "행복해요."], why: "sleepy는 ‘졸린’입니다.", tag: "개념", note: "감정 낱말만 바꾼 쌍둥이" },
      similar: { q: "‘I'm busy.’의 뜻은?", correct: "바빠요.", wrong: ["배고파요.", "졸려요.", "행복해요."], why: "busy는 ‘바쁜’입니다.", tag: "개념", note: "다른 감정 낱말로 확인" }
    },
    "eng-8": {
      twin: { q: "다음 중 요일이 아닌 것은?", correct: "April", wrong: ["Tuesday", "Friday", "Sunday"], why: "April은 4월(달)입니다.", tag: "개념", note: "보기를 다른 달·요일로 바꾼 쌍둥이" },
      similar: { q: "다음 중 달(월)이 아닌 것은?", correct: "Monday", wrong: ["March", "May", "July"], why: "Monday는 월요일입니다.", tag: "개념", note: "반대 방향으로 확인" }
    },
    "eng-9": {
      twin: { q: "‘Can I have some water?’의 뜻은?", correct: "물 좀 주시겠어요?", wrong: ["물을 마셔요.", "물이 있어요.", "물이 뜨거워요."], why: "Can I have ~?는 ‘~을 주시겠어요?’입니다.", tag: "개념", note: "같은 Can I 문장틀의 다른 상황" },
      similar: { q: "‘Can I sit here?’의 뜻은?", correct: "여기 앉아도 될까요?", wrong: ["여기서 일해요.", "여기가 어디예요?", "여기 앉았어요."], why: "Can I ~?는 ‘~해도 될까요?’입니다.", tag: "개념", note: "허락을 묻는 상황으로 확인" }
    },
    "eng-10": {
      twin: { q: "‘There ___ a book on the desk.’에 알맞은 것은?", correct: "is", wrong: ["are", "am", "be"], why: "단수 주어 a book에는 is를 씁니다.", tag: "원리", note: "복수 → 단수 주어로 바꾼 쌍둥이" },
      similar: { q: "‘There ___ many people in the park.’에 알맞은 것은?", correct: "are", wrong: ["is", "am", "be"], why: "복수 주어 many people에는 are를 씁니다.", tag: "원리", note: "복수 주어로 한 번 더 확인" }
    },
    "eng-11": {
      twin: { q: "‘안녕히 가세요’를 영어로 하면?", correct: "Goodbye.", wrong: ["Good night.", "Good morning.", "Good luck."], why: "헤어질 때는 Goodbye로 인사합니다.", tag: "개념", note: "상황(잠잘 때 → 헤어질 때)을 바꾼 쌍둥이" },
      similar: { q: "‘아침 인사’를 영어로 하면?", correct: "Good morning.", wrong: ["Good night.", "Good afternoon.", "Goodbye."], why: "아침 인사는 Good morning입니다.", tag: "개념", note: "다른 때의 인사로 확인" }
    },
    "eng-12": {
      twin: { q: "‘I want to ___ some water.’에 알맞은 것은?", correct: "drink", wrong: ["drinking", "drank", "drinks"], why: "to 뒤에는 동사원형 drink가 옵니다.", tag: "원리", note: "목적어만 바꾼 쌍둥이" },
      similar: { q: "‘I want to ___ a bike.’에 알맞은 것은?", correct: "ride", wrong: ["riding", "rode", "rides"], why: "to 뒤에는 동사원형 ride가 옵니다.", tag: "원리", note: "다른 동사로 확인" }
    },
    "eng-13": {
      twin: { q: "‘Which is bigger, an elephant or a cat?’의 뜻은?", correct: "코끼리와 고양이 중 무엇이 더 큰가요?", wrong: ["코끼리가 고양이인가요?", "고양이를 키우나요?", "코끼리가 더 빠른가요?"], why: "Which is bigger는 ‘무엇이 더 큰가요’입니다.", tag: "개념", note: "비교 대상을 바꾼 쌍둥이" },
      similar: { q: "‘Which is faster, a train or a bike?’의 뜻은?", correct: "기차와 자전거 중 무엇이 더 빠른가요?", wrong: ["기차가 자전거인가요?", "자전거를 타나요?", "기차가 더 큰가요?"], why: "Which is faster는 ‘무엇이 더 빠른가요’입니다.", tag: "개념", note: "빠르기를 묻는 말로 확인" }
    },
    "eng-14": {
      twin: { q: "‘지난 주말에 나는 영화를 봤다’를 영어로 알맞은 것은?", correct: "I watched a movie last weekend.", wrong: ["I watch a movie last weekend.", "I am watching a movie last weekend.", "I will watch a movie last weekend."], why: "지난 일은 과거형 watched로 말합니다.", tag: "원리", note: "행동 낱말만 바꾼 쌍둥이" },
      similar: { q: "‘어제 나는 친구를 만났다’를 영어로 알맞은 것은?", correct: "I met a friend yesterday.", wrong: ["I meet a friend yesterday.", "I am meeting a friend yesterday.", "I will meet a friend yesterday."], why: "어제 일은 과거형 met으로 말합니다.", tag: "원리", note: "다른 과거 동사로 확인" }
    },
    "eng-15": {
      twin: { q: "‘I'm sorry.’는 언제 쓰나요?", correct: "잘못했을 때 사과할 때", wrong: ["헤어질 때", "고마울 때", "먹기 전에"], why: "I'm sorry는 잘못을 사과할 때 씁니다.", tag: "개념", note: "표현만 바꾼 쌍둥이" },
      similar: { q: "‘Thank you.’는 언제 쓰나요?", correct: "고마울 때", wrong: ["사과할 때", "헤어질 때", "부를 때"], why: "Thank you는 고마울 때 씁니다.", tag: "개념", note: "고마움 표현으로 확인" }
    },
    "eng-16": {
      twin: { q: "‘My favorite subject is math.’의 뜻은?", correct: "내가 가장 좋아하는 과목은 수학이다.", wrong: ["내 과목은 수학이다.", "수학은 재미있다.", "수학을 싫어한다."], why: "favorite은 ‘가장 좋아하는’이고 subject는 ‘과목’입니다.", tag: "개념", note: "색 → 과목으로 바꾼 쌍둥이" },
      similar: { q: "‘My favorite food is pizza.’의 뜻은?", correct: "내가 가장 좋아하는 음식은 피자이다.", wrong: ["피자는 맛없다.", "나는 피자를 만든다.", "음식이 피자이다."], why: "favorite은 ‘가장 좋아하는’이고 food는 ‘음식’입니다.", tag: "개념", note: "음식으로 한 번 더 확인" }
    },
    "eng-17": {
      twin: { q: "‘Don't touch it.’의 뜻은?", correct: "그것을 만지지 마세요.", wrong: ["그것을 만져요.", "그것을 가져가세요.", "그것을 보세요."], why: "Don't는 ‘~하지 마세요’입니다.", tag: "개념", note: "동사만 바꾼 쌍둥이" },
      similar: { q: "‘Don't be late.’의 뜻은?", correct: "늦지 마세요.", wrong: ["일찍 오세요.", "늦었어요.", "기다려 주세요."], why: "Don't be late는 ‘늦지 마세요’입니다.", tag: "개념", note: "다른 금지 표현으로 확인" }
    },
    "eng-18": {
      twin: { q: "‘I'm sorry.’에 대한 대답으로 알맞은 것은?", correct: "That's okay.", wrong: ["You're welcome.", "See you.", "Excuse me."], why: "사과에는 ‘That's okay.’로 답합니다.", tag: "개념", note: "고마움 → 사과로 바꾼 쌍둥이" },
      similar: { q: "‘See you tomorrow.’에 대한 대답으로 알맞은 것은?", correct: "See you.", wrong: ["I'm sorry.", "You're welcome.", "Thank you."], why: "헤어지는 인사에는 ‘See you.’로 답합니다.", tag: "개념", note: "헤어질 때 인사로 확인" }
    },
    "eng-19": {
      twin: { q: "‘How many apples do you want?’의 뜻은?", correct: "사과를 몇 개 원하나요?", wrong: ["사과가 무엇인가요?", "사과를 좋아하나요?", "사과가 어디에 있나요?"], why: "How many는 셀 수 있는 것의 수를 묻습니다.", tag: "개념", note: "사물만 바꾼 쌍둥이" },
      similar: { q: "‘How much is it?’의 뜻은?", correct: "얼마예요?", wrong: ["몇 개예요?", "어디에 있나요?", "무엇인가요?"], why: "How much는 값(얼마)을 묻습니다.", tag: "개념", note: "값을 묻는 말로 확인" }
    },

    /* ----- 받아쓰기 8문장 → 빈칸 변형 쌍둥이 ----- */
    "kor-dict-0": {
      twin: { q: "‘할머니는 아침마다 ___을 하나씩 열었다.’ 빈칸에 알맞은 말은?", correct: "장독 뚜껑", wrong: ["마당 대문", "부엌 창문", "보리 자루"], why: "들은 문장: 할머니는 아침마다 장독 뚜껑을 하나씩 열었다.", tag: "개념", note: "들은 문장을 빈칸 문제로 변형" }
    },
    "kor-dict-1": {
      twin: { q: "‘두루미는 ___에 수프를 담아 내밀었다.’ 빈칸에 알맞은 말은?", correct: "목이 긴 병", wrong: ["넓적한 접시", "작은 그릇", "큰 솥"], why: "들은 문장: 두루미는 목이 긴 병에 수프를 담아 내밀었다.", tag: "개념", note: "들은 문장을 빈칸 문제로 변형" }
    },
    "kor-dict-2": {
      twin: { q: "‘도서관에서 빌린 책은 ___ 안에 돌려주어야 한다.’ 빈칸에 알맞은 말은?", correct: "14일", wrong: ["3일", "7일", "30일"], why: "들은 문장: 도서관에서 빌린 책은 14일 안에 돌려주어야 한다.", tag: "개념", note: "들은 문장을 빈칸 문제로 변형" }
    },
    "kor-dict-3": {
      twin: { q: "‘앙부일구는 오목한 그릇에 선을 새긴 ___이다.’ 빈칸에 알맞은 말은?", correct: "해시계", wrong: ["물시계", "나침반", "자명종"], why: "들은 문장: 앙부일구는 오목한 그릇에 선을 새긴 해시계이다.", tag: "개념", note: "들은 문장을 빈칸 문제로 변형" }
    },
    "kor-dict-4": {
      twin: { q: "‘바다가 ___ 우리도 건강할 수 있다.’ 빈칸에 알맞은 말은?", correct: "건강해야", wrong: ["깨끗해야", "따뜻해야", "조용해야"], why: "들은 문장: 바다가 건강해야 우리도 건강할 수 있다.", tag: "개념", note: "들은 문장을 빈칸 문제로 변형" }
    },
    "kor-dict-5": {
      twin: { q: "‘달팽이는 ___ 곳을 좋아하는 것 같았다.’ 빈칸에 알맞은 말은?", correct: "축축한", wrong: ["건조한", "따뜻한", "바람 부는"], why: "들은 문장: 달팽이는 축축한 곳을 좋아하는 것 같았다.", tag: "개념", note: "들은 문장을 빈칸 문제로 변형" }
    },
    "kor-dict-6": {
      twin: { q: "‘다른 사람의 처지를 먼저 생각하는 마음이 ___이다.’ 빈칸에 알맞은 말은?", correct: "배려", wrong: ["교훈", "이웃", "솜씨"], why: "들은 문장: 다른 사람의 처지를 먼저 생각하는 마음이 배려이다.", tag: "개념", note: "들은 문장을 빈칸 문제로 변형" }
    },
    "kor-dict-7": {
      twin: { q: "‘작은 ___ 조각도 오랫동안 바다를 떠다닌다.’ 빈칸에 알맞은 말은?", correct: "플라스틱", wrong: ["종이", "유리", "나무"], why: "들은 문장: 작은 플라스틱 조각도 오랫동안 바다를 떠다닌다.", tag: "개념", note: "들은 문장을 빈칸 문제로 변형" }
    },

    /* ----- 한자 낱말 3문항 ----- */
    "hanja-12": {
      twin: { q: "‘학생’을 한자로 쓰면?", correct: "學生", wrong: ["學文", "學校", "校生"], why: "學(배울 학)과 生(날 생)으로 學生입니다.", tag: "개념", note: "‘학교’ → ‘학생’으로 낱말 변형" },
      similar: { q: "‘학교 교’라는 뜻을 가진 한자는?", correct: "校", wrong: ["學", "生", "國"], why: "校는 ‘학교 교’입니다.", tag: "개념", note: "낱말을 이루는 한자 확인" }
    },
    "hanja-13": {
      twin: { q: "한자 ‘同’의 훈과 음은?", correct: "같을 동", wrong: ["나라이름 한", "날 생", "배울 학"], why: "同은 ‘같을 동’이며 同生(동생)에 쓰입니다.", tag: "개념", note: "‘동생’을 이루는 한자를 떼어 확인" },
      similar: { q: "한자 ‘生’의 훈과 음은?", correct: "날 생", wrong: ["같을 동", "배울 학", "아들 자"], why: "生은 ‘날 생’입니다.", tag: "개념", note: "짝이 되는 한자 확인" }
    },
    "hanja-14": {
      twin: { q: "‘한국’의 ‘한’을 나타내는 한자는?", correct: "韓", wrong: ["漢", "翰", "國"], why: "韓國은 ‘나라이름 한, 나라 국’입니다.", tag: "개념", note: "‘한국’을 한 글자씩 떼어 확인" },
      similar: { q: "한자 ‘國’의 훈과 음은?", correct: "나라 국", wrong: ["배울 학", "날 생", "나라이름 한"], why: "國은 ‘나라 국’입니다.", tag: "개념", note: "짝이 되는 한자 확인" }
    }
  };

  /* ---------------- 백지테스트 모범 노트 ----------------
   * keywords: "표시|대체1|대체2" (앞이 대표 낱말, 뒤는 인정 답안)
   * model: [{ head, body }] — 제출 뒤 모범 백지 노트와 대조합니다.
   */
  function M(head, body) { return { head: head, body: body }; }
  var sheets = [];

  /* ----- 국어 ----- */
  sheets.push({
    id: "cd-b-kor-p1", subject: "kor", unitTitle: "할머니의 장독대", emoji: "🏺",
    title: "할머니의 장독대 — 핵심 떠올리기",
    goal: "장독대 글의 핵심 낱말과 할머니의 마음을 백지에 적어 봐요.",
    keywords: ["장독대", "기다림", "할머니의 하루|할머니의하루", "제 맛|제맛", "아침"],
    model: [
      M("장독대", "마당 한쪽에 크고 작은 장독이 모인 곳. 아침마다 할머니가 뚜껑을 열어 간장의 색과 냄새를 살핀다."),
      M("기다림", "급하게 먹으려 하면 맛이 없다 — 기다려야 제 맛이 난다."),
      M("할머니의 하루", "아침마다 장독 뚜껑을 하나씩 여는 일상이 담겨 있다."),
      M("제 맛", "장독처럼 천천히 익어 가는 할머니의 말씀에 비유된다."),
      M("아침", "할머니가 간장의 색을 살피고 고추장 익는 냄새를 맡는 때.")
    ],
    tip: "핵심 낱말 5개를 모두 넣으면 100점이에요. ‘기다려야 제 맛’처럼 문장으로 써도 인정돼요."
  });
  sheets.push({
    id: "cd-b-kor-p2", subject: "kor", unitTitle: "여우와 두루미", emoji: "🦊",
    title: "여우와 두루미 — 핵심 떠올리기",
    goal: "옛이야기의 인물·그릇·교훈을 백지에 정리해 봐요.",
    keywords: ["여우", "두루미", "접시와 병|접시", "베푼 대로|베푼대로", "배려"],
    model: [
      M("여우", "넓적한 접시에 수프를 내밀어 두루미가 먹기 어렵게 한 동물."),
      M("두루미", "목이 긴 병에 수프를 담아 여우에게 되돌려 준 동물."),
      M("접시와 병", "여우는 접시, 두루미는 병 — 서로의 처지에 맞지 않는 그릇."),
      M("베푼 대로", "남에게 한 대로 돌려받는다는 이 이야기의 교훈."),
      M("배려", "다른 사람의 처지를 이해하고 마음을 쓰는 일.")
    ],
    tip: "‘베푼 대로’를 ‘베푼대로’로 써도 맞게 채점돼요."
  });
  sheets.push({
    id: "cd-b-kor-words", subject: "kor", unitTitle: "어휘", emoji: "📖",
    title: "국어 어휘·속담 — 핵심 떠올리기",
    goal: "이번 주에 익힌 낱말과 속담의 뜻을 백지에 적어 봐요.",
    keywords: ["소복이", "살피다|살폈다", "걸터앉다|걸터앉았다", "베풀다|베풀었다", "처지", "관찰", "축축하다|축축한", "티끌 모아 태산|티끌모아태산"],
    model: [
      M("소복이", "쌓인 모양이 탐스럽게 수북한 모양 — 눈이 소복이 쌓였다."),
      M("살피다", "자세히 보아 알아보다 — 장독의 색을 살폈다."),
      M("걸터앉다", "높은 곳에 조금 쭈그리고 앉다 — 돌담에 걸터앉았다."),
      M("베풀다", "남을 위하여 마음을 쓰다 — 따뜻한 마음을 베풀었다."),
      M("처지", "살아가는 형편이나 지내는 사정 — 친구의 처지를 생각했다."),
      M("관찰", "자세히 살펴보고 기록하는 일 — 달팽이를 일주일 동안 관찰했다."),
      M("축축하다", "물기가 있어 조금 젖은 듯하다 — 비 온 뒤라 흙이 축축했다."),
      M("티끌 모아 태산", "작은 것도 모으다 보면 크게 된다는 속담.")
    ],
    tip: "낱말만 써도 되고, 뜻이나 예문을 함께 써도 좋아요."
  });
  sheets.push({
    id: "cd-b-kor-grammar", subject: "kor", unitTitle: "높임말", emoji: "🗣",
    title: "높임말 바르게 쓰기 — 핵심 떠올리기",
    goal: "높임말과 주체를 헷갈리지 않게 정리해 봐요.",
    keywords: ["높임말|높임 표현", "계시다|계세요", "드시다|드세요", "주무시다|주무세요", "주체", "진지", "잡수시다|잡수세요", "겹쳐|겹침"],
    model: [
      M("높임말", "윗사람을 존중하는 마음을 담은 말. 상대를 낮추는 말이 아니다."),
      M("계시다", "‘있다’의 높임말 — 할아버지께서 댁에 계신다."),
      M("드시다", "‘먹다’의 높임말 — 할아버지께서 진지를 드신다."),
      M("주무시다", "‘자다’의 높임말 — 할머니께서 먼저 주무신다."),
      M("주체", "어떤 일을 하는 사람. 높임말은 주체가 윗사람일 때 쓴다."),
      M("진지", "‘밥’의 높임말."),
      M("잡수시다", "‘먹다’의 높임말. ‘진지’와 겹쳐 쓰면 어색하다."),
      M("겹쳐", "같은 뜻의 높임말을 거듭 쓰면 어색하다 — 하나만 골라 쓴다.")
    ],
    tip: "높임말은 주체가 윗사람일 때만 써요."
  });

  /* ----- 영어 ----- */
  sheets.push({
    id: "cd-b-eng-1", subject: "eng", unitTitle: "", emoji: "🌍",
    title: "영어 인사·기초 표현 — 핵심 떠올리기",
    goal: "오늘 배운 인사와 기초 표현을 백지에 적어 봐요.",
    keywords: ["How are you", "I'm fine|I am fine", "Thank you|Thanks", "You're welcome", "Excuse me", "Good night", "Nice to meet you"],
    model: [
      M("How are you?", "안부를 묻는 말 — ‘I'm fine, thank you.’로 답한다."),
      M("I'm fine", "‘잘 지내요.’ 안부 인사에 대한 대답."),
      M("Thank you.", "고마울 때 하는 말."),
      M("You're welcome.", "‘Thank you.’에 대한 대답 — 천만에요."),
      M("Excuse me.", "말을 걸기 전에 조심스럽게 부를 때 쓴다."),
      M("Good night.", "잠잘 때 하는 인사 — 안녕히 주무세요."),
      M("Nice to meet you.", "처음 만났을 때 하는 인사 — ‘Nice to meet you, too.’로 답한다.")
    ],
    tip: "영어로 써도 되고 한글로 뜻을 적어도 인정돼요."
  });
  sheets.push({
    id: "cd-b-eng-2", subject: "eng", unitTitle: "", emoji: "✍️",
    title: "영어 be동사·일반동사·의문문 — 핵심 떠올리기",
    goal: "be동사·3인칭 단수·의문문 공식을 백지에 정리해 봐요.",
    keywords: ["am", "is", "are", "3인칭 단수|-es|-s", "There is|There are", "What time", "How many", "동사원형|to + 동사원형"],
    model: [
      M("am", "주어 I 뒤에 쓴다 — I am a student."),
      M("is", "3인칭 단수 주어 뒤에 쓴다 — She is, There is a book."),
      M("are", "복수 주어·you 뒤에 쓴다 — They are, There are two cats."),
      M("3인칭 단수", "현재형 동사에 -s/-es를 붙인다 — She goes, He watches."),
      M("There is / There are", "‘~이 있다’ — 단수는 is, 복수는 are."),
      M("What time", "시각을 묻는 말 — ‘It's seven o'clock.’으로 답한다."),
      M("How many", "셀 수 있는 것의 수를 묻는 말 — How many books?"),
      M("동사원형", "to 뒤에는 동사원형이 온다 — I want to watch a movie.")
    ],
    tip: "공식과 예문을 한 줄씩 적어 보세요."
  });

  /* ----- 수학 ----- */
  sheets.push({
    id: "cd-b-math-1", subject: "math", unitTitle: "", emoji: "🧮",
    title: "수학 사칙연산 — 핵심 떠올리기",
    goal: "덧셈·뺄셈·곱셈·나눗셈의 계산 순서와 규칙을 정리해 봐요.",
    keywords: ["받아올림|올림", "받아내림|내림", "곱셈", "나눗셈", "몫", "괄호", "곱셈을 먼저|곱셈먼저"],
    model: [
      M("받아올림", "덧셈에서 한 자리의 합이 10이 넘으면 윗자리로 1을 올린다."),
      M("받아내림", "뺄셈에서 위 자리 수가 작으면 윗자리에서 10을 빌려 온다."),
      M("곱셈", "같은 수를 여러 번 더한 것 — 23×4 = 20×4 + 3×4 = 92."),
      M("나눗셈", "똑같이 나누는 것 — 96÷8 = 12 (8×12=96)."),
      M("몫", "나눗셈에서 나누어지는 수를 나눈 결과."),
      M("괄호", "괄호가 있으면 괄호 안을 먼저 계산한다 — (12+8)÷4 = 5."),
      M("곱셈을 먼저", "곱셈과 뺄셈이 섞이면 곱셈을 먼저 — 5×6−4 = 26.")
    ],
    tip: "‘받아올림’과 ‘받아내림’은 반대로 짝지어 기억해요."
  });
  sheets.push({
    id: "cd-b-math-2", subject: "math", unitTitle: "", emoji: "🍰",
    title: "수학 분수와 소수 — 핵심 떠올리기",
    goal: "분수·소수의 뜻과 약수·소수를 정리해 봐요.",
    keywords: ["분자", "분모", "같은 크기|약분", "소수점|소수로", "약수", "약수가 2개|1과 자기 자신"],
    model: [
      M("분자", "분수에서 위에 있는 수 — 3/4의 3."),
      M("분모", "분수에서 아래에 있는 수 — 3/4의 4."),
      M("같은 크기", "분모와 분자에 같은 수를 곱하면 크기가 같은 분수 — 1/2 = 2/4."),
      M("소수로", "3/4은 3÷4 = 0.75처럼 소수로 나타낼 수 있다."),
      M("약수", "어떤 수를 나누어떨어지게 하는 수."),
      M("약수가 2개", "1과 자기 자신만 약수로 가지는 수가 소수(素數) — 7, 11, 13.")
    ],
    tip: "분수 → 소수는 ‘분자 ÷ 분모’로 계산해요."
  });
  sheets.push({
    id: "cd-b-math-3", subject: "math", unitTitle: "", emoji: "📐",
    title: "수학 도형과 측정 — 핵심 떠올리기",
    goal: "도형의 각·넓이·둘레와 단위를 정리해 봐요.",
    keywords: ["삼각형|180도", "사각형|360도", "정사각형", "직사각형", "넓이", "둘레", "반지름", "지름", "정육면체", "1km|1000m"],
    model: [
      M("삼각형", "세 각의 합은 180도."),
      M("사각형", "네 각의 합은 360도 — 삼각형 두 개로 나뉜다."),
      M("정사각형", "네 변의 길이가 같고 네 각이 모두 90도."),
      M("직사각형", "마주 보는 변이 같고 네 각이 모두 90도 — 넓이 = 가로×세로."),
      M("넓이", "가로 6cm, 세로 4cm인 직사각형의 넓이는 24cm²."),
      M("둘레", "둘레가 20cm인 정사각형의 한 변은 20÷4 = 5cm."),
      M("반지름", "원의 지름의 절반 — 지름 10cm이면 반지름 5cm."),
      M("지름", "원의 중심을 지나는 가장 긴 선분."),
      M("정육면체", "면 6개, 모서리 12개, 꼭짓점 8개."),
      M("1km", "1km = 1000m.")
    ],
    tip: "도형마다 ‘각의 합·변의 수’를 숫자와 함께 적어요."
  });

  /* ----- 한자 ----- */
  (function buildHanja() {
    var items = (ACAD.hanja && ACAD.hanja.items) || [];
    var meanOf = { "石": "돌 석", "土": "흙 토" };
    items.forEach(function (it) {
      var m = /^(.+?)의 훈과 음은\?$/.exec(it.q || "");
      if (m) meanOf[m[1]] = it.choices[it.answer];
    });
    function make(id, title, goal, chars, extraKws, extraModel, tip) {
      var kws = [], model = [];
      chars.forEach(function (ch) {
        var mean = meanOf[ch];
        if (!mean) return;
        kws.push(ch + "|" + mean + "|" + mean.replace(/\s+/g, ""));
        model.push(M(ch, mean));
      });
      (extraKws || []).forEach(function (k) { kws.push(k); });
      (extraModel || []).forEach(function (ln) { model.push(ln); });
      sheets.push({ id: id, subject: "hanja", unitTitle: "한자", emoji: "🈶", title: title, goal: goal, keywords: kws, model: model, tip: tip });
    }
    make("cd-b-hanja-1", "한자 — 자연을 나타내는 글자", "자연을 나타내는 기초 한자를 백지에 적어 봐요.",
      ["山", "水", "火", "木", "日", "月", "石", "土"], [], [],
      "한자(山)를 써도, 훈과 음(뫼 산)을 써도 인정돼요.");
    make("cd-b-hanja-2", "한자 — 사람과 몸", "사람·몸과 관련된 기초 한자를 백지에 적어 봐요.",
      ["人", "大", "子", "女", "口", "目", "心"], [], [],
      "한자(人) 또는 훈·음(사람 인) 어느 쪽으로 써도 인정돼요.");
    make("cd-b-hanja-3", "한자 — 자리와 낱말", "위치(상·하·중·소)와 ‘학교·동생·한국’에 쓰인 한자를 적어 봐요.",
      ["上", "下", "中", "小"], ["學校|학교", "同生|동생", "韓國|한국"],
      [M("學校", "學校(학교) — 學(배울 학) + 校(학교 교)"), M("同生", "同生(동생) — 同(같을 동) + 生(날 생)"), M("韓國", "韓國(한국) — 韓(나라이름 한) + 國(나라 국)")],
      "낱말은 한자(學校)나 한글(학교) 어느 쪽으로 써도 인정돼요.");
  })();

  /* ----- 과학 (단원별 개념 카드에서 자동 생성) ----- */
  (function buildSci() {
    var KWS = {
      "sci-u1": ["고체", "액체", "기체", "녹음", "응고", "부피", "증발", "끓음", "응결", "수증기"],
      "sci-u2": ["직진", "그림자", "반대쪽|반대", "가까울수록|가까우면", "반사", "굴절"],
      "sci-u3": ["회로", "직렬", "병렬", "도체", "부도체", "전지", "안전 수칙|안전수칙|안전"],
      "sci-u4": ["생태계", "생산자", "소비자", "분해자", "먹이사슬", "먹이그물", "적응"]
    };
    ((ACAD.sci && ACAD.sci.units) || []).forEach(function (u) {
      var model = (u.concepts || []).map(function (c) { return M(c.title, c.body); });
      sheets.push({
        id: "cd-b-" + u.id, subject: "sci", unitTitle: u.title, emoji: u.emoji || "🔬",
        title: "과학 · " + u.title + " — 백지테스트",
        goal: u.goal || "",
        keywords: KWS[u.id] || (u.concepts || []).map(function (c) { return c.key; }),
        model: model,
        tip: "개념 카드의 제목과 핵심 낱말을 함께 떠올려 보세요."
      });
    });
  })();

  /* ----- 사회 ----- */
  (function buildSoc() {
    var KWS = {
      "soc-u1": ["방위표", "방위", "범례", "기호", "축척", "등고선", "막대그래프|막대", "꺾은선그래프|꺾은선"],
      "soc-u2": ["민주주의", "다수결", "보통선거|보통", "평등선거|평등", "직접선거|직접", "비밀선거|비밀", "지방 자치|지방자치", "권리", "의무"],
      "soc-u3": ["자연 환경|자연환경", "인문 환경|인문환경", "교류", "생산자", "소비자", "시장"]
    };
    ((ACAD.soc && ACAD.soc.units) || []).forEach(function (u) {
      var model = (u.concepts || []).map(function (c) { return M(c.title, c.body); });
      sheets.push({
        id: "cd-b-" + u.id, subject: "soc", unitTitle: u.title, emoji: u.emoji || "🗺",
        title: "사회 · " + u.title + " — 백지테스트",
        goal: u.goal || "",
        keywords: KWS[u.id] || (u.concepts || []).map(function (c) { return c.key; }),
        model: model,
        tip: "개념 카드의 제목과 핵심 낱말을 함께 떠올려 보세요."
      });
    });
  })();

  /* ----- 한국사 (시대별) ----- */
  (function buildHist() {
    var KWS = {
      "hist-e1": ["단군왕검|단군", "고조선", "홍익인간", "8조법", "청동기", "부여", "삼한"],
      "hist-e2": ["고구려", "백제", "신라", "가야", "광개토대왕", "676|삼국 통일|삼국통일", "첨성대", "불교"],
      "hist-e3": ["왕건", "고려", "팔만대장경", "고려청자|청자", "비취색", "직지심체요절|직지", "금속 활자|금속활자", "공민왕"],
      "hist-e4": ["이성계", "한양", "세종", "훈민정음|한글", "임진왜란", "이순신", "정조", "화성", "규장각"],
      "hist-e5": ["강화도 조약|강화도조약", "갑오개혁", "독립협회", "1910", "3·1 운동|3.1 운동|삼일운동", "대한민국 임시정부|임시정부", "상하이", "광복"],
      "hist-e6": ["1948", "한국 전쟁|전쟁", "정전 협정|정전협정", "1953", "산업화", "새마을 운동|새마을", "1987|6월 민주 항쟁", "대통령 직선제|직선제", "서울 올림픽|올림픽"]
    };
    ((ACAD.hist && ACAD.hist.eras) || []).forEach(function (e) {
      var model = [M(e.name + " (" + e.years + ")", e.summary)].concat((e.points || []).map(function (pt, i) {
        return M(e.name + " · 핵심 " + (i + 1), pt);
      }));
      sheets.push({
        id: "cd-b-" + e.id, subject: "hist", unitTitle: e.name, emoji: e.emoji || "🏛",
        title: "한국사 · " + e.name + " — 백지테스트",
        goal: e.years + " · " + e.summary,
        keywords: KWS[e.id] || [e.name],
        model: model,
        tip: "시대 이름과 연도, 대표 인물·문화유산을 함께 적어 보세요."
      });
    });
  })();

  /* ---------------- 독서실 미션 · 목표 시간 ---------------- */
  ACAD.classday = {
    version: 1,
    title: "클래스데이 전과목 팩",
    intro: "대치동 수학 문제은행·관리형 독서실에서 가져온 3가지 — 쌍둥이 문항 엔진, 백지테스트 & 1:1 밀착 코칭 리포트, 온라인 관리형 독서실 & A4 쌍둥이 오답 학습지.",
    typeTags: [
      { id: "개념", ko: "개념", emoji: "📘", desc: "정의·용어·사실 확인" },
      { id: "원리", ko: "원리", emoji: "⚙️", desc: "규칙·공식·까닭 이해" },
      { id: "응용", ko: "응용", emoji: "🚀", desc: "새 상황·숫자에 적용" }
    ],
    studyGoals: [15, 25, 50, 90],
    studyMissions: [
      { key: "study", emoji: "⏱️", title: "독서실 25분 집중", desc: "과목 하나를 골라 타이머로 집중하기" },
      { key: "twin", emoji: "👯", title: "쌍둥이 문항 세트 1회", desc: "틀린 문제·고른 단원의 쌍둥이 변형 풀기" },
      { key: "blank", emoji: "📝", title: "백지테스트 1회", desc: "빈 백지에 핵심 키워드 떠올려 채점" },
      { key: "kor", emoji: "📖", title: "국어 5문항", desc: "어휘·속담·독해·받아쓰기 중 5문항" },
      { key: "sci", emoji: "🔬", title: "과학 5문항", desc: "개념·실험 예측 5문항" },
      { key: "sochist", emoji: "🏛️", title: "사회·한국사 5문항", desc: "자료 읽기 또는 시대 퀴즈" }
    ],
    fix: fix,
    blankSheets: sheets
  };
})(typeof window !== "undefined" ? window : this);
