/* 킹링고 — 돌아가지 않는 중국어 「한 장 지도」 & 단골 실수 (순수 로직)
 * 지도 한 장 = 간체자 + 성조 병음 + 한국어 해석 + 맨 아래 한국인 단골 실수(✕ → ✓).
 * 성조·발음 핵심 4장, 1급 8장, 2급 10장 = 22장.
 * DOM에 의존하지 않아 그대로 시험할 수 있습니다.
 */
(function (global) {
  "use strict";

  var LEVELS = [
    { id: "tone", name: "성조·발음", emoji: "🎵", desc: "중국어 소리의 뼈대 — 성조 4개와 한국인이 어려운 소리" },
    { id: "1", name: "1급", emoji: "①", desc: "인사·숫자·시간·식당·길 — 여행 가서 바로 쓰는 기본" },
    { id: "2", name: "2급", emoji: "②", desc: "쇼핑·병원·전화·교통·의견 — 대화가 길어지는 표현" }
  ];

  var MAPS = [
    /* ---------- 성조·발음 핵심 4장 ---------- */
    {
      id: "zh-tone-1", level: "tone", no: 1, emoji: "🎵", title: "사성 성조", sub: "한 글자에 네 가지 높낮이",
      lines: [
        { zh: "妈", pinyin: "mā", ko: "엄마", note: "1성 — 높고 평평하게 쭉" },
        { zh: "麻", pinyin: "má", ko: "저리다", note: "2성 — 올라가기(?)처럼" },
        { zh: "马", pinyin: "mǎ", ko: "말", note: "3성 — 내려갔다 올라오기(∨)" },
        { zh: "骂", pinyin: "mà", ko: "꾸짖다", note: "4성 — 세게 내려가기(!)" },
        { zh: "吗", pinyin: "ma", ko: "~인가요?", note: "경성 — 힘 빼고 가볍게" }
      ],
      mistakes: [
        { wrong: "mā mā ✕ (둘 다 1성)", right: "māma ✓ (엄마)", why: "妈妈는 둘째 음절을 힘 빼고 가볍게(경성) 읽어요." },
        { wrong: "mǎ mǎ ✕ (말 말)", right: "māma ✓ (엄마)", why: "성조가 다르면 다른 단어예요. 엄마는 māma." }
      ]
    },
    {
      id: "zh-tone-2", level: "tone", no: 2, emoji: "🎶", title: "3성 연속 · 不·一 변조", sub: "붙으면 소리가 바뀌어요",
      lines: [
        { zh: "你好", pinyin: "nǐ hǎo → ní hǎo", ko: "안녕하세요", note: "3성+3성은 앞을 2성으로" },
        { zh: "很好", pinyin: "hěn hǎo → hén hǎo", ko: "아주 좋아요", note: "같은 규칙" },
        { zh: "不是", pinyin: "bú shì", ko: "아니에요", note: "不은 4성 앞에서 2성" },
        { zh: "一个", pinyin: "yí ge", ko: "하나", note: "一은 4성 앞에서 2성" },
        { zh: "一样", pinyin: "yíyàng", ko: "같다", note: "一의 변조" },
        { zh: "不去", pinyin: "bú qù", ko: "안 가요", note: "不 + 4성 = bú" }
      ],
      mistakes: [
        { wrong: "nǐ hǎo ✕ (3성+3성 그대로)", right: "ní hǎo ✓", why: "3성이 두 개 붙으면 앞 글자를 2성으로 올려요." },
        { wrong: "bù shì ✕", right: "bú shì ✓", why: "不 뒤에 4성이 오면 不은 2성(bú)으로 변해요." }
      ]
    },
    {
      id: "zh-tone-3", level: "tone", no: 3, emoji: "👄", title: "한국인이 어려운 발음", sub: "zh ch sh r · j q x · ü",
      lines: [
        { zh: "知道", pinyin: "zhīdào", ko: "알다", note: "zh — 혀를 말아 '쯔'" },
        { zh: "吃饭", pinyin: "chīfàn", ko: "밥 먹다", note: "ch — 혀를 말고 바람" },
        { zh: "老师", pinyin: "lǎoshī", ko: "선생님", note: "sh — '쉬'에 가깝게" },
        { zh: "人", pinyin: "rén", ko: "사람", note: "r — '르'보다 '즈'" },
        { zh: "谢谢", pinyin: "xièxie", ko: "고마워요", note: "x — '씨'와 '시' 사이" },
        { zh: "去", pinyin: "qù", ko: "가다", note: "q — '취'에 가깝게" },
        { zh: "女", pinyin: "nǚ", ko: "여자", note: "ü — 입술 오므리고 '위'" }
      ],
      mistakes: [
        { wrong: "sīfu ✕ (스승님을 s로)", right: "shīfu ✓", why: "师父는 sh — 혀를 말아 올려요." },
        { wrong: "qù를 '쿠'로 발음 ✕", right: "qù ✓ ('취'에 가깝게)", why: "q는 ㅋ가 아니에요. 입술을 오므린 '취'." }
      ]
    },
    {
      id: "zh-tone-4", level: "tone", no: 4, emoji: "🔊", title: "경성과 헷갈리는 소리", sub: "가볍게 읽는 글자 · s/sh · 4성/2성",
      lines: [
        { zh: "我们", pinyin: "wǒmen", ko: "우리", note: "们은 경성 — 가볍게" },
        { zh: "什么", pinyin: "shénme", ko: "무엇", note: "么는 경성" },
        { zh: "桌子", pinyin: "zhuōzi", ko: "책상", note: "子는 경성" },
        { zh: "四", pinyin: "sì", ko: "넷", note: "4성 — s는 혀를 안 말아요" },
        { zh: "十", pinyin: "shí", ko: "열", note: "2성 — sh는 혀를 말아요" },
        { zh: "是", pinyin: "shì", ko: "~이다", note: "4성 sh" }
      ],
      mistakes: [
        { wrong: "sì ✕ (넷과 열을 섞음)", right: "shí ✓ (열)", why: "四는 sì(4성), 十은 shí(2성). 숫자 주문에서 자주 틀려요." },
        { wrong: "wǒ men ✕ (둘 다 힘주기)", right: "wǒmen ✓", why: "们·么·子 같은 꼬리 글자는 힘을 빼요." }
      ]
    },

    /* ---------- 1급 8장 ---------- */
    {
      id: "zh-l1-hello", level: "1", no: 1, emoji: "👋", title: "인사", sub: "만나고 헤어질 때",
      lines: [
        { zh: "你好！", pinyin: "nǐ hǎo", ko: "안녕하세요!", note: "아침·저녁 모두 써요" },
        { zh: "谢谢！", pinyin: "xièxie", ko: "고마워요!", note: "가볍게 두 번" },
        { zh: "对不起。", pinyin: "duìbuqǐ", ko: "죄송합니다.", note: "가게에서 부딪혔을 때도" },
        { zh: "没关系。", pinyin: "méi guānxi", ko: "괜찮아요.", note: "对不起의 짝" },
        { zh: "再见！", pinyin: "zàijiàn", ko: "또 봐요!", note: "또 만나다 = 再 + 见" },
        { zh: "请问，", pinyin: "qǐngwèn", ko: "실례지만,", note: "질문 전에 붙이는 말" }
      ],
      mistakes: [
        { wrong: "我是很忙 ✕", right: "我很忙 ✓", why: "형용사가 서술어일 때 是를 넣지 않아요. '나는 바빠요'는 我很忙." },
        { wrong: "我是好 ✕", right: "我很好 ✓", why: "你好吗?의 대답은 我很好. 是를 쓰지 않아요." }
      ]
    },
    {
      id: "zh-l1-number", level: "1", no: 2, emoji: "🔢", title: "숫자", sub: "가격·개수 세기",
      lines: [
        { zh: "一", pinyin: "yī", ko: "1", note: "한자 숫자" },
        { zh: "二", pinyin: "èr", ko: "2", note: "수를 셀 때" },
        { zh: "两", pinyin: "liǎng", ko: "2 (개수)", note: "两个人 두 명" },
        { zh: "十", pinyin: "shí", ko: "10", note: "2성" },
        { zh: "百", pinyin: "bǎi", ko: "100", note: "3성" },
        { zh: "零", pinyin: "líng", ko: "0", note: "전화번호에도" }
      ],
      mistakes: [
        { wrong: "二个人 ✕", right: "两个人 ✓", why: "사람·물건을 셀 때 2는 两 — 两杯咖啡(커피 두 잔)." },
        { wrong: "十을 'sí'로 ✕", right: "shí ✓", why: "十은 2성 shí, 四는 4성 sì예요." }
      ]
    },
    {
      id: "zh-l1-time", level: "1", no: 3, emoji: "🕒", title: "시간·날짜", sub: "몇 시, 며칠",
      lines: [
        { zh: "现在几点？", pinyin: "xiànzài jǐ diǎn?", ko: "지금 몇 시예요?", note: "几点 = 몇 시" },
        { zh: "三点半。", pinyin: "sān diǎn bàn", ko: "3시 30분.", note: "半 = 30분" },
        { zh: "今天几号？", pinyin: "jīntiān jǐ hào?", ko: "오늘 며칠이에요?", note: "날짜는 号" },
        { zh: "十二月十三号。", pinyin: "shí'èr yuè shísān hào", ko: "12월 13일.", note: "月·号 순서" },
        { zh: "半个小时", pinyin: "bàn ge xiǎoshí", ko: "30분", note: "半小时" },
        { zh: "明天见。", pinyin: "míngtiān jiàn", ko: "내일 봐요.", note: "见 = 만나다" }
      ],
      mistakes: [
        { wrong: "三点三十分 ✕ (회화)", right: "三点半 ✓", why: "30분은 半으로 짧게 말해요." },
        { wrong: "今天十三日 ✕ (회화)", right: "今天十三号 ✓", why: "날짜를 말할 때 일상에서는 号를 써요." }
      ]
    },
    {
      id: "zh-l1-restaurant", level: "1", no: 4, emoji: "🍜", title: "식당 주문", sub: "주문하고 계산하기",
      lines: [
        { zh: "服务员！", pinyin: "fúwùyuán!", ko: "점원 불러요!", note: "식당에서 손 들고" },
        { zh: "我要这个。", pinyin: "wǒ yào zhège", ko: "이거 주세요.", note: "메뉴를 가리키며" },
        { zh: "不要辣的。", pinyin: "bú yào là de", ko: "안 맵게 해 주세요.", note: "辣 = 맵다" },
        { zh: "好吃！", pinyin: "hǎochī!", ko: "맛있어요!", note: "吃가 들어간 칭찬" },
        { zh: "买单。", pinyin: "mǎidān", ko: "계산해 주세요.", note: "계산 = 买单" },
        { zh: "打包。", pinyin: "dǎbāo", ko: "포장해 주세요.", note: "싸다 = 打包" }
      ],
      mistakes: [
        { wrong: "我不要辣 ✕", right: "我不要辣的 ✓", why: "'매운 것'은 형용사 + 的 — 辣的." },
        { wrong: "请给我水一杯 ✕", right: "请给我一杯水 ✓", why: "중국어는 '수량 + 명사' 순서 — 一杯水." }
      ]
    },
    {
      id: "zh-l1-direction", level: "1", no: 5, emoji: "🧭", title: "길·방향", sub: "화장실·역 찾기",
      lines: [
        { zh: "洗手间在哪儿？", pinyin: "xǐshǒujiān zài nǎr?", ko: "화장실이 어디예요?", note: "在哪儿 = 어디에" },
        { zh: "一直走。", pinyin: "yìzhí zǒu", ko: "쭉 가세요.", note: "一直 = 곧장" },
        { zh: "往左拐。", pinyin: "wǎng zuǒ guǎi", ko: "왼쪽으로 도세요.", note: "往 = ~쪽으로" },
        { zh: "远不远？", pinyin: "yuǎn bu yuǎn?", ko: "멀어요?", note: "동사 반복 질문" },
        { zh: "很近。", pinyin: "hěn jìn", ko: "가까워요.", note: "近 = 가깝다" },
        { zh: "我迷路了。", pinyin: "wǒ mílù le", ko: "길을 잃었어요.", note: "迷路 = 길을 잃다" }
      ],
      mistakes: [
        { wrong: "我想去家 ✕", right: "我想回家 ✓", why: "'집에 가다'는 回家 — 去를 쓰지 않아요." },
        { wrong: "在哪儿去？ ✕", right: "怎么去？ ✓", why: "가는 방법은 怎么去, 위치는 在哪儿예요." }
      ]
    },
    {
      id: "zh-l1-verb", level: "1", no: 6, emoji: "🏃", title: "기본 동작", sub: "먹고 보고 사는 말",
      lines: [
        { zh: "吃", pinyin: "chī", ko: "먹다", note: "吃饭 = 밥 먹다" },
        { zh: "喝", pinyin: "hē", ko: "마시다", note: "喝水 = 물 마시다" },
        { zh: "说", pinyin: "shuō", ko: "말하다", note: "说中文 = 중국어로 말하다" },
        { zh: "看", pinyin: "kàn", ko: "보다", note: "看电影 = 영화 보다" },
        { zh: "听", pinyin: "tīng", ko: "듣다", note: "听不懂 = 못 알아듣다" },
        { zh: "买", pinyin: "mǎi", ko: "사다", note: "买东西 = 물건 사다" },
        { zh: "做", pinyin: "zuò", ko: "하다", note: "做饭 = 요리하다" }
      ],
      mistakes: [
        { wrong: "我有不去 ✕", right: "我没去 ✓", why: "과거의 부정은 没(有). 有를 부정어로 쓰지 않아요." },
        { wrong: "我不有车 ✕", right: "我没有车 ✓", why: "'없다'는 没有 — 不有라고 하지 않아요." }
      ]
    },
    {
      id: "zh-l1-feel", level: "1", no: 7, emoji: "😊", title: "감정", sub: "기쁨·피곤·걱정",
      lines: [
        { zh: "我很高兴。", pinyin: "wǒ hěn gāoxìng", ko: "기뻐요.", note: "高兴 = 기쁘다" },
        { zh: "我有点累。", pinyin: "wǒ yǒudiǎn lèi", ko: "좀 피곤해요.", note: "有点 = 조금" },
        { zh: "别担心。", pinyin: "bié dānxīn", ko: "걱정 마세요.", note: "别 = ~하지 마" },
        { zh: "太好了！", pinyin: "tài hǎo le!", ko: "정말 좋아요!", note: "太 ~了 = 너무 ~" },
        { zh: "我很忙。", pinyin: "wǒ hěn máng", ko: "바빠요.", note: "형용사 앞에 很" },
        { zh: "我很难过。", pinyin: "wǒ hěn nánguò", ko: "슬퍼요.", note: "难过 = 슬프다" }
      ],
      mistakes: [
        { wrong: "我是很忙 ✕", right: "我很忙 ✓", why: "형용사 술어에는 是를 쓰지 않아요." },
        { wrong: "我很很高兴 ✕", right: "我很高兴 ✓", why: "정도부사 很은 한 번만 붙여요." }
      ]
    },
    {
      id: "zh-l1-sorry", level: "1", no: 8, emoji: "🙏", title: "사과·부탁", sub: "미안해요, 다시 말해 주세요",
      lines: [
        { zh: "对不起，我迟到了。", pinyin: "duìbuqǐ, wǒ chídào le", ko: "미안해요, 늦었어요.", note: "迟到 = 지각하다" },
        { zh: "请再说一遍。", pinyin: "qǐng zài shuō yí biàn", ko: "다시 한 번 말해 주세요.", note: "遍 = 번(횟수)" },
        { zh: "可以帮我吗？", pinyin: "kěyǐ bāng wǒ ma?", ko: "도와줄 수 있어요?", note: "帮 = 돕다" },
        { zh: "麻烦你。", pinyin: "máfan nǐ", ko: "수고스럽지만 부탁해요.", note: "가게에서 자주" },
        { zh: "没问题。", pinyin: "méi wèntí", ko: "문제없어요.", note: "问题 = 문제" },
        { zh: "慢慢说，好吗？", pinyin: "mànman shuō, hǎo ma?", ko: "천천히 말해 줄래요?", note: "慢慢 = 천천히" }
      ],
      mistakes: [
        { wrong: "我道歉你 ✕", right: "我向你道歉 ✓", why: "'~에게 사과하다'는 向 + 사람 + 道歉." },
        { wrong: "请帮我吗 ✕", right: "请帮我一下 ✓", why: "부탁은 请 + 사람 + 동사. 一下를 붙이면 부드러워요." }
      ]
    },

    /* ---------- 2급 10장 ---------- */
    {
      id: "zh-l2-shopping", level: "2", no: 1, emoji: "🛍️", title: "쇼핑·가격", sub: "얼마예요, 깎아 주세요",
      lines: [
        { zh: "多少钱？", pinyin: "duōshao qián?", ko: "얼마예요?", note: "多少 = 얼마" },
        { zh: "太贵了。", pinyin: "tài guì le", ko: "너무 비싸요.", note: "贵 = 비싸다" },
        { zh: "便宜一点吧。", pinyin: "piányi yìdiǎn ba", ko: "좀 싸게 해 주세요.", note: "一点 = 조금" },
        { zh: "可以刷卡吗？", pinyin: "kěyǐ shuākǎ ma?", ko: "카드 되나요?", note: "刷卡 = 카드 긁다" },
        { zh: "我看看。", pinyin: "wǒ kànkan", ko: "구경만 할게요.", note: "동사 반복 = 잠깐" },
        { zh: "有大一点的吗？", pinyin: "yǒu dà yìdiǎn de ma?", ko: "더 큰 거 있어요?", note: "大 + 一点" }
      ],
      mistakes: [
        { wrong: "便宜吧 ✕", right: "便宜一点吧 ✓", why: "'조금'을 넣어야 부탁으로 들려요 — 一点." },
        { wrong: "我付钱卡 ✕", right: "我刷卡 ✓", why: "카드 계산은 刷卡 한 덩어리예요." }
      ]
    },
    {
      id: "zh-l2-body", level: "2", no: 2, emoji: "🏥", title: "병원·몸", sub: "아파요, 약 주세요",
      lines: [
        { zh: "我不舒服。", pinyin: "wǒ bù shūfu", ko: "몸이 안 좋아요.", note: "舒服 = 편하다" },
        { zh: "头疼。", pinyin: "tóuténg", ko: "머리가 아파요.", note: "疼 = 아프다" },
        { zh: "发烧。", pinyin: "fāshāo", ko: "열이 나요.", note: "发烧 = 열나다" },
        { zh: "肚子疼。", pinyin: "dùzi téng", ko: "배가 아파요.", note: "肚子 = 배" },
        { zh: "去医院。", pinyin: "qù yīyuàn", ko: "병원에 가요.", note: "医院 = 병원" },
        { zh: "吃药。", pinyin: "chī yào", ko: "약을 먹어요.", note: "약은 吃!" }
      ],
      mistakes: [
        { wrong: "喝药 ✕", right: "吃药 ✓", why: "중국어에서 약은 '먹는' 것 — 吃药." },
        { wrong: "我发烧了很高 ✕", right: "我发高烧了 ✓", why: "'고열'은 发高烧 한 덩어리예요." }
      ]
    },
    {
      id: "zh-l2-phone", level: "2", no: 3, emoji: "📞", title: "전화·약속", sub: "여보세요, 몇 시에 만나요",
      lines: [
        { zh: "喂？", pinyin: "wéi?", ko: "여보세요?", note: "전화 받을 때만" },
        { zh: "你是谁？", pinyin: "nǐ shì shéi?", ko: "누구세요?", note: "谁 = 누구" },
        { zh: "我找王先生。", pinyin: "wǒ zhǎo Wáng xiānsheng", ko: "왕 씨를 찾습니다.", note: "找 = 찾다" },
        { zh: "现在不方便。", pinyin: "xiànzài bù fāngbiàn", ko: "지금은 좀 어려워요.", note: "方便 = 편하다" },
        { zh: "我们几点见面？", pinyin: "wǒmen jǐ diǎn jiànmiàn?", ko: "몇 시에 만나요?", note: "见面 = 만나다" },
        { zh: "我马上到。", pinyin: "wǒ mǎshàng dào", ko: "곧 도착해요.", note: "马上 = 곧" }
      ],
      mistakes: [
        { wrong: "我给电话你 ✕", right: "我给你打电话 ✓", why: "'전화하다'는 打电话. 给는 사람 앞에 와요." },
        { wrong: "见面你 ✕", right: "跟你见面 ✓", why: "见面은 목적어를 바로 받지 않아요 — 跟 + 사람 + 见面." }
      ]
    },
    {
      id: "zh-l2-transit", level: "2", no: 4, emoji: "🚇", title: "교통·표", sub: "지하철, 표 한 장",
      lines: [
        { zh: "一张到首尔的票。", pinyin: "yì zhāng dào Shǒu'ěr de piào", ko: "서울행 표 한 장.", note: "张 = 표 세는 말" },
        { zh: "地铁站在哪儿？", pinyin: "dìtiě zhàn zài nǎr?", ko: "지하철역이 어디예요?", note: "地铁 = 지하철" },
        { zh: "坐几号线？", pinyin: "zuò jǐ hào xiàn?", ko: "몇 호선 타요?", note: "号线 = ~호선" },
        { zh: "末班车几点？", pinyin: "mòbānchē jǐ diǎn?", ko: "막차가 몇 시예요?", note: "末班车 = 막차" },
        { zh: "堵车了。", pinyin: "dǔchē le", ko: "차가 막혀요.", note: "堵车 = 차 막힘" },
        { zh: "我打车去。", pinyin: "wǒ dǎchē qù", ko: "택시 타고 갈게요.", note: "打车 = 택시 잡다" }
      ],
      mistakes: [
        { wrong: "坐车一个票 ✕", right: "买一张票 ✓", why: "표는 张로 세고, 사는 동사는 买예요." },
        { wrong: "我要去首尔到 ✕", right: "我要去首尔 ✓", why: "去 뒤에는 장소만. 到는 '도착하다'예요." }
      ]
    },
    {
      id: "zh-l2-hotel", level: "2", no: 5, emoji: "🏨", title: "호텔 체크인", sub: "예약, 체크아웃",
      lines: [
        { zh: "我预订了房间。", pinyin: "wǒ yùdìng le fángjiān", ko: "방을 예약했어요.", note: "预订 = 예약하다" },
        { zh: "住三晚。", pinyin: "zhù sān wǎn", ko: "3박 묵어요.", note: "晚 = 밤(숙박)" },
        { zh: "有无线网吗？", pinyin: "yǒu wúxiànwǎng ma?", ko: "와이파이 있어요?", note: "无线网 = 와이파이" },
        { zh: "几点退房？", pinyin: "jǐ diǎn tuìfáng?", ko: "체크아웃 몇 시예요?", note: "退房 = 체크아웃" },
        { zh: "我想换房间。", pinyin: "wǒ xiǎng huàn fángjiān", ko: "방을 바꾸고 싶어요.", note: "换 = 바꾸다" },
        { zh: "请帮我叫车。", pinyin: "qǐng bāng wǒ jiào chē", ko: "차 좀 불러 주세요.", note: "叫车 = 차 부르다" }
      ],
      mistakes: [
        { wrong: "住三夜 ✕", right: "住三晚 ✓", why: "숙박 '밤'을 세는 양사는 晚이에요." },
        { wrong: "checkout ✕ (영어 섞기)", right: "退房 ✓", why: "호텔에서 체크아웃은 退房." }
      ]
    },
    {
      id: "zh-l2-weather", level: "2", no: 6, emoji: "🌦️", title: "날씨·계절", sub: "춥다, 비 온다",
      lines: [
        { zh: "今天很冷。", pinyin: "jīntiān hěn lěng", ko: "오늘 추워요.", note: "冷 = 춥다" },
        { zh: "明天会下雨。", pinyin: "míngtiān huì xiàyǔ", ko: "내일 비가 와요.", note: "下雨 = 비 오다" },
        { zh: "天气怎么样？", pinyin: "tiānqì zěnmeyàng?", ko: "날씨 어때요?", note: "怎么样 = 어때" },
        { zh: "春天最美。", pinyin: "chūntiān zuì měi", ko: "봄이 제일 예뻐요.", note: "最 = 가장" },
        { zh: "太热了。", pinyin: "tài rè le", ko: "너무 더워요.", note: "热 = 덥다" },
        { zh: "带伞吧。", pinyin: "dài sǎn ba", ko: "우산 챙기세요.", note: "带 = 챙기다" }
      ],
      mistakes: [
        { wrong: "今天很雨 ✕", right: "今天下雨 ✓", why: "'비가 오다'는 下雨. 雨만으로 서술하지 않아요." },
        { wrong: "我冷 ✕", right: "我很冷 ✓", why: "형용사 술어 앞에는 보통 很을 붙여요." }
      ]
    },
    {
      id: "zh-l2-hobby", level: "2", no: 7, emoji: "🎬", title: "취미·초대", sub: "뭐 좋아해요, 같이 가요",
      lines: [
        { zh: "你喜欢什么？", pinyin: "nǐ xǐhuan shénme?", ko: "뭐 좋아해요?", note: "喜欢 = 좋아하다" },
        { zh: "我喜欢看电影。", pinyin: "wǒ xǐhuan kàn diànyǐng", ko: "영화 보는 걸 좋아해요.", note: "동사 + 동사" },
        { zh: "周末有空吗？", pinyin: "zhōumò yǒu kòng ma?", ko: "주말에 시간 있어요?", note: "有空 = 시간 있다" },
        { zh: "一起去吃饭吧。", pinyin: "yìqǐ qù chīfàn ba", ko: "같이 밥 먹어요.", note: "一起 = 함께" },
        { zh: "我不能去。", pinyin: "wǒ bù néng qù", ko: "못 가요.", note: "能 = ~할 수 있다" },
        { zh: "下次吧。", pinyin: "xià cì ba", ko: "다음에 해요.", note: "下次 = 다음 번" }
      ],
      mistakes: [
        { wrong: "我有空去 ✕ (시간 있다를 有로만)", right: "我有空，一起去吧 ✓", why: "'시간이 있다'는 有空 — 뒤에 동사를 바로 붙이지 않아요." },
        { wrong: "我很喜欢电影看 ✕", right: "我很喜欢看电影 ✓", why: "동사(看)는 喜欢 뒤에 와요." }
      ]
    },
    {
      id: "zh-l2-opinion", level: "2", no: 8, emoji: "💬", title: "의견·동의", sub: "좋은 것 같아요",
      lines: [
        { zh: "我觉得很好。", pinyin: "wǒ juéde hěn hǎo", ko: "좋은 것 같아요.", note: "觉得 = ~라고 생각하다" },
        { zh: "我同意。", pinyin: "wǒ tóngyì", ko: "동의해요.", note: "同意 = 동의" },
        { zh: "不一定吧。", pinyin: "bù yídìng ba", ko: "꼭 그렇진 않아요.", note: "不一定 = 반드시 그렇지는" },
        { zh: "你说得对。", pinyin: "nǐ shuō de duì", ko: "네 말이 맞아요.", note: "说得对 = 맞게 말했다" },
        { zh: "没关系，慢慢来。", pinyin: "méi guānxi, mànman lái", ko: "괜찮아요, 천천히 해요.", note: "慢慢来 = 천천히 하다" },
        { zh: "我不同意。", pinyin: "wǒ bù tóngyì", ko: "저는 동의하지 않아요.", note: "부정은 不 + 동사" }
      ],
      mistakes: [
        { wrong: "我觉得是很好 ✕", right: "我觉得很好 ✓", why: "觉得 뒤에는 형용사가 바로 와요. 是를 넣지 않아요." },
        { wrong: "我很同意 ✕", right: "我完全同意 ✓", why: "同意 앞에는 很을 잘 쓰지 않아요. 강조는 完全." }
      ]
    },
    {
      id: "zh-l2-work", level: "2", no: 9, emoji: "💼", title: "직장·회의", sub: "시작하죠, 언제 납품해요",
      lines: [
        { zh: "我们开始吧。", pinyin: "wǒmen kāishǐ ba", ko: "시작하죠.", note: "吧 = 권유" },
        { zh: "请看一下这个。", pinyin: "qǐng kàn yíxià zhège", ko: "이거 봐 주세요.", note: "一下 = 잠깐" },
        { zh: "什么时候交货？", pinyin: "shénme shíhou jiāohuò?", ko: "언제 납품해요?", note: "交货 = 물건 넘기다" },
        { zh: "我下午回复你。", pinyin: "wǒ xiàwǔ huífù nǐ", ko: "오후에 답 드릴게요.", note: "回复 = 답하다" },
        { zh: "有问题随时问我。", pinyin: "yǒu wèntí suíshí wèn wǒ", ko: "문제 있으면 언제든 물어보세요.", note: "随时 = 언제든" },
        { zh: "辛苦了。", pinyin: "xīnkǔ le", ko: "수고하셨어요.", note: "직장에서 인사" }
      ],
      mistakes: [
        { wrong: "我给回复你 ✕", right: "我给你回复 ✓", why: "동사(回复)는 给 뒤에 와요 — 给你回复." },
        { wrong: "我明天见你公司 ✕", right: "我明天在公司见你 ✓", why: "장소에는 在를 붙여요 — 在公司." }
      ]
    },
    {
      id: "zh-l2-trip", level: "2", no: 10, emoji: "🧳", title: "여행 준비", sub: "비자, 환전, 여권",
      lines: [
        { zh: "我要办签证。", pinyin: "wǒ yào bàn qiānzhèng", ko: "비자를 만들어야 해요.", note: "办 = 처리하다" },
        { zh: "护照带了吗？", pinyin: "hùzhào dài le ma?", ko: "여권 챙겼어요?", note: "护照 = 여권" },
        { zh: "行李太多了。", pinyin: "xíngli tài duō le", ko: "짐이 너무 많아요.", note: "行李 = 짐" },
        { zh: "换钱在哪儿？", pinyin: "huàn qián zài nǎr?", ko: "환전은 어디서 해요?", note: "换钱 = 환전" },
        { zh: "买保险。", pinyin: "mǎi bǎoxiǎn", ko: "보험을 사요.", note: "保险 = 보험" },
        { zh: "一路平安！", pinyin: "yílù píng'ān!", ko: "편안한 여행 되세요!", note: "배웅 인사" }
      ],
      mistakes: [
        { wrong: "我要做签证 ✕", right: "我要办签证 ✓", why: "비자·서류는 办(처리하다)를 써요." },
        { wrong: "我带护照了吗？ ✕", right: "你带护照了吗？ ✓", why: "물을 때 주어는 你예요." }
      ]
    }
  ];

  function byId(id) {
    for (var i = 0; i < MAPS.length; i++) if (MAPS[i].id === id) return MAPS[i];
    return null;
  }

  function byLevel(level) {
    return MAPS.filter(function (m) { return m.level === level; });
  }

  function levelById(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return null;
  }

  function levelName(id) {
    var lv = levelById(id);
    return lv ? lv.name : "";
  }

  function indexOf(map) {
    if (!map) return -1;
    for (var i = 0; i < MAPS.length; i++) if (MAPS[i].id === map.id) return i;
    return -1;
  }

  function nextOf(id) {
    var m = byId(id);
    var i = indexOf(m);
    if (i < 0 || i + 1 >= MAPS.length) return null;
    return MAPS[i + 1];
  }

  /** 지도 하나를 복습 항목(단골 실수 고치기)으로 만듭니다. */
  function sipItem(map, mistakeIndex) {
    if (!map || !map.mistakes || !map.mistakes[mistakeIndex]) return null;
    var mk = map.mistakes[mistakeIndex];
    var answer = String(mk.right).replace(/\s*✓.*$/, "").trim();
    var others = [];
    MAPS.forEach(function (m) {
      m.mistakes.forEach(function (x) {
        var r = String(x.right).replace(/\s*✓.*$/, "").trim();
        if (r && r !== answer && others.indexOf(r) < 0) others.push(r);
      });
    });
    var choices = others.slice(0, 3);
    if (choices.length < 3) {
      // 같은 지도 안의 문장으로 채웁니다.
      map.lines.forEach(function (l) {
        if (choices.length >= 3) return;
        if (l.zh && l.zh !== answer && choices.indexOf(l.zh) < 0) choices.push(l.zh);
      });
    }
    choices.push(answer);
    return {
      id: "nodetour-" + map.id + "-" + (mistakeIndex || 0), lang: "zh", source: "nodetour", kind: "output",
      ask: "한국인이 자주 틀리는 문장 — 바른 표현을 고르세요",
      prompt: String(mk.wrong).replace(/\s*✕.*$/, "").trim(),
      sub: map.title,
      answer: answer, choices: choices, reading: "", note: mk.why || "",
      speak: answer, unitNo: 0
    };
  }

  /** A4 한 장 인쇄용 데이터 (요약지 / 문제지) */
  function printModel(map, mode) {
    if (!map) return null;
    var quiz = mode === "quiz";
    return {
      mode: quiz ? "quiz" : "summary",
      title: "한 장 중국어 지도 · " + map.title,
      sub: levelName(map.level) + " · " + map.lines.length + "문장 · " + (quiz ? "문제지" : "요약지"),
      emoji: map.emoji,
      rows: map.lines.map(function (l, i) {
        return { no: i + 1, zh: l.zh, pinyin: l.pinyin, ko: l.ko, note: l.note };
      }),
      mistakes: map.mistakes.map(function (m) {
        return { wrong: m.wrong, right: m.right, why: m.why };
      }),
      takeaway: String((map.sub || "") + " — 소리 내어 3번, 써 보기 1번.")
    };
  }

  function counts() {
    var out = { total: MAPS.length };
    LEVELS.forEach(function (lv) { out[lv.id] = byLevel(lv.id).length; });
    return out;
  }

  global.KING_NODETOUR = {
    levels: LEVELS,
    maps: MAPS,
    byId: byId,
    byLevel: byLevel,
    levelById: levelById,
    levelName: levelName,
    nextOf: nextOf,
    sipItem: sipItem,
    printModel: printModel,
    counts: counts
  };
})(typeof window !== "undefined" ? window : this);
