/* 킹아카데미 — 연동 과목(영어·수학·한자) 확인 문제
 * 각 앱에서 배운 내용을 아카데미 통합 평가에서도 만날 수 있게 합니다.
 */
(function (global) {
  "use strict";
  var ACAD = global.KING_ACADEMY;

  ACAD.eng = {
    items: [
      { q: "‘I ___ a student.’에 알맞은 것은?", choices: ["am", "is", "are", "be"], answer: 0, why: "주어 I 뒤에는 am을 씁니다." },
      { q: "‘사과’를 영어로 하면?", choices: ["apple", "orange", "banana", "grape"], answer: 0, why: "사과는 apple입니다." },
      { q: "‘How are you?’에 알맞은 대답은?", choices: ["I'm fine, thank you.", "It's a book.", "I'm ten.", "Yes, I do."], answer: 0, why: "안부를 묻는 말에는 I'm fine으로 답합니다." },
      { q: "‘I like ___.’에 들어갈 수 없는 것은?", choices: ["apples", "music", "soccer", "very"], answer: 0, why: "very는 부사라 목적어로 쓸 수 없습니다." },
      { q: "‘Where is the library?’의 뜻은?", choices: ["도서관이 어디예요?", "도서관에 가요.", "도서관은 커요.", "도서관이 좋아요."], answer: 0, why: "Where는 ‘어디’를 묻는 말입니다." },
      { q: "‘She ___ to school every day.’에 알맞은 말은?", choices: ["goes", "go", "going", "gone"], answer: 0, why: "주어가 3인칭 단수라 동사에 -es를 붙입니다." },
      { q: "‘What time is it?’에 대한 대답은?", choices: ["It's seven o'clock.", "It's Monday.", "It's sunny.", "It's in the box."], answer: 0, why: "시각을 묻는 말에는 It's ~ o'clock으로 답합니다." },
      { q: "‘I'm hungry.’의 뜻은?", choices: ["배고파요.", "졸려요.", "바빠요.", "행복해요."], answer: 0, why: "hungry는 ‘배고픈’입니다." },
      { q: "다음 중 요일이 아닌 것은?", choices: ["March", "Monday", "Friday", "Sunday"], answer: 0, why: "March는 3월(달)입니다." },
      { q: "‘Can I help you?’의 뜻은?", choices: ["도와드릴까요?", "도와주세요.", "무엇을 드릴까요?", "실례합니다."], answer: 0, why: "Can I help you?는 ‘도와드릴까요?’입니다." },
      { q: "‘There ___ two cats under the table.’에 알맞은 것은?", choices: ["are", "is", "am", "be"], answer: 0, why: "복수 주어에는 are를 씁니다." },
      { q: "‘안녕히 주무세요’를 영어로 하면?", choices: ["Good night.", "Good morning.", "Good afternoon.", "Good luck."], answer: 0, why: "잠잘 때 인사는 Good night입니다." },
      { q: "‘I want to ___ a movie.’에 알맞은 것은?", choices: ["watch", "watching", "watched", "watches"], answer: 0, why: "to 뒤에는 동사원형이 옵니다." },
      { q: "‘Which is bigger, a bus or a car?’의 뜻은?", choices: ["버스와 자동차 중 무엇이 더 크나요?", "버스가 자동차인가요?", "자동차를 타나요?", "버스가 빠른가요?"], answer: 0, why: "Which is bigger는 ‘무엇이 더 크나요’입니다." },
      { q: "‘지난 주말에 나는 등산을 갔다’를 영어로 알맞은 것은?", choices: ["I went hiking last weekend.", "I go hiking last weekend.", "I am going hiking last weekend.", "I will go hiking last weekend."], answer: 0, why: "지난 일은 과거형 went로 말합니다." },
      { q: "‘excuse me’는 언제 쓰나요?", choices: ["말을 걸기 전에 조심스럽게 부를 때", "헤어질 때", "고마울 때", "먹기 전에"], answer: 0, why: "Excuse me는 상대의 주의를 끌 때 씁니다." },
      { q: "‘My favorite color is blue.’의 뜻은?", choices: ["내가 가장 좋아하는 색은 파랑이다.", "내 색은 파랑이다.", "파랑은 예쁘다.", "파랑을 싫어한다."], answer: 0, why: "favorite은 ‘가장 좋아하는’입니다." },
      { q: "‘Don't run.’의 뜻은?", choices: ["뛰지 마세요.", "뛰어요.", "빨리 가세요.", "앉으세요."], answer: 0, why: "Don't는 ‘~하지 마세요’입니다." },
      { q: "‘Thank you.’에 대한 대답으로 알맞은 것은?", choices: ["You're welcome.", "I'm sorry.", "See you.", "Excuse me."], answer: 0, why: "고맙다는 말에는 You're welcome으로 답합니다." },
      { q: "‘How many books do you have?’의 뜻은?", choices: ["책을 몇 권 가지고 있나요?", "책이 무엇인가요?", "책을 좋아하나요?", "책이 어디에 있나요?"], answer: 0, why: "How many는 셀 수 있는 것의 수를 묻습니다." }
    ]
  };

  ACAD.math = {
    items: [
      { q: "345 + 278 = ?", choices: ["623", "613", "633", "523"], answer: 0, why: "5+8=13에서 1을 올려 3+7+1=11, 3+2+1=6으로 623입니다." },
      { q: "900 - 468 = ?", choices: ["432", "442", "532", "422"], answer: 0, why: "900-400=500, 500-68=432입니다." },
      { q: "23 × 4 = ?", choices: ["92", "82", "102", "86"], answer: 0, why: "20×4=80, 3×4=12, 합하면 92입니다." },
      { q: "96 ÷ 8 = ?", choices: ["12", "11", "14", "13"], answer: 0, why: "8×12=96입니다." },
      { q: "1/2과 같은 크기의 분수는?", choices: ["2/4", "1/3", "3/4", "2/3"], answer: 0, why: "분모와 분자에 같은 2를 곱하면 2/4입니다." },
      { q: "0.7 + 0.25 = ?", choices: ["0.95", "0.32", "0.85", "1.05"], answer: 0, why: "0.70+0.25=0.95입니다." },
      { q: "삼각형의 세 각의 합은?", choices: ["180도", "90도", "360도", "120도"], answer: 0, why: "모든 삼각형의 세 각의 합은 180도입니다." },
      { q: "정사각형의 성질로 알맞은 것은?", choices: ["네 변의 길이가 모두 같다", "두 변만 같다", "세 각이 90도다", "대각선이 없다"], answer: 0, why: "정사각형은 네 변이 같고 네 각이 모두 90도입니다." },
      { q: "2, 5, 8, 11, □ 에 들어갈 수는?", choices: ["14", "13", "15", "12"], answer: 0, why: "3씩 커지는 규칙이므로 14입니다." },
      { q: "1km는 몇 m인가요?", choices: ["1000m", "100m", "10m", "10000m"], answer: 0, why: "1km는 1000m입니다." },
      { q: "둘레가 20cm인 정사각형의 한 변은?", choices: ["5cm", "4cm", "10cm", "8cm"], answer: 0, why: "20÷4=5cm입니다." },
      { q: "가로 6cm, 세로 4cm인 직사각형의 넓이는?", choices: ["24cm²", "20cm²", "10cm²", "48cm²"], answer: 0, why: "넓이는 가로×세로이므로 24cm²입니다." },
      { q: "3의 4배는?", choices: ["12", "7", "34", "9"], answer: 0, why: "3×4=12입니다." },
      { q: "50보다 17 큰 수는?", choices: ["67", "57", "33", "77"], answer: 0, why: "50+17=67입니다." },
      { q: "1시간 30분은 몇 분인가요?", choices: ["90분", "80분", "70분", "130분"], answer: 0, why: "60+30=90분입니다." },
      { q: "다음 중 가장 큰 수는?", choices: ["0.9", "0.09", "0.19", "0.099"], answer: 0, why: "0.9가 가장 큽니다." },
      { q: "분수 3/4을 소수로 나타내면?", choices: ["0.75", "0.34", "0.43", "0.7"], answer: 0, why: "3÷4=0.75입니다." },
      { q: "약수가 2개뿐인 수를 무엇이라고 하나요?", choices: ["소수", "짝수", "홀수", "합성수"], answer: 0, why: "1과 자기 자신만 약수인 수가 소수입니다." },
      { q: "원의 지름이 10cm일 때 반지름은?", choices: ["5cm", "10cm", "20cm", "2.5cm"], answer: 0, why: "반지름은 지름의 절반입니다." },
      { q: "5 × 6 - 4 = ?", choices: ["26", "34", "24", "30"], answer: 0, why: "곱셈을 먼저 해서 30-4=26입니다." },
      { q: "(12 + 8) ÷ 4 = ?", choices: ["5", "20", "4", "8"], answer: 0, why: "괄호 안을 먼저 계산하면 20÷4=5입니다." },
      { q: "정육면체의 면의 수는?", choices: ["6개", "4개", "8개", "12개"], answer: 0, why: "정육면체는 면 6개, 모서리 12개, 꼭짓점 8개입니다." },
      { q: "1/3 + 1/3 = ?", choices: ["2/3", "2/6", "1/6", "3/3"], answer: 0, why: "분모가 같을 때 분자끼리 더합니다." },
      { q: "시계가 3시 15분일 때 긴바늘이 가리키는 수는?", choices: ["3", "4", "12", "6"], answer: 0, why: "15분이면 긴바늘이 3을 가리킵니다." }
    ]
  };

  ACAD.hanja = {
    items: [
      { q: "山의 훈과 음은?", choices: ["뫼 산", "물 수", "불 화", "나무 목"], answer: 0, why: "山은 ‘뫼 산’입니다." },
      { q: "水의 훈과 음은?", choices: ["물 수", "뫼 산", "흙 토", "돌 석"], answer: 0, why: "水는 ‘물 수’입니다." },
      { q: "火의 훈과 음은?", choices: ["불 화", "해 일", "달 월", "비 우"], answer: 0, why: "火는 ‘불 화’입니다." },
      { q: "木의 훈과 음은?", choices: ["나무 목", "풀 초", "쌀 미", "사람 인"], answer: 0, why: "木은 ‘나무 목’입니다." },
      { q: "日의 훈과 음은?", choices: ["해 일", "달 월", "별 성", "구름 운"], answer: 0, why: "日은 ‘해 일’입니다." },
      { q: "月의 훈과 음은?", choices: ["달 월", "해 일", "돌 석", "말 마"], answer: 0, why: "月은 ‘달 월’입니다." },
      { q: "人의 훈과 음은?", choices: ["사람 인", "자식 자", "어머니 모", "아버지 부"], answer: 0, why: "人은 ‘사람 인’입니다." },
      { q: "大의 훈과 음은?", choices: ["큰 대", "작을 소", "높을 고", "많을 다"], answer: 0, why: "大는 ‘큰 대’입니다." },
      { q: "上의 훈과 음은?", choices: ["위 상", "아래 하", "가운데 중", "왼 좌"], answer: 0, why: "上은 ‘위 상’입니다." },
      { q: "下의 훈과 음은?", choices: ["아래 하", "위 상", "오른 우", "앞 전"], answer: 0, why: "下는 ‘아래 하’입니다." },
      { q: "中의 훈과 음은?", choices: ["가운데 중", "위 상", "아래 하", "밖 외"], answer: 0, why: "中은 ‘가운데 중’입니다." },
      { q: "小의 훈과 음은?", choices: ["작을 소", "큰 대", "많을 다", "높을 고"], answer: 0, why: "小는 ‘작을 소’입니다." },
      { q: "‘학교’를 한자로 쓰면?", choices: ["學校", "學文", "校學", "學生"], answer: 0, why: "學(배울 학)과 校(학교 교)로 學校입니다." },
      { q: "‘동생’을 한자로 쓰면?", choices: ["同生", "同姓", "東生", "同成"], answer: 0, why: "同(같을 동)과 生(날 생)으로 同生입니다." },
      { q: "‘대한민국’에서 ‘한국’을 한자로 쓰면?", choices: ["韓國", "漢國", "韓局", "翰國"], answer: 0, why: "韓國(나라이름 한, 나라 국)입니다." },
      { q: "子의 훈과 음은?", choices: ["아들 자", "딸 녀", "형 형", "동생 제"], answer: 0, why: "子는 ‘아들 자’입니다." },
      { q: "女의 훈과 음은?", choices: ["계집 녀", "아들 자", "사람 인", "어머니 모"], answer: 0, why: "女는 ‘계집 녀’입니다." },
      { q: "口의 훈과 음은?", choices: ["입 구", "눈 목", "귀 이", "코 비"], answer: 0, why: "口는 ‘입 구’입니다." },
      { q: "目의 훈과 음은?", choices: ["눈 목", "입 구", "마음 심", "손 수"], answer: 0, why: "目은 ‘눈 목’입니다." },
      { q: "心의 훈과 음은?", choices: ["마음 심", "눈 목", "입 구", "머리 두"], answer: 0, why: "心은 ‘마음 심’입니다." }
    ]
  };
})(typeof window !== "undefined" ? window : this);
