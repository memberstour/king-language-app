/* 킹링고 — v27 포도스피킹(Podo Speaking) 3종 더블팩
 *  1) 8분 정석 예습(또는 ⚡ 1분 요약 예습) 게이지 → 1:1 실전 회화 → 자막 다시보기 & AI 맞춤 복습 퀴즈
 *  2) 영어 × 일본어 더블팩 — 일본어 4강좌(여행·워홀·일상·비즈니스 경어) + 영어 4강좌(여행·비즈니스·일상·시사) + A4 핵심 표현 카드
 *  3) 한국어 가능 튜터 + 실시간 화이트보드 교정 — 한국어로 답해도 현지 자연스러운 표현으로 바로 고쳐 씀
 * 데이터·채점 로직(KING_PODO27)과 화면(KingPodo27)으로 나뉘고, 오프라인에서 그대로 동작합니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  function clamp(n, lo, hi) {
    if (C && C.clamp) return C.clamp(n, lo, hi);
    return Math.max(lo, Math.min(hi, n));
  }
  function str(v) { return typeof v === "string" ? v : ""; }
  function dateKey() {
    if (C && C.dateKey) return C.dateKey();
    try { return new Date().toISOString().slice(0, 10); } catch (e) { return ""; }
  }

  /* ============================================================
   * 더블팩 — 🇯🇵 일본어 집중 4강좌 · 🇺🇸 영어 집중 4강좌
   * ============================================================ */
  var PACKS = {
    ja: { id: "ja", name: "일본어 집중", sub: "여행·워홀·일상·비즈니스 경어", locale: "ja-JP" },
    en: { id: "en", name: "영어 집중", sub: "여행·비즈니스·일상·시사", locale: "en-US" }
  };

  var COURSES = [
    /* ---------------- 🇯🇵 일본어 4강좌 ---------------- */
    {
      id: "ja-travel", lang: "ja", emoji: "🗾", title: "여행 생존 일본어", en: "Survival Travel Japanese",
      sub: "공항·전철·식당·호텔에서 바로 쓰는 한마디", level: "입문~초급", tint: "rose", minutes: 8,
      expressions: [
        { id: "ja-travel-e1", text: "すみません、駅はどこですか。", kana: "すみません、えきは どこですか。", romaji: "sumimasen, eki wa doko desu ka.", ko: "실례합니다, 역은 어디예요?", tip: "길을 물을 때는 すみません으로 말을 거는 게 기본! 駅(えき)=역" },
        { id: "ja-travel-e2", text: "これをください。", kana: "これを ください。", romaji: "kore o kudasai.", ko: "이걸로 주세요.", tip: "가리키며 これ + をください = '이것 주세요'. 편의점·시장에서 만능" },
        { id: "ja-travel-e3", text: "いくらですか。", kana: "いくらですか。", romaji: "ikura desu ka.", ko: "얼마예요?", tip: "가격을 물을 때는 いくら. 高い(たかい)=비싸요" },
        { id: "ja-travel-e4", text: "水を一本お願いします。", kana: "みずを いっぽん おねがいします。", romaji: "mizu o ippon onegaishimasu.", ko: "물 한 병 주세요.", tip: "お願いします = 부탁합니다. 병은 一本(いっぽん)으로 셈" },
        { id: "ja-travel-e5", text: "トイレはどこにありますか。", kana: "トイレは どこに ありますか。", romaji: "toire wa doko ni arimasu ka.", ko: "화장실은 어디에 있나요?", tip: "ありますか = '있나요?' 물건·장소를 찾을 때" },
        { id: "ja-travel-e6", text: "写真を撮ってもらえますか。", kana: "しゃしんを とって もらえますか。", romaji: "shashin o totte moraemasu ka.", ko: "사진 좀 찍어 주실 수 있나요?", tip: "〜てもらえますか = '~해 주실 수 있나요?' 정중한 부탁" }
      ],
      scenario: [
        {
          id: "ja-travel-t1", tutor: { text: "いらっしゃいませ。どちらへ行きますか。", kana: "いらっしゃいませ。どちらへ いきますか。", romaji: "irasshaimase. dochira e ikimasu ka.", ko: "어서 오세요. 어디로 가시나요?" },
          promptKo: "역무원에게 '신주쿠까지 가고 싶어요'라고 말해 보세요. (일본어로 말해도, 한국어로 적어도 OK!)",
          model: { text: "新宿まで行きたいです。", kana: "しんじゅくまで いきたいです。", romaji: "Shinjuku made ikitai desu.", ko: "신주쿠까지 가고 싶어요.", tip: "〜まで = ~까지, 行きたい = 가고 싶다. 行きたいです로 정중하게." },
          accept: ["新宿", "しんじゅく", "shinjuku", "まで行きたい"],
          corrections: [{ wrong: "新宿に行きます", right: "新宿まで行きたいです", why: "'가고 싶어요'는 行きたいです. 行きます는 '갑니다'라는 뜻이에요." }]
        },
        {
          id: "ja-travel-t2", tutor: { text: "新宿ですね。片道ですか、往復ですか。", kana: "しんじゅくですね。かたみちですか、おうふくですか。", romaji: "Shinjuku desu ne. katamichi desu ka, oufuku desu ka.", ko: "신주쿠요. 편도인가요, 왕복인가요?" },
          promptKo: "왕복으로 사겠다고 말해 보세요.",
          model: { text: "往復でお願いします。", kana: "おうふくで おねがいします。", romaji: "oufuku de onegaishimasu.", ko: "왕복으로 부탁합니다.", tip: "往復(おうふく)=왕복, 片道(かたみち)=편도. 〜で = ~로." },
          accept: ["往復", "おうふく", "oufuku", "왕복"],
          corrections: [{ wrong: "往復をください", right: "往復でお願いします", why: "조사는 を보다 で(~로). お願いします를 붙이면 공손해요." }]
        },
        {
          id: "ja-travel-t3", tutor: { text: "かしこまりました。お支払いは現金ですか、カードですか。", kana: "かしこまりました。おしはらいは げんきんですか、カードですか。", romaji: "kashikomarimashita. oshiharai wa genkin desu ka, kaado desu ka.", ko: "알겠습니다. 결제는 현금인가요, 카드인가요?" },
          promptKo: "카드로 낼게요라고 말해 보세요.",
          model: { text: "カードでお願いします。", kana: "カードで おねがいします。", romaji: "kaado de onegaishimasu.", ko: "카드로 할게요.", tip: "〜で = 수단. 現金(げんきん)=현금, カード=카드." },
          accept: ["カードで", "かーどで", "カードでお願いします", "かーどでおねがいします", "kaadode", "card please"],
          corrections: [{ wrong: "カードを払います", right: "カードでお願いします", why: "결제 수단은 で. 払います는 '지불합니다'라는 뜻이라 어색해요." }]
        },
        {
          id: "ja-travel-t4", tutor: { text: "ホテルはもう決まっていますか。", kana: "ホテルは もう きまって いますか。", romaji: "hoteru wa mou kimatte imasu ka.", ko: "호텔은 이미 정하셨나요?" },
          promptKo: "'호텔은 어디에 있나요?'라고 위치를 물어보세요.",
          model: { text: "ホテルはどこにありますか。", kana: "ホテルは どこに ありますか。", romaji: "hoteru wa doko ni arimasu ka.", ko: "호텔은 어디에 있나요?", tip: "위치를 물을 때는 どこにありますか. どこですか보다 자연스러워요." },
          accept: ["ホテルはどこ", "ほてるはどこ", "hoteruwadoko", "どこにありますか", "どこですか"],
          corrections: [{ wrong: "ホテルはどこですか", right: "ホテルはどこにありますか", why: "どこですか도 통하지만, 위치를 물을 때는 どこにありますか가 더 자연스러워요." }]
        },
        {
          id: "ja-travel-t5", tutor: { text: "この近くですよ。気をつけて行ってらっしゃい！", kana: "この ちかくですよ。きを つけて いってらっしゃい！", romaji: "kono chikaku desu yo. ki o tsukete itterasshai!", ko: "이 근처예요. 조심히 다녀오세요!" },
          promptKo: "마지막으로 '감사합니다'라고 인사해 보세요.",
          model: { text: "ありがとうございます。", kana: "ありがとうございます。", romaji: "arigatou gozaimasu.", ko: "감사합니다.", tip: "낯선 사람·손님에게는 ます를 붙인 ありがとうございます가 기본이에요." },
          accept: ["ありがとう", "arigatou", "arigato", "감사"],
          corrections: [{ wrong: "ありがとう", right: "ありがとうございます", why: "손님·낯선 사람에게는 ありがとうございます가 기본이에요." }]
        }
      ]
    },
    {
      id: "ja-workholiday", lang: "ja", emoji: "🧳", title: "워킹홀리데이 일본어", en: "Working Holiday Japanese",
      sub: "아르바이트 면접·집 구하기·은행·손님 응대", level: "초급~중급", tint: "blue", minutes: 8,
      expressions: [
        { id: "ja-wh-e1", text: "面接に来ました。よろしくお願いします。", kana: "めんせつに きました。よろしく おねがいします。", romaji: "mensetsu ni kimashita. yoroshiku onegaishimasu.", ko: "면접하러 왔습니다. 잘 부탁드립니다.", tip: "면접 첫인사 세트: 面接に来ました + よろしくお願いします" },
        { id: "ja-wh-e2", text: "週に何日入れますか。", kana: "しゅうに なんにち はいれますか。", romaji: "shuu ni nannichi hairemasu ka.", ko: "주에 며칠 근무하실 수 있어요?", tip: "시프트(근무) 가능 일수는 入れます(들어갈 수 있어요)로 말해요" },
        { id: "ja-wh-e3", text: "駅から徒歩五分です。", kana: "えきから とほ ごふん です。", romaji: "eki kara toho gofun desu.", ko: "역에서 도보 5분이에요.", tip: "徒歩(とほ)=도보. 집 소개할 때 필수" },
        { id: "ja-wh-e4", text: "口座を開きたいんですが。", kana: "こうざを ひらきたいんですが。", romaji: "kouza o hirakitai n desu ga.", ko: "계좌를 열고 싶은데요.", tip: "〜んですが = '~하는데요'로 부드럽게 말을 꺼내기" },
        { id: "ja-wh-e5", text: "かしこまりました。少々お待ちください。", kana: "かしこまりました。しょうしょう おまちください。", romaji: "kashikomarimashita. shoushou omachi kudasai.", ko: "알겠습니다. 잠시만 기다려 주세요.", tip: "손님 응대 정중 표현 1순위 세트" },
        { id: "ja-wh-e6", text: "お会計は別々でお願いします。", kana: "おかいけいは べつべつで おねがいします。", romaji: "okaikei wa betsubetsu de onegaishimasu.", ko: "계산은 따로따로 부탁해요.", tip: "별도 계산 = 別々(べつべつ). 会計(かいけい)=계산" }
      ],
      scenario: [
        {
          id: "ja-wh-t1", tutor: { text: "本日はお忙しい中、ありがとうございます。まずお名前は？", kana: "ほんじつは おいそがしい なか、ありがとうございます。まず おなまえは？", romaji: "honjitsu wa oisogashii naka, arigatou gozaimasu. mazu onamae wa?", ko: "오늘 바쁘신데 와 주셔서 감사합니다. 먼저 성함은요?" },
          promptKo: "면접하러 왔다고 인사해 보세요. ('면접하러 왔습니다. 잘 부탁드립니다.')",
          model: { text: "面接に来ました。よろしくお願いします。", kana: "めんせつに きました。よろしく おねがいします。", romaji: "mensetsu ni kimashita. yoroshiku onegaishimasu.", ko: "면접하러 왔습니다. 잘 부탁드립니다.", tip: "面接(めんせつ)=면접, に来ました = ~하러 왔습니다. 첫인사는 정중하게." },
          accept: ["面接", "めんせつ", "mensetsu", "きました", "来ました", "よろしく"],
          corrections: [{ wrong: "面接に来る", right: "面接に来ました", why: "이미 왔으니 과거형 来ました. 면접 첫인사는 정중하게." }]
        },
        {
          id: "ja-wh-t2", tutor: { text: "週に何日くらいシフトに入れますか。", kana: "しゅうに なんにち くらい シフトに はいれますか。", romaji: "shuu ni nannichi kurai shifuto ni hairemasu ka.", ko: "주에 며칠 정도 근무 들어올 수 있어요?" },
          promptKo: "'주에 4일 들어갈 수 있어요'라고 말해 보세요.",
          model: { text: "週に四日入れます。", kana: "しゅうに よっか はいれます。", romaji: "shuu ni yokka hairemasu.", ko: "주에 4일 들어갈 수 있어요.", tip: "4일 = 四日(よっか). 週に = 주에." },
          accept: ["四日", "よっか", "4日", "よんにち", "週に", "入れます", "はいれます"],
          corrections: [{ wrong: "週四日", right: "週に四日入れます", why: "'주에'는 週に. 기간·시점에 に를 붙여요." }]
        },
        {
          id: "ja-wh-t3", tutor: { text: "日本語は大丈夫ですか。接客もありますよ。", kana: "にほんごは だいじょうぶですか。せっきゃくも ありますよ。", romaji: "nihongo wa daijoubu desu ka. sekkyaku mo arimasu yo.", ko: "일본어는 괜찮으세요? 손님 응대도 있어요." },
          promptKo: "손님 응대 표현으로 '알겠습니다. 잠시만 기다려 주세요.'를 말해 보세요.",
          model: { text: "かしこまりました。少々お待ちください。", kana: "かしこまりました。しょうしょう おまちください。", romaji: "kashikomarimashita. shoushou omachi kudasai.", ko: "알겠습니다. 잠시만 기다려 주세요.", tip: "손님 응대는 わかりました 대신 かしこまりました, 待って 대신 お待ちください." },
          accept: ["かしこまりました", "しょうしょう", "少々", "お待ち", "おまち", "まちください"],
          corrections: [{ wrong: "わかりました。待ってください", right: "かしこまりました。少々お待ちください", why: "손님 응대는 かしこまりました + 少々お待ちください가 정석이에요." }]
        },
        {
          id: "ja-wh-t4", tutor: { text: "そんなに上手なら安心ですね。家から店までは？", kana: "そんなに じょうずなら あんしんですね。いえから みせまでは？", romaji: "sonna ni jouzu nara anshin desu ne. ie kara mise made wa?", ko: "그렇게 잘하시면 안심이네요. 집에서 가게까지는요?" },
          promptKo: "'역에서 도보 5분이에요'라고 말해 보세요.",
          model: { text: "駅から徒歩五分です。", kana: "えきから とほ ごふん です。", romaji: "eki kara toho gofun desu.", ko: "역에서 도보 5분이에요.", tip: "徒歩(とほ)=도보, 五分(ごふん)=5분. 〜から = ~에서." },
          accept: ["徒歩", "とほ", "toho", "五分", "ごふん", "駅から", "えきから"],
          corrections: [{ wrong: "駅から歩く五分", right: "駅から徒歩五分です", why: "'도보'는 徒歩(とほ). 歩く는 동사형이라 여기선 안 써요." }]
        },
        {
          id: "ja-wh-t5", tutor: { text: "ありがとうございました。結果は三日以内にご連絡します。", kana: "ありがとうございました。けっかは みっか いないに ごれんらくします。", romaji: "arigatou gozaimashita. kekka wa mikka inai ni gorenraku shimasu.", ko: "감사합니다. 결과는 3일 이내에 연락드리겠습니다." },
          promptKo: "'감사합니다. 잘 부탁드립니다.'라고 인사해 보세요.",
          model: { text: "ありがとうございます。よろしくお願いします。", kana: "ありがとうございます。よろしく おねがいします。", romaji: "arigatou gozaimasu. yoroshiku onegaishimasu.", ko: "감사합니다. 잘 부탁드립니다.", tip: "면접 마무리는 ます를 붙인 ありがとうございます + よろしくお願いします." },
          accept: ["ありがとう", "arigatou", "よろしく"],
          corrections: [{ wrong: "ありがとう。よろしく", right: "ありがとうございます。よろしくお願いします", why: "면접 자리에서는 ます를 붙인 정중한 인사로." }]
        }
      ]
    },
    {
      id: "ja-daily", lang: "ja", emoji: "🌸", title: "일상 회화 일본어", en: "Everyday Conversation",
      sub: "아침 인사·주말 수다·약속·취미 이야기", level: "입문~초급", tint: "green", minutes: 8,
      expressions: [
        { id: "ja-daily-e1", text: "おはようございます。今日もいい天気ですね。", kana: "おはようございます。きょうも いい てんきですね。", romaji: "ohayou gozaimasu. kyou mo ii tenki desu ne.", ko: "안녕하세요(아침). 오늘도 날씨 좋네요.", tip: "〜ですね = '~네요'로 상대에게 공감 건네기" },
        { id: "ja-daily-e2", text: "週末は何をしていましたか。", kana: "しゅうまつは なにを していましたか。", romaji: "shuumatsu wa nani o shite imashita ka.", ko: "주말에 뭐 하고 지냈어요?", tip: "주말 안부는 週末は何をしていましたか" },
        { id: "ja-daily-e3", text: "映画を見に行きませんか。", kana: "えいがを みに いきませんか。", romaji: "eiga o mi ni ikimasen ka.", ko: "영화 보러 가지 않을래요?", tip: "〜ませんか = 부드러운 권유" },
        { id: "ja-daily-e4", text: "コーヒーより紅茶のほうが好きです。", kana: "コーヒーより こうちゃの ほうが すきです。", romaji: "koohii yori koucha no hou ga suki desu.", ko: "커피보다 홍차가 더 좋아요.", tip: "AよりBのほうが好き = A보다 B가 더 좋아" },
        { id: "ja-daily-e5", text: "最近、日本語の勉強が楽しいです。", kana: "さいきん、にほんごの べんきょうが たのしいです。", romaji: "saikin, nihongo no benkyou ga tanoshii desu.", ko: "요즘 일본어 공부가 재미있어요.", tip: "最近(さいきん)=요즘, 楽しい(たのしい)=즐겁다·재미있다" },
        { id: "ja-daily-e6", text: "また今度、一緒に行きましょう。", kana: "また こんど、いっしょに いきましょう。", romaji: "mata kondo, issho ni ikimashou.", ko: "다음에 같이 가요.", tip: "또 만나기로 약속할 때 마무리 표현" }
      ],
      scenario: [
        {
          id: "ja-daily-t1", tutor: { text: "おはよう！今日もいい天気だね。週末は何をしていたの？", kana: "おはよう！きょうも いい てんきだね。しゅうまつは なにを していたの？", romaji: "ohayou! kyou mo ii tenki da ne. shuumatsu wa nani o shite ita no?", ko: "좋은 아침! 오늘도 날씨 좋네. 주말에 뭐 하고 있었어?" },
          promptKo: "'영화 보러 갔어요'라고 답해 보세요.",
          model: { text: "映画を見に行きました。", kana: "えいがを みに いきました。", romaji: "eiga o mi ni ikimashita.", ko: "영화 보러 갔어요.", tip: "見に行きました = 보러 갔어요. に를 넣으면 '~하러 가다'가 돼요." },
          accept: ["映画", "えいが", "eiga", "みに", "見に行"],
          corrections: [{ wrong: "映画を見ました", right: "映画を見に行きました", why: "'보러 갔어요'는 見に行きました. に를 넣으면 '보러 가다'가 돼요." }]
        },
        {
          id: "ja-daily-t2", tutor: { text: "へえ、何の映画？", kana: "へえ、なんの えいが？", romaji: "hee, nan no eiga?", ko: "오, 무슨 영화?" },
          promptKo: "'일본 영화가 아주 재미있었어요'라고 말해 보세요.",
          model: { text: "日本の映画はとても面白かったです。", kana: "にほんの えいがは とても おもしろかったです。", romaji: "nihon no eiga wa totemo omoshirokatta desu.", ko: "일본 영화가 아주 재미있었어요.", tip: "面白かった = 재미있었다 (과거형). とても = 아주." },
          accept: ["日本", "にほん", "映画", "面白", "おもしろ"],
          corrections: [{ wrong: "日本の映画はとても面白いです", right: "日本の映画はとても面白かったです", why: "이미 본 영화니까 과거형 面白かったです." }]
        },
        {
          id: "ja-daily-t3", tutor: { text: "いいね！私はコーヒーより紅茶のほうが好きなんだ。", kana: "いいね！わたしは コーヒーより こうちゃの ほうが すきなんだ。", romaji: "ii ne! watashi wa koohii yori koucha no hou ga suki nanda.", ko: "좋네! 나는 커피보다 홍차가 더 좋아." },
          promptKo: "'나도 홍차가 더 좋아요'라고 말해 보세요.",
          model: { text: "私も紅茶のほうが好きです。", kana: "わたしも こうちゃの ほうが すきです。", romaji: "watashi mo koucha no hou ga suki desu.", ko: "나도 홍차가 더 좋아요.", tip: "私も = 나도. のほうが好き = 더 좋아." },
          accept: ["紅茶", "こうちゃ", "koucha", "すき", "好き", "私も"],
          corrections: [{ wrong: "私も紅茶が好き", right: "私も紅茶のほうが好きです", why: "'A보다 B가 더'는 Bのほうが好き. 私も에는 です를 붙여요." }]
        },
        {
          id: "ja-daily-t4", tutor: { text: "今度一緒に行きませんか。", kana: "こんど いっしょに いきませんか。", romaji: "kondo issho ni ikimasen ka.", ko: "다음에 같이 가지 않을래?" },
          promptKo: "'네, 꼭 같이 가요'라고 수락해 보세요.",
          model: { text: "はい、ぜひ一緒に行きましょう。", kana: "はい、ぜひ いっしょに いきましょう。", romaji: "hai, zehi issho ni ikimashou.", ko: "네, 꼭 같이 가요.", tip: "ぜひ = 꼭·기꺼이. 권유에 답할 때 一緒に行きましょう." },
          accept: ["一緒", "いっしょ", "issho", "行きましょう", "いきましょう", "ぜひ"],
          corrections: [{ wrong: "はい、行ってもいい", right: "はい、ぜひ一緒に行きましょう", why: "권유를 수락할 땐 ぜひ一緒に行きましょう가 자연스러워요." }]
        },
        {
          id: "ja-daily-t5", tutor: { text: "じゃあ、また連絡するね！", kana: "じゃあ、また れんらくするね！", romaji: "jaa, mata renraku suru ne!", ko: "그럼 다음에 또 연락할게!" },
          promptKo: "'다음에 또 연락해. 그럼 안녕!'이라고 인사해 보세요.",
          model: { text: "また今度、連絡してください。じゃあね！", kana: "また こんど、れんらくしてください。じゃあね！", romaji: "mata kondo, renraku shite kudasai. jaa ne!", ko: "다음에 또 연락해. 그럼 안녕!", tip: "친구 사이엔 さようなら보다 じゃあね·またね가 편해요." },
          accept: ["また", "連絡", "れんらく", "じゃあ", "今度"],
          corrections: [{ wrong: "さようなら、また今度", right: "また今度、連絡してください。じゃあね！", why: "친구 사이엔 さようなら보다 じゃあね·またね가 편해요." }]
        }
      ]
    },
    {
      id: "ja-business", lang: "ja", emoji: "🏢", title: "비즈니스 경어(敬語)", en: "Business Keigo",
      sub: "명함·첫 인사·이메일·전화·완곡한 거절까지", level: "중급~고급", tint: "purple", minutes: 8,
      expressions: [
        { id: "ja-biz-e1", text: "初めまして、株式会社キングのイ・スンウと申します。", kana: "はじめまして、かぶしきがいしゃキングの イ・スンウと もうします。", romaji: "hajimemashite, kabushikigaisha Kingu no I Seungu to moushimasu.", ko: "처음 뵙겠습니다, 주식회사 킹의 이승우라고 합니다.", tip: "〜と申します = '~라고 합니다' (자기소개 격식)" },
        { id: "ja-biz-e2", text: "お世話になっております。", kana: "おせわに なって おります。", romaji: "osewa ni natte orimasu.", ko: "항상 신세 지고 있습니다.", tip: "업무 이메일·전화 첫인사 고정 멘트" },
        { id: "ja-biz-e3", text: "恐れ入りますが、ご確認をお願いできますか。", kana: "おそれいりますが、ごかくにんを おねがいできますか。", romaji: "osoreirimasu ga, gokakunin o onegai dekimasu ka.", ko: "송구하지만, 확인 부탁드릴 수 있을까요?", tip: "恐れ入りますが = '송구하지만' 정중한 부탁의 도입부" },
        { id: "ja-biz-e4", text: "資料を送らせていただきます。", kana: "しりょうを おくらせて いただきます。", romaji: "shiryou o okurasete itadakimasu.", ko: "자료를 보내 드리겠습니다.", tip: "〜させていただきます = 겸손하게 '~하겠습니다'" },
        { id: "ja-biz-e5", text: "申し訳ありませんが、別の日でお願いできますか。", kana: "もうしわけ ありませんが、べつの ひで おねがいできますか。", romaji: "moushiwake arimasen ga, betsu no hi de onegai dekimasu ka.", ko: "죄송하지만, 다른 날짜로 부탁드릴 수 있을까요?", tip: "거절·일정 변경 시 완곡한 표현" },
        { id: "ja-biz-e6", text: "ご検討のほど、よろしくお願いいたします。", kana: "ごけんとうの ほど、よろしく おねがいいたします。", romaji: "gokentou no hodo, yoroshiku onegai itashimasu.", ko: "검토해 주시길 부탁드립니다.", tip: "이메일 마무리 격식 표현" }
      ],
      scenario: [
        {
          id: "ja-biz-t1", tutor: { text: "お電話ありがとうございます。株式会社さくら商事の田中です。", kana: "おでんわ ありがとうございます。かぶしきがいしゃ さくらしょうじの たなかです。", romaji: "odenwa arigatou gozaimasu. kabushikigaisha Sakura Shouji no Tanaka desu.", ko: "전화 주셔서 감사합니다. 사쿠라상사의 다나카입니다." },
          promptKo: "업무 전화 첫인사로 '항상 신세 지고 있습니다. 킹의 이라고 합니다.'를 말해 보세요.",
          model: { text: "お世話になっております。キングのイと申します。", kana: "おせわに なって おります。キングの イと もうします。", romaji: "osewa ni natte orimasu. Kingu no I to moushimasu.", ko: "항상 신세 지고 있습니다. 킹의 이라고 합니다.", tip: "お世話になっております + 〜と申します = 업무 첫 통화 세트." },
          accept: ["お世話", "おせわ", "osewa", "もうします", "申します", "イと"],
          corrections: [{ wrong: "お世話になりました", right: "お世話になっております", why: "지금도 계속 신세 지고 있으니 お世話になっております가 업무 첫인사." }]
        },
        {
          id: "ja-biz-t2", tutor: { text: "イ様ですね。本日はどのようなご用件でしょうか。", kana: "イさまですね。ほんじつは どのような ごようけんでしょうか。", romaji: "I-sama desu ne. honjitsu wa dono you na goyouken deshou ka.", ko: "이 고객님 맞으시죠? 오늘은 어떤 용건이신가요?" },
          promptKo: "'자료를 보내 드리겠습니다'라고 말해 보세요.",
          model: { text: "資料を送らせていただきます。", kana: "しりょうを おくらせて いただきます。", romaji: "shiryou o okurasete itadakimasu.", ko: "자료를 보내 드리겠습니다.", tip: "거래처엔 送ります보다 送らせていただきます로 한 단계 더 겸손하게." },
          accept: ["資料", "しりょう", "shiryou", "送らせて", "おくらせて", "送ります"],
          corrections: [{ wrong: "資料を送ります", right: "資料を送らせていただきます", why: "거래처엔 させていただきます로 한 단계 더 겸손하게." }]
        },
        {
          id: "ja-biz-t3", tutor: { text: "ありがとうございます。確認後にご連絡いたします。", kana: "ありがとうございます。かくにんごに ごれんらくいたします。", romaji: "arigatou gozaimasu. kakunin go ni gorenraku itashimasu.", ko: "감사합니다. 확인 후 연락드리겠습니다." },
          promptKo: "'송구하지만, 확인 부탁드릴 수 있을까요?'라고 정중히 말해 보세요.",
          model: { text: "恐れ入りますが、ご確認をお願いできますか。", kana: "おそれいりますが、ごかくにんを おねがいできますか。", romaji: "osoreirimasu ga, gokakunin o onegai dekimasu ka.", ko: "송구하지만, 확인 부탁드릴 수 있을까요?", tip: "恐れ入りますが로 시작하면 부탁이 훨씬 부드러워져요." },
          accept: ["恐れ入ります", "おそれいります", "osoreirimasu", "ご確認", "確認", "お願いできますか"],
          corrections: [{ wrong: "確認してください", right: "恐れ入りますが、ご確認をお願いできますか", why: "명령형 してください는 업무에선 딱딱해요. お願いできますか로 부탁해요." }]
        },
        {
          id: "ja-biz-t4", tutor: { text: "かしこまりました。ところで、来週の月曜はいかがですか。", kana: "かしこまりました。ところで、らいしゅうの げつようは いかがですか。", romaji: "kashikomarimashita. tokorode, raishuu no getsuyou wa ikaga desu ka.", ko: "알겠습니다. 그런데 다음 주 월요일은 어떠세요?" },
          promptKo: "그날은 어렵다고, '죄송하지만 다른 날짜로 부탁드릴 수 있을까요?'라고 완곡하게 말해 보세요.",
          model: { text: "申し訳ありませんが、別の日でお願いできますか。", kana: "もうしわけ ありませんが、べつの ひで おねがいできますか。", romaji: "moushiwake arimasen ga, betsu no hi de onegai dekimasu ka.", ko: "죄송하지만, 다른 날짜로 부탁드릴 수 있을까요?", tip: "だめです 대신 申し訳ありませんが로 완곡하게 거절해요." },
          accept: ["申し訳", "もうしわけ", "moushiwake", "別の日", "べつのひ", "他の日", "ほかのひ"],
          corrections: [{ wrong: "月曜日はだめです", right: "申し訳ありませんが、別の日でお願いできますか", why: "だめです는 단정적이에요. 申し訳ありませんが로 완곡하게 거절해요." }]
        },
        {
          id: "ja-biz-t5", tutor: { text: "木曜でしたら大丈夫です。では、よろしくお願いします。", kana: "もくようでしたら だいじょうぶです。では、よろしく おねがいします。", romaji: "mokuyou deshitara daijoubu desu. dewa, yoroshiku onegaishimasu.", ko: "목요일이라면 괜찮습니다. 그럼 잘 부탁드립니다." },
          promptKo: "이메일 마무리처럼 '검토해 주시길 부탁드립니다'라고 말해 보세요.",
          model: { text: "ご検討のほど、よろしくお願いいたします。", kana: "ごけんとうの ほど、よろしく おねがいいたします。", romaji: "gokentou no hodo, yoroshiku onegai itashimasu.", ko: "검토해 주시길 부탁드립니다.", tip: "이메일 마무리는 ご検討のほど、よろしくお願いいたします가 격식." },
          accept: ["ご検討", "けんとう", "kentou", "よろしく", "お願いいたします"],
          corrections: [{ wrong: "検討してください", right: "ご検討のほど、よろしくお願いいたします", why: "이메일 마무리는 ご検討のほど、よろしくお願いいたします가 격식이에요." }]
        }
      ]
    },

    /* ---------------- 🇺🇸 영어 4강좌 ---------------- */
    {
      id: "en-travel", lang: "en", emoji: "✈️", title: "여행 영어", en: "Travel English",
      sub: "공항 체크인·호텔·표 사기·길 찾기", level: "입문~초급", tint: "blue", minutes: 8,
      expressions: [
        { id: "en-travel-e1", text: "Could I get a window seat, please?", ko: "창가 자리로 주시겠어요?", tip: "Could I get ~? = ~ 주시겠어요? 공손한 요청" },
        { id: "en-travel-e2", text: "I'd like to check in.", ko: "체크인하고 싶어요.", tip: "I'd like to + 동사원형 = ~하고 싶어요" },
        { id: "en-travel-e3", text: "How much is a ticket to downtown?", ko: "시내까지 표는 얼마예요?", tip: "How much is ~? = ~는 얼마예요?" },
        { id: "en-travel-e4", text: "Is breakfast included?", ko: "조식이 포함인가요?", tip: "be included = 포함되다" },
        { id: "en-travel-e5", text: "Could you take a picture of us?", ko: "사진 좀 찍어 주시겠어요?", tip: "take a picture of ~ = ~의 사진을 찍다" },
        { id: "en-travel-e6", text: "Where is the nearest subway station?", ko: "가장 가까운 지하철역이 어디예요?", tip: "the nearest ~ = 가장 가까운 ~" }
      ],
      scenario: [
        {
          id: "en-travel-t1", tutor: { text: "Welcome! How can I help you today?", ko: "어서 오세요! 오늘 어떻게 도와드릴까요?" },
          promptKo: "공항 카운터에서 '체크인하고 싶어요'라고 말해 보세요.",
          model: { text: "I'd like to check in.", ko: "체크인하고 싶어요.", tip: "I'd like to + 동사원형 = ~하고 싶어요. want to보다 공손해요." },
          accept: ["check in", "checking in", "check-in"],
          corrections: [{ wrong: "I want check in", right: "I'd like to check in", why: "want 뒤에는 to가 필요하고, I'd like to가 더 공손해요." }]
        },
        {
          id: "en-travel-t2", tutor: { text: "May I see your passport? Would you like a window or an aisle seat?", ko: "여권 볼 수 있을까요? 창가 자리로 하시겠어요, 복도 자리로 하시겠어요?" },
          promptKo: "'창가 자리로 주세요'라고 말해 보세요.",
          model: { text: "A window seat, please.", ko: "창가 자리로 주세요.", tip: "aisle seat(에일 시트) = 복도 자리. 명사 + please만으로 충분해요." },
          accept: ["window"],
          corrections: [{ wrong: "window seat please give", right: "A window seat, please", why: "'~주세요'는 명사 + please만으로 충분해요." }]
        },
        {
          id: "en-travel-t3", tutor: { text: "Here's your boarding pass. Do you have any bags to check?", ko: "탑승권 여기 있습니다. 부칠 짐이 있으세요?" },
          promptKo: "'네, 부칠 가방이 하나 있어요'라고 말해 보세요.",
          model: { text: "Yes, I have one bag to check.", ko: "네, 부칠 가방이 하나 있어요.", tip: "부칠 짐 = bag to check / checked bag." },
          accept: ["bag to check", "check this bag", "one bag", "a bag", "1 bag", "check a bag", "check my bag", "checked bag"],
          corrections: [{ wrong: "I have one bag", right: "Yes, I have one bag to check", why: "'부칠 가방'은 bag to check. 짐이 있는지만 말하면 부칠지 애매해요." }]
        },
        {
          id: "en-travel-t4", tutor: { text: "Your gate is B12. Anything else?", ko: "탑승구는 B12입니다. 더 필요한 것 있으세요?" },
          promptKo: "'가장 가까운 지하철역이 어디예요?'라고 물어보세요.",
          model: { text: "Where is the nearest subway station?", ko: "가장 가까운 지하철역이 어디예요?", tip: "the nearest = 가장 가까운. Where is the ~?로 길을 물어요." },
          accept: ["subway", "nearest station", "metro", "subway station", "train station"],
          corrections: [{ wrong: "Where is subway?", right: "Where is the nearest subway station?", why: "the를 붙이고 nearest(가장 가까운)를 넣으면 자연스러워요." }]
        },
        {
          id: "en-travel-t5", tutor: { text: "It's right outside the arrivals hall. Have a nice trip!", ko: "도착 홀 바로 밖이에요. 즐거운 여행 되세요!" },
          promptKo: "'정말 감사합니다'라고 인사해 보세요.",
          model: { text: "Thank you very much.", ko: "정말 감사합니다.", tip: "공항·호텔에선 Thank you very much가 무난해요." },
          accept: ["thank"],
          corrections: [{ wrong: "Thanks you", right: "Thank you very much", why: "Thanks에는 you를 붙이지 않아요. Thank you very much." }]
        }
      ]
    },
    {
      id: "en-business", lang: "en", emoji: "💼", title: "비즈니스 영어", en: "Business English",
      sub: "통화 일정·이메일 후속·견적·마감 확인", level: "중급", tint: "purple", minutes: 8,
      expressions: [
        { id: "en-biz-e1", text: "Could we schedule a call next week?", ko: "다음 주에 통화 일정을 잡을 수 있을까요?", tip: "schedule a call = 통화 일정을 잡다" },
        { id: "en-biz-e2", text: "I'd like to follow up on my last email.", ko: "지난 이메일에 대해 다시 여쭙고 싶습니다.", tip: "follow up on ~ = ~에 대해 후속 연락하다" },
        { id: "en-biz-e3", text: "Let me walk you through the numbers.", ko: "숫자를 하나씩 설명드리겠습니다.", tip: "walk someone through = 차근차근 설명하다" },
        { id: "en-biz-e4", text: "Just to confirm, the deadline is Friday.", ko: "확인차 말씀드리면, 마감은 금요일입니다.", tip: "Just to confirm = 확인차 말씀드리면" },
        { id: "en-biz-e5", text: "Could you share the updated quote by then?", ko: "그때까지 수정된 견적서를 공유해 주실 수 있나요?", tip: "by then = 그때까지 (늦어도)" },
        { id: "en-biz-e6", text: "Thank you for your patience.", ko: "기다려 주셔서 감사합니다.", tip: "이메일·통화 마무리 정중 표현" }
      ],
      scenario: [
        {
          id: "en-biz-t1", tutor: { text: "Thanks for joining the call. What's on your mind?", ko: "통화에 함께해 주셔서 감사합니다. 무슨 얘기부터 할까요?" },
          promptKo: "'지난 이메일에 대해 다시 여쭙고 싶습니다'라고 말해 보세요.",
          model: { text: "I'd like to follow up on my last email.", ko: "지난 이메일에 대해 다시 여쭙고 싶습니다.", tip: "follow up on ~ = ~에 대해 후속 연락하다." },
          accept: ["follow up", "last email"],
          corrections: [{ wrong: "I want follow up last email", right: "I'd like to follow up on my last email", why: "follow up on ~처럼 on을 붙이고, I'd like to로 공손하게." }]
        },
        {
          id: "en-biz-t2", tutor: { text: "Sure, we reviewed the quote. What would you like to confirm?", ko: "네, 견적서 검토했어요. 무엇을 확인하고 싶으세요?" },
          promptKo: "'확인차 말씀드리면, 마감은 금요일 맞죠?'라고 확인해 보세요.",
          model: { text: "Just to confirm, the deadline is Friday, right?", ko: "확인차 말씀드리면, 마감은 금요일 맞죠?", tip: "Just to confirm, ~ right? = 확인차 말씀드리면 ~ 맞죠?" },
          accept: ["deadline", "friday", "just to confirm"],
          corrections: [{ wrong: "Deadline is Friday?", right: "Just to confirm, the deadline is Friday, right?", why: "확인 질문은 Just to confirm, ~으로 시작하면 부드러워요." }]
        },
        {
          id: "en-biz-t3", tutor: { text: "Yes, Friday. Can we expect the updated quote by then?", ko: "네, 금요일이요. 그때까지 수정된 견적서를 받을 수 있을까요?" },
          promptKo: "'네, 금요일까지 수정된 견적서를 보내겠습니다'라고 말해 보세요.",
          model: { text: "Sure, I'll send the updated quote by Friday.", ko: "네, 금요일까지 수정된 견적서를 보내겠습니다.", tip: "by Friday = 금요일까지(늦어도). 미래는 I'll send." },
          accept: ["updated quote", "quote by", "send the quote", "send updated quote", "send the updated quote"],
          corrections: [{ wrong: "I send quote Friday", right: "I'll send the updated quote by Friday", why: "기한은 by Friday. 미래는 I'll send." }]
        },
        {
          id: "en-biz-t4", tutor: { text: "Perfect. Should we also schedule a call next week?", ko: "완벽해요. 다음 주에 통화 일정도 잡을까요?" },
          promptKo: "'좋아요, 다음 주 화요일에 통화 일정을 잡을 수 있을까요?'라고 제안해 보세요.",
          model: { text: "Great, could we schedule a call next Tuesday?", ko: "좋아요, 다음 주 화요일에 통화 일정을 잡을 수 있을까요?", tip: "Could we schedule a call ~? = 통화 일정을 잡을 수 있을까요?" },
          accept: ["schedule a call", "call next week", "next tuesday", "schedule call"],
          corrections: [{ wrong: "Let's call next week schedule", right: "Could we schedule a call next Tuesday?", why: "'통화 일정을 잡다'는 schedule a call." }]
        },
        {
          id: "en-biz-t5", tutor: { text: "Tuesday works. Thanks for your time.", ko: "화요일 괜찮습니다. 시간 내 주셔서 감사합니다." },
          promptKo: "'기다려 주셔서 감사합니다. 조만간 또 연락드릴게요'라고 마무리해 보세요.",
          model: { text: "Thank you for your patience. Talk soon.", ko: "기다려 주셔서 감사합니다. 조만간 연락드릴게요.", tip: "'기다려 주셔서 감사합니다'는 Thank you for your patience." },
          accept: ["patience", "thank"],
          corrections: [{ wrong: "Thank you for wait", right: "Thank you for your patience", why: "'기다려 주셔서 감사합니다'는 Thank you for your patience." }]
        }
      ]
    },
    {
      id: "en-daily", lang: "en", emoji: "☕", title: "일상·카페 영어", en: "Everyday & Cafe English",
      sub: "주문·쇼핑·산책·친구와 수다 떨기", level: "입문~초급", tint: "green", minutes: 8,
      expressions: [
        { id: "en-daily-e1", text: "Can I get an iced latte to go?", ko: "아이스 라떼 테이크아웃으로 주시겠어요?", tip: "to go = 포장해서 (미국식)" },
        { id: "en-daily-e2", text: "I'm just looking, thanks.", ko: "그냥 구경하는 거예요, 고마워요.", tip: "매장에서 살짝 보고 있을 때" },
        { id: "en-daily-e3", text: "Sorry, could you say that again?", ko: "죄송해요, 다시 말씀해 주실 수 있나요?", tip: "못 들었을 때의 만능 표현" },
        { id: "en-daily-e4", text: "I'm thinking of going for a walk.", ko: "산책하러 갈까 생각 중이에요.", tip: "be thinking of ~ing = ~할까 생각 중" },
        { id: "en-daily-e5", text: "That sounds like a great idea.", ko: "그거 좋은 생각이네요.", tip: "상대 제안에 동의할 때" },
        { id: "en-daily-e6", text: "It was nice catching up with you.", ko: "이야기 나눠서 좋았어요.", tip: "오랜만에 만난 사람과 헤어질 때" }
      ],
      scenario: [
        {
          id: "en-daily-t1", tutor: { text: "Hi, what can I get for you?", ko: "안녕하세요, 뭐 드려요?" },
          promptKo: "'아이스 라떼 테이크아웃으로 주시겠어요?'라고 주문해 보세요.",
          model: { text: "Can I get an iced latte to go?", ko: "아이스 라떼 테이크아웃으로 주시겠어요?", tip: "테이크아웃은 to go. Can I get ~?으로 주문해요." },
          accept: ["iced latte", "latte to go", "to go"],
          corrections: [{ wrong: "I want iced latte take out", right: "Can I get an iced latte to go?", why: "테이크아웃은 to go. Can I get ~?으로 주문해요." }]
        },
        {
          id: "en-daily-t2", tutor: { text: "Sure, what size?", ko: "네, 사이즈는요?" },
          promptKo: "'큰 사이즈로 주세요'라고 말해 보세요.",
          model: { text: "A large one, please.", ko: "큰 사이즈로 주세요.", tip: "one = 앞에 말한 라떼를 가리켜요. 사이즈는 large." },
          accept: ["large"],
          corrections: [{ wrong: "I want big size", right: "A large one, please", why: "카페 사이즈는 large. one은 앞에 말한 라떼를 가리켜요." }]
        },
        {
          id: "en-daily-t3", tutor: { text: "That's five dollars. Anything else?", ko: "5달러입니다. 더 필요한 거 있으세요?" },
          promptKo: "잘 안 들렸다며 '죄송해요, 다시 말씀해 주실 수 있나요?'라고 말해 보세요.",
          model: { text: "Sorry, could you say that again?", ko: "죄송해요, 다시 말씀해 주실 수 있나요?", tip: "못 들었을 땐 What?보다 이 표현이 정중해요." },
          accept: ["say that again", "repeat", "pardon", "again"],
          corrections: [{ wrong: "What?", right: "Sorry, could you say that again?", why: "못 들었을 땐 What?보다 Sorry, could you say that again?이 정중해요." }]
        },
        {
          id: "en-daily-t4", tutor: { text: "Oh, sure — that's four fifty.", ko: "아, 네 — 4달러 50센트입니다." },
          promptKo: "'그럼 그걸로 할게요'라고 말해 보세요.",
          model: { text: "That's fine, I'll take it.", ko: "좋아요, 그걸로 할게요.", tip: "'그걸로 할게요'는 I'll take it." },
          accept: ["take it", "that's fine", "okay", "i'll take"],
          corrections: [{ wrong: "Yes, give me", right: "That's fine, I'll take it", why: "'그걸로 할게요'는 I'll take it." }]
        },
        {
          id: "en-daily-t5", tutor: { text: "Great, here's your latte. Enjoy!", ko: "네, 라떼 나왔습니다. 맛있게 드세요!" },
          promptKo: "'정말 고마워요! 좋은 하루 보내세요!'라고 인사하며 마무리해 보세요.",
          model: { text: "Thanks a lot! Have a good one.", ko: "정말 고마워요! 좋은 하루 보내세요!", tip: "Have a good one = 좋은 하루 보내! 친근한 마무리 인사." },
          accept: ["thank", "have a good one"],
          corrections: [{ wrong: "Thank you. Good bye", right: "Thanks a lot! Have a good one.", why: "카페에서 친근하게 마무리하는 인사예요." }]
        }
      ]
    },
    {
      id: "en-news", lang: "en", emoji: "📰", title: "시사·토론 영어", en: "News & Debate English",
      sub: "뉴스 이슈로 내 의견 말하기·정중한 반대", level: "중급~고급", tint: "rose", minutes: 8,
      expressions: [
        { id: "en-news-e1", text: "I read an article about that recently.", ko: "최근에 그것에 관한 기사를 읽었어요.", tip: "an article about ~ = ~에 관한 기사" },
        { id: "en-news-e2", text: "The main issue is the rising cost of living.", ko: "핵심 문제는 물가 상승이에요.", tip: "the rising cost of living = 물가 상승" },
        { id: "en-news-e3", text: "On the one hand, it helps the economy.", ko: "한편으로는 경제에 도움이 돼요.", tip: "On the one hand ~ on the other hand" },
        { id: "en-news-e4", text: "I think the government should step in.", ko: "정부가 나서야 한다고 생각해요.", tip: "step in = 개입하다·나서다" },
        { id: "en-news-e5", text: "It's a matter of priorities.", ko: "우선순위의 문제죠.", tip: "a matter of ~ = ~의 문제" },
        { id: "en-news-e6", text: "I'm not entirely convinced, to be honest.", ko: "솔직히 완전히 납득이 가진 않네요.", tip: "정중한 반대 의견 표현" }
      ],
      scenario: [
        {
          id: "en-news-t1", tutor: { text: "Did you see the news about the new subway line?", ko: "새 지하철 노선 뉴스 봤어요?" },
          promptKo: "'최근에 그것에 관한 기사를 읽었어요'라고 말해 보세요.",
          model: { text: "Yes, I read an article about that recently.", ko: "네, 최근에 그것에 관한 기사를 읽었어요.", tip: "article 앞엔 an, '~에 관한'은 about." },
          accept: ["read an article", "article about", "read about"],
          corrections: [{ wrong: "I read article", right: "I read an article about that recently", why: "article 앞엔 an, '~에 관한'은 about." }]
        },
        {
          id: "en-news-t2", tutor: { text: "What do you think is the main issue?", ko: "핵심 문제가 뭐라고 생각해요?" },
          promptKo: "'핵심 문제는 물가 상승이라고 생각해요'라고 말해 보세요.",
          model: { text: "I think the main issue is the rising cost of living.", ko: "핵심 문제는 물가 상승이라고 생각해요.", tip: "물가 상승 = the rising cost of living. 이슈 = main issue." },
          accept: ["cost of living", "rising cost", "prices"],
          corrections: [{ wrong: "The big problem is money", right: "The main issue is the rising cost of living", why: "'물가 상승'은 the rising cost of living. 이슈는 main issue." }]
        },
        {
          id: "en-news-t3", tutor: { text: "Some say it will help the economy.", ko: "어떤 사람들은 경제에 도움이 될 거라고 해요." },
          promptKo: "'한편으로는 경제에 도움이 돼요'라고 말해 보세요.",
          model: { text: "On the one hand, it helps the economy.", ko: "한편으로는 경제에 도움이 돼요.", tip: "'한편으로는'은 On the one hand. 반대편은 On the other hand." },
          accept: ["on the one hand", "helps the economy"],
          corrections: [{ wrong: "One side is help economy", right: "On the one hand, it helps the economy", why: "'한편으로는'은 On the one hand." }]
        },
        {
          id: "en-news-t4", tutor: { text: "But others worry about taxes. What should the government do?", ko: "그런데 다른 사람들은 세금을 걱정해요. 정부는 뭘 해야 할까요?" },
          promptKo: "'정부가 나서야 한다고 생각해요'라고 말해 보세요.",
          model: { text: "I think the government should step in.", ko: "정부가 나서야 한다고 생각해요.", tip: "step in = 나서다·개입하다. 의견은 I think ~ should로." },
          accept: ["government", "step in", "should"],
          corrections: [{ wrong: "Government must go in", right: "I think the government should step in", why: "'나서다'는 step in. 의견은 I think ~ should로." }]
        },
        {
          id: "en-news-t5", tutor: { text: "Interesting. Are you optimistic overall?", ko: "흥미롭네요. 전반적으로 낙관적이에요?" },
          promptKo: "'솔직히 완전히 납득이 가진 않네요'라고 말해 보세요.",
          model: { text: "I'm not entirely convinced, to be honest.", ko: "솔직히 완전히 납득이 가진 않네요.", tip: "정중한 반대는 I'm not entirely convinced, to be honest." },
          accept: ["not entirely convinced", "not convinced", "not sure", "not really"],
          corrections: [{ wrong: "I don't believe", right: "I'm not entirely convinced, to be honest", why: "정중한 반대는 I'm not entirely convinced." }]
        }
      ]
    }
  ];

  function coursesOf(lang) {
    return COURSES.filter(function (c) { return c.lang === lang; });
  }
  function courseById(id) {
    for (var i = 0; i < COURSES.length; i++) if (COURSES[i].id === id) return COURSES[i];
    return null;
  }
  function defaultCourseId(lang) {
    var list = coursesOf(lang);
    return list.length ? list[0].id : COURSES[0].id;
  }
  function localeOf(lang) { return lang === "ja" ? "ja-JP" : "en-US"; }

  /* ============================================================
   * 1) 8분 정석 예습 / ⚡ 1분 요약 예습 — 게이지
   * ============================================================ */
  var PREP_MODE_8 = "8", PREP_MODE_1 = "1";

  function prepTasks(course, mode) {
    var tasks = [];
    var ex = course.expressions || [];
    if (mode === PREP_MODE_1) {
      // 1분 요약: 핵심 3표현을 듣고 따라 말하기 한 번에
      for (var i = 0; i < Math.min(3, ex.length); i++) {
        tasks.push({ key: "l:" + ex[i].id, exprId: ex[i].id, idx: i, kind: "quick" });
      }
      return tasks;
    }
    // 8분 정석: 표현마다 듣기 → 따라 말하기 → 뜻 확인
    for (var j = 0; j < ex.length; j++) {
      tasks.push({ key: "l:" + ex[j].id, exprId: ex[j].id, idx: j, kind: "listen" });
      tasks.push({ key: "s:" + ex[j].id, exprId: ex[j].id, idx: j, kind: "say" });
      tasks.push({ key: "q:" + ex[j].id, exprId: ex[j].id, idx: j, kind: "quiz" });
    }
    return tasks;
  }

  function prepProgress(course, mode, doneMap) {
    var tasks = prepTasks(course, mode);
    var done = 0;
    tasks.forEach(function (t) { if (doneMap && doneMap[t.key]) done += 1; });
    var total = tasks.length;
    var pct = total ? Math.round((done / total) * 100) : 0;
    return { done: done, total: total, pct: pct, complete: total > 0 && done >= total };
  }

  function prepQuizOptions(course, idx) {
    var ex = course.expressions;
    var e = ex[idx];
    var others = [];
    for (var k = 1; k < ex.length && others.length < 3; k++) {
      var o = ex[(idx + k) % ex.length];
      if (o.id !== e.id) others.push(o.ko);
    }
    var pos = idx % 4;
    var opts = [];
    var oi = 0;
    for (var p = 0; p < 4; p++) {
      if (p === pos) opts.push(e.ko);
      else { opts.push(others[oi]); oi += 1; }
    }
    return { options: opts, answer: pos, correct: e.ko };
  }

  /* ============================================================
   * 2) 한국어 가능 튜터 + 실시간 화이트보드 교정 — 답변 채점
   * ============================================================ */
  function isHangul(s) {
    return /[\uac00-\ud7a3\u1100-\u11ff\u3130-\u318f]/.test(String(s || ""));
  }

  function normalize(s, lang) {
    var t = String(s === null || typeof s === "undefined" ? "" : s).toLowerCase();
    t = t.replace(/[\s\u3000]+/g, "");
    t = t.replace(/[。、．，.,!?！？「」『』"'“”‘’~〜\-–—:;()（）]/g, "");
    if (lang === "ja") {
      t = t.replace(/[\u30a1-\u30f6]/g, function (ch) {
        return String.fromCharCode(ch.charCodeAt(0) - 0x60);
      });
    }
    return t;
  }

  function reactionFor(lang, kind) {
    if (kind === "ok") {
      return lang === "ja"
        ? { text: "すごい！そのまま通じますよ。", ko: "대단해요! 그대로 통해요." }
        : { text: "Nice! That sounds really natural.", ko: "좋아요! 아주 자연스러워요." };
    }
    if (kind === "ko") {
      return lang === "ja"
        ? { text: "韓国語でも大丈夫！日本語ならこう言います。", ko: "한국어로 말해도 OK! 일본어로는 이렇게 말해요." }
        : { text: "Korean is fine! In English, say it like this.", ko: "한국어로 말해도 OK! 영어로는 이렇게 말해요." };
    }
    return lang === "ja"
      ? { text: "惜しい！ホワイトボードを見てみて。", ko: "아까워요! 화이트보드를 확인해 봐요." }
      : { text: "Close! Check the whiteboard.", ko: "거의 맞았어요! 화이트보드를 확인해 봐요." };
  }

  /**
   * 답변 채점 — kind: "ok"(현지어로 자연스러움) | "fixed"(현지어지만 교정) | "ko"(한국어 → 현지어 변환)
   */
  function evaluateReply(course, turn, raw) {
    var input = String(raw === null || typeof raw === "undefined" ? "" : raw).replace(/\s+/g, " ").trim();
    var lang = course.lang;
    var model = turn.model;
    var res = {
      ok: false, kind: "fixed", my: input,
      model: model.text, read: model.kana || "", romaji: model.romaji || "",
      ko: model.ko, tip: model.tip, correction: null, reaction: null
    };
    if (!input) { res.reaction = reactionFor(lang, "fixed"); return res; }
    if (isHangul(input)) {
      res.kind = "ko"; res.ok = false;
      res.tip = "한국어 그대로도 OK! " + model.tip;
      res.reaction = reactionFor(lang, "ko");
      return res;
    }
    var nIn = normalize(input, lang);
    // ① 자주 하는 실수(교정 패턴)를 먼저 확인 — 입력 전체가 그 실수일 때만
    var corr = turn.corrections || [];
    for (var c = 0; c < corr.length; c++) {
      var nw = normalize(corr[c].wrong, lang);
      if (nw && (nIn === nw || (nIn.indexOf(nw) === 0 && nIn.length - nw.length <= 3))) {
        res.kind = "fixed"; res.ok = false; res.correction = corr[c];
        res.reaction = reactionFor(lang, "fixed");
        return res;
      }
    }
    // ② 현지어로 자연스러운 표현인지 확인
    var acc = turn.accept || [];
    for (var a = 0; a < acc.length; a++) {
      var na = normalize(acc[a], lang);
      if (na && nIn.indexOf(na) >= 0) {
        res.ok = true; res.kind = "ok"; res.reaction = reactionFor(lang, "ok");
        return res;
      }
    }
    // ③ 현지어지만 모범 표현과 다름 → 교정 카드
    res.kind = "fixed"; res.ok = false;
    res.correction = { wrong: input, right: model.text, why: model.tip };
    res.reaction = reactionFor(lang, "fixed");
    return res;
  }

  /* ============================================================
   * 3) AI 진단 리포트 · 자막 다시보기 · 맞춤 복습 퀴즈
   * ============================================================ */
  function unitLen(text, lang) {
    var s = String(text || "").trim();
    if (!s) return 0;
    if (lang === "ja") return s.replace(/\s+/g, "").length;
    return s.split(/\s+/).filter(Boolean).length;
  }

  function analyze(session, course) {
    var logs = (session && session.turns) || [];
    var lang = (session && session.lang) || course.lang;
    var total = logs.length;
    var ok = 0, fixed = 0, ko = 0, sumLen = 0, sumRatio = 0;
    logs.forEach(function (t) {
      if (t.kind === "ok") ok += 1;
      else if (t.kind === "ko") ko += 1;
      else fixed += 1;
      var len = unitLen(t.my, lang);
      var mlen = Math.max(1, unitLen(t.model && t.model.text, lang));
      sumLen += Math.min(len, mlen * 1.5);
      sumRatio += clamp(len / mlen, 0.2, 1.3);
    });
    var n = Math.max(1, total);
    var fluency = total ? clamp(Math.round(((ok + fixed * 0.7 + ko * 0.55) / total) * 100), 0, 100) : 0;
    var ideal = lang === "ja" ? 12 : 7;
    var vocab = total ? clamp(Math.round(((sumLen / n) / ideal) * 100), 0, 100) : 0;
    var complexity = total ? clamp(Math.round((sumRatio / n) * 100), 0, 100) : 0;
    var overall = total ? Math.round((fluency + vocab + complexity) / 3) : 0;
    var grade = overall >= 90 ? "현지인급" : overall >= 75 ? "자신감 있는 회화" : overall >= 55 ? "잘 통하는 회화" : "첫걸음 완료";
    var maxOverall = Math.max(ok, fixed, ko) ;
    return {
      turns: total, ok: ok, fixed: fixed, ko: ko,
      fluency: fluency, vocab: vocab, complexity: complexity,
      overall: overall, grade: grade,
      best: maxOverall
    };
  }

  function buildQuiz(session, course) {
    var logs = (session && session.turns) || [];
    var lang = (session && session.lang) || course.lang;
    var pool = logs.filter(function (t) { return t.kind !== "ok"; });
    var sources = pool.length ? pool : logs.slice(0, 3);
    var exprs = course.expressions || [];
    return sources.map(function (t, qi) {
      var correct = t.model.text;
      var others = [];
      if (t.correction && t.correction.wrong && t.correction.wrong !== correct && !isHangul(t.correction.wrong)) {
        others.push(t.correction.wrong);
      }
      if (!pool.length && t.my && t.my !== correct && !isHangul(t.my)) others.push(t.my);
      for (var k = 0; k < exprs.length && others.length < 3; k++) {
        if (exprs[k].text !== correct && others.indexOf(exprs[k].text) < 0) others.push(exprs[k].text);
      }
      var raw = [correct].concat(others.slice(0, 3));
      var pos = qi % raw.length;
      var opts = raw.slice();
      // 정답을 pos 자리로 옮기기 (결정적 순서)
      opts.splice(0, 1);
      opts.splice(pos, 0, correct);
      var prompt;
      if (t.kind === "ko") prompt = "한국어로 말한 「" + t.my + "」 — " + (lang === "ja" ? "일본어로는?" : "영어로는?");
      else prompt = "「" + t.my + "」 — 더 자연스러운 " + (lang === "ja" ? "일본어는?" : "영어는?");
      return {
        id: "pq" + (qi + 1), turnId: t.turnId, kind: t.kind, my: t.my,
        prompt: prompt, ko: t.model.ko, tip: t.model.tip,
        options: opts, answer: pos, correct: correct
      };
    });
  }

  /* ============================================================
   * 화면 — KingPodo27
   * ============================================================ */
  function S() { return global.KingStore; }
  function P27() { return global.KING_PODO27; }

  var PO = {
    deps: null, root: null,
    view: "hub",          // hub | practice | report
    session: null,        // { lang, courseId, idx, turns: [] }
    fb: null,             // 마지막 화이트보드 채점 결과
    draft: "",
    inputEl: null,
    prepWrong: null,
    report: null          // { session, analysis, quiz, quizIdx, picked, right, wrong, done, srsSaved, savedCount }
  };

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
        } else if (k === "style") node.setAttribute("style", v);
        else node.setAttribute(k, v === true ? "" : String(v));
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

  function toast(msg) {
    if (PO.deps && PO.deps.toast) PO.deps.toast(msg);
  }
  function beep(kind) {
    if (PO.deps && PO.deps.beep) { try { PO.deps.beep(kind); } catch (e) { /* noop */ } }
  }
  function confetti() {
    if (PO.deps && PO.deps.confetti) { try { PO.deps.confetti(); } catch (e) { /* noop */ } }
  }
  function speak(text, lang, slow) {
    if (!text) return;
    if (PO.deps && PO.deps.speak) {
      try { PO.deps.speak(text, localeOf(lang || "ja"), slow ? 0.68 : 0.95); } catch (e) { /* noop */ }
    }
  }
  function stopSpeak() {
    if (PO.deps && PO.deps.stopSpeak) { try { PO.deps.stopSpeak(); } catch (e) { /* noop */ } }
  }
  function scrollTop() {
    try {
      var m = global.document.getElementById ? global.document.getElementById("main") : null;
      if (m) m.scrollTop = 0;
    } catch (e) { /* noop */ }
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function paint() {
    if (!PO.root) return;
    clearNode(PO.root);
    var node;
    if (PO.view === "practice" && PO.session) node = viewPractice();
    else if (PO.view === "report" && PO.report) node = viewReport();
    else { PO.view = "hub"; node = viewHub(); }
    PO.root.appendChild(node);
  }

  function currentLang() { return S().podo27.lang(); }
  function currentCourse() {
    var lang = currentLang();
    var cid = S().podo27.courseId(lang);
    return courseById(cid) || courseById(defaultCourseId(lang));
  }

  /* ---------- 허브 ---------- */
  function viewHub() {
    var lang = currentLang();
    var pack = PACKS[lang] || PACKS.ja;
    var course = currentCourse();
    var mode = S().podo27.prepMode();
    var doneMap = S().podo27.prepMap(course.id);
    var prog = prepProgress(course, mode, doneMap);
    var st = S().podo27.stats();
    var srsCount = S().podo27.srsCount();
    var last = S().podo27.last();

    var wrap = el("div", { class: "view-inner po-view po-view-hub" });

    /* 히어로 */
    var hero = el("section", { class: "po-hero", id: "poHero" }, [
      el("div", { class: "po-hero-top" }, [
        el("span", { class: "po-hero-emoji", text: "🍇" }),
        el("div", { class: "po-hero-copy" }, [
          el("p", { class: "po-hero-label", text: "PODO SPEAKING · 더블팩" }),
          el("h1", { class: "po-hero-title", text: "포도스피킹" }),
          el("p", { class: "po-hero-sub", text: "8분 예습 → 1:1 실전 회화 → 자막 다시보기 & 맞춤 복습 퀴즈" })
        ])
      ]),
      el("div", { class: "po-hero-stats" }, [
        el("span", { class: "po-hero-stat", id: "poHeroSessions", text: "완료 레슨 " + st.sessions + "회" }),
        el("span", { class: "po-hero-stat", id: "poHeroSrs", text: "복습 큐 " + srsCount + "개" })
      ])
    ]);
    wrap.appendChild(hero);

    /* 더블팩 전환 */
    var seg = el("div", { class: "po-pack-seg", role: "group", "aria-label": "포도스피킹 더블팩 언어 선택" }, [
      el("button", {
        class: "po-pack-btn" + (lang === "ja" ? " is-active" : ""), type: "button", id: "poPackJa",
        "aria-pressed": lang === "ja" ? "true" : "false",
        on: { click: function () { S().podo27.setLang("ja"); PO.prepWrong = null; paint(); } }
      }, [el("b", { text: "일본어 집중" }), el("span", { text: "여행·워홀·일상·경어" })]),
      el("button", {
        class: "po-pack-btn" + (lang === "en" ? " is-active" : ""), type: "button", id: "poPackEn",
        "aria-pressed": lang === "en" ? "true" : "false",
        on: { click: function () { S().podo27.setLang("en"); PO.prepWrong = null; paint(); } }
      }, [el("b", { text: "영어 집중" }), el("span", { text: "여행·비즈니스·일상·시사" })])
    ]);
    wrap.appendChild(seg);

    /* 강좌 4개 */
    wrap.appendChild(el("div", { class: "section-head po-sec-head" }, [
      el("h2", { text: pack.name + " 강좌" }),
      el("span", { class: "section-right", text: "4강좌 × 핵심 6표현 · 1:1 회화 5턴" })
    ]));
    var grid = el("div", { class: "po-courses", id: "poCourses" });
    coursesOf(lang).forEach(function (c) {
      var dm = S().podo27.prepMap(c.id);
      var p = prepProgress(c, mode, dm);
      var active = c.id === course.id;
      grid.appendChild(el("button", {
        class: "po-course po-tint-" + c.tint + (active ? " is-active" : ""), type: "button", id: "poCourse-" + c.id,
        "aria-pressed": active ? "true" : "false",
        on: { click: function () { S().podo27.setCourse(lang, c.id); PO.prepWrong = null; paint(); } }
      }, [
        el("span", { class: "po-course-emoji", text: c.emoji }),
        el("span", { class: "po-course-copy" }, [
          el("b", { class: "po-course-title", text: c.title }),
          el("span", { class: "po-course-sub", text: c.sub }),
          el("span", { class: "po-course-meta", text: c.level + " · 예습 " + p.pct + "%" })
        ])
      ]));
    });
    wrap.appendChild(grid);

    /* 선택한 강좌 핵심 표현 */
    var detail = el("section", { class: "card po-detail", id: "poCourseDetail" });
    detail.appendChild(el("div", { class: "po-detail-head" }, [
      el("b", { class: "po-detail-title", id: "poCourseTitle", text: course.emoji + " " + course.title }),
      el("span", { class: "po-detail-level", text: course.level })
    ]));
    detail.appendChild(el("p", { class: "po-detail-sub", text: course.sub + " · 핵심 표현 " + course.expressions.length + "개" }));
    var exprs = el("div", { class: "po-exprs" });
    course.expressions.forEach(function (e, i) {
      exprs.appendChild(el("div", { class: "po-expr" }, [
        el("div", { class: "po-expr-body" }, [
          el("p", { class: "po-expr-text", lang: course.lang, text: e.text }),
          e.kana ? el("p", { class: "po-expr-kana", text: e.kana + " · " + e.romaji }) : null,
          el("p", { class: "po-expr-ko", text: e.ko }),
          el("p", { class: "po-expr-tip", text: "💡 " + e.tip })
        ]),
        el("div", { class: "po-expr-audio" }, [
          el("button", { class: "po-mini-btn", type: "button", id: "poExprPlay-" + i, "aria-label": "듣기", on: { click: function () { speak(e.text, course.lang, false); } } }, ["▶ 듣기"]),
          el("button", { class: "po-mini-btn", type: "button", id: "poExprSlow-" + i, "aria-label": "천천히 듣기", on: { click: function () { speak(e.text, course.lang, true); } } }, ["🐢 천천히"])
        ])
      ]));
    });
    detail.appendChild(exprs);
    detail.appendChild(el("div", { class: "po-detail-actions" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "poPrintOpen", on: { click: function () { if (PO.deps && PO.deps.openPrint) PO.deps.openPrint(); } } }, ["🖨️ 핵심 표현 카드 A4 인쇄"])
    ]));

    /* 예습 게이지 */
    var prep = el("section", { class: "card po-prep" + (prog.complete ? " is-complete" : ""), id: "poPrepCard" });
    prep.appendChild(el("div", { class: "po-prep-head" }, [
      el("h2", { class: "po-prep-title", text: "1단계 · 예습 게이지" }),
      el("span", { class: "po-prep-state", id: "poPrepState", text: prog.complete ? "✓ 예습 완료!" : "예습 " + prog.pct + "%" })
    ]));
    prep.appendChild(el("div", { class: "po-mode-seg", role: "group", "aria-label": "예습 모드" }, [
      el("button", {
        class: "po-mode-btn" + (mode === PREP_MODE_8 ? " is-active" : ""), type: "button", id: "poMode8",
        "aria-pressed": mode === PREP_MODE_8 ? "true" : "false",
        on: { click: function () { S().podo27.setPrepMode(PREP_MODE_8); PO.prepWrong = null; paint(); } }
      }, ["8분 정석 예습"]),
      el("button", {
        class: "po-mode-btn" + (mode === PREP_MODE_1 ? " is-active" : ""), type: "button", id: "poMode1",
        "aria-pressed": mode === PREP_MODE_1 ? "true" : "false",
        on: { click: function () { S().podo27.setPrepMode(PREP_MODE_1); PO.prepWrong = null; paint(); } }
      }, ["⚡ 1분 요약 예습"])
    ]));
    prep.appendChild(el("div", { class: "po-gauge" }, [
      el("div", { class: "po-gauge-track", id: "poPrepBar" }, [
        el("div", { class: "po-gauge-fill", id: "poPrepBarFill", style: "width:" + prog.pct + "%" })
      ]),
      el("div", { class: "po-gauge-meta" }, [
        el("b", { id: "poPrepPct", text: prog.pct + "%" }),
        el("span", { id: "poPrepCount", text: prog.done + " / " + prog.total + (mode === PREP_MODE_1 ? " 핵심 문장" : " 예습 과제") })
      ])
    ]));

    var taskList = el("div", { class: "po-tasks", id: "poPrepTasks" });
    if (mode === PREP_MODE_1) {
      for (var qi = 0; qi < Math.min(3, course.expressions.length); qi++) {
        (function (i) {
          var e = course.expressions[i];
          var done = !!doneMap["l:" + e.id];
          taskList.appendChild(el("div", { class: "po-prep-task" + (done ? " is-done" : "") }, [
            el("div", { class: "po-prep-task-body" }, [
              el("p", { class: "po-prep-expr", lang: course.lang, text: (i + 1) + ". " + e.text }),
              el("p", { class: "po-prep-ko", text: e.ko })
            ]),
            el("button", {
              class: "po-task-btn" + (done ? " is-done" : ""), type: "button", id: "poPrepQuick-" + i,
              on: { click: function () { speak(e.text, course.lang, false); S().podo27.prepMark(course.id, "l:" + e.id); beep("correct"); paint(); } }
            }, [done ? "✓ 완료" : "▶ 듣고 따라 말했어요"])
          ]));
        })(qi);
      }
    } else {
      course.expressions.forEach(function (e, i) {
        var lDone = !!doneMap["l:" + e.id];
        var sDone = !!doneMap["s:" + e.id];
        var qDone = !!doneMap["q:" + e.id];
        var qz = prepQuizOptions(course, i);
        var row = el("div", { class: "po-prep-task" + (lDone && sDone && qDone ? " is-done" : "") }, [
          el("div", { class: "po-prep-task-body" }, [
            el("p", { class: "po-prep-expr", lang: course.lang, text: (i + 1) + ". " + e.text }),
            e.kana ? el("p", { class: "po-prep-read", text: e.kana + " · " + e.romaji }) : null,
            el("p", { class: "po-prep-ko", text: e.ko })
          ]),
          el("div", { class: "po-task-row" }, [
            el("button", {
              class: "po-task-btn" + (lDone ? " is-done" : ""), type: "button", id: "poPrepListen-" + i,
              on: { click: function () { speak(e.text, course.lang, false); S().podo27.prepMark(course.id, "l:" + e.id); beep("tap"); paint(); } }
            }, [lDone ? "✓ 들었어요" : "▶ 듣기"]),
            el("button", {
              class: "po-task-btn" + (sDone ? " is-done" : ""), type: "button", id: "poPrepSay-" + i,
              on: { click: function () { speak(e.text, course.lang, false); S().podo27.prepMark(course.id, "s:" + e.id); beep("correct"); paint(); } }
            }, [sDone ? "✓ 따라 말했어요" : "🎤 따라 말했어요"])
          ]),
          el("div", { class: "po-prep-quiz" }, [
            el("p", { class: "po-prep-quiz-q", text: "뜻 확인 — 「" + e.ko + "」의 " + (course.lang === "ja" ? "일본어" : "영어") + "는?" })
          ].concat(qz.options.map(function (opt, j) {
            var cls = "po-quiz-chip";
            if (qDone && j === qz.answer) cls += " is-right";
            if (!qDone && PO.prepWrong === e.id + "-" + j) cls += " is-wrong";
            return el("button", {
              class: cls, type: "button", id: "poPrepOpt-" + i + "-" + j, disabled: qDone ? true : null,
              on: { click: function () { onPrepQuiz(course, e, qz, i, j); } }
            }, [opt]);
          })))
        ]);
        taskList.appendChild(row);
      });
    }
    prep.appendChild(taskList);
    prep.appendChild(el("button", {
      class: "btn btn-primary btn-wide po-enter-btn", type: "button", id: "poEnterPractice",
      disabled: prog.complete ? null : true,
      on: { click: function () { startPractice(); } }
    }, [prog.complete ? "▶ 실전 1:1 회화 입장" : "예습 게이지를 100% 채우면 열려요"]));
    prep.appendChild(el("p", { class: "po-prep-note", text: prog.complete ? "준비 끝! 이제 튜터와 1:1 회화로 들어가요. 한국어로 답해도 튜터가 현지 표현으로 고쳐 줘요." : "예습을 마치면 1:1 실전 회화가 열려요. 바쁜 날은 ⚡ 1분 요약 예습으로 빠르게!" }));
    wrap.appendChild(prep);
    wrap.appendChild(detail);

    /* 지난 레슨 다시보기 · 복습 큐 */
    if (last) {
      var lastCourse = courseById(last.courseId);
      wrap.appendChild(el("button", {
        class: "po-last", type: "button", id: "poLastReplay",
        on: { click: function () { openLast(); } }
      }, [
        el("span", { class: "po-last-emoji", text: (lastCourse && lastCourse.emoji) || "🍇" }),
        el("span", { class: "po-last-copy" }, [
          el("b", { text: "지난 레슨 다시보기" }),
          el("span", { text: ((lastCourse && lastCourse.title) || "") + " · " + last.at + " · 자막 다시보기 & 복습 퀴즈" })
        ]),
        el("span", { class: "po-last-go", text: "→" })
      ]));
    }
    var srsList = S().podo27.srsList();
    if (srsList.length) {
      var srsCard = el("section", { class: "card po-srs", id: "poSrsCard" }, [
        el("div", { class: "po-srs-head" }, [
          el("b", { text: "맞춤 복습 큐" }),
          el("span", { id: "poSrsCount", text: srsList.length + "개" })
        ])
      ]);
      srsList.slice(0, 5).forEach(function (it) {
        srsCard.appendChild(el("div", { class: "po-srs-row" }, [
          el("p", { class: "po-srs-text", lang: it.lang, text: it.text }),
          el("p", { class: "po-srs-ko", text: it.ko })
        ]));
      });
      wrap.appendChild(srsCard);
    } else {
      wrap.appendChild(el("p", { class: "po-srs-empty", id: "poSrsCount", text: "맞춤 복습 큐 0개 — 레슨을 마치면 교정된 표현이 여기에 쌓여요." }));
    }

    return wrap;
  }

  function onPrepQuiz(course, expr, qz, i, j) {
    if (S().podo27.prepMap(course.id)["q:" + expr.id]) return;
    if (j === qz.answer) {
      S().podo27.prepMark(course.id, "q:" + expr.id);
      PO.prepWrong = null;
      beep("correct");
      toast("✓ 뜻 확인 완료!");
      paint();
    } else {
      PO.prepWrong = expr.id + "-" + j;
      beep("tap");
      toast("아쉬워요! 정답은 「" + qz.correct + "」");
      paint();
    }
  }

  /* ---------- 1:1 실전 회화 ---------- */
  function startPractice() {
    var lang = currentLang();
    var course = currentCourse();
    var mode = S().podo27.prepMode();
    var prog = prepProgress(course, mode, S().podo27.prepMap(course.id));
    if (!prog.complete) { toast("예습 게이지를 100% 채우면 열려요"); return; }
    PO.session = { lang: lang, courseId: course.id, idx: 0, turns: [], at: dateKey() };
    PO.fb = null; PO.draft = ""; PO.inputEl = null; PO.view = "practice";
    stopSpeak();
    paint();
    scrollTop();
  }

  function submitReply(forced) {
    if (!PO.session || PO.fb) return;
    var course = courseById(PO.session.courseId);
    var turn = course.scenario[PO.session.idx];
    if (!turn) return;
    var raw = typeof forced === "string" ? forced : ((PO.inputEl && typeof PO.inputEl.value === "string") ? PO.inputEl.value : PO.draft);
    raw = String(raw || "").replace(/\s+/g, " ").trim();
    if (!raw) { toast("한마디 적어 주세요 — 한국어로 적어도 돼요!"); return; }
    var res = evaluateReply(course, turn, raw);
    PO.session.turns.push({
      turnId: turn.id, tutor: turn.tutor, promptKo: turn.promptKo,
      my: raw, kind: res.kind, ok: res.ok,
      model: { text: res.model, kana: res.read, romaji: res.romaji, ko: res.ko, tip: res.tip },
      correction: res.correction
    });
    PO.fb = res;
    PO.draft = ""; PO.inputEl = null;
    beep(res.ok ? "correct" : "tap");
    speak(res.model, course.lang, false);
    paint();
  }

  function nextTurn() {
    if (!PO.session || !PO.fb) return;
    var course = courseById(PO.session.courseId);
    if (PO.session.idx + 1 < course.scenario.length) {
      PO.session.idx += 1; PO.fb = null; PO.draft = ""; PO.inputEl = null;
      stopSpeak();
      paint();
      scrollTop();
    } else {
      finishSession();
    }
  }

  function finishSession() {
    if (!PO.session) return;
    var course = courseById(PO.session.courseId);
    var session = {
      lang: PO.session.lang, courseId: PO.session.courseId, at: dateKey(),
      turns: PO.session.turns
    };
    var analysis = analyze(session, course);
    session.analysis = analysis;
    PO.report = {
      session: session, analysis: analysis, quiz: buildQuiz(session, course),
      quizIdx: 0, picked: null, right: 0, wrong: 0, done: false, srsSaved: false, savedCount: 0
    };
    S().podo27.saveSession(session);
    PO.session = null; PO.fb = null;
    PO.view = "report";
    if (PO.deps && PO.deps.addXp) { try { PO.deps.addXp(10); } catch (e) { /* noop */ } }
    confetti(); beep("win");
    toast("레슨 완료! +10 XP");
    paint();
    scrollTop();
  }

  function openLast() {
    var last = S().podo27.last();
    if (!last) return;
    var course = courseById(last.courseId);
    if (!course) return;
    PO.report = {
      session: last, analysis: last.analysis || analyze(last, course),
      quiz: buildQuiz(last, course), quizIdx: 0, picked: null, right: 0, wrong: 0,
      done: false, srsSaved: false, savedCount: 0
    };
    PO.view = "report";
    paint();
    scrollTop();
  }

  function startMic() {
    var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SR) { toast("이 브라우저에서는 음성 인식을 쓸 수 없어요. 글로 적어 주세요."); return; }
    try {
      var rec = new SR();
      rec.lang = localeOf(currentLang());
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = function (ev) {
        var t = ev && ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : "";
        if (t) { PO.draft = t; if (PO.inputEl) PO.inputEl.value = t; submitReply(t); }
      };
      rec.onerror = function () { toast("잘 안 들렸어요. 글로 적어도 돼요."); };
      rec.start();
    } catch (e) { toast("마이크를 쓸 수 없어요. 글로 적어 주세요."); }
  }

  function viewPractice() {
    var course = courseById(PO.session.courseId);
    var turn = course.scenario[PO.session.idx];
    var fb = PO.fb;
    var wrap = el("div", { class: "view-inner po-view po-view-practice po-tint-" + course.tint });

    wrap.appendChild(el("div", { class: "po-practice-top" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "poBackHub", on: { click: function () { PO.view = "hub"; PO.session = null; PO.fb = null; stopSpeak(); paint(); } } }, ["← 포도 허브"]),
      el("span", { class: "po-turn-chip", id: "poTurnCount", text: (PO.session.idx + 1) + " / " + course.scenario.length }),
      el("span", { class: "po-course-chip", text: course.emoji + " " + course.title })
    ]));

    /* 튜터 말풍선 */
    wrap.appendChild(el("div", { class: "po-tutor", id: "poTutorBubble" }, [
      el("div", { class: "po-tutor-head" }, [
        el("span", { class: "po-tutor-ava", text: "🍇" }),
        el("b", { class: "po-tutor-name", text: "포도 튜터 · 한국어 OK" }),
        el("button", { class: "po-mini-btn", type: "button", id: "poTutorPlay", on: { click: function () { speak(turn.tutor.text, course.lang, false); } } }, ["▶"])
      ]),
      el("p", { class: "po-tutor-text", lang: course.lang, text: turn.tutor.text }),
      turn.tutor.kana ? el("p", { class: "po-tutor-read", text: turn.tutor.kana + " · " + turn.tutor.romaji }) : null,
      el("p", { class: "po-tutor-ko", id: "poTutorKo", text: turn.tutor.ko })
    ]));
    wrap.appendChild(el("p", { class: "po-prompt", id: "poPromptKo", text: "💬 " + turn.promptKo }));

    /* 실시간 화이트보드 */
    var wb = el("section", { class: "po-whiteboard" + (fb ? " is-live" : ""), id: "poWhiteboard", "aria-live": "polite" });
    wb.appendChild(el("div", { class: "po-wb-head" }, [
      el("b", { text: "🖊️ 실시간 화이트보드" }),
      el("span", { class: "po-wb-lang", text: course.lang === "ja" ? "日本語" : "English" })
    ]));
    if (!fb) {
      wb.appendChild(el("p", { class: "po-wb-empty", id: "poWbEmpty", text: "튜터가 여기에 실시간으로 고쳐 써 줘요. 일본어·영어로 말해도, 한국어로 적어도 돼요!" }));
    } else {
      var badge = fb.kind === "ok" ? "✓ 자연스러워요" : fb.kind === "ko" ? (course.lang === "ja" ? "한국어 → 일본어 변환" : "한국어 → 영어 변환") : "✎ 교정했어요";
      var badgeCls = fb.kind === "ok" ? "is-ok" : fb.kind === "ko" ? "is-ko" : "is-fix";
      var card = el("div", { class: "po-wb-card", id: "poWbCard" }, [
        el("span", { class: "po-wb-badge " + badgeCls, id: "poWbBadge", text: badge }),
        el("p", { class: "po-wb-label", text: fb.kind === "ko" ? "내가 쓴 한국어" : "내가 한 말" }),
        el("p", { class: "po-wb-mine", id: "poWbMine", lang: fb.kind === "ko" ? "ko" : course.lang, text: fb.my }),
        el("p", { class: "po-wb-arrow", text: "⬇ 튜터가 다듬은 현지 표현" }),
        el("p", { class: "po-wb-model", id: "poWbModel", lang: course.lang, text: fb.model }),
        fb.read ? el("p", { class: "po-wb-read", id: "poWbRead", text: fb.read + (fb.romaji ? " · " + fb.romaji : "") }) : null,
        el("p", { class: "po-wb-ko", id: "poWbKo", text: fb.ko }),
        el("div", { class: "po-wb-audio" }, [
          el("button", { class: "po-mini-btn", type: "button", id: "poWbPlay", on: { click: function () { speak(fb.model, course.lang, false); } } }, ["▶ 듣기"]),
          el("button", { class: "po-mini-btn", type: "button", id: "poWbSlow", on: { click: function () { speak(fb.model, course.lang, true); } } }, ["🐢 천천히"])
        ]),
        el("div", { class: "po-wb-tip", id: "poWbTip" }, [
          el("b", { text: course.lang === "ja" ? "핵심 포인트 · 경어(敬語) 팁" : "핵심 포인트 팁" }),
          el("p", { text: fb.tip })
        ])
      ]);
      if (fb.correction && fb.kind !== "ok") {
        card.appendChild(el("div", { class: "po-wb-correction", id: "poWbCorrection" }, [
          el("p", { class: "po-wb-wrong", text: "✕ " + fb.correction.wrong }),
          el("p", { class: "po-wb-right", text: "✓ " + fb.correction.right }),
          el("p", { class: "po-wb-why", text: fb.correction.why })
        ]));
      }
      wb.appendChild(card);
    }
    wrap.appendChild(wb);

    /* 튜터 반응 + 입력 */
    if (fb) {
      wrap.appendChild(el("div", { class: "po-react", id: "poReact" }, [
        el("span", { class: "po-react-ava", text: "🍇" }),
        el("div", { class: "po-react-copy" }, [
          el("p", { class: "po-react-text", lang: course.lang, text: fb.reaction ? fb.reaction.text : "" }),
          el("p", { class: "po-react-ko", text: fb.reaction ? fb.reaction.ko : "" })
        ])
      ]));
      var isLast = PO.session.idx + 1 >= course.scenario.length;
      wrap.appendChild(el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: isLast ? "poFinish" : "poNextTurn",
        on: { click: nextTurn }
      }, [isLast ? "📊 레슨 마치고 AI 리포트 · 다시보기 →" : "다음 대화 →"]));
    } else {
      var inp = el("input", {
        class: "po-input", id: "poInput", type: "text", autocomplete: "off",
        placeholder: course.lang === "ja" ? "일본어로 말해 보세요 — 한국어로 적어도 돼요" : "영어로 말해 보세요 — 한국어로 적어도 돼요",
        "aria-label": "내 답변"
      });
      inp.value = PO.draft || "";
      inp.addEventListener("input", function () { PO.draft = inp.value; });
      inp.addEventListener("keydown", function (e) { if (e && e.key === "Enter") submitReply(); });
      PO.inputEl = inp;
      wrap.appendChild(el("div", { class: "po-input-row" }, [
        inp,
        el("button", { class: "po-mic-btn", type: "button", id: "poMicBtn", "aria-label": "마이크로 말하기", on: { click: startMic } }, ["🎤"]),
        el("button", { class: "btn btn-primary po-send-btn", type: "button", id: "poSendBtn", on: { click: function () { submitReply(); } } }, ["보내기"])
      ]));
    }
    return wrap;
  }

  /* ---------- AI 진단 리포트 · 자막 다시보기 · 맞춤 복습 퀴즈 ---------- */
  function onQuizPick(j) {
    var R = PO.report;
    if (!R || R.picked !== null || R.done) return;
    var q = R.quiz[R.quizIdx];
    if (!q) return;
    R.picked = j;
    var correct = j === q.answer;
    if (correct) R.right += 1; else R.wrong += 1;
    S().podo27.quizAnswer(correct);
    beep(correct ? "correct" : "tap");
    paint();
  }

  function onQuizNext() {
    var R = PO.report;
    if (!R || R.picked === null) return;
    if (R.quizIdx + 1 < R.quiz.length) { R.quizIdx += 1; R.picked = null; paint(); }
    else { R.done = true; beep("win"); paint(); }
  }

  function onSaveSrs() {
    var R = PO.report;
    if (!R || R.srsSaved) return;
    var items = R.quiz.map(function (q) {
      return {
        id: q.turnId, lang: R.session.lang, courseId: R.session.courseId,
        text: q.correct, ko: q.ko, tip: q.tip, wrong: q.my, kind: q.kind, why: q.tip
      };
    });
    var added = S().podo27.addSrs(items);
    R.srsSaved = true; R.savedCount = added;
    beep("correct");
    toast("✓ 복습 큐에 " + added + "개 담았어요");
    paint();
  }

  function barRow(label, key, val) {
    return el("div", { class: "po-diag-row" }, [
      el("span", { class: "po-diag-label", text: label }),
      el("div", { class: "po-diag-track" }, [
        el("div", { class: "po-diag-fill po-diag-" + key, id: "poBar" + key, style: "width:" + val + "%" })
      ]),
      el("b", { class: "po-diag-val", id: "poVal" + key, text: String(val) })
    ]);
  }

  function viewReport() {
    var R = PO.report;
    var session = R.session;
    var course = courseById(session.courseId);
    var A = R.analysis;
    var wrap = el("div", { class: "view-inner po-view po-view-report po-tint-" + course.tint });

    wrap.appendChild(el("div", { class: "po-practice-top" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "poReportHub", on: { click: function () { PO.view = "hub"; PO.report = null; stopSpeak(); paint(); } } }, ["← 포도 허브"]),
      el("span", { class: "po-course-chip", text: course.emoji + " " + course.title })
    ]));

    /* AI 진단 리포트 */
    var card = el("section", { class: "card po-report", id: "poReportCard" }, [
      el("p", { class: "po-report-kicker", text: "🍇 레슨 완료 · AI 진단 리포트" }),
      el("div", { class: "po-report-top" }, [
        el("div", { class: "po-report-score" }, [
          el("b", { id: "poOverallScore", text: A.overall + "점" }),
          el("span", { id: "poOverallGrade", text: A.grade })
        ]),
        el("p", { class: "po-report-sub", text: course.title + " · " + session.at })
      ]),
      el("div", { class: "po-diag" }, [
        barRow("유창성 Fluency", "Fluency", A.fluency),
        barRow("어휘 Vocab", "Vocab", A.vocab),
        barRow("복잡성 Complexity", "Complexity", A.complexity)
      ]),
      el("div", { class: "po-report-stats" }, [
        el("span", {}, [el("b", { id: "poStatTurns", text: String(A.turns) }), " 턴"]),
        el("span", {}, [el("b", { id: "poStatOk", text: String(A.ok) }), " 자연스러움"]),
        el("span", {}, [el("b", { id: "poStatFixed", text: String(A.fixed) }), " 교정"]),
        el("span", {}, [el("b", { id: "poStatKo", text: String(A.ko) }), " 한국어→현지어"])
      ])
    ]);
    wrap.appendChild(card);

    /* 레슨 자막 다시보기 */
    var replay = el("section", { class: "card po-replay", id: "poReplay" });
    replay.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "레슨 자막 다시보기" }),
      el("span", { class: "section-right", text: session.turns.length + "턴 · 문장별 듣기" })
    ]));
    session.turns.forEach(function (t, i) {
      replay.appendChild(el("div", { class: "po-sub po-sub-tutor" }, [
        el("div", { class: "po-sub-body" }, [
          el("span", { class: "po-sub-who", text: "🍇 튜터" }),
          el("p", { class: "po-sub-text", lang: session.lang, text: t.tutor.text }),
          t.tutor.kana ? el("p", { class: "po-sub-read", text: t.tutor.kana }) : null,
          el("p", { class: "po-sub-ko", text: t.tutor.ko })
        ]),
        el("button", { class: "po-mini-btn", type: "button", id: "poReplayPlay-t-" + i, "aria-label": "튜터 문장 듣기", on: { click: function () { speak(t.tutor.text, session.lang, false); } } }, ["▶"])
      ]));
      replay.appendChild(el("div", { class: "po-sub po-sub-my" + (t.kind === "ok" ? " is-ok" : "") }, [
        el("div", { class: "po-sub-body" }, [
          el("span", { class: "po-sub-who", text: t.kind === "ok" ? "🙋 내 말 · ✓" : (t.kind === "ko" ? "🙋 내 한국어 → 교정" : "🙋 내 말 → 교정") }),
          t.kind === "ok" ? null : el("p", { class: "po-sub-mine", text: "✕ " + t.my }),
          el("p", { class: "po-sub-text", lang: session.lang, text: (t.kind === "ok" ? "✓ " : "✓ ") + t.model.text }),
          t.model.kana ? el("p", { class: "po-sub-read", text: t.model.kana + (t.model.romaji ? " · " + t.model.romaji : "") }) : null,
          el("p", { class: "po-sub-ko", text: t.model.ko })
        ]),
        el("button", { class: "po-mini-btn", type: "button", id: "poReplayPlay-m-" + i, "aria-label": "현지 표현 듣기", on: { click: function () { speak(t.model.text, session.lang, false); } } }, ["▶"])
      ]));
    });
    wrap.appendChild(replay);

    /* 맞춤 복습 퀴즈 */
    var quiz = el("section", { class: "card po-quiz", id: "poQuizBox" });
    quiz.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "틀린 표현 맞춤 복습 퀴즈" }),
      el("span", { class: "section-right", id: "poQuizCount", text: R.done ? R.quiz.length + " / " + R.quiz.length + " 완료" : (R.quizIdx + 1) + " / " + R.quiz.length })
    ]));
    if (!R.done) {
      var q = R.quiz[R.quizIdx];
      quiz.appendChild(el("p", { class: "po-quiz-q", id: "poQuizQ", text: q.prompt }));
      var opts = el("div", { class: "po-quiz-opts" });
      q.options.forEach(function (opt, j) {
        var cls = "po-quiz-opt";
        if (R.picked !== null) {
          if (j === q.answer) cls += " is-right";
          else if (j === R.picked) cls += " is-wrong";
        }
        opts.appendChild(el("button", {
          class: cls, type: "button", id: "poQuizOpt-" + j, lang: session.lang, disabled: R.picked !== null ? true : null,
          on: { click: function () { onQuizPick(j); } }
        }, [String.fromCharCode(65 + j) + ". " + opt]));
      });
      quiz.appendChild(opts);
      if (R.picked !== null) {
        var good = R.picked === q.answer;
        quiz.appendChild(el("div", { class: "po-quiz-fb" + (good ? " is-ok" : " is-no"), id: "poQuizFb" }, [
          el("b", { text: good ? "✓ 정답!" : "✕ 아쉬워요 — 정답은 " + q.correct }),
          el("p", { text: "💡 " + q.tip })
        ]));
        quiz.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "poQuizNext", on: { click: onQuizNext } },
          [R.quizIdx + 1 < R.quiz.length ? "다음 문제 →" : "결과 보기 →"]));
      }
    } else {
      var total = R.quiz.length;
      var got = R.right;
      var res = el("div", { class: "po-quiz-result", id: "poQuizResult" }, [
        el("p", { class: "po-quiz-score", id: "poQuizScore", text: got + " / " + total }),
        el("p", { class: "po-quiz-score-note", text: got === total ? "완벽해요! 교정 표현을 모두 기억했어요 🍇" : "틀린 표현은 복습 큐에 담아 다시 만나요." })
      ]);
      if (!R.srsSaved) {
        res.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "poSrsSave", on: { click: onSaveSrs } }, ["🔁 복습 큐에 저장 (" + total + "개)"]));
      } else {
        res.appendChild(el("p", { class: "po-srs-saved", id: "poSrsSaved", text: "✓ 복습 큐에 " + R.savedCount + "개 담았어요 — 포도 허브에서 다시 볼 수 있어요." }));
      }
      quiz.appendChild(res);
    }
    wrap.appendChild(quiz);

    wrap.appendChild(el("div", { class: "po-report-actions" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "poReportAgain", on: { click: function () { PO.report = null; startPractice(); } } }, ["🔄 다시 한 번 대화"]),
      el("button", { class: "btn btn-primary btn-small", type: "button", id: "poReportHub2", on: { click: function () { PO.view = "hub"; PO.report = null; stopSpeak(); paint(); } } }, ["포도 허브로 →"])
    ]));
    return wrap;
  }

  /* ---------- A4 핵심 표현 카드 인쇄 뷰 ---------- */
  function mountPrint(container, deps) {
    PO.deps = deps || PO.deps;
    var lang = S().podo27.lang();
    var course = currentCourse();
    clearNode(container);
    var wrap = el("div", { class: "po-print" });

    wrap.appendChild(el("div", { class: "sheet-nav no-print" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "poPrintBack", on: { click: function () { if (deps && deps.goHub) deps.goHub(); } } }, ["← 포도 허브"]),
      el("span", { class: "sheet-nav-sum", text: course.emoji + " " + course.title + " · 핵심 표현 카드" }),
      el("button", { class: "btn btn-blue btn-small", type: "button", id: "poPrintNow", on: { click: function () { try { if (deps && deps.print) deps.print(); else if (global.print) global.print(); } catch (e) { toast("이 브라우저에서는 인쇄를 열 수 없어요."); } } } }, ["🖨️ 인쇄 / PDF 저장"])
    ]));

    /* 1장 — 핵심 표현 카드 */
    var paper = el("section", { class: "ls-paper po-paper", id: "poPaper" });
    paper.appendChild(el("div", { class: "ls-head po-paper-head" }, [
      el("p", { class: "ls-brand", text: "킹링고 · 🍇 포도스피킹 더블팩 · " + (PACKS[lang] ? PACKS[lang].name : "") }),
      el("h2", { class: "ls-title", text: course.title + " — 핵심 표현 카드" }),
      el("p", { class: "ls-sub", text: course.sub + " · " + course.level + " · 핵심 표현 " + course.expressions.length + "개" }),
      el("div", { class: "ls-meta" }, [
        el("span", {}, [el("i", { text: "이름" }), el("b", { class: "ls-blank" })]),
        el("span", {}, [el("i", { text: "날짜" }), el("b", { class: "ls-blank is-short" })]),
        el("span", {}, [el("i", { text: "오늘의 목표" }), el("i", { text: "소리 내어 3번 말하기" })])
      ])
    ]));
    var table = el("div", { class: "po-table" });
    table.appendChild(el("div", { class: "po-tr po-thead" }, [
      el("span", { class: "po-td po-no", text: "No" }),
      el("span", { class: "po-td po-main", text: course.lang === "ja" ? "일본어 · 읽기" : "영어" }),
      el("span", { class: "po-td po-ko", text: "뜻" }),
      el("span", { class: "po-td po-tip", text: "핵심 포인트 · 경어 팁" })
    ]));
    course.expressions.forEach(function (e, i) {
      table.appendChild(el("div", { class: "po-tr" }, [
        el("span", { class: "po-td po-no", text: String(i + 1) }),
        el("span", { class: "po-td po-main" }, [
          el("b", { lang: course.lang, text: e.text }),
          e.kana ? el("i", { text: e.kana + " · " + e.romaji }) : null
        ]),
        el("span", { class: "po-td po-ko", text: e.ko }),
        el("span", { class: "po-td po-tip", text: e.tip })
      ]));
    });
    paper.appendChild(table);
    paper.appendChild(el("p", { class: "po-paper-foot", text: "킹링고 · 포도스피킹 더블팩 — 예습 → 1:1 회화 → 자막 다시보기" }));
    wrap.appendChild(paper);

    /* 2장 — 한국어만 보고 말해 보기 */
    var paper2 = el("section", { class: "ls-paper po-paper po-paper-quiz", id: "poPaperQuiz" });
    paper2.appendChild(el("div", { class: "ls-head po-paper-head" }, [
      el("p", { class: "ls-brand", text: "킹링고 · 🍇 포도스피킹 더블팩 · 따라 말하기 체크" }),
      el("h2", { class: "ls-title", text: course.title + " — 한국어만 보고 말해 보기" }),
      el("p", { class: "ls-sub", text: "뜻을 보고 " + (lang === "ja" ? "일본어" : "영어") + "로 소리 내어 말한 뒤, 빈칸에 써 보세요." }),
      el("div", { class: "ls-meta" }, [
        el("span", {}, [el("i", { text: "이름" }), el("b", { class: "ls-blank" })]),
        el("span", {}, [el("i", { text: "날짜" }), el("b", { class: "ls-blank is-short" })]),
        el("span", {}, [el("i", { text: "점수" }), el("b", { class: "ls-blank is-short" }), el("i", { text: "/ " + course.expressions.length })])
      ])
    ]));
    var qlist = el("div", { class: "po-qlist" });
    course.expressions.forEach(function (e, i) {
      qlist.appendChild(el("div", { class: "po-qrow" }, [
        el("span", { class: "po-qno", text: String(i + 1) }),
        el("div", { class: "po-qbody" }, [
          el("p", { class: "po-qko", text: e.ko }),
          el("p", { class: "po-qhint", text: "💡 " + e.tip }),
          el("div", { class: "po-qline" })
        ]),
        el("span", { class: "po-qcheck", text: "□" })
      ]));
    });
    paper2.appendChild(qlist);
    paper2.appendChild(el("p", { class: "po-paper-foot", text: "킹링고 · 포도스피킹 더블팩 — 말하고, 쓰고, 다시 듣기" }));
    wrap.appendChild(paper2);

    container.appendChild(wrap);
    return wrap;
  }

  /* ---------- 공개 API ---------- */
  function openHub() { PO.view = "hub"; PO.session = null; PO.fb = null; PO.report = null; }
  function reset() {
    PO.view = "hub"; PO.session = null; PO.fb = null; PO.report = null;
    PO.draft = ""; PO.inputEl = null; PO.prepWrong = null;
  }
  function mount(container, deps) {
    if (deps) PO.deps = deps;
    PO.root = container;
    paint();
  }
  function debug() {
    return {
      view: PO.view,
      lang: S().podo27.lang(),
      courseId: S().podo27.courseId(S().podo27.lang()),
      session: PO.session,
      fb: PO.fb,
      report: PO.report ? {
        quiz: PO.report.quiz, analysis: PO.report.analysis, quizIdx: PO.report.quizIdx,
        picked: PO.report.picked, right: PO.report.right, wrong: PO.report.wrong,
        done: PO.report.done, srsSaved: PO.report.srsSaved
      } : null
    };
  }

  global.KING_PODO27 = {
    PACKS: PACKS,
    COURSES: COURSES,
    PREP_MODE_8: PREP_MODE_8,
    PREP_MODE_1: PREP_MODE_1,
    coursesOf: coursesOf,
    courseById: courseById,
    defaultCourseId: defaultCourseId,
    localeOf: localeOf,
    prepTasks: prepTasks,
    prepProgress: prepProgress,
    prepQuizOptions: prepQuizOptions,
    isHangul: isHangul,
    normalize: normalize,
    evaluateReply: evaluateReply,
    reactionFor: reactionFor,
    analyze: analyze,
    buildQuiz: buildQuiz,
    unitLen: unitLen
  };

  global.KingPodo27 = {
    mount: mount,
    mountPrint: mountPrint,
    openHub: openHub,
    reset: reset,
    debug: debug,
    startPractice: startPractice
  };
})(typeof window !== "undefined" ? window : globalThis);
