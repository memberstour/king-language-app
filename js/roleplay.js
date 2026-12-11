/* 킹링고 — 상황별 1:1 롤플레이 (영어드림 스타일)
 * 원어민 대사 → 내 응답 3개(자연스러운 표현 1 + 어색한 표현 2) → 즉각 교정.
 * 고른 표현이 어색하면 교정 문장이 간격 반복 복습(store.js sip)으로 들어갑니다.
 * 지금은 영어 시나리오만 있습니다. (중국어·일본어는 다음 업데이트)
 */
(function (global) {
  "use strict";

  var TRACKS = [
    { id: "daily", name: "일상", emoji: "🏠" },
    { id: "travel", name: "여행", emoji: "✈️" },
    { id: "business", name: "비즈니스", emoji: "💼" }
  ];

  var SCENARIOS = [
    /* ================= 일상 ================= */
    {
      id: "rp-daily-cafe", track: "daily", emoji: "☕", title: "카페 주문", level: "초급",
      place: "카페 카운터", goal: "음료를 주문하고 포장·매장 여부까지 말해요",
      turns: [
        {
          npc: "Hi there! What can I get for you today?", npcKo: "안녕하세요! 오늘 뭐 드릴까요?",
          options: [
            { text: "Could I get a large Americano, please?", ko: "큰 아메리카노 한 잔 주세요.", ok: true },
            { text: "Give me a large Americano.", ko: "큰 아메리카노 줘.", why: "Give me는 명령처럼 들려요. 주문은 Could I get ...?으로 부드럽게 말해요." },
            { text: "I want a large Americano is drink.", ko: "나는 큰 아메리카노를 마시는 것이다.", why: "I want 뒤에 be동사 문장을 붙이면 틀려요. I want a large Americano. 또는 Could I get a large Americano?" }
          ],
          tip: "주문은 Could I get + 음료? 로 시작하면 가장 자연스러워요."
        },
        {
          npc: "Sure. Hot or iced?", npcKo: "네. 뜨겁게 드릴까요, 아이스로 드릴까요?",
          options: [
            { text: "Iced, please.", ko: "아이스로 주세요.", ok: true },
            { text: "Yes, ice.", ko: "네, 얼음.", why: "Hot or iced?는 골라 달라는 질문이에요. Yes가 아니라 Iced, please.로 골라 답해요." },
            { text: "I want to drink iced coffee now.", ko: "지금 아이스 커피를 마시고 싶어요.", why: "질문은 뜨거운지 차가운지만 묻고 있어요. Iced, please.처럼 짧게 골라 답해요." }
          ],
          tip: "A or B? 질문에는 Yes 대신 고른 쪽만 말하면 됩니다."
        },
        {
          npc: "For here or to go?", npcKo: "매장에서 드실 건가요, 포장인가요?",
          options: [
            { text: "To go, please.", ko: "포장해 주세요.", ok: true },
            { text: "I will go out.", ko: "나갈 거예요.", why: "'For here or to go?'는 포장인지 매장인지 묻는 말이에요. To go, please.로 답해요." },
            { text: "Yes, take out is okay.", ko: "네, 포장 괜찮아요.", why: "Take out도 통하지만 Yes로 시작하면 질문에 맞지 않아요. To go, please.가 가장 흔해요." }
          ],
          tip: "포장은 To go, please. / 매장은 For here, please.예요."
        },
        {
          npc: "All set! That'll be four dollars fifty.", npcKo: "다 됐습니다! 4달러 50센트입니다.",
          options: [
            { text: "Here you go. Could I get a receipt?", ko: "여기요. 영수증 받을 수 있을까요?", ok: true },
            { text: "Give me receipt.", ko: "영수증 줘.", why: "Give me는 무뚝뚝해요. Could I get a receipt? / Can I have a receipt?로 말해요." },
            { text: "Receipt is need.", ko: "영수증이 필요하다.", why: "문법이 어색해요. I need a receipt. 또는 Could I get a receipt?로 말해요." }
          ],
          tip: "돈을 낼 땐 Here you go. 한마디를 붙이면 자연스러워요."
        }
      ]
    },
    {
      id: "rp-daily-directions", track: "daily", emoji: "🗺️", title: "길 묻기", level: "초급",
      place: "길거리", goal: "지나가는 사람에게 역 가는 길을 물어요",
      turns: [
        {
          npc: "Oh, hi! You look like you're looking for something.", npcKo: "아, 안녕하세요! 뭘 찾고 계신 것 같아요.",
          options: [
            { text: "Yes, could you tell me how to get to the station?", ko: "네, 역에 어떻게 가는지 알려 주시겠어요?", ok: true },
            { text: "Station is where?", ko: "역은 어디?", why: "단어만 늘어놓으면 무뚝뚝해요. Could you tell me how to get to the station?처럼 묻는 문장으로 말해요." },
            { text: "I want to know station way.", ko: "역 가는 길을 알고 싶어요.", why: "station way는 영어식이 아니에요. how to get to the station으로 말해요." }
          ],
          tip: "길을 물을 땐 Could you tell me how to get to ...?가 정중하고 분명해요."
        },
        {
          npc: "Sure. Go straight for two blocks, then turn left at the bank.", npcKo: "네. 두 블록 직진하시고 은행에서 왼쪽으로 도세요.",
          options: [
            { text: "Is it far from here?", ko: "여기서 먼가요?", ok: true },
            { text: "How much distance is it?", ko: "거리가 얼마나 되나요?", why: "거리는 How far is it?로 물어요. How much distance는 쓰지 않아요." },
            { text: "Two blocks is how long?", ko: "두 블록은 얼마나 걸리나요?", why: "시간을 물을 땐 How long does it take?라고 해요." }
          ],
          tip: "거리는 How far is it?, 걸리는 시간은 How long does it take?예요."
        },
        {
          npc: "About ten minutes on foot.", npcKo: "걸어서 10분쯤 걸려요.",
          options: [
            { text: "Great, thank you so much!", ko: "좋네요, 정말 고마워요!", ok: true },
            { text: "Okay. Bye.", ko: "알겠어요. 안녕.", why: "짧아도 고마움을 한마디 붙이면 훨씬 좋아요. Thank you so much!" },
            { text: "I know. I will walk.", ko: "알아요. 걸어갈게요.", why: "친절을 받았으니 Thank you로 답해요." }
          ],
          tip: "도움을 받은 뒤 Thank you so much! 한마디가 관계를 부드럽게 해요."
        }
      ]
    },
    {
      id: "rp-daily-store", track: "daily", emoji: "🛒", title: "편의점·마트 계산", level: "초급",
      place: "편의점 계산대", goal: "물건 위치를 묻고 계산까지 해요",
      turns: [
        {
          npc: "Hi! Did you find everything you were looking for?", npcKo: "안녕하세요! 찾으시는 물건은 다 찾으셨어요?",
          options: [
            { text: "I couldn't find the milk. Which aisle is it in?", ko: "우유를 못 찾았어요. 어느 통로에 있나요?", ok: true },
            { text: "Where milk?", ko: "우유 어디?", why: "Where is the milk?처럼 be동사를 넣어야 문장이 돼요. Where milk?는 문장이 아니에요." },
            { text: "I am looking milk but no.", ko: "우유를 찾는데 없어요.", why: "looking for milk처럼 for를 넣고 I couldn't find the milk.로 말하면 자연스러워요." }
          ],
          tip: "물건 위치는 Which aisle is it in? / Where can I find ...?로 물어요."
        },
        {
          npc: "It's in aisle three, next to the eggs. Anything else?", npcKo: "3번 통로, 달걀 옆에 있어요. 더 필요하신 건요?",
          options: [
            { text: "No, that's all. How much is it?", ko: "아니요, 다 됐어요. 얼마예요?", ok: true },
            { text: "No. Price?", ko: "아니요. 가격?", why: "한 단어 질문은 무뚝뚝해요. How much is it?으로 물어요." },
            { text: "I don't have anything else things.", ko: "다른 물건은 없어요.", why: "anything else things는 겹쳐서 어색해요. No, that's all.이면 충분해요." }
          ],
          tip: "그만 살 땐 No, that's all. How much is it?이면 충분해요."
        },
        {
          npc: "That's three dollars. Card or cash?", npcKo: "3달러입니다. 카드로 하시겠어요, 현금으로 하시겠어요?",
          options: [
            { text: "Card, please. Could I also get a bag?", ko: "카드로 해 주세요. 봉투도 하나 주시겠어요?", ok: true },
            { text: "Card is okay, and bag please.", ko: "카드 괜찮고, 봉투 주세요.", why: "Card, please.처럼 짧게 답하고 봉투는 Could I get a bag?으로 따로 물어요." },
            { text: "I will pay card and give me bag.", ko: "카드로 낼게요 그리고 봉투 줘.", why: "pay card는 어색해요. I'll pay by card.가 맞고, Give me보다 Could I get a bag?이 부드러워요." }
          ],
          tip: "결제 수단은 Card, please. / Cash, please.로 짧게 답해요."
        }
      ]
    },
    {
      id: "rp-daily-neighbor", track: "daily", emoji: "👋", title: "이웃과 스몰토크", level: "중급",
      place: "아파트 복도", goal: "새로 이사한 이웃과 편하게 인사하고 대화를 이어요",
      turns: [
        {
          npc: "Morning! You moved in last week, right? I'm Sarah, from 302.", npcKo: "좋은 아침이에요! 지난주에 이사 오셨죠? 저는 302호 사라예요.",
          options: [
            { text: "Hi Sarah, nice to meet you. I'm Seungwoo from 501.", ko: "안녕하세요 사라, 반가워요. 저는 501호 승우예요.", ok: true },
            { text: "I am Seungwoo. And you?", ko: "저는 승우예요. 당신은요?", why: "이미 이름을 말했으니 And you?는 어색해요. Nice to meet you로 받아 주세요." },
            { text: "Yes, moving last week. My name Seungwoo.", ko: "네, 지난주에 이사 중. 제 이름 승우.", why: "과거는 I moved in last week., 이름은 My name is Seungwoo.로 be동사를 빠뜨리지 마세요." }
          ],
          tip: "Nice to meet you + 내 이름·호수 순서로 받으면 자연스러워요."
        },
        {
          npc: "So, what do you do for fun?", npcKo: "그래서, 재미로 뭐 하세요?",
          options: [
            { text: "I like running and listening to music. How about you?", ko: "달리기와 음악 듣기를 좋아해요. 사라는요?", ok: true },
            { text: "My hobby is running and music listening.", ko: "제 취미는 달리기와 음악 듣기예요.", why: "My hobby is는 조금 딱딱해요. What do you do for fun?에는 I like ...로 답해요." },
            { text: "I do fun with running.", ko: "달리기로 재미를 봐요.", why: "do fun은 쓰지 않아요. 질문의 for fun을 그대로 따라 말하지 말고 I like ...로 답해요." }
          ],
          tip: "What do you do for fun?에는 I like + -ing로 답하면 편해요."
        },
        {
          npc: "Nice! The river trail is great for running. See you around!", npcKo: "좋네요! 강변 길이 달리기 좋아요. 또 봐요!",
          options: [
            { text: "Thanks for the tip! See you around.", ko: "알려 줘서 고마워요! 또 봐요.", ok: true },
            { text: "Yes. Good bye.", ko: "네. 안녕히.", why: "인사말에는 See you around! / Have a good one!으로 받아 주면 자연스러워요." },
            { text: "I will go river trail running tomorrow maybe.", ko: "내일 아마 강변 길에서 달릴 거예요.", why: "이야기를 이어 가도 좋지만 짧게 Thanks for the tip! See you around.가 깔끔해요." }
          ],
          tip: "헤어질 땐 See you around! / Have a good one!이 편해요."
        }
      ]
    },

    /* ================= 여행 ================= */
    {
      id: "rp-travel-airport", track: "travel", emoji: "🛫", title: "공항 입국 심사", level: "중급",
      place: "입국 심사대", goal: "입국 목적·숙소·기간을 또박또박 답해요",
      turns: [
        {
          npc: "Next, please. Passport?", npcKo: "다음 분. 여권 주세요.",
          options: [
            { text: "Here you are.", ko: "여기 있습니다.", ok: true },
            { text: "Yes, this is my passport please take.", ko: "네, 이게 제 여권이니 가져가세요.", why: "여권을 건넬 땐 Here you are. 한마디면 충분해요." },
            { text: "Passport is in my bag wait.", ko: "여권은 가방에 있으니 기다리세요.", why: "여권을 바로 꺼내 Here you are.로 건네요." }
          ],
          tip: "물건을 건넬 때 Here you are. / Here you go.를 써요."
        },
        {
          npc: "Thank you. What's the purpose of your visit?", npcKo: "고맙습니다. 방문 목적이 무엇인가요?",
          options: [
            { text: "I'm here for sightseeing for ten days.", ko: "열흘 동안 관광하러 왔어요.", ok: true },
            { text: "I come to travel.", ko: "여행하러 와요.", why: "지금 도착한 상태이니 I'm here to travel. / I'm here for sightseeing.로 말해요." },
            { text: "Purpose is tour.", ko: "목적은 관광.", why: "Purpose is tour는 딱딱해요. I'm here for sightseeing.이 자연스러워요." }
          ],
          tip: "입국 목적은 I'm here for + 명사 / I'm here to + 동사로 답해요."
        },
        {
          npc: "Where are you staying?", npcKo: "어디에 머무르시나요?",
          options: [
            { text: "I'm staying at the Marina Bay Hotel downtown.", ko: "시내에 있는 마리나 베이 호텔에 묵어요.", ok: true },
            { text: "I stay Marina Bay Hotel.", ko: "마리나 베이 호텔에 있어요.", why: "정해진 예정은 I'm staying at ...로 말하고 at을 빠뜨리지 마세요." },
            { text: "Hotel is Marina, downtown is stay.", ko: "호텔은 마리나, 시내에 머묾.", why: "어순이 무너졌어요. I'm staying at the Marina Bay Hotel downtown.으로 말해요." }
          ],
          tip: "숙소는 I'm staying at + 호텔 이름으로 답해요."
        },
        {
          npc: "And how long will you be staying?", npcKo: "얼마나 머무르실 건가요?",
          options: [
            { text: "For ten days. I fly back on the 21st.", ko: "열흘요. 21일에 돌아갑니다.", ok: true },
            { text: "Ten days is my schedule.", ko: "열흘이 제 일정이에요.", why: "For ten days.처럼 for로 기간을 말하면 자연스러워요." },
            { text: "I will stay until ten days.", ko: "열흘까지 머물 거예요.", why: "until은 끝나는 시점에 써요. 기간은 for ten days예요." }
          ],
          tip: "기간은 for + 숫자 + days, 끝나는 날은 on / until로 말해요."
        }
      ]
    },
    {
      id: "rp-travel-hotel", track: "travel", emoji: "🏨", title: "호텔 체크인", level: "중급",
      place: "호텔 프런트", goal: "예약을 확인하고 조식·와이파이까지 물어요",
      turns: [
        {
          npc: "Good evening. Do you have a reservation?", npcKo: "안녕하세요. 예약하셨을까요?",
          options: [
            { text: "Yes, I have a reservation under the name Lee.", ko: "네, 이 이름으로 예약했어요.", ok: true },
            { text: "Yes, my reservation is Lee name.", ko: "네, 제 예약은 이 이름이에요.", why: "예약자 이름은 under the name Lee로 말해요." },
            { text: "I book a room yesterday.", ko: "어제 방을 예약해요.", why: "예약한 사실은 I have a reservation으로 말해요. I booked a room yesterday도 가능해요." }
          ],
          tip: "예약은 I have a reservation under the name ...으로 말해요."
        },
        {
          npc: "Let me check... Yes, two nights. May I see your passport?", npcKo: "확인해 볼게요... 네, 이틀이군요. 여권 볼 수 있을까요?",
          options: [
            { text: "Of course. Here it is.", ko: "물론이죠. 여기 있습니다.", ok: true },
            { text: "Passport? Why?", ko: "여권? 왜요?", why: "요청에는 Of course. Here it is.로 답해요." },
            { text: "I don't have passport now.", ko: "지금 여권이 없어요.", why: "여권을 보여 달라는 요청이니 Here it is.로 건네요." }
          ],
          tip: "요청을 받으면 Of course. Here it is.로 부드럽게 답해요."
        },
        {
          npc: "Thank you. Breakfast is from seven to ten on the second floor.", npcKo: "감사합니다. 조식은 2층에서 7시부터 10시까지예요.",
          options: [
            { text: "Great, what time is check-out?", ko: "좋네요, 체크아웃은 몇 시인가요?", ok: true },
            { text: "Breakfast is free?", ko: "조식은 무료인가요?", why: "궁금한 걸 물어도 좋아요. 다만 Is breakfast free?처럼 be동사로 시작하세요." },
            { text: "What time check out is?", ko: "체크아웃 몇 시예요?", why: "어순이 틀렸어요. What time is check-out?으로 물어요." }
          ],
          tip: "질문 어순은 What time is check-out? / Is breakfast free?예요."
        },
        {
          npc: "Check-out is at eleven. Here's your key card, room 508.", npcKo: "체크아웃은 11시입니다. 508호 키카드 여기 있습니다.",
          options: [
            { text: "Thank you. Is the Wi-Fi password on the card?", ko: "고마워요. 와이파이 비밀번호가 카드에 있나요?", ok: true },
            { text: "Wi-Fi password?", ko: "와이파이 비밀번호?", why: "한 단어로 묻기보다 Could you tell me the Wi-Fi password?로 물어요." },
            { text: "I want Wi-Fi password give me.", ko: "와이파이 비밀번호를 주세요.", why: "어순이 어색해요. Could I get the Wi-Fi password?로 말해요." }
          ],
          tip: "호텔에서 필요한 건 Could I get ...? / Could you tell me ...?로 물어요."
        }
      ]
    },
    {
      id: "rp-travel-restaurant", track: "travel", emoji: "🍽️", title: "식당 주문", level: "초급",
      place: "레스토랑", goal: "자리를 잡고 메뉴를 주문해요",
      turns: [
        {
          npc: "Good evening. How many in your party?", npcKo: "안녕하세요. 몇 분이세요?",
          options: [
            { text: "A table for two, please.", ko: "두 명 자리 부탁해요.", ok: true },
            { text: "We are two people number.", ko: "우리는 두 명 숫자예요.", why: "인원은 Two, please. / A table for two, please.로 짧게 말해요." },
            { text: "I want table two.", ko: "테이블 두 개 주세요.", why: "테이블 두 개가 아니라 두 명이에요. A table for two, please." }
          ],
          tip: "인원은 A table for two, please.가 가장 자연스러워요."
        },
        {
          npc: "Right this way. Are you ready to order?", npcKo: "이쪽으로 오세요. 주문하시겠어요?",
          options: [
            { text: "Yes, I'll have the grilled chicken, please.", ko: "네, 그릴드 치킨으로 주세요.", ok: true },
            { text: "I eat grilled chicken.", ko: "그릴드 치킨을 먹어요.", why: "주문은 I'll have ... / I'd like ...로 말해요. I eat은 습관을 말할 때 써요." },
            { text: "Grilled chicken give.", ko: "그릴드 치킨 줘.", why: "Give만 쓰면 명령조예요. I'll have the grilled chicken, please." }
          ],
          tip: "주문은 I'll have + 메뉴, please.로 말해요."
        },
        {
          npc: "Sure. Anything to drink?", npcKo: "네. 마실 것은요?",
          options: [
            { text: "Just water, please. And could you make it not spicy?", ko: "물만 주세요. 그리고 맵지 않게 해 주시겠어요?", ok: true },
            { text: "Water and no spicy.", ko: "물 그리고 맵지 않게.", why: "no spicy는 어색해요. not spicy / mild로 말해요." },
            { text: "I don't want spicy food give water.", ko: "매운 음식 싫으니 물 줘.", why: "두 가지를 한 문장에 욱여넣었어요. Just water, please. Could you make it not spicy?로 나눠 말해요." }
          ],
          tip: "맵기 조절은 Could you make it not spicy?로 부탁해요."
        },
        {
          npc: "Of course. Would you like anything else?", npcKo: "물론이죠. 더 필요한 건 없으세요?",
          options: [
            { text: "That's all for now. Thank you.", ko: "지금은 이게 다예요. 고마워요.", ok: true },
            { text: "No, finish.", ko: "아니요, 끝.", why: "That's all for now.가 자연스러워요. Finish만 쓰면 어색해요." },
            { text: "Nothing more things.", ko: "더 이상 물건 없어요.", why: "That's all. / Nothing else, thanks.로 말해요." }
          ],
          tip: "더 필요 없을 땐 That's all for now.로 말해요."
        }
      ]
    },
    {
      id: "rp-travel-taxi", track: "travel", emoji: "🚕", title: "택시 타기", level: "초급",
      place: "택시 안", goal: "목적지를 말하고 요금을 확인해요",
      turns: [
        {
          npc: "Where to?", npcKo: "어디로 모실까요?",
          options: [
            { text: "Could you take me to Central Station, please?", ko: "센트럴 역으로 가 주시겠어요?", ok: true },
            { text: "Go Central Station.", ko: "센트럴 역 가.", why: "Go ...는 명령조예요. Could you take me to ...?로 부탁해요." },
            { text: "I want going Central Station.", ko: "센트럴 역에 가고 싶어요.", why: "want going은 틀려요. I'd like to go to ... / Could you take me to ...?로 말해요." }
          ],
          tip: "목적지는 Could you take me to ...?로 말해요."
        },
        {
          npc: "Sure. It's about twenty minutes with traffic.", npcKo: "네. 차가 막혀서 20분쯤 걸려요.",
          options: [
            { text: "How much will it cost, roughly?", ko: "요금이 대략 얼마나 나올까요?", ok: true },
            { text: "How much money pay?", ko: "돈 얼마 내요?", why: "How much will it cost? / About how much is it?로 물어요." },
            { text: "Twenty minutes is money how much?", ko: "20분은 돈 얼마예요?", why: "문장이 엉켰어요. About how much will it be?로 물어요." }
          ],
          tip: "요금은 How much will it cost?로 물어요."
        },
        {
          npc: "Around fifteen dollars. Here we are.", npcKo: "15달러쯤이에요. 도착했습니다.",
          options: [
            { text: "Keep the change. Thank you!", ko: "거스름돈은 가지세요. 고마워요!", ok: true },
            { text: "No change give back.", ko: "거스름돈 안 줘도 돼요.", why: "거스름돈을 안 받을 땐 Keep the change.라고 해요." },
            { text: "Fifteen dollar, here, change no.", ko: "15달러, 여기, 거스름 없음.", why: "Keep the change. 한 문장이면 충분해요." }
          ],
          tip: "거스름돈을 남길 땐 Keep the change.라고 해요."
        }
      ]
    },

    /* ================= 비즈니스 ================= */
    {
      id: "rp-biz-intro", track: "business", emoji: "🤝", title: "첫인사 스몰토크", level: "중급",
      place: "출장지 오피스", goal: "처음 만난 동료와 인사하고 대화를 이어요",
      turns: [
        {
          npc: "Hi, I'm Daniel from the marketing team. Nice to finally meet you.", npcKo: "안녕하세요, 마케팅팀 다니엘입니다. 드디어 만나서 반가워요.",
          options: [
            { text: "Nice to meet you too, Daniel. I'm Seungwoo from sales.", ko: "저도 반가워요, 다니엘. 저는 영업팀 승우예요.", ok: true },
            { text: "Nice meet you. I am sales Seungwoo.", ko: "반가워. 나는 영업 승우.", why: "Nice to meet you처럼 to를 넣고, I'm Seungwoo from sales. 순서로 말해요." },
            { text: "Yes, finally meet.", ko: "네, 드디어 만나네요.", why: "상대 인사에는 Nice to meet you too.로 받아 주세요." }
          ],
          tip: "첫인사는 Nice to meet you too. + 소속과 이름 순서로 받아요."
        },
        {
          npc: "How long have you been with the company?", npcKo: "회사에는 얼마나 계셨어요?",
          options: [
            { text: "I've been here for about three years.", ko: "여기 온 지 3년쯤 됐어요.", ok: true },
            { text: "I work here three years.", ko: "여기서 3년 일해요.", why: "계속 이어지는 기간은 I've been here for three years.로 말해요." },
            { text: "Three years ago I start.", ko: "3년 전에 시작했어요.", why: "시작 시점이 아니라 기간을 묻고 있어요. I've been here for three years." }
          ],
          tip: "How long have you...?에는 I've been ... for + 기간으로 답해요."
        },
        {
          npc: "Nice. Is this your first time in Singapore?", npcKo: "좋네요. 싱가포르는 처음이세요?",
          options: [
            { text: "Yes, it is. I'm looking forward to the workshop.", ko: "네, 처음이에요. 워크숍이 기대돼요.", ok: true },
            { text: "Yes, first time is.", ko: "네, 처음이에요.", why: "Yes, it is.로 받고 이야기를 이어 가요." },
            { text: "No, I come Singapore before two times.", ko: "아니요, 전에 두 번 왔어요.", why: "두 번 왔으면 It's my second time. / I've been here before.로 말해요." }
          ],
          tip: "Yes, it is. / Actually, I've been here before.로 짧게 받고 화제를 이어요."
        }
      ]
    },
    {
      id: "rp-biz-meeting", track: "business", emoji: "💼", title: "회의 의견 내기", level: "중급",
      place: "회의실", goal: "일정에 대한 의견을 이유와 대안까지 말해요",
      turns: [
        {
          npc: "Let's move on to the schedule. What do you think about launching in March?", npcKo: "일정으로 넘어가죠. 3월 출시 어떻게 생각하세요?",
          options: [
            { text: "I think March is a bit tight. Could we push it to April?", ko: "3월은 조금 빠듯한 것 같아요. 4월로 미룰 수 있을까요?", ok: true },
            { text: "March is no good. Change April.", ko: "3월 안 좋아요. 4월로 바꿔요.", why: "반대할 땐 이유와 함께 I think ... Could we ...?로 부드럽게 말해요." },
            { text: "I am not agree March.", ko: "저는 3월에 동의하지 않아요.", why: "agree는 be동사와 쓰지 않아요. I don't agree with March. 또는 I'm not sure about March." }
          ],
          tip: "의견은 I think ... / Could we ...?로 부드럽게 꺼내요."
        },
        {
          npc: "Interesting. Why do you feel that way?", npcKo: "흥미롭네요. 왜 그렇게 생각하세요?",
          options: [
            { text: "Because the testing phase needs at least six weeks.", ko: "테스트 기간이 최소 6주 필요하기 때문이에요.", ok: true },
            { text: "Because testing is long.", ko: "테스트가 길어서요.", why: "근거를 구체적으로 Because + 문장으로 말해요." },
            { text: "The reason is because testing phase very much need.", ko: "이유는 테스트 단계가 많이 필요하기 때문.", why: "The reason is because는 겹쳐요. Because we need six weeks for testing.으로 말해요." }
          ],
          tip: "이유는 Because + 완전한 문장으로 말해요."
        },
        {
          npc: "That's a fair point. But the client wants it earlier.", npcKo: "일리 있는 말씀이에요. 그런데 고객사가 더 일찍을 원합니다.",
          options: [
            { text: "I understand. Then how about an early-April launch with a beta in March?", ko: "이해해요. 그럼 3월에 베타, 4월 초 출시는 어떨까요?", ok: true },
            { text: "Client is wrong.", ko: "고객이 틀렸어요.", why: "상대를 부정하기보다 I understand. Then how about ...?으로 대안을 내요." },
            { text: "Then April is must.", ko: "그럼 4월이 필수예요.", why: "must는 명령처럼 들려요. I'd suggest April. / How about April?이 부드러워요." }
          ],
          tip: "반대 의견 뒤엔 I understand. + 대안 제안이 회의에서 강해요."
        },
        {
          npc: "I like that. Can you share the beta plan by Friday?", npcKo: "좋네요. 금요일까지 베타 계획을 공유해 주실 수 있나요?",
          options: [
            { text: "Sure, I'll send it by Thursday afternoon.", ko: "네, 목요일 오후까지 보낼게요.", ok: true },
            { text: "Yes. I send Friday maybe.", ko: "네. 금요일에 아마 보내요.", why: "확답은 Sure, I'll send it by Thursday.처럼 약속으로 말해요." },
            { text: "Okay I will try sending until Friday.", ko: "네, 금요일까지 보내 볼게요.", why: "until은 계속 이어지는 느낌이에요. by Friday(~까지)를 써요." }
          ],
          tip: "기한 약속은 I'll send it by + 요일로 말해요."
        }
      ]
    },
    {
      id: "rp-biz-schedule", track: "business", emoji: "📅", title: "일정 조율", level: "중급",
      place: "업무 통화", goal: "회의 시간을 잡고 초대 메일까지 약속해요",
      turns: [
        {
          npc: "Could we set up a call to go over the proposal?", npcKo: "제안서를 검토할 통화를 잡을 수 있을까요?",
          options: [
            { text: "Sure. Would Tuesday afternoon work for you?", ko: "네. 화요일 오후 어떠세요?", ok: true },
            { text: "Yes, call Tuesday.", ko: "네, 화요일 통화해요.", why: "일정을 물을 땐 Would Tuesday afternoon work for you?로 제안해요." },
            { text: "I am free, you decide.", ko: "저는 괜찮으니 정하세요.", why: "상대에게 맡겨도 후보를 내는 게 좋아요. How about Tuesday afternoon?" }
          ],
          tip: "일정 제안은 Would + 요일 + work for you?로 물어요."
        },
        {
          npc: "Tuesday doesn't work for me. I have a client meeting all afternoon.", npcKo: "화요일은 어려워요. 오후 내내 고객 미팅이 있어요.",
          options: [
            { text: "No problem. How about Wednesday morning?", ko: "괜찮아요. 수요일 오전은 어떠세요?", ok: true },
            { text: "Then when?", ko: "그럼 언제요?", why: "짧게 되묻기보다 후보를 내요. How about Wednesday morning?" },
            { text: "You must make time Tuesday.", ko: "화요일에 시간을 내야 해요.", why: "must는 압박으로 들려요. Then how about Wednesday?" }
          ],
          tip: "안 될 땐 No problem. + 다른 후보로 이어요."
        },
        {
          npc: "Wednesday at ten works. Can you send an invite?", npcKo: "수요일 10시 괜찮아요. 초대장 보내 주실 수 있나요?",
          options: [
            { text: "Will do. I'll send it right after this call.", ko: "그럴게요. 통화 끝나고 바로 보낼게요.", ok: true },
            { text: "Yes, invite is send.", ko: "네, 초대장은 보내짐.", why: "Will do. I'll send it right after this call.로 확답해요." },
            { text: "I will do invite maybe today.", ko: "오늘 아마 초대할게요.", why: "maybe는 약속을 흐려요. I'll send the invite today.로 분명히 말해요." }
          ],
          tip: "확답은 Will do. / I'll send it today.로 분명하게 해요."
        },
        {
          npc: "Perfect. Should we include the design team?", npcKo: "완벽해요. 디자인팀도 넣을까요?",
          options: [
            { text: "Good idea. I'll add them to the invite.", ko: "좋은 생각이에요. 초대에 추가할게요.", ok: true },
            { text: "Yes include.", ko: "네 포함.", why: "Good idea. I'll add them to the invite.처럼 한 문장으로 받아요." },
            { text: "Design team is need?", ko: "디자인팀 필요해요?", why: "필요한지 물을 땐 Do we need the design team?이에요." }
          ],
          tip: "동의하며 다음 행동을 말하면 회의가 매끄러워요."
        }
      ]
    },
    {
      id: "rp-biz-call", track: "business", emoji: "📞", title: "전화 응대", level: "중급",
      place: "회사 전화", goal: "전화로 담당자를 찾고 메시지를 남겨요",
      turns: [
        {
          npc: "Good morning, Hanul Trading. How may I help you?", npcKo: "안녕하세요, 한울무역입니다. 무엇을 도와드릴까요?",
          options: [
            { text: "Hi, this is Seungwoo Lee from Misoft. Could I speak to Ms. Park?", ko: "안녕하세요, 미소프트 이승우입니다. 박 부장님과 통화할 수 있을까요?", ok: true },
            { text: "I am Seungwoo. Park please.", ko: "나는 승우예요. 박 씨 주세요.", why: "전화에서는 This is ...로 이름을 말하고, Could I speak to ...?로 연결을 부탁해요." },
            { text: "Connect Park.", ko: "박 씨 연결해.", why: "Connect는 명령조예요. Could you put me through to Ms. Park?로 부탁해요." }
          ],
          tip: "전화 첫마디는 This is + 이름, 연결은 Could I speak to ...?예요."
        },
        {
          npc: "She's in a meeting right now. Would you like to leave a message?", npcKo: "지금 회의 중이세요. 메시지를 남기시겠어요?",
          options: [
            { text: "Yes, could you ask her to call me back after three?", ko: "네, 3시 이후에 다시 전화해 달라고 전해 주시겠어요?", ok: true },
            { text: "Tell her call me.", ko: "나한테 전화하라고 해.", why: "Tell her to call me back, please.처럼 부탁해요." },
            { text: "Message is calling me back.", ko: "메시지는 나에게 다시 전화.", why: "메시지는 Could you ask her to call me back?로 남겨요." }
          ],
          tip: "메시지는 Could you ask her to ...?로 정중히 남겨요."
        },
        {
          npc: "Of course. Does she have your number?", npcKo: "그럼요. 제 번호를 가지고 계실까요?",
          options: [
            { text: "Yes, she does. I'll also send an email just in case.", ko: "네, 가지고 계실 거예요. 혹시 몰라 메일도 보낼게요.", ok: true },
            { text: "Yes she have.", ko: "네 그녀는 가져요.", why: "Does she...?에는 Yes, she does.로 답해요." },
            { text: "Number is in my email maybe.", ko: "번호는 아마 제 메일에 있어요.", why: "Yes, she does.처럼 분명히 답하고 덧붙여요." }
          ],
          tip: "Does she...? 질문에는 Yes, she does. / No, she doesn't.로 답해요."
        }
      ]
    }
  ];

  /* ============================================================
   * 💬 한국어 힌트 도우미 — 턴마다 「이거 영어로 뭐라고 해?」
   * 그 상황에서 말하고 싶은 한국어 의도 2~3개와 바로 쓸 수 있는 영어 표현.
   * ============================================================ */
  var HINTS = {
    "rp-daily-cafe": [
      [
        { ko: "아메리카노 한 잔 주문하고 싶어요", en: "Could I get an Americano, please?", mean: "아메리카노 한 잔 주시겠어요?" },
        { ko: "사이즈 큰 걸로 주세요", en: "A large one, please.", mean: "큰 걸로 주세요." },
        { ko: "아직 고르는 중이에요", en: "I'm still deciding, thanks.", mean: "아직 고르고 있어요, 괜찮아요." }
      ],
      [
        { ko: "아이스로 주세요", en: "Iced, please.", mean: "아이스로 주세요." },
        { ko: "따뜻한 걸로 주세요", en: "Hot, please.", mean: "따뜻한 걸로 주세요." },
        { ko: "샷을 하나 더 넣어 주세요", en: "Could you add an extra shot?", mean: "샷을 하나 더 넣어 주시겠어요?" }
      ],
      [
        { ko: "포장해서 갈게요", en: "To go, please.", mean: "포장해 주세요." },
        { ko: "매장에서 마실게요", en: "For here, please.", mean: "매장에서 마실게요." },
        { ko: "봉투 하나 주시겠어요?", en: "Could I get a bag, please?", mean: "봉투 하나 주시겠어요?" }
      ],
      [
        { ko: "카드로 낼게요", en: "I'll pay by card.", mean: "카드로 계산할게요." },
        { ko: "영수증 받을 수 있을까요?", en: "Could I get a receipt?", mean: "영수증 받을 수 있을까요?" },
        { ko: "잔돈은 가지세요", en: "Keep the change.", mean: "거스름돈은 가지세요." }
      ]
    ],
    "rp-daily-directions": [
      [
        { ko: "역 가는 길을 묻고 싶어요", en: "Could you tell me how to get to the station?", mean: "역에 어떻게 가는지 알려 주시겠어요?" },
        { ko: "이 근처에 지하철역이 있나요?", en: "Is there a subway station near here?", mean: "이 근처에 지하철역이 있나요?" },
        { ko: "지도를 보고 있는 중이에요", en: "I'm just checking the map, thanks.", mean: "그냥 지도 보는 중이에요, 괜찮아요." }
      ],
      [
        { ko: "여기서 먼가요?", en: "Is it far from here?", mean: "여기서 먼가요?" },
        { ko: "걸어서 얼마나 걸려요?", en: "How long does it take on foot?", mean: "걸어서 얼마나 걸리나요?" },
        { ko: "은행이 어느 쪽이에요?", en: "Which way is the bank?", mean: "은행이 어느 쪽인가요?" }
      ],
      [
        { ko: "정말 고마워요", en: "Thank you so much for your help.", mean: "도와주셔서 정말 고마워요." },
        { ko: "한 번 더 말해 주실 수 있나요?", en: "Could you say that again, please?", mean: "그거 한 번 더 말해 주시겠어요?" },
        { ko: "버스로도 갈 수 있나요?", en: "Can I get there by bus too?", mean: "버스로도 거기 갈 수 있나요?" }
      ]
    ],
    "rp-daily-store": [
      [
        { ko: "우유를 못 찾았어요", en: "I couldn't find the milk.", mean: "우유를 못 찾았어요." },
        { ko: "우유가 어느 통로에 있나요?", en: "Which aisle is the milk in?", mean: "우유가 어느 통로에 있나요?" },
        { ko: "네, 다 찾았어요", en: "Yes, I found everything, thanks.", mean: "네, 다 찾았어요, 고마워요." }
      ],
      [
        { ko: "아니요, 다 됐어요", en: "No, that's all, thanks.", mean: "아니요, 그게 다예요, 고마워요." },
        { ko: "달걀도 하나 주세요", en: "Could I also get some eggs?", mean: "달걀도 좀 주시겠어요?" },
        { ko: "얼마예요?", en: "How much is it?", mean: "얼마인가요?" }
      ],
      [
        { ko: "카드로 할게요", en: "Card, please.", mean: "카드로 할게요." },
        { ko: "현금으로 낼게요", en: "Cash, please.", mean: "현금으로 낼게요." },
        { ko: "봉투도 하나 주시겠어요?", en: "Could I get a bag as well?", mean: "봉투도 하나 주시겠어요?" }
      ]
    ],
    "rp-daily-neighbor": [
      [
        { ko: "네, 지난주에 이사 왔어요", en: "Yes, I moved in last week.", mean: "네, 지난주에 이사 왔어요." },
        { ko: "반가워요, 저는 501호 승우예요", en: "Nice to meet you, I'm Seungwoo from 501.", mean: "반가워요, 저는 501호 승우예요." },
        { ko: "이사 온 지 얼마 안 됐어요", en: "I just moved in a few days ago.", mean: "며칠 전에 이사 왔어요." }
      ],
      [
        { ko: "달리기와 음악 듣기를 좋아해요", en: "I like running and listening to music.", mean: "달리기와 음악 듣기를 좋아해요." },
        { ko: "주말엔 보통 집에서 쉬어요", en: "I usually just relax at home on weekends.", mean: "주말엔 보통 집에서 쉬어요." },
        { ko: "당신은요?", en: "How about you?", mean: "당신은요?" }
      ],
      [
        { ko: "알려 줘서 고마워요", en: "Thanks for the tip!", mean: "알려 줘서 고마워요!" },
        { ko: "강변 길 한번 가 볼게요", en: "I'll check out the river trail.", mean: "강변 길 한번 가 볼게요." },
        { ko: "또 봐요", en: "See you around!", mean: "또 봐요!" }
      ]
    ],
    "rp-travel-airport": [
      [
        { ko: "여기 있습니다", en: "Here you are.", mean: "여기 있습니다." },
        { ko: "가방에서 꺼내는 중이에요", en: "Just a moment, it's in my bag.", mean: "잠시만요, 가방에 있어요." },
        { ko: "여권을 잃어버렸어요", en: "I'm afraid I lost my passport.", mean: "여권을 잃어버린 것 같아요." }
      ],
      [
        { ko: "관광하러 왔어요", en: "I'm here for sightseeing.", mean: "관광하러 왔어요." },
        { ko: "열흘 동안 머물 거예요", en: "I'm staying for ten days.", mean: "열흘 동안 머물 거예요." },
        { ko: "친구를 만나러 왔어요", en: "I'm here to visit a friend.", mean: "친구를 만나러 왔어요." }
      ],
      [
        { ko: "시내 호텔에 묵어요", en: "I'm staying at a hotel downtown.", mean: "시내 호텔에 묵어요." },
        { ko: "예약한 호텔 이름을 말하고 싶어요", en: "I have a reservation at the Marina Bay Hotel.", mean: "마리나 베이 호텔에 예약했어요." },
        { ko: "친구 집에 머물 거예요", en: "I'm staying at my friend's place.", mean: "친구 집에 머물 거예요." }
      ],
      [
        { ko: "열흘요", en: "For ten days.", mean: "열흘요." },
        { ko: "21일에 돌아가요", en: "I fly back on the 21st.", mean: "21일에 돌아가요." },
        { ko: "일주일쯤 있을 거예요", en: "About a week, I think.", mean: "일주일쯤 될 것 같아요." }
      ]
    ],
    "rp-travel-hotel": [
      [
        { ko: "네, 이 이름으로 예약했어요", en: "Yes, I have a reservation under the name Lee.", mean: "네, 이 이름으로 예약했어요." },
        { ko: "예약이 있는지 확인하고 싶어요", en: "Could you check if I have a reservation?", mean: "제 예약이 있는지 확인해 주시겠어요?" },
        { ko: "예약 없이 왔어요", en: "No, I don't have a reservation.", mean: "아니요, 예약 안 했어요." }
      ],
      [
        { ko: "물론이죠, 여기요", en: "Of course, here it is.", mean: "물론이죠, 여기 있습니다." },
        { ko: "여권을 가방에 두고 왔어요", en: "I left my passport in my bag — one moment.", mean: "여권을 가방에 두고 왔어요, 잠시만요." },
        { ko: "여권 사본도 되나요?", en: "Would a copy of my passport work?", mean: "여권 사본도 괜찮을까요?" }
      ],
      [
        { ko: "조식은 무료인가요?", en: "Is breakfast included?", mean: "조식이 포함인가요?" },
        { ko: "체크아웃은 몇 시인가요?", en: "What time is check-out?", mean: "체크아웃은 몇 시인가요?" },
        { ko: "짐을 맡아 주실 수 있나요?", en: "Could you keep my luggage for me?", mean: "제 짐을 맡아 주시겠어요?" }
      ],
      [
        { ko: "와이파이 비밀번호가 어떻게 되나요?", en: "Could you tell me the Wi-Fi password?", mean: "와이파이 비밀번호를 알려 주시겠어요?" },
        { ko: "방에 물을 하나 더 주시겠어요?", en: "Could I get an extra bottle of water?", mean: "물 한 병 더 주시겠어요?" },
        { ko: "엘리베이터가 어디에 있나요?", en: "Where is the elevator?", mean: "엘리베이터가 어디에 있나요?" }
      ]
    ],
    "rp-travel-restaurant": [
      [
        { ko: "두 명이에요", en: "A table for two, please.", mean: "두 명 자리 부탁해요." },
        { ko: "네 명 자리 있어요?", en: "Do you have a table for four?", mean: "네 명 자리 있나요?" },
        { ko: "예약한 이름으로 왔어요", en: "I have a reservation under the name Lee.", mean: "이 이름으로 예약했어요." }
      ],
      [
        { ko: "그릴드 치킨으로 주세요", en: "I'll have the grilled chicken, please.", mean: "그릴드 치킨으로 할게요." },
        { ko: "메뉴를 좀 더 볼게요", en: "Could I have a few more minutes?", mean: "몇 분만 더 볼 수 있을까요?" },
        { ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", mean: "뭘 추천하시나요?" }
      ],
      [
        { ko: "물만 주세요", en: "Just water, please.", mean: "물만 주세요." },
        { ko: "맵지 않게 해 주세요", en: "Could you make it not spicy?", mean: "맵지 않게 해 주시겠어요?" },
        { ko: "콜라 한 잔 주세요", en: "Could I get a Coke, please?", mean: "콜라 한 잔 주시겠어요?" }
      ],
      [
        { ko: "지금은 이게 다예요", en: "That's all for now, thank you.", mean: "지금은 이게 다예요, 고마워요." },
        { ko: "디저트 메뉴 볼 수 있을까요?", en: "Could I see the dessert menu?", mean: "디저트 메뉴 볼 수 있을까요?" },
        { ko: "계산서를 주시겠어요?", en: "Could we get the check, please?", mean: "계산서 주시겠어요?" }
      ]
    ],
    "rp-travel-taxi": [
      [
        { ko: "센트럴 역으로 가 주세요", en: "Could you take me to Central Station, please?", mean: "센트럴 역으로 가 주시겠어요?" },
        { ko: "이 주소로 가 주세요", en: "Could you take me to this address?", mean: "이 주소로 가 주시겠어요?" },
        { ko: "공항까지 갈 수 있나요?", en: "Can you take me to the airport?", mean: "공항까지 가 주실 수 있나요?" }
      ],
      [
        { ko: "요금이 대략 얼마예요?", en: "About how much will it be?", mean: "대략 얼마쯤 나올까요?" },
        { ko: "더 빨리 갈 수 있는 길이 있나요?", en: "Is there a faster way?", mean: "더 빨리 가는 길이 있나요?" },
        { ko: "영수증 받을 수 있을까요?", en: "Could I get a receipt?", mean: "영수증 받을 수 있을까요?" }
      ],
      [
        { ko: "카드로 낼 수 있나요?", en: "Can I pay by card?", mean: "카드로 낼 수 있나요?" },
        { ko: "거스름돈은 가지세요", en: "Keep the change.", mean: "거스름돈은 가지세요." },
        { ko: "여기서 내릴게요", en: "I'll get out here, thanks.", mean: "여기서 내릴게요, 고마워요." }
      ]
    ],
    "rp-biz-intro": [
      [
        { ko: "저도 반가워요, 영업팀 승우예요", en: "Nice to meet you too. I'm Seungwoo from sales.", mean: "저도 반가워요, 영업팀 승우예요." },
        { ko: "마케팅팀과 일하게 되어 기뻐요", en: "I'm glad to be working with marketing.", mean: "마케팅팀과 일하게 되어 기뻐요." },
        { ko: "이번이 첫 방문이에요", en: "It's my first time here.", mean: "여기는 처음이에요." }
      ],
      [
        { ko: "3년쯤 됐어요", en: "I've been here for about three years.", mean: "여기 온 지 3년쯤 됐어요." },
        { ko: "작년에 입사했어요", en: "I joined the company last year.", mean: "작년에 입사했어요." },
        { ko: "이번 달로 5년이에요", en: "It'll be five years this month.", mean: "이번 달로 5년이 돼요." }
      ],
      [
        { ko: "네, 처음이에요", en: "Yes, it's my first time.", mean: "네, 처음이에요." },
        { ko: "전에 두 번 왔어요", en: "Actually, I've been here before.", mean: "사실 전에 와 봤어요." },
        { ko: "워크숍이 기대돼요", en: "I'm looking forward to the workshop.", mean: "워크숍이 기대돼요." }
      ]
    ],
    "rp-biz-meeting": [
      [
        { ko: "3월은 조금 빠듯한 것 같아요", en: "I think March is a bit tight.", mean: "3월은 조금 빠듯한 것 같아요." },
        { ko: "4월로 미룰 수 있을까요?", en: "Could we push it to April?", mean: "4월로 미룰 수 있을까요?" },
        { ko: "찬성입니다", en: "I think March works for us.", mean: "3월도 괜찮다고 생각해요." }
      ],
      [
        { ko: "테스트에 6주가 필요해요", en: "Because we need six weeks for testing.", mean: "테스트에 6주가 필요하기 때문이에요." },
        { ko: "디자인 일정이 아직 안 끝났어요", en: "Because the design work isn't finished yet.", mean: "디자인 작업이 아직 안 끝났기 때문이에요." },
        { ko: "지난번과 비교해 보고 싶어요", en: "Let me check how it compares to last time.", mean: "지난번과 비교해 볼게요." }
      ],
      [
        { ko: "이해해요, 3월 베타는 어떨까요?", en: "I understand. How about a beta in March?", mean: "이해해요. 3월에 베타를 하는 건 어떨까요?" },
        { ko: "고객사와 다시 이야기해 볼 수 있을까요?", en: "Could we go back to the client about the date?", mean: "일정을 고객사와 다시 이야기해 볼 수 있을까요?" },
        { ko: "그럼 4월 초는 어떤가요?", en: "Then how about early April?", mean: "그럼 4월 초는 어떨까요?" }
      ],
      [
        { ko: "목요일까지 보낼게요", en: "Sure, I'll send it by Thursday.", mean: "네, 목요일까지 보낼게요." },
        { ko: "금요일 오전까지 드릴게요", en: "I'll get it to you by Friday morning.", mean: "금요일 오전까지 드릴게요." },
        { ko: "누구에게 보내면 되나요?", en: "Who should I send it to?", mean: "누구에게 보내면 되나요?" }
      ]
    ],
    "rp-biz-schedule": [
      [
        { ko: "화요일 오후 어떠세요?", en: "Sure. Would Tuesday afternoon work for you?", mean: "네. 화요일 오후 괜찮으세요?" },
        { ko: "이번 주 금요일은 어때요?", en: "How about Friday this week?", mean: "이번 주 금요일은 어때요?" },
        { ko: "통화는 얼마나 필요할까요?", en: "How long do you think we'll need?", mean: "얼마나 걸릴 것 같으세요?" }
      ],
      [
        { ko: "그럼 수요일 오전은 어때요?", en: "No problem. How about Wednesday morning?", mean: "괜찮아요. 수요일 오전은 어때요?" },
        { ko: "다음 주에 잡을까요?", en: "Shall we look at next week instead?", mean: "대신 다음 주를 볼까요?" },
        { ko: "가능한 시간을 알려 주시겠어요?", en: "Could you send me a few times that work?", mean: "가능한 시간 몇 개를 보내 주시겠어요?" }
      ],
      [
        { ko: "통화 끝나고 바로 보낼게요", en: "Will do. I'll send it right after this call.", mean: "그럴게요. 통화 끝나고 바로 보낼게요." },
        { ko: "참석자 목록을 알려 주세요", en: "Could you let me know who should join?", mean: "누가 참석하면 되는지 알려 주시겠어요?" },
        { ko: "초대장에 안건도 넣을게요", en: "I'll add the agenda to the invite.", mean: "초대장에 안건도 넣을게요." }
      ],
      [
        { ko: "좋은 생각이에요, 추가할게요", en: "Good idea. I'll add them to the invite.", mean: "좋은 생각이에요. 초대에 추가할게요." },
        { ko: "디자인팀은 필요 없을 것 같아요", en: "I don't think we need them this time.", mean: "이번엔 필요 없을 것 같아요." },
        { ko: "디자인팀 리드에게 먼저 물어볼게요", en: "Let me check with the design lead first.", mean: "디자인팀 리드에게 먼저 물어볼게요." }
      ]
    ],
    "rp-biz-call": [
      [
        { ko: "미소프트 이승우인데 박 부장님 연결 부탁드려요", en: "This is Seungwoo Lee from Misoft. Could I speak to Ms. Park?", mean: "미소프트 이승우인데 박 부장님과 통화할 수 있을까요?" },
        { ko: "견적 문의로 전화드렸어요", en: "I'm calling about a quotation.", mean: "견적 문의로 전화드렸어요." },
        { ko: "통화 가능한 시간이 언제인가요?", en: "When would be a good time to call back?", mean: "언제 다시 전화하면 좋을까요?" }
      ],
      [
        { ko: "3시 이후에 전화해 달라고 전해 주세요", en: "Could you ask her to call me back after three?", mean: "3시 이후에 다시 전화해 달라고 전해 주시겠어요?" },
        { ko: "메시지를 남기고 싶어요", en: "Yes, I'd like to leave a message, please.", mean: "네, 메시지를 남기고 싶어요." },
        { ko: "나중에 다시 전화할게요", en: "I'll try again later, thank you.", mean: "나중에 다시 전화할게요, 고마워요." }
      ],
      [
        { ko: "네, 가지고 계실 거예요", en: "Yes, she does.", mean: "네, 가지고 계세요." },
        { ko: "제 번호를 다시 알려 드릴게요", en: "Let me give you my number again.", mean: "제 번호를 다시 알려 드릴게요." },
        { ko: "혹시 몰라 메일도 보낼게요", en: "I'll send an email as well, just in case.", mean: "혹시 몰라 메일도 보낼게요." }
      ]
    ]
  };

  var EN_TITLES = {
    "rp-daily-cafe": "ordering at a café",
    "rp-daily-directions": "asking for directions",
    "rp-daily-store": "checking out at the store",
    "rp-daily-neighbor": "small talk with a neighbor",
    "rp-travel-airport": "going through immigration",
    "rp-travel-hotel": "checking in at a hotel",
    "rp-travel-restaurant": "ordering at a restaurant",
    "rp-travel-taxi": "taking a taxi",
    "rp-biz-intro": "small talk at the office",
    "rp-biz-meeting": "sharing an opinion in a meeting",
    "rp-biz-schedule": "scheduling a call",
    "rp-biz-call": "answering a business call"
  };

  SCENARIOS.forEach(function (s) {
    s.en = EN_TITLES[s.id] || s.title;
    var rows = HINTS[s.id] || [];
    (s.turns || []).forEach(function (t, i) { t.hints = rows[i] || []; });
  });

  /* ============================================================
   * 🤝 원어민 메이트 수다 — 지난 학습 기록을 기억하고 이어 가는 3턴 수다
   * ============================================================ */
  var MATES = [
    {
      id: "jeremy", name: "Jeremy", emoji: "🧑‍🦱", locale: "en-US",
      from: "미국 시애틀", tag: "캐주얼 친구", tone: "편하게 반말로 수다 떠는 친구"
    },
    {
      id: "linda", name: "Linda", emoji: "👩‍🦰", locale: "en-GB",
      from: "영국 런던", tag: "다정한 코치", tone: "차분하고 다정하게 이끄는 코치"
    }
  ];

  var mateScenarios = {};

  function mateOf(id) {
    for (var i = 0; i < MATES.length; i++) if (MATES[i].id === id) return MATES[i];
    return null;
  }

  function enOf(s) { return (s && (s.en || EN_TITLES[s.id])) || (s ? s.title : ""); }

  function runsOf(state) {
    return (state && state.roleplay && state.roleplay.runs) || {};
  }

  function recentDone(state) {
    var runs = runsOf(state);
    var list = SCENARIOS.filter(function (s) { return runs[s.id] && runs[s.id].done; });
    list.sort(function (a, b) {
      return String(runs[b.id].at || "").localeCompare(String(runs[a.id].at || ""));
    });
    return list[0] || null;
  }

  function lastCorrection(state) {
    var list = (state && state.roleplay && state.roleplay.corrected) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].fix && list[i].fix !== list[i].mine) return list[i];
    }
    return null;
  }

  function nextScenario(track, runs, recent) {
    var rec = recommended(track, runs);
    if (recent && rec && rec.id === recent.id) {
      var pool = recent.track ? byTrack(recent.track) : SCENARIOS.slice();
      var idx = pool.indexOf(recent);
      if (idx >= 0 && pool.length) rec = pool[(idx + 1) % pool.length] || rec;
    }
    return rec;
  }

  /** 문장을 따옴표로 인용할 때 끝 마침표를 걷어 냅니다. */
  function quoteOf(text) {
    var t = String(text || "").trim().replace(/[.!?]+$/, "");
    return "'" + t + "'";
  }

  function thirdOptionFor(scenarioId, turnNo, notText) {
    var sc = byIdMap[scenarioId];
    var t = sc && sc.turns[turnNo];
    if (!t) return null;
    for (var i = 0; i < t.options.length; i++) {
      var o = t.options[i];
      if (!o.ok && o.text !== notText) return { text: o.text, ko: o.ko, why: o.why };
    }
    return null;
  }

  /** 홈·메이트 화면에 보여 줄 「기억」 한 줄 */
  function mateBrief(state, track, mateId) {
    var runs = runsOf(state);
    var recent = recentDone(state);
    var corr = lastCorrection(state);
    var next = nextScenario(track, runs, recent);
    var line;
    if (recent && corr) {
      line = "지난번 " + recent.title + " 기억해요 · 교정한 " + quoteOf(corr.fix) + "을 오늘 다시 말해 봐요";
    } else if (recent) {
      line = "지난번 " + recent.title + " 기억해요 · 오늘은 " + next.title + "으로 이어가요";
    } else if (corr) {
      line = "최근 교정 문장 " + quoteOf(corr.fix) + " 기억해요 · 가볍게 수다 떨어요";
    } else {
      line = "아직 기록이 없어요 · " + next.title + "부터 가볍게 시작해요";
    }
    return {
      line: line,
      recentId: recent ? recent.id : "",
      recentTitle: recent ? recent.title : "",
      recentEn: recent ? enOf(recent) : "",
      correctionFix: corr ? corr.fix : "",
      correctionMine: corr ? corr.mine : "",
      nextId: next ? next.id : "",
      nextTitle: next ? next.title : "",
      nextEn: next ? enOf(next) : ""
    };
  }

  /** 메이트와의 3턴 수다 대본을 지난 기록으로 만듭니다. */
  function buildMate(mateId, state, track) {
    var mate = mateOf(mateId) || MATES[0];
    var runs = runsOf(state);
    var recent = recentDone(state);
    var corr = lastCorrection(state);
    var next = nextScenario(track, runs, recent);
    var jeremy = mate.id === "jeremy";
    var nextEn = enOf(next);
    var turns = [];

    // 1턴 — 지난 학습을 기억하는 첫인사
    var greet;
    if (recent) {
      greet = {
        npc: jeremy
          ? "Hey, good to see you again! Last time you worked on " + enOf(recent) + ", right?"
          : "Hello again, lovely to see you! Last time we practiced " + enOf(recent) + ", didn't we?",
        npcKo: "또 만났네요! 지난번에 " + recent.title + " 연습하셨죠?",
        options: [
          { text: "That's right. It feels much easier now.", ko: "맞아요. 이제 훨씬 쉬워요.", ok: true },
          { text: "Yes, I did it yesterday practice.", ko: "네, 어제 연습했어요.", why: "과거는 I practiced it yesterday.처럼 시간을 뒤에 두고 말해요." },
          { text: "It is easy more than before.", ko: "예전보다 쉬워요.", why: "비교는 much easier 또는 easier than before로 말해요." }
        ],
        tip: "지난 학습을 되짚을 땐 That's right. It feels much easier now.로 받아요."
      };
    } else {
      greet = {
        npc: corr
          ? (jeremy
            ? "Hey! Last time we fixed a sentence — you said " + quoteOf(corr.mine) + ", right?"
            : "Hello again! Last time we corrected one sentence. You said " + quoteOf(corr.mine) + ", didn't you?")
          : (jeremy
            ? "Hey, good to see you! Ready for a quick chat about " + nextEn + "?"
            : "Hello there! Shall we warm up with " + nextEn + " today?"),
        npcKo: corr
          ? "또 만났네요! 지난번에 " + quoteOf(corr.mine) + "라고 하시고 교정했죠?"
          : "반가워요! 오늘은 " + next.title + "부터 가볍게 이야기해 볼까요?",
        options: [
          { text: "That's right. It feels much easier now.", ko: "맞아요. 이제 훨씬 쉬워요.", ok: true },
          { text: "Yes, I want start that.", ko: "네, 그거 시작하고 싶어요.", why: "want 뒤에는 to를 붙여 I want to start with that.으로 말해요." },
          { text: "That is okay for me also.", ko: "저도 괜찮아요.", why: "That works for me.처럼 짧고 자연스럽게 말해요." }
        ],
        tip: "지난 학습을 되짚을 땐 That's right. It feels much easier now.로 받아요."
      };
    }
    greet.hints = [
      { ko: "네, 지난번에 연습했어요", en: "That's right, I practiced it last time.", mean: "맞아요, 지난번에 연습했어요." },
      { ko: "그 표현이 아직 헷갈려요", en: "I'm still a little confused about that phrase.", mean: "그 표현이 아직 조금 헷갈려요." },
      { ko: "오늘은 다른 상황을 해 보고 싶어요", en: "Can we try a different situation today?", mean: "오늘은 다른 상황을 해 볼 수 있을까요?" }
    ];
    turns.push(greet);

    // 2턴 — 지난번 교정 문장을 기억해서 되묻기 (기록이 없으면 워밍업 한 턴)
    if (corr) {
      var w = thirdOptionFor(corr.scenarioId, corr.turn, corr.mine) || {
        text: "I say it natural please.", ko: "자연스럽게 말해 주세요.",
        why: "please만 붙이면 부탁이 돼요. Could you say that naturally?처럼 물어요."
      };
      turns.push({
        npc: jeremy
          ? "Quick check — last time you said " + quoteOf(corr.mine) + ". How would you say it naturally?"
          : "Before we move on, let's revisit one sentence. You said " + quoteOf(corr.mine) + ". What's the natural way?",
        npcKo: "지난번에 " + quoteOf(corr.mine) + "라고 하셨죠? 자연스럽게는 어떻게 말할까요?",
        options: [
          { text: corr.fix, ko: corr.fixKo || "지난번에 교정한 표현", ok: true },
          { text: corr.mine, ko: "지난번에 고른 표현", why: corr.tip || "지난번 교정한 표현을 떠올려 보세요." },
          w
        ],
        tip: "지난번 교정한 문장을 한 번 더 소리 내어 말하면 오래 기억에 남아요.",
        hints: [
          { ko: "지난번 교정 표현을 그대로 말하고 싶어요", en: "I'd like to say the sentence you corrected last time.", mean: "지난번에 교정해 주신 문장을 말하고 싶어요." },
          { ko: "다시 한 번 천천히 말해 주세요", en: "Could you say that again more slowly?", mean: "그거 다시 천천히 말해 주시겠어요?" },
          { ko: "왜 그 표현이 더 자연스러운가요?", en: "Why is that phrase more natural?", mean: "왜 그 표현이 더 자연스러운가요?" }
        ]
      });
    } else {
      var warm = recent || next;
      var wt = warm.turns[0];
      turns.push({
        npc: wt.npc,
        npcKo: wt.npcKo,
        options: wt.options.map(function (o) { return { text: o.text, ko: o.ko, ok: !!o.ok, why: o.why }; }),
        tip: wt.tip,
        hints: (wt.hints || []).slice()
      });
    }

    // 3턴 — 다음 학습으로 이어 가기
    turns.push({
      npc: jeremy
        ? "Nice work today. Next time, want to try " + nextEn + "?"
        : "Well done today. Shall we try " + nextEn + " next time?",
      npcKo: "오늘 잘했어요. 다음엔 " + next.title + "에 도전해 볼까요?",
      options: [
        { text: "Sounds good. Let's do that next time.", ko: "좋아요, 다음에 해 볼게요.", ok: true },
        { text: "Yes, I want try that.", ko: "네, 그거 해 보고 싶어요.", why: "want 뒤에는 to를 붙여 I want to try that.으로 말해요." },
        { text: "Next time is good go.", ko: "다음에 가면 좋아요.", why: "Next time works for me. 또는 I'd love to.로 말해요." }
      ],
      tip: "다음 계획은 Sounds good. Let's do that next time.으로 자연스럽게 말해요.",
      hints: [
        { ko: "좋아요, 다음에 해 볼게요", en: "Sounds good, let's do it next time.", mean: "좋아요, 다음에 해 볼게요." },
        { ko: "조금 더 쉬운 것부터 하고 싶어요", en: "Could we start with something a bit easier?", mean: "조금 더 쉬운 것부터 할 수 있을까요?" },
        { ko: "오늘은 여기까지 할게요", en: "Let's stop here for today.", mean: "오늘은 여기까지 할게요." }
      ]
    });

    var memory = mateBrief(state, track, mate.id);

    return {
      id: "mate-" + mate.id,
      mate: mate,
      mateId: mate.id,
      emoji: mate.emoji,
      title: mate.name + "와의 수다",
      level: "수다",
      track: track || "daily",
      locale: mate.locale,
      place: mate.from + " · " + mate.tag,
      goal: "지난 학습을 기억하는 " + mate.name + "와 3턴 수다를 떨고 리포트로 마무리해요",
      turns: turns,
      memory: memory
    };
  }

  function registerMate(sc) {
    if (!sc || !sc.id) return null;
    mateScenarios[sc.id] = sc;
    return sc;
  }

  var byIdMap = {};
  SCENARIOS.forEach(function (s) { byIdMap[s.id] = s; });

  function trackOf(id) {
    for (var i = 0; i < TRACKS.length; i++) if (TRACKS[i].id === id) return TRACKS[i];
    return null;
  }

  function naturalOf(turn) {
    if (!turn || !turn.options) return null;
    for (var i = 0; i < turn.options.length; i++) if (turn.options[i].ok) return turn.options[i];
    return turn.options[0] || null;
  }

  function naturalIndex(turn) {
    if (!turn || !turn.options) return -1;
    for (var i = 0; i < turn.options.length; i++) if (turn.options[i].ok) return i;
    return -1;
  }

  function byTrack(track) {
    return SCENARIOS.filter(function (s) { return s.track === track; });
  }

  /** 트랙에서 아직 안 끝낸 시나리오 → 없으면 트랙 첫 시나리오 → 없으면 전체 첫 시나리오 */
  function recommended(track, runs) {
    var own = track ? SCENARIOS.filter(function (s) { return s.track === track; }) : SCENARIOS.slice();
    var pool = own.length ? own : SCENARIOS;
    for (var i = 0; i < pool.length; i++) {
      if (!(runs && runs[pool[i].id] && runs[pool[i].id].done)) return pool[i];
    }
    return pool[0];
  }

  global.KING_ROLEPLAY = {
    version: 2,
    lang: "en",
    locale: "en-US",
    note: "1:1 롤플레이는 지금 영어로 준비돼 있어요. 중국어·일본어는 다음 업데이트에 들어갈게요.",
    tracks: TRACKS,
    scenarios: SCENARIOS,
    mates: MATES,
    byId: function (id) { return byIdMap[id] || mateScenarios[id] || null; },
    trackOf: trackOf,
    trackName: function (id) { var t = trackOf(id); return t ? t.emoji + " " + t.name : id; },
    byTrack: byTrack,
    sortForTrack: function (list, track) {
      if (!track) return list.slice();
      var first = list.filter(function (s) { return s.track === track; });
      var rest = list.filter(function (s) { return s.track !== track; });
      return first.concat(rest);
    },
    naturalOf: naturalOf,
    naturalIndex: naturalIndex,
    turnCount: function (s) { return s && s.turns ? s.turns.length : 0; },
    recommended: recommended,
    enTitle: function (id) { var s = byIdMap[id]; return s ? enOf(s) : ""; },
    mateOf: mateOf,
    buildMate: buildMate,
    registerMate: registerMate,
    mateBrief: mateBrief,
    nextScenario: nextScenario
  };
})(typeof window !== "undefined" ? window : this);
