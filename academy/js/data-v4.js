/* 킹아카데미 v4 통합 팩 자료 — 라스북 인문·융합 탐구 / 구몬식 100% 주관식 / 말뼈사전·메타인지 핀셋 코치
 *  1) 라스북(LASBOOK): 하루 3분 원리 편지 14편(한/영) · 관찰→질문→원리→응용 4단계 생각 카드 12장 · 777 독서챌린지
 *  2) 구몬식(스마트구몬N): 스몰 스텝 A면(기초)→B면(응용) 13세트 78문항 · 데일리 코치 한 마디
 *  3) 온리원 라이브 2026: 말뼈사전 교과 핵심 어휘·한자어 54개 · 메타인지 실수/진짜 모름 핀셋 코치
 */
(function (global) {
  "use strict";
  var ACAD = global.KING_ACADEMY = global.KING_ACADEMY || {};

  /* ============================================================
   *  1) 라스북 인문·융합 탐구 팩 — 하루 3분 원리 편지
   * ============================================================ */
  var letters = [
    {
      id: "lb-01", no: 1, emoji: "🪰", category: "생물×기술", minutes: 3,
      ko: {
        title: "잠자리 눈은 왜 3만 개일까?",
        hook: "잠자리 머리에는 사람 눈보다 훨씬 많은 작은 눈이 모여 있어요. 그런데 잠자리는 앞을 지나가는 벌레를 거의 놓치지 않아요.",
        body: [
          "잠자리의 겹눈은 수만 개의 낱눈이 모여 있어요. 낱눈 하나는 시야의 아주 작은 한 조각만 맡지요. 사람의 눈이 렌즈 하나로 상 하나를 만드는 것과는 다른 방식이에요.",
          "낱눈이 많은 덕분에 잠자리는 넓은 시야를 가질 뿐 아니라, 앞에 있는 작은 벌레가 움직이는 순간을 아주 짧은 시간에 알아채요. 여러 낱눈이 같은 움직임을 조금씩 다른 시각에 보기 때문에 ‘언제, 어느 쪽으로 움직였는지’가 금세 드러나요.",
          "이 원리를 흉내 낸 기술이 위상배열 레이더와 여러 카메라를 동시에 쓰는 드론·자율주행 센서예요. 하나의 큰 눈보다 여러 작은 눈이 한 방향씩 맡으면, 빠른 움직임과 넓은 시야를 동시에 잡을 수 있지요."
        ],
        keywords: ["겹눈", "낱눈", "레이더"]
      },
      en: {
        title: "Why does a dragonfly have 30,000 eyes?",
        hook: "A dragonfly's head is covered with far more tiny eyes than a human has. Yet it almost never misses an insect flying past.",
        body: [
          "A dragonfly's compound eye is made of tens of thousands of tiny ommatidia. Each one watches only a very small slice of the world. That is very different from a human eye, which uses one lens to form one image.",
          "With so many tiny eyes, a dragonfly gets a wide field of view and notices a small moving insect in an instant. Several ommatidia see the same movement at slightly different moments, so the direction and timing of the motion stand out right away.",
          "Engineers copy this idea with phased-array radar and drones that use many small cameras at once. Many small sensors, each watching one direction, can catch fast motion and a wide view at the same time."
        ],
        keywords: ["compound eye", "ommatidia", "radar"]
      },
      question: "왜 잠자리 눈은 하나의 큰 눈이 아니라 수많은 낱눈으로 되어 있을까요?",
      principle: "낱눈 하나가 시야의 한 조각을 맡아, 여러 낱눈이 동시에 보며 빠른 움직임의 방향과 시각을 순간적으로 감지한다.",
      applications: ["위상배열 레이더", "드론 다중 시야 센서", "자율주행 카메라"],
      thinkId: "th-01"
    },
    {
      id: "lb-02", no: 2, emoji: "🍃", category: "자연×수학", minutes: 3,
      ko: {
        title: "나뭇잎은 왜 황금비율로 달릴까?",
        hook: "줄기에 돋는 나뭇잎을 위에서 내려다보면, 잎들이 서로 가리지 않고 햇빛을 골고루 받도록 퍼져 있어요.",
        body: [
          "해바라기 씨앗, 소나무 솔방울, 나뭇잎이 돋는 자리에는 1, 1, 2, 3, 5, 8, 13…처럼 앞의 두 수를 더한 피보나치 수열이 자주 나타나요.",
          "잎이 돋는 각도를 한 바퀴 360도에서 황금각(약 137.5도)만큼씩 돌며 달면, 위쪽 잎과 아래쪽 잎이 겹치지 않아요. 그래서 햇빛과 빈 공간을 가장 고르게 나눠 받지요.",
          "같은 원리로 해바라기 씨앗은 빈틈이 가장 적게 채워지고, 조개껍데기의 소용돌이도 점점 커지는 비율을 따라요. 수학의 규칙이 식물이 살아남는 지혜로 쓰인 거예요."
        ],
        keywords: ["피보나치", "황금비", "규칙"]
      },
      en: {
        title: "Why do leaves grow in Fibonacci patterns?",
        hook: "Look down at the leaves on a stem, and you will see them spread out so that they do not shade each other and each one catches sunlight.",
        body: [
          "Sunflower seeds, pine cones, and the places where leaves grow on a stem often show the Fibonacci numbers: 1, 1, 2, 3, 5, 8, 13, where each number is the sum of the two before it.",
          "If each new leaf turns by the golden angle (about 137.5 degrees), upper and lower leaves do not overlap. Sunlight and space are shared as evenly as possible.",
          "Sunflower seeds pack together with very few gaps for the same reason. Mathematics turns out to be a plant's survival trick."
        ],
        keywords: ["Fibonacci", "golden angle", "pattern"]
      },
      question: "나뭇잎은 왜 일정한 황금각으로 돌며 돋을까요?",
      principle: "잎이 황금각(약 137.5°)씩 돌며 돋으면 서로 겹치지 않아 햇빛과 공간을 가장 고르게 나눌 수 있다.",
      applications: ["해바라기 씨앗 배열", "솔방울·파인애플 비늘", "건축·디자인의 황금비"],
      thinkId: "th-02"
    },
    {
      id: "lb-03", no: 3, emoji: "🐝", category: "자연×기하", minutes: 3,
      ko: {
        title: "벌집은 왜 육각형일까?",
        hook: "벌집을 들여다보면 작은 방들이 틈 없이 맞물려 있어요. 모양은 동그라미도 네모도 아닌 육각형이에요.",
        body: [
          "벌은 밀랍을 조금이라도 덜 쓰면서 넓은 공간을 만들고 싶어요. 같은 둘레로 넓이를 가장 넓게 만드는 도형은 원이에요.",
          "그런데 둥근 방을 빈틈없이 붙이면 방 사이에 버려지는 틈이 생겨요. 그 틈을 없애면서도 넓이가 큰 모양이 바로 정육각형이에요. 정삼각형·정사각형·정육각형 중에서 같은 둘레일 때 정육각형의 넓이가 가장 넓고, 벽을 세우는 밀랍도 아껴요.",
          "공학자들은 이 원리로 가볍고 단단한 벌집 구조(허니콤)를 만들어요. 항공기 날개, 자전거 안장, 포장재, 방열판처럼 ‘가볍지만 튼튼해야 하는’ 곳에 쓰이지요."
        ],
        keywords: ["육각형", "넓이", "둘레"]
      },
      en: {
        title: "Why are honeycombs hexagons?",
        hook: "Inside a beehive, little rooms fit together with no gaps. And their shape is a hexagon, not a circle or a square.",
        body: [
          "Bees want the most space with the least wax. With the same perimeter, a circle holds the most area.",
          "But round rooms leave wasted gaps between them. A regular hexagon fills space without gaps, and among triangles, squares, and hexagons it holds the most area for the same perimeter. So it saves wax too.",
          "Engineers use this idea to make light, strong honeycomb structures for airplane wings, bike saddles, packaging, and cooling plates."
        ],
        keywords: ["hexagon", "area", "honeycomb"]
      },
      question: "벌집이 동그라미나 네모가 아니라 육각형인 까닭은 무엇일까요?",
      principle: "같은 둘레에서 넓이가 가장 넓고 빈틈없이 맞물리는 정육각형이라, 밀랍을 아끼면서 최대 공간을 만든다.",
      applications: ["항공기 허니콤 구조", "가벼운 안장·포장재", "휴대폰 방열판"],
      thinkId: "th-03"
    },
    {
      id: "lb-04", no: 4, emoji: "🗺️", category: "생활×수학", minutes: 3,
      ko: {
        title: "내비게이션은 어떻게 가장 빠른 길을 찾을까?",
        hook: "복잡한 도시에서 출발지와 도착지만 입력하면, 내비게이션은 금세 가장 빠른 길을 알려 줘요.",
        body: [
          "도로를 점과 선으로 이루어진 그래프라고 생각해 봐요. 교차로는 점, 도로는 선이고, 선마다 걸리는 시간이 붙어 있어요.",
          "1959년 에츠허르 다익스트라가 만든 방법은 이렇습니다. 출발지에서 가장 가까운 곳부터 차례로 확정하고, 그 이웃들의 ‘지금까지 찾은 최단 시간’을 계속 새로 고쳐요.",
          "이렇게 하면 지도를 아무리 많이 돌아다니지 않고도 가장 짧은 길을 찾아요. 지금 여러분의 내비게이션이 1초도 안 돼 길을 찾는 것도 이 알고리즘과 그 후속 연구 덕분이에요."
        ],
        keywords: ["그래프", "최단 경로", "알고리즘"]
      },
      en: {
        title: "How does a navigation app find the fastest route?",
        hook: "Type a start and a destination in a busy city, and navigation finds the fastest road in a moment.",
        body: [
          "Think of roads as a graph of dots and lines. Intersections are dots, roads are lines, and each line carries the time it takes to drive.",
          "In 1959, Edsger Dijkstra found a method: confirm the closest place from the start first, then keep updating the shortest time to each neighbor.",
          "That finds the shortest path without visiting every road. Your navigation app's instant route comes from this algorithm and the work that followed."
        ],
        keywords: ["graph", "shortest path", "algorithm"]
      },
      question: "내비게이션은 넓은 도로 지도에서 어떻게 가장 짧은 길을 찾을까요?",
      principle: "도로를 ‘점과 선의 그래프’로 바꾸고, 출발지에서 가장 가까운 곳부터 최단 거리를 확정해 나간다(다익스트라 알고리즘).",
      applications: ["내비게이션 경로 안내", "택배 배송 순서", "인터넷 데이터 전송 경로"],
      thinkId: "th-04"
    },
    {
      id: "lb-05", no: 5, emoji: "✍️", category: "인문×기술", minutes: 3,
      ko: {
        title: "문자는 어떻게 ‘소리’와 ‘뜻’을 담게 되었을까?",
        hook: "사람들은 처음에 사물을 닮은 그림으로 기록했어요. 그런데 오늘날의 문자는 그림과 생김새가 전혀 달라요.",
        body: [
          "고대 이집트와 메소포타미아의 그림문자는 ‘해’를 동그라미로, ‘물’을 물결로 그렸어요. 하지만 모든 낱말을 그림으로 그리기는 너무 오래 걸렸지요.",
          "그래서 사람들은 그림을 ‘소리’를 나타내는 기호로 바꿔 쓰기 시작했어요. 같은 소리가 나는 다른 낱말에 그림을 빌려 쓰면서 점점 모양이 단순해지고 글자 수가 줄었어요. 한글도 소리의 원리를 담아 만들어진 표음문자지요.",
          "문자는 정보를 짧은 기호로 압축하는 발명이었어요. 오늘날 컴퓨터가 0과 1로 글·사진·소리를 저장하는 것도 결국 ‘약속된 기호로 정보를 압축한다’는 같은 생각이에요."
        ],
        keywords: ["문자", "기호", "표음문자"]
      },
      en: {
        title: "How did writing learn to carry both sound and meaning?",
        hook: "People first wrote with pictures that looked like things. Today's letters look nothing like those pictures.",
        body: [
          "Ancient Egyptian and Mesopotamian picture writing used a circle for the sun and wavy lines for water. But drawing every word took far too long.",
          "So people began to use pictures as signs for sounds. Borrowing a picture for another word with the same sound made signs simpler and fewer.",
          "Writing was an invention for compressing information into small signs. Computers storing text, photos, and sound as 0s and 1s follow the same idea: agreed symbols that carry information."
        ],
        keywords: ["writing", "symbol", "phonetic alphabet"]
      },
      question: "그림문자가 오늘날의 문자로 바뀌는 결정적 변화는 무엇이었을까요?",
      principle: "그림으로 뜻을 담던 기록이 ‘소리’를 나타내는 기호로 바뀌면서, 적은 수의 글자로 모든 말을 적게 되었다.",
      applications: ["한글의 자음·모음 원리", "컴퓨터의 0과 1 부호화", "QR코드·바코드"],
      thinkId: "th-05"
    },
    {
      id: "lb-06", no: 6, emoji: "🔊", category: "물리×기술", minutes: 3,
      ko: {
        title: "이어폰은 어떻게 소음을 지울까?",
        hook: "지하철 안은 시끄러운데, 노이즈 캔슬링 이어폰을 끼면 세상이 갑자기 조용해져요.",
        body: [
          "소리는 공기를 압축했다 풀었다 하는 파동이에요. 파동에는 산(마루)과 골(골)이 번갈아 나타나지요.",
          "소음 센서가 들어오는 소음을 읽고, 그 소리와 정반대 모양인 파동을 만들어요. 산에는 골을, 골에는 산을 맞대면 두 파동이 서로 지워져요. 이것을 ‘상쇄 간섭’이라고 해요.",
          "이 기술은 이어폰·헤드폰뿐 아니라 자동차 실내 소음 제어와 조용한 검사실에도 쓰여요. 반대로 같은 모양의 파동을 겹치면 소리가 커지는데, 스피커가 멀리까지 소리를 보내는 것도 그 원리지요."
        ],
        keywords: ["파동", "상쇄 간섭", "소음"]
      },
      en: {
        title: "How do noise-cancelling earbuds erase sound?",
        hook: "A subway car is noisy, yet noise-cancelling earbuds make the world suddenly quiet.",
        body: [
          "Sound is a wave that squeezes and releases the air. A wave has peaks and valleys that take turns.",
          "A noise sensor reads the incoming sound and makes a wave with the opposite shape. A peak meets a valley, and the two waves cancel out. This is called destructive interference.",
          "The same idea is used in cars and quiet hospital rooms. When matching waves overlap instead, sound grows louder."
        ],
        keywords: ["wave", "destructive interference", "noise"]
      },
      question: "노이즈 캔슬링 이어폰이 소음을 줄일 수 있는 원리는 무엇일까요?",
      principle: "들어오는 소음과 정반대 위상의 파동을 겹치면 상쇄 간섭으로 소리가 지워진다.",
      applications: ["노이즈 캔슬링 이어폰", "자동차 실내 소음 제어", "방음 건축"],
      thinkId: "th-06"
    },
    {
      id: "lb-07", no: 7, emoji: "🌈", category: "물리×기술", minutes: 3,
      ko: {
        title: "무지개는 왜 여러 빛깔일까?",
        hook: "비 갠 뒤 하늘에 걸린 무지개는 빨강부터 보라까지 여러 색이 섞여 있어요. 그런데 햇빛은 원래 하얗지요.",
        body: [
          "햇빛(흰빛)은 여러 색의 빛이 섞인 것이에요. 빛이 물방울에 들어가 꺾이고 튕겨 나오면서, 색깔마다 꺾이는 각도가 달라 각자 다른 방향으로 갈라져요.",
          "사람 눈의 망막에는 빨강·초록·파랑에 반응하는 세 가지 세포가 있어요. 이 세 가지를 여러 세기로 섞으면 노랑·하늘색·분홍처럼 무수한 색이 보여요.",
          "TV와 휴대폰 화면도 이 세 가지 빛(RGB)을 아주 작은 점으로 섞어 모든 색을 만들어요. 물감은 섞을수록 어두워지지만, 빛은 섞을수록 밝아지는 점이 반대예요."
        ],
        keywords: ["빛", "분산", "RGB"]
      },
      en: {
        title: "Why does a rainbow have so many colors?",
        hook: "A rainbow after rain shows red through violet. Yet sunlight itself is white.",
        body: [
          "White light is a mix of many colors. When light enters a raindrop, it bends and bounces, and each color bends by a different angle, so the colors spread apart.",
          "The human retina has three kinds of cells that respond to red, green, and blue. Mixing these three at different strengths makes countless colors.",
          "TVs and phones also mix red, green, and blue light (RGB) in tiny dots. Paint gets darker when mixed; light gets brighter."
        ],
        keywords: ["light", "dispersion", "RGB"]
      },
      question: "흰 햇빛이 무지개처럼 여러 색으로 갈라지는 까닭은 무엇일까요?",
      principle: "흰빛이 색깔마다 꺾이는 각도가 다른 성질(분산)로 갈라지고, 눈이 빨강·초록·파랑 세 빛을 섞어 색을 느낀다.",
      applications: ["RGB 디스플레이", "프리즘·분광기", "노을·무지개 색깔"],
      thinkId: "th-07"
    },
    {
      id: "lb-08", no: 8, emoji: "🕰️", category: "천문×기술", minutes: 3,
      ko: {
        title: "시계는 어떻게 ‘시간’을 재게 되었을까?",
        hook: "옛사람들은 해가 움직이는 그림자를 보며 시간을 알았어요. 지금은 원자시계로 아주 정확하게 1초를 재요.",
        body: [
          "해시계는 막대나 바늘의 그림자가 길고 짧아지거나 방향이 도는 것을 보고 하루를 나눴어요. 정오에 그림자가 가장 짧지요.",
          "해가 없을 때도 시간을 알려고 물과 모래의 일정한 흐름을 이용한 물시계·모래시계가 만들어졌어요. 이후에는 진자가 일정한 간격으로 흔들리는 성질을 이용한 진자시계가 나타났지요.",
          "오늘날에는 세슘 원자가 내는 규칙적인 진동을 세어 1초를 정해요. 이 ‘원자시계’ 덕분에 GPS 위성, 인터넷 시간, 은행 송금 시각이 정확하게 맞아떨어지지요."
        ],
        keywords: ["해시계", "진자", "원자시계"]
      },
      en: {
        title: "How did humans learn to measure time?",
        hook: "Long ago people told time by the shadow of a sundial. Today atomic clocks measure a second very precisely.",
        body: [
          "A sundial divided the day by how a shadow changed length and direction. At noon the shadow is shortest.",
          "Water clocks and hourglasses used the steady flow of water and sand when the sun was gone. Later, pendulum clocks used a swinging weight that keeps a steady beat.",
          "Today a second is counted from the regular vibration of cesium atoms. Atomic clocks keep GPS satellites, internet time, and bank transfers in sync."
        ],
        keywords: ["sundial", "pendulum", "atomic clock"]
      },
      question: "옛날부터 지금까지 시간을 재는 공통된 원리는 무엇일까요?",
      principle: "반복되는 자연 현상(그림자·진자·원자 진동)을 세어 일정한 간격을 정하고 시간의 기준으로 삼는다.",
      applications: ["GPS 위성 시계", "원자시계", "스마트폰 자동 시간 맞춤"],
      thinkId: "th-08"
    },
    {
      id: "lb-09", no: 9, emoji: "🦈", category: "생물×공학", minutes: 3,
      ko: {
        title: "상어 피부는 왜 매끈하지 않을까?",
        hook: "상어는 아주 빨리 헤엄치는데, 피부를 만져 보면 미끈하지 않고 사람 머리카락처럼 까슬까슬해요.",
        body: [
          "상어 피부에는 작은 비늘(순린)이 물결 방향으로 촘촘히 나 있어요. 작은 홈들이 물의 흐름을 한 방향으로 정리해요.",
          "물속에서 물체 주변에 생기는 작은 소용돌이는 마찰을 키워요. 상어 비늘처럼 미세한 홈이 있으면 소용돌이가 작게 생겨 물의 저항이 줄어요.",
          "공학자들은 이 홈 구조를 본떠 경기용 수영복, 배의 겉면, 풍력발전기 날개에 표면 무늬를 넣어요. 자연이 수억 년 동안 찾아낸 모양을 따라 하는 ‘생체 모방’ 기술이지요."
        ],
        keywords: ["생체 모방", "밀도", "마찰"]
      },
      en: {
        title: "Why is sharkskin rough instead of smooth?",
        hook: "Sharks swim very fast, yet their skin feels rough like sandpaper, not smooth.",
        body: [
          "Sharkskin is covered with tiny scales in the direction of water flow. Small grooves guide the water in one direction.",
          "Tiny swirls around a moving object increase drag. Fine grooves like a shark's scales make those swirls smaller and lower the resistance.",
          "Engineers copied the pattern for racing swimsuits, ship hulls, and wind turbine blades. It is biomimicry: copying a shape nature found over millions of years."
        ],
        keywords: ["biomimicry", "density", "friction"]
      },
      question: "상어 피부의 작은 홈이 물속에서 하는 일은 무엇일까요?",
      principle: "피부의 미세한 홈이 물의 흐름을 정리해 소용돌이와 마찰 저항을 줄인다.",
      applications: ["수영복·배·풍력 날개 표면", "항공기 표면 마찰 연구", "생체 모방 소재"],
      thinkId: "th-09"
    },
    {
      id: "lb-10", no: 10, emoji: "🧊", category: "물리×지구", minutes: 3,
      ko: {
        title: "얼음은 왜 물 위에 뜰까?",
        hook: "돌멩이는 물에 가라앉아요. 그런데 물병에 든 얼음은 물 위에 동동 떠요. 같은 물인데 왜일까요?",
        body: [
          "보통 물질은 차가워지면 분자가 차곡차곡 붙어 밀도가 커져요. 그런데 물은 얼 때 물 분자들이 육각형 고리 모양으로 펼쳐진 결정을 만들어요.",
          "그 모양 안에 빈 공간이 생기면서 같은 부피의 물보다 무게가 가벼워져요(밀도가 작아져요). 그러면 부력이 무게보다 커져 물 위에 뜨지요.",
          "이 덕분에 겨울에도 호수는 위쪽부터 얼고, 얼음 아래 물속에서 물고기가 살 수 있어요. 물의 이 ‘이상한’ 성질이 생명을 지켜 주는 셈이에요."
        ],
        keywords: ["밀도", "부력", "응고"]
      },
      en: {
        title: "Why does ice float on water?",
        hook: "A stone sinks in water, but ice bobs on top. Why does the same water behave differently when it freezes?",
        body: [
          "Most materials become denser as they get colder. Water is different: when it freezes, water molecules lock into open hexagonal rings.",
          "The gaps in those rings make ice lighter than the same volume of water, so its density is lower. Buoyancy then pushes it up.",
          "That is why a lake freezes from the top and fish can live underneath the ice. Water's strange habit protects life in winter."
        ],
        keywords: ["density", "buoyancy", "freezing"]
      },
      question: "물이 얼면 왜 같은 양의 물보다 가벼워질까요?",
      principle: "물이 얼면 육각형 결정 사이에 빈 공간이 생겨 밀도가 작아지고, 부력이 무게보다 커져 뜬다.",
      applications: ["겨울 호수 생태계", "빙산과 해류", "제설제와 어는점"],
      thinkId: "th-10"
    },
    {
      id: "lb-11", no: 11, emoji: "🌱", category: "생물×공학", minutes: 3,
      ko: {
        title: "단풍나무 씨앗은 왜 빙글빙글 날까?",
        hook: "가을에 자전거 바퀴처럼 빙글 돌며 떨어지는 단풍나무 씨앗을 본 적 있나요? 바람이 불면 아주 멀리까지 날아가요.",
        body: [
          "단풍나무 씨앗에는 한쪽 날개가 달려 있어요. 떨어질 때 무게 중심이 날개보다 씨앗 쪽에 있어서, 헬리콥터 날개처럼 스스로 돌며 천천히 내려와요(자동 회전).",
          "빙글 돌면 날개 위로 공기가 지나가며 ‘양력’이 생겨 떨어지는 속도가 줄어요. 그래서 가만히 떨어지는 씨앗보다 훨씬 오래 공중에 머물며 바람을 타고 퍼지지요.",
          "과학자들은 이 씨앗을 본떠 아주 작은 한쪽 날개 비행 드론과 공기 정화 로봇을 만들어요. 씨앗 하나에 공학의 열쇠가 들어 있는 거지요."
        ],
        keywords: ["양력", "자동 회전", "생체 모방"]
      },
      en: {
        title: "Why do maple seeds spin as they fall?",
        hook: "Have you seen maple seeds spin like little wheels in autumn? Wind can carry them far.",
        body: [
          "A maple seed has a wing on one side. Its weight sits closer to the seed than to the wing, so it spins by itself as it falls, like a helicopter blade (autorotation).",
          "Spinning moves air over the wing and creates lift, which slows the fall. The seed stays in the air longer and travels farther on the wind.",
          "Scientists copied this seed to build tiny one-wing drones and air-cleaning robots. One seed holds a key to engineering."
        ],
        keywords: ["lift", "autorotation", "biomimicry"]
      },
      question: "단풍나무 씨앗이 빙글 도는 것이 씨앗에게 어떤 이득일까요?",
      principle: "한쪽 날개와 무게중심이 만드는 자동 회전이 양력을 만들어 낙하 속도를 줄인다.",
      applications: ["자동회전 소형 드론", "초소형 공기청정 로봇", "바람 타고 퍼지는 씨앗"],
      thinkId: "th-11"
    },
    {
      id: "lb-12", no: 12, emoji: "🚦", category: "사회×수학", minutes: 3,
      ko: {
        title: "신호등은 왜 한쪽씩 번갈아 켜질까?",
        hook: "교차로에 차가 줄 서 있는데도 초록불은 한쪽만 켜져요. 모든 방향에 동시에 초록불을 켜면 안 될까요?",
        body: [
          "모든 방향에 초록불을 켜면 차들이 가운데서 부딪혀요. 그래서 한쪽 방향에만 길을 열어 주고, 나머지는 안전하게 기다리게 해요.",
          "기다리는 차들의 줄을 ‘대기 행렬’이라고 해요. 신호 주기를 잘 정하면 차들이 기다리는 평균 시간이 줄어요. 차가 많은 쪽에 초록불 시간을 더 주고, 교통량에 맞춰 주기를 바꾸는 신호는 수학과 확률로 계산해요.",
          "지금은 도로 위 센서와 카메라가 차의 수를 세어, 실시간으로 가장 덜 막히는 신호 시간을 찾아요. 수식 하나가 출근길 시간을 몇 분씩 줄여 주는 셈이에요."
        ],
        keywords: ["대기 행렬", "확률", "교통"]
      },
      en: {
        title: "Why do traffic lights take turns?",
        hook: "Cars line up at an intersection, but only one direction gets a green light. Why not all at once?",
        body: [
          "If every direction were green at once, cars would crash in the middle. So one direction gets the road while the others wait safely.",
          "The waiting line of cars is called a queue. Good signal timing reduces the average wait. Math and probability help decide how long each green should last.",
          "Today sensors and cameras count cars and adjust the timing in real time. One calculation can shorten a commute by minutes."
        ],
        keywords: ["queue", "probability", "traffic"]
      },
      question: "교차로 신호등의 초록불 시간은 무엇을 바탕으로 정할까요?",
      principle: "한 방향씩 길을 여는 신호 주기를 교통량과 대기 행렬 이론으로 정해, 기다리는 평균 시간을 줄인다.",
      applications: ["스마트 교통 신호 제어", "내비게이션 우회 안내", "놀이공원 대기 줄 관리"],
      thinkId: "th-12"
    },
    {
      id: "lb-13", no: 13, emoji: "🧠", category: "인지×학습", minutes: 3,
      ko: {
        title: "공부한 것을 왜 금방 잊어버릴까?",
        hook: "밤새 외운 것도 며칠 지나면 잘 생각나지 않아요. 그런데 매일 조금씩 다시 보면 오래 남아요.",
        body: [
          "1885년 심리학자 에빙하우스는 시간이 지날수록 기억이 얼마나 줄어드는지 그래프로 그렸어요. 처음에는 급격히 잊지만, 시간이 지날수록 잊는 속도는 느려져요.",
          "비결은 ‘잊을 때쯤 한 번 더 보는 것’이에요. 잊기 직전에 다시 꺼내면 기억이 다시 단단해지고, 다음에 잊기까지의 시간이 길어져요. 이것을 ‘간격 반복’이라고 해요.",
          "킹아카데미의 오답노트와 약점 클리닉도 이 원리예요. 틀린 문제를 바로 한 번, 하루 뒤, 일주일 뒤처럼 간격을 늘려 다시 만나면 오래 기억에 남아요."
        ],
        keywords: ["망각", "간격 반복", "오답노트"]
      },
      en: {
        title: "Why do we forget what we just studied?",
        hook: "You study all night, and days later it is hard to remember. Yet a little review each day keeps it for long.",
        body: [
          "In 1885, psychologist Hermann Ebbinghaus drew a graph of how memory fades over time. We forget quickly at first, then more slowly.",
          "The trick is to review right before you forget. Pulling a memory out just in time makes it stronger and lengthens the time until you forget again. This is spaced repetition.",
          "The wrong-answer note and weak-spot clinic in King Academy use the same idea: meet a missed problem again after growing gaps."
        ],
        keywords: ["forgetting", "spaced repetition", "review"]
      },
      question: "공부한 내용을 오래 기억하려면 언제 다시 보는 것이 좋을까요?",
      principle: "잊기 직전에 다시 꺼내 보는 간격 반복이 기억을 더 오래, 더 단단하게 남긴다.",
      applications: ["간격 반복 학습 앱", "오답노트 복습", "단어 카드(SRS)"],
      thinkId: "th-12"
    },
    {
      id: "lb-14", no: 14, emoji: "📡", category: "기술×물리", minutes: 3,
      ko: {
        title: "보이지 않는 와이파이는 어떻게 정보를 실어 나를까?",
        hook: "케이블도 없는데 휴대폰으로 동영상을 보면, 정보는 눈에 보이지 않는 공기를 통해 날아와요.",
        body: [
          "와이파이 공유기는 안테나에서 전파를 쏘아요. 전파는 빛처럼 파동이고, 사람이 볼 수 없는 높은 진동수를 가져요.",
          "정보(0과 1)는 그 파동의 진폭이나 주파수를 조금씩 바꾸는 방식으로 실어요. 손전등을 아주 빠르게 깜빡여 약속된 신호를 보내는 것과 비슷하지요.",
          "서로 다른 진동수(채널)를 쓰면 여러 기기가 같은 공간에서도 섞이지 않고 동시에 통신할 수 있어요. 2.4GHz와 5GHz는 높고 낮은 음역대처럼 서로 다른 ‘음’인 거지요."
        ],
        keywords: ["전파", "주파수", "채널"]
      },
      en: {
        title: "How does invisible Wi-Fi carry information through the air?",
        hook: "There is no cable, yet a video plays on your phone. The information flew through invisible air.",
        body: [
          "A Wi-Fi router sends radio waves from its antenna. Radio waves are waves like light, but with a very high frequency we cannot see.",
          "Information (0s and 1s) rides on the wave by changing its amplitude or frequency very fast, much like flashing a flashlight to send a coded signal.",
          "Using different frequencies (channels) lets many devices share the same room without mixing their signals. 2.4GHz and 5GHz are like high and low voices."
        ],
        keywords: ["radio wave", "frequency", "channel"]
      },
      question: "와이파이는 파동의 어떤 성질을 바꾸어 0과 1을 보낼까요?",
      principle: "전파의 진폭·주파수를 빠르게 바꾸어 0과 1을 싣고, 진동수가 다른 채널을 나누어 동시에 보낸다.",
      applications: ["와이파이·블루투스", "이동통신 5G", "라디오 방송"],
      thinkId: "th-01"
    }
  ];

  /* ---------- 관찰 → 질문 → 원리 → 응용 4단계 생각 카드 ---------- */
  var thinking = [
    {
      id: "th-01", no: 1, emoji: "🪰", title: "잠자리 겹눈에서 드론까지", letterId: "lb-01",
      observe: "잠자리 눈을 확대해 보면 수만 개의 작은 렌즈가 모자이크처럼 모여 있습니다. 잠자리는 공중을 지나가는 작은 모기를 거의 놓치지 않습니다.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 ‘왜?’ 질문을 고르세요.",
        choices: [
          "잠자리 눈이 사람보다 예쁘게 생겨서",
          "하나의 렌즈로는 빠르게 움직이는 작은 물체를 놓치기 쉬우니, 시야를 잘게 나누어 빠른 움직임을 잡으려고",
          "잡아먹을 벌레가 많아서",
          "잠자리가 눈을 감지 못해서"
        ],
        answer: 1,
        why: "관찰에서 ‘빠르게 움직이는 작은 먹이를 놓치지 않는다’는 점에 주목하면, 시야를 잘게 나눈 까닭을 묻는 질문이 가장 알맞아요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "낱눈마다 시야의 한 조각을 맡아, 여러 낱눈이 빠른 움직임을 순간적으로 감지한다",
          "겹눈이 빛을 아주 밝게 증폭한다",
          "낱눈이 냄새를 맡아 먹이를 찾는다",
          "겹눈이 소리를 모아 준다"
        ],
        answer: 0,
        explain: "낱눈 하나는 한 조각만 보지만, 수만 개가 동시에 보기 때문에 넓은 시야와 빠른 움직임 감지를 함께 얻어요."
      },
      apply: {
        prompt: "이 원리가 쓰인 생활·첨단기술은?",
        choices: ["드론의 다중 카메라와 위상배열 레이더", "냉장고 문", "연필심", "우유팩"],
        answer: 0,
        explain: "여러 작은 센서가 방향을 나누어 맡는 방식은 레이더와 드론·자율주행 카메라에 쓰여요."
      }
    },
    {
      id: "th-02", no: 2, emoji: "🍃", title: "나뭇잎 황금각에서 해바라기까지", letterId: "lb-02",
      observe: "해바라기 씨앗 통을 보면 씨앗들이 두 방향의 나선을 그리며 빈틈없이 박혀 있습니다. 소나무 솔방울 비늘도 같은 나선을 보입니다.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 질문을 고르세요.",
        choices: [
          "씨앗이 예쁜 무늬를 좋아해서",
          "나선이 많을수록 무거워져서",
          "빈틈 없이 가장 촘촘하게 채우면서 서로 햇빛과 공간을 가리지 않으려고",
          "바람이 불지 않게 하려고"
        ],
        answer: 2,
        why: "‘빈틈없이 박혀 있다’는 관찰은 공간을 아끼는 배열을 묻는 질문으로 이어져요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "황금각(약 137.5°)씩 돌며 배열하면 서로 겹치지 않고 공간을 고르게 나눈다",
          "씨앗은 무조건 원 모양으로 모인다",
          "나선은 우연히 생기고 규칙이 없다",
          "잎은 햇빛을 받으면 검게 변한다"
        ],
        answer: 0,
        explain: "피보나치 수열과 황금각이 겹침을 줄여 햇빛·공간을 가장 효율적으로 써요."
      },
      apply: {
        prompt: "이 원리를 활용한 예는?",
        choices: ["해바라기 씨앗 배열, 솔방울·파인애플 비늘, 건축의 황금비", "자동차 브레이크", "구름의 색", "소리의 크기"],
        answer: 0,
        explain: "식물의 씨앗·비늘 배열과 건축·디자인의 황금비가 같은 수학적 원리예요."
      }
    },
    {
      id: "th-03", no: 3, emoji: "🐝", title: "벌집 육각형의 공간 효율", letterId: "lb-03",
      observe: "벌집 벽은 아주 얇은 밀랍인데도 작은 방 수천 개가 틈 없이 맞물려 있습니다. 방 하나하나는 육각형입니다.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 질문을 고르세요.",
        choices: [
          "벌이 육각형을 그리기 좋아해서",
          "적은 밀랍으로 가장 넓은 공간을 빈틈없이 만들려면 어떤 모양이 좋을까?",
          "벌이 여섯 마리씩 살아야 해서",
          "육각형이 가장 무거워서"
        ],
        answer: 1,
        why: "‘얇은 벽’, ‘틈 없이 맞물림’이라는 관찰은 재료를 아끼는 모양을 묻는 질문으로 이어져요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "정육각형은 같은 둘레에서 넓이가 가장 넓고 빈틈없이 맞물린다",
          "원은 빈틈없이 붙일 수 있다",
          "정사각형이 모든 면에서 가장 넓다",
          "벌집은 무게를 견디지 못한다"
        ],
        answer: 0,
        explain: "같은 둘레라면 정육각형이 넓이가 가장 크고, 방 사이에 버려지는 틈도 없어요."
      },
      apply: {
        prompt: "벌집 구조를 본뜬 기술은?",
        choices: ["항공기 허니콤 구조, 가벼운 안장·포장재, 방열판", "종이컵", "유리병", "연필"],
        answer: 0,
        explain: "가볍고 단단한 허니콤 구조는 항공기·자전거·포장재·방열판에 널리 쓰여요."
      }
    },
    {
      id: "th-04", no: 4, emoji: "🗺️", title: "내비게이션 최단 경로", letterId: "lb-04",
      observe: "복잡한 도로에서도 내비게이션은 1초도 안 돼 가장 빠른 길을 화면에 그립니다. 모든 길을 다 운전해 보지는 않았을 텐데 말이죠.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 질문을 고르세요.",
        choices: [
          "지도를 통째로 외우고 있어서",
          "도로를 점과 선으로 바꾸면 수학적으로 가장 짧은 길을 빠르게 찾는 방법이 있을까?",
          "운전자가 직접 정해 주어서",
          "신호등이 모두 초록불이어서"
        ],
        answer: 1,
        why: "‘모든 길을 가 보지 않았는데 안다’는 관찰은 빠르게 최단 경로를 찾는 방법을 묻는 질문으로 이어져요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "출발지에서 가장 가까운 곳부터 최단 거리를 확정해 나간다(다익스트라 알고리즘)",
          "무작위로 길을 고른다",
          "가장 먼 곳부터 확인한다",
          "도로의 이름 순서대로 찾는다"
        ],
        answer: 0,
        explain: "교차로를 점, 도로를 선으로 본 그래프에서 가까운 곳부터 하나씩 확정해 나가요."
      },
      apply: {
        prompt: "같은 원리가 쓰이는 곳은?",
        choices: ["내비게이션 경로 안내, 택배 배송 순서, 인터넷 데이터 전송 경로", "오븐 요리", "식물 물주기", "연필 깎기"],
        answer: 0,
        explain: "길 찾기뿐 아니라 배송 순서와 네트워크 경로처럼 ‘최단·최적’을 찾는 곳에 쓰여요."
      }
    },
    {
      id: "th-05", no: 5, emoji: "✍️", title: "문자의 탄생과 기호", letterId: "lb-05",
      observe: "이집트 벽화에는 해를 닮은 동그라미, 물결을 닮은 선이 있습니다. 그런데 오늘날 글자 중에는 해를 닮은 글자가 거의 없습니다.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 질문을 고르세요.",
        choices: [
          "그림이 너무 예뻐서 지워 버려서",
          "모든 낱말을 그림으로 그리기 어려우니, 뜻 대신 소리를 담는 기호로 바꾸면 어떨까?",
          "사람들의 손이 작아져서",
          "종이가 없어서"
        ],
        answer: 1,
        why: "‘그림이 사라졌다’는 관찰은 그림을 소리 기호로 바꾼 까닭을 묻는 질문으로 이어져요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "그림으로 뜻을 담던 기록이 ‘소리’를 나타내는 기호로 바뀌어 적은 글자로 모든 말을 적게 되었다",
          "문자는 처음부터 끝까지 그림 그대로이다",
          "글자는 뜻이 아니라 색을 나타낸다",
          "글자는 사람마다 하나씩 새로 만든다"
        ],
        answer: 0,
        explain: "소리를 빌려 쓰면서 글자 수가 줄고 모양이 단순해졌어요. 한글도 소리를 담은 표음문자지요."
      },
      apply: {
        prompt: "‘약속된 기호로 정보를 압축한다’는 같은 원리가 쓰인 예는?",
        choices: ["한글의 자음·모음 원리, 컴퓨터의 0과 1, QR코드·바코드", "소금 넣기", "구름 띠우기", "나무 심기"],
        answer: 0,
        explain: "한글, 디지털 부호화, 바코드와 QR코드 모두 약속된 기호로 정보를 압축해요."
      }
    },
    {
      id: "th-06", no: 6, emoji: "🔊", title: "파동과 노이즈 캔슬링", letterId: "lb-06",
      observe: "노이즈 캔슬링 헤드폰을 쓰면 지하철 소음이 갑자기 사라진 것처럼 들립니다. 헤드폰이 소음을 밖으로 밀어내는 벽은 아닙니다.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 질문을 고르세요.",
        choices: [
          "헤드폰이 귀를 막아서",
          "소리도 파동이라면, 반대 모양의 파동을 만들어 겹치면 어떻게 될까?",
          "배터리가 소리를 빨아들여서",
          "헤드폰이 소리를 더 크게 증폭해서"
        ],
        answer: 1,
        why: "소리가 파동이라는 점에 주목하면 ‘반대 파동을 겹치면?’이라는 질문이 떠올라요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "들어오는 소음과 정반대 위상의 파동을 겹치면 상쇄 간섭으로 소리가 지워진다",
          "소리는 진공에서만 사라진다",
          "소음은 항상 커지기만 한다",
          "파동은 서로 만나면 색이 바뀐다"
        ],
        answer: 0,
        explain: "산에는 골을, 골에는 산을 맞대면 두 파동이 서로 상쇄돼요."
      },
      apply: {
        prompt: "이 원리가 쓰인 곳은?",
        choices: ["노이즈 캔슬링 이어폰, 자동차 실내 소음 제어, 방음 건축", "물병", "연필깎이", "달력"],
        answer: 0,
        explain: "소음을 지우는 기술은 이어폰·자동차·건축의 소음 제어에 쓰여요."
      }
    },
    {
      id: "th-07", no: 7, emoji: "🌈", title: "무지개와 RGB 스크린", letterId: "lb-07",
      observe: "무지개는 빨강부터 보라까지 여러 색이에요. 그런데 햇빛은 원래 하얗고, 흰빛을 프리즘에 통과시키면 무지개처럼 갈라집니다.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 질문을 고르세요.",
        choices: [
          "물방울이 색을 직접 칠해서",
          "흰빛이 여러 색의 섞임이라면, 색마다 꺾이는 각도가 달라서 갈라지는 게 아닐까?",
          "하늘이 무지개 색을 비춰서",
          "눈이 피곤해서"
        ],
        answer: 1,
        why: "‘하얀 빛이 갈라진다’는 관찰은 분산(색마다 꺾이는 정도가 다름)을 묻는 질문으로 이어져요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "흰빛은 여러 색의 섞임이고, 색마다 꺾이는 각도가 달라 갈라진다(분산)",
          "빛은 물에 닿으면 항상 검게 변한다",
          "무지개는 물방울이 빛을 흡수해 만든다",
          "색은 빛과 관계없다"
        ],
        answer: 0,
        explain: "색마다 꺾이는 각도가 달라 무지개처럼 갈라지고, 눈은 빨강·초록·파랑 세 빛을 섞어 색을 느껴요."
      },
      apply: {
        prompt: "이 원리가 쓰인 것은?",
        choices: ["RGB 디스플레이, 프리즘·분광기, 노을 색깔", "자동차 엔진", "축구공", "빵 굽기"],
        answer: 0,
        explain: "TV·휴대폰 화면은 빨강·초록·파랑 빛을 섞어 모든 색을 만들어요."
      }
    },
    {
      id: "th-08", no: 8, emoji: "🕰️", title: "해시계에서 원자시계까지", letterId: "lb-08",
      observe: "해시계의 그림자는 아침에 길고 정오에 짧으며 오후에 다시 길어집니다. 물시계와 진자시계는 해가 없어도 시간을 쟀습니다.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 질문을 고르세요.",
        choices: [
          "시계는 모양이 예뻐야 해서",
          "일정하게 반복되는 것을 세면 시간을 잴 수 있지 않을까?",
          "그림자가 사람을 따라다녀서",
          "시간은 원래 재지 못하는 것이라서"
        ],
        answer: 1,
        why: "그림자·물·진자처럼 ‘규칙적으로 반복되는 것’에 주목하면 핵심 질문이 나와요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "반복되는 자연 현상(그림자·진자·원자 진동)을 세어 일정한 간격을 정하고 시간의 기준으로 삼는다",
          "시간은 해가 움직일 때만 잴 수 있다",
          "시계는 숫자만 예쁘게 쓰면 된다",
          "원자시계는 해가 없으면 멈춘다"
        ],
        answer: 0,
        explain: "그림자, 진자, 세슘 원자의 진동처럼 일정하게 반복되는 현상을 세어 1초를 정해요."
      },
      apply: {
        prompt: "원자시계 덕분에 정확해진 것은?",
        choices: ["GPS 위성 시계, 인터넷 시간, 은행 송금 시각", "피자 맛", "구름의 높이", "나뭇잎 수"],
        answer: 0,
        explain: "위성·인터넷·금융 시스템이 모두 정확한 시간을 기준으로 맞물려 돌아가요."
      }
    },
    {
      id: "th-09", no: 9, emoji: "🦈", title: "상어 비늘과 생체 모방", letterId: "lb-09",
      observe: "상어 피부를 만지면 미끈하지 않고 까슬까슬합니다. 현미경으로 보면 작은 비늘이 물결 방향으로 촘촘히 나 있습니다.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 질문을 고르세요.",
        choices: [
          "상어가 피부를 단단하게 하려고",
          "물 흐름을 방해하지 않도록 표면에 작은 홈을 내면 저항이 줄지 않을까?",
          "상어가 햇빛을 막으려고",
          "비늘이 없으면 색이 예쁘지 않아서"
        ],
        answer: 1,
        why: "‘미세한 비늘의 방향이 물결과 같다’는 관찰은 물의 저항을 묻는 질문으로 이어져요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "피부의 미세한 홈이 물의 흐름을 정리해 소용돌이와 마찰 저항을 줄인다",
          "상어 비늘이 물을 모두 빨아들인다",
          "비늘이 물고기를 밀어낸다",
          "홈이 물을 따뜻하게 만든다"
        ],
        answer: 0,
        explain: "작은 홈이 소용돌이를 작게 만들어 마찰 저항을 낮춰요."
      },
      apply: {
        prompt: "상어 비늘을 본뜬 기술은?",
        choices: ["수영복·배·풍력 날개 표면, 항공기 표면 마찰 연구", "전기밥솥", "지우개", "시계"],
        answer: 0,
        explain: "자연의 표면 구조를 따라 하는 ‘생체 모방’ 기술이에요."
      }
    },
    {
      id: "th-10", no: 10, emoji: "🧊", title: "얼음이 뜨는 밀도와 부력", letterId: "lb-10",
      observe: "컵에 담긴 얼음은 물 위에 뜹니다. 그런데 얼음은 물이 얼어서 만들어진 것이고, 대부분의 물질은 굳으면 가라앉습니다.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 질문을 고르세요.",
        choices: [
          "얼음이 물보다 따뜻해서",
          "얼음이 물보다 가볍다면, 왜 굳을 때 부피가 커지는 걸까?",
          "물이 얼음을 밀어내서",
          "얼음 안에 공기가 없어서"
        ],
        answer: 1,
        why: "‘같은 물인데 뜬다’는 관찰은 밀도가 달라진 까닭을 묻는 질문으로 이어져요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "물이 얼면 육각형 결정 사이에 빈 공간이 생겨 밀도가 작아지고, 부력이 무게보다 커져 뜬다",
          "얼음은 물보다 무거워서 뜬다",
          "얼음은 물속에서 녹아서 뜬다",
          "물은 어떤 물질과도 섞이지 않는다"
        ],
        answer: 0,
        explain: "결정 사이 빈 공간 때문에 얼음의 밀도가 물보다 작아요. 그래서 부력이 더 커요."
      },
      apply: {
        prompt: "이 성질 덕분에 생기는 일은?",
        choices: ["겨울 호수가 위부터 얼어 물고기가 아래에서 산다", "바다가 모두 얼어붙는다", "물이 모두 증발한다", "빙산이 가라앉는다"],
        answer: 0,
        explain: "얼음이 물 위에 뜨기 때문에 아래 물속에서 생물이 겨울을 날 수 있어요."
      }
    },
    {
      id: "th-11", no: 11, emoji: "🌱", title: "단풍나무 씨앗과 회전 날개", letterId: "lb-11",
      observe: "단풍나무 씨앗을 높은 곳에서 떨어뜨리면 빙글빙글 돌며 천천히 내려옵니다. 바람이 불면 아주 멀리까지 날아갑니다.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 질문을 고르세요.",
        choices: [
          "씨앗이 바람에게 부탁해서",
          "한쪽 날개가 무게 중심을 비껴서 스스로 회전하면, 공중에 더 오래 머물 수 있을까?",
          "씨앗이 가벼워서 그냥 떠다녀서",
          "날개가 날씨를 바꿔서"
        ],
        answer: 1,
        why: "‘한쪽 날개’, ‘빙글 돈다’는 관찰은 회전이 만드는 양력을 묻는 질문으로 이어져요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "한쪽 날개와 무게중심이 만드는 자동 회전이 양력을 만들어 낙하 속도를 줄인다",
          "날개가 씨앗을 무겁게 만든다",
          "회전하면 공기가 사라진다",
          "씨앗은 원래 날지 못한다"
        ],
        answer: 0,
        explain: "자전거 바퀴처럼 빙글 돌며 날개 위로 공기가 지나가 양력이 생겨요."
      },
      apply: {
        prompt: "단풍나무 씨앗을 본뜬 기술은?",
        choices: ["한쪽 날개 소형 드론, 초소형 공기청정 로봇", "자동차 바퀴", "냉장고", "전기포트"],
        answer: 0,
        explain: "작은 한쪽 날개로 스스로 회전하며 천천히 나는 드론·로봇이 연구되고 있어요."
      }
    },
    {
      id: "th-12", no: 12, emoji: "🚦", title: "교통 신호와 대기 행렬", letterId: "lb-12",
      observe: "교차로에 차가 줄 서 있는데도 초록불은 한쪽만 켜집니다. 그런데 차가 많은 방향은 초록불이 조금 더 길 때가 있습니다.",
      question: {
        prompt: "왜 그럴까요? 가장 알맞은 질문을 고르세요.",
        choices: [
          "신호등이 차를 좋아해서",
          "모든 방향에 초록불을 켜면 안 되니, 기다리는 차들의 평균 시간을 가장 줄이는 방법은 없을까?",
          "교통 경찰이 직접 바꿔서",
          "차가 적으면 신호가 없어져서"
        ],
        answer: 1,
        why: "‘한쪽씩 번갈아’, ‘차가 많은 쪽이 더 길다’는 관찰은 대기 시간을 줄이는 최적화를 묻는 질문으로 이어져요."
      },
      principle: {
        prompt: "핵심 원리는 무엇일까요?",
        choices: [
          "한 방향씩 길을 열되, 교통량과 대기 행렬 이론으로 초록불 시간과 주기를 정해 평균 대기 시간을 줄인다",
          "초록불은 항상 같은 시간이 좋다",
          "신호등은 마음대로 바뀐다",
          "차가 많을수록 초록불을 짧게 해야 한다"
        ],
        answer: 0,
        explain: "교통량에 맞춰 주기를 정하고 차가 많은 쪽에 시간을 더 주면 전체 대기 시간이 줄어요."
      },
      apply: {
        prompt: "같은 원리가 쓰이는 곳은?",
        choices: ["스마트 교통 신호 제어, 내비게이션 우회 안내, 놀이공원 대기 줄 관리", "책 읽기", "수영", "그림 그리기"],
        answer: 0,
        explain: "줄을 세우고 시간을 나누어 기다림을 줄이는 곳에 모두 쓰이는 원리예요."
      }
    }
  ];

  /* ============================================================
   *  2) 구몬식(스마트구몬N) 100% 주관식·손글씨 풀이 팩 — 스몰 스텝 세트
   *     각 세트 = 하루 학습지 한 장(A면 기초 → B면 응용), 6문항
   * ============================================================ */
  function gi(id, q, answer, accept, hint, why) {
    return { id: id, q: q, answer: answer, accept: accept, hint: hint, why: why };
  }
  var sets = [
    {
      id: "gm-m1", subject: "math", title: "세 자리 덧셈과 뺄셈", desc: "받아올림·받아내림이 있는 세 자리 수 계산",
      a: { title: "A면 · 기초", items: [
        gi("gm-m1-a1", "345 + 278 = ?", "623", [], "일의 자리부터 차례대로 더해 보세요.", "5+8=13(올림 1), 4+7+1=12(올림 1), 3+2+1=6 → 623"),
        gi("gm-m1-a2", "512 + 199 = ?", "711", [], "199는 200보다 1 작아요.", "512+200=712, 712−1=711"),
        gi("gm-m1-a3", "800 − 356 = ?", "444", [], "800을 700+100으로 바꾸어 생각해 보세요.", "800−300=500, 500−56=444")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-m1-b1", "사탕이 627개와 385개 있습니다. 모두 몇 개일까요? (숫자만)", "1012", [], "두 수를 더하는 문장제예요.", "627+385=1012"),
        gi("gm-m1-b2", "도서관에 책 1000권이 있었고 468권을 빌려 갔습니다. 남은 책은 몇 권일까요? (숫자만)", "532", [], "‘남은’은 뺄셈이에요.", "1000−468=532"),
        gi("gm-m1-b3", "504 − 278 + 96 = ?", "322", [], "앞에서부터 차례대로 계산하세요.", "504−278=226, 226+96=322")
      ] }
    },
    {
      id: "gm-m2", subject: "math", title: "곱셈과 나눗셈", desc: "한 자리 수 곱셈·나눗셈과 두 자리 곱셈",
      a: { title: "A면 · 기초", items: [
        gi("gm-m2-a1", "7 × 8 = ?", "56", [], "칠팔 오십육!", "7×8=56"),
        gi("gm-m2-a2", "9 × 6 = ?", "54", [], "육구 오십사!", "9×6=54"),
        gi("gm-m2-a3", "72 ÷ 9 = ?", "8", [], "9에 무엇을 곱하면 72일까요?", "9×8=72이므로 72÷9=8")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-m2-b1", "한 상자에 24개씩 3상자에 든 귤은 모두 몇 개일까요? (숫자만)", "72", [], "24를 3번 더해도 같아요.", "24×3=72"),
        gi("gm-m2-b2", "96개를 8명이 똑같이 나누면 한 사람은 몇 개일까요? (숫자만)", "12", [], "똑같이 나누기는 나눗셈이에요.", "96÷8=12"),
        gi("gm-m2-b3", "45 ÷ 5 × 3 = ?", "27", [], "곱셈과 나눗셈은 앞에서부터 차례대로!", "45÷5=9, 9×3=27")
      ] }
    },
    {
      id: "gm-m3", subject: "math", title: "분수와 소수", desc: "같은 분모 분수 계산 · 분수와 소수의 관계 · 시간 단위",
      a: { title: "A면 · 기초", items: [
        gi("gm-m3-a1", "2/7 + 3/7 = ? (분수로, 예: 1/2)", "5/7", ["5 / 7"], "분모가 같으면 분자끼리 더해요.", "2+3=5이므로 5/7"),
        gi("gm-m3-a2", "5/8 − 2/8 = ? (분수로, 예: 1/2)", "3/8", ["3 / 8"], "분모는 그대로, 분자끼리 빼요.", "5−2=3이므로 3/8"),
        gi("gm-m3-a3", "분수 1/2을 소수로 나타내면?", "0.5", [], "1÷2를 계산해 보세요.", "1÷2=0.5")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-m3-b1", "0.7 + 0.25 = ?", "0.95", [], "소수점 자리를 맞추어 더하세요.", "0.70+0.25=0.95"),
        gi("gm-m3-b2", "분수 1/4을 소수로 나타내면?", "0.25", [], "1÷4를 계산해 보세요.", "1÷4=0.25"),
        gi("gm-m3-b3", "2시간 15분은 몇 분일까요? (숫자만)", "135", [], "1시간은 60분이에요.", "2×60+15=135분")
      ] }
    },
    {
      id: "gm-m4", subject: "math", title: "도형의 둘레와 넓이", desc: "정사각형·직사각형의 둘레와 넓이, 각의 합",
      a: { title: "A면 · 기초", items: [
        gi("gm-m4-a1", "한 변이 6cm인 정사각형의 둘레는? (숫자만, cm)", "24", ["24cm"], "둘레 = 한 변 × 4", "6×4=24cm"),
        gi("gm-m4-a2", "가로 8cm, 세로 5cm인 직사각형의 넓이는? (숫자만, cm²)", "40", ["40cm2", "40cm²"], "넓이 = 가로 × 세로", "8×5=40cm²"),
        gi("gm-m4-a3", "사각형의 네 각의 합은? (숫자만, 도)", "360", ["360도"], "삼각형 두 개로 나뉘어요.", "180×2=360도")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-m4-b1", "둘레가 28cm인 정사각형의 한 변은? (숫자만, cm)", "7", ["7cm"], "한 변 = 둘레 ÷ 4", "28÷4=7cm"),
        gi("gm-m4-b2", "가로 12cm, 세로 4cm인 직사각형의 둘레는? (숫자만, cm)", "32", ["32cm"], "둘레 = (가로+세로) × 2", "(12+4)×2=32cm"),
        gi("gm-m4-b3", "지름이 10cm인 원의 반지름은? (숫자만, cm)", "5", ["5cm"], "반지름은 지름의 절반이에요.", "10÷2=5cm")
      ] }
    },
    {
      id: "gm-m5", subject: "math", title: "규칙과 단위", desc: "규칙 찾기 · 배 · 길이와 시간 단위 · 같은 크기 분수",
      a: { title: "A면 · 기초", items: [
        gi("gm-m5-a1", "2, 5, 8, 11, □ 에 들어갈 수는?", "14", [], "얼마씩 커지고 있나요?", "3씩 커지는 규칙이므로 11+3=14"),
        gi("gm-m5-a2", "10의 3배는?", "30", [], "10을 3번 더해요.", "10×3=30"),
        gi("gm-m5-a3", "1m는 몇 cm일까요? (숫자만)", "100", ["100cm"], "m는 cm보다 100배 커요.", "1m=100cm")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-m5-b1", "5의 4배보다 7 큰 수는?", "27", [], "먼저 5의 4배를 구하세요.", "5×4=20, 20+7=27"),
        gi("gm-m5-b2", "2시간 30분은 몇 분일까요? (숫자만)", "150", ["150분"], "1시간 = 60분", "2×60+30=150분"),
        gi("gm-m5-b3", "1/3과 크기가 같은 분수 2/□에서 □에 들어갈 수는?", "6", [], "분모와 분자에 같은 수를 곱해요.", "1/3 = (1×2)/(3×2) = 2/6이므로 □=6")
      ] }
    },
    {
      id: "gm-k1", subject: "kor", title: "낱말과 맞춤법", desc: "어간·주어·반대말, 헷갈리는 ‘안/않’, ‘왜/외’, ‘이/히’",
      a: { title: "A면 · 기초", items: [
        gi("gm-k1-a1", "‘먹다’에서 ‘-다’를 뺀 ‘먹-’ 부분을 무엇이라고 할까요?", "어간", [], "동사·형용사의 기본 부분이에요.", "‘먹다’의 어간은 ‘먹-’입니다."),
        gi("gm-k1-a2", "문장에서 ‘누가/무엇이’에 해당하는 말을 무엇이라고 할까요?", "주어", [], "서술어가 설명해 주는 대상이에요.", "문장에서 주인공처럼 ‘누가/무엇이’를 나타내는 말은 주어입니다."),
        gi("gm-k1-a3", "‘높다’의 반대말은?", "낮다", [], "산의 높이를 생각해 보세요.", "‘높다’의 반대말은 ‘낮다’입니다.")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-k1-b1", "‘안’과 ‘않’ 중 ‘먹지 ( )는다’에 들어갈 말은?", "않", ["않다"], "‘-지 않다’로 써요.", "‘먹지 않는다’처럼 ‘않’은 뒤의 ‘-다’와 함께 쓰입니다."),
        gi("gm-k1-b2", "‘왜’와 ‘외’ 중 ‘( ) 그랬어?’처럼 이유를 물을 때 쓰는 말은?", "왜", [], "이유를 묻는 말이에요.", "이유를 물을 때는 ‘왜’를 씁니다."),
        gi("gm-k1-b3", "‘이’와 ‘히’ 중 ‘깨끗( )’에 알맞은 것은?", "이", [], "‘깨끗하다’의 꼴을 생각해 보세요.", "‘깨끗하다’는 ‘깨끗히’가 아니라 ‘깨끗이’입니다. 부사가 되는 말은 소리 나는 대로 적어요.")
      ] }
    },
    {
      id: "gm-k2", subject: "kor", title: "속담 완성", desc: "자주 쓰는 속담 빈칸 채우기",
      a: { title: "A면 · 기초", items: [
        gi("gm-k2-a1", "‘가는 말이 고와야 ( ) 말이 곱다’ — 빈칸에 들어갈 말은?", "오는", [], "가고 오는 말이 짝을 이뤄요.", "가는 말이 고와야 오는 말이 곱다"),
        gi("gm-k2-a2", "‘티끌 모아 ( )’ — 빈칸은?", "태산", [], "작은 것이 모여 큰 산이 돼요.", "티끌 모아 태산"),
        gi("gm-k2-a3", "‘세 살 버릇 ( )까지 간다’ — 빈칸은?", "여든", [], "아주 나이 들 때까지라는 뜻이에요.", "세 살 버릇 여든까지 간다")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-k2-b1", "‘낮말은 새가 듣고 ( )는 쥐가 듣는다’ — 빈칸은?", "밤말", [], "낮의 반대는 밤이에요.", "낮말은 새가 듣고 밤말은 쥐가 듣는다"),
        gi("gm-k2-b2", "‘고생 끝에 ( )이 온다’ — 빈칸은?", "낙", ["낙(樂)"], "즐거움을 뜻하는 한 글자예요.", "고생 끝에 낙이 온다"),
        gi("gm-k2-b3", "‘우물 안 ( )’ — 빈칸은?", "개구리", [], "좁은 세상만 아는 존재예요.", "우물 안 개구리")
      ] }
    },
    {
      id: "gm-k3", subject: "kor", title: "한자어 어휘", desc: "교과에 자주 나오는 한자어 읽기",
      a: { title: "A면 · 기초", items: [
        gi("gm-k3-a1", "漢字 ‘工夫’를 읽으면?", "공부", [], "학습을 뜻하는 말이에요.", "工夫 = 공부"),
        gi("gm-k3-a2", "漢字 ‘學校’를 읽으면?", "학교", [], "배움이 일어나는 곳이에요.", "學校 = 학교"),
        gi("gm-k3-a3", "漢字 ‘時間’을 읽으면?", "시간", [], "흘러가는 때를 뜻해요.", "時間 = 시간")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-k3-b1", "漢字 ‘意味’를 읽으면?", "의미", [], "‘뜻’을 뜻해요.", "意味 = 의미"),
        gi("gm-k3-b2", "漢字 ‘問題’를 읽으면?", "문제", [], "풀어야 할 것이에요.", "問題 = 문제"),
        gi("gm-k3-b3", "漢字 ‘家族’을 읽으면?", "가족", [], "함께 사는 사람들이에요.", "家族 = 가족")
      ] }
    },
    {
      id: "gm-e1", subject: "eng", title: "기초 낱말 쓰기", desc: "학교·집에서 매일 쓰는 영어 낱말",
      a: { title: "A면 · 기초", items: [
        gi("gm-e1-a1", "‘사과’를 영어로?", "apple", [], "a로 시작해요.", "사과 = apple"),
        gi("gm-e1-a2", "‘물’을 영어로?", "water", [], "w로 시작해요.", "물 = water"),
        gi("gm-e1-a3", "‘책’을 영어로?", "book", [], "b로 시작해요.", "책 = book")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-e1-b1", "‘학교’를 영어로?", "school", [], "s로 시작하고 두 개의 o가 있어요.", "학교 = school"),
        gi("gm-e1-b2", "‘선생님’을 영어로?", "teacher", [], "가르치다(teach)에서 왔어요.", "선생님 = teacher"),
        gi("gm-e1-b3", "‘고양이’를 영어로?", "cat", [], "c로 시작하는 세 글자예요.", "고양이 = cat")
      ] }
    },
    {
      id: "gm-e2", subject: "eng", title: "숫자와 요일", desc: "1~14 숫자, 일요일·수요일 영어 쓰기",
      a: { title: "A면 · 기초", items: [
        gi("gm-e2-a1", "3을 영어로?", "three", ["3"], "t-h-r-e-e", "3 = three"),
        gi("gm-e2-a2", "5를 영어로?", "five", ["5"], "f-i-v-e", "5 = five"),
        gi("gm-e2-a3", "10을 영어로?", "ten", ["10"], "t-e-n", "10 = ten")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-e2-b1", "‘일요일’을 영어로?", "sunday", ["Sunday"], "해(Sun)의 날!", "일요일 = Sunday"),
        gi("gm-e2-b2", "‘수요일’을 영어로?", "wednesday", ["Wednesday"], "W로 시작해요. d는 묵음이에요.", "수요일 = Wednesday"),
        gi("gm-e2-b3", "14를 영어로?", "fourteen", ["14"], "four + teen", "14 = fourteen")
      ] }
    },
    {
      id: "gm-e3", subject: "eng", title: "be동사 기초 문장", desc: "am·is·are와 기초 인사말",
      a: { title: "A면 · 기초", items: [
        gi("gm-e3-a1", "‘I ( ) a student.’ 빈칸에 알맞은 말은?", "am", [], "I와 짝꿍인 be동사예요.", "I am a student."),
        gi("gm-e3-a2", "‘She ( ) my sister.’ 빈칸은?", "is", [], "He·She·It과 짝꿍이에요.", "She is my sister."),
        gi("gm-e3-a3", "‘They ( ) happy.’ 빈칸은?", "are", [], "You·We·They와 짝꿍이에요.", "They are happy.")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-e3-b1", "‘Nice to meet you.’에 대한 대답 ‘Nice to meet you, ( ).’ 빈칸은?", "too", [], "‘나도’라는 뜻이에요.", "Nice to meet you, too."),
        gi("gm-e3-b2", "‘고맙습니다.’를 영어로?", "thank you", ["thanks", "Thank you"], "두 낱말이에요.", "고맙습니다 = Thank you."),
        gi("gm-e3-b3", "‘미안합니다.’를 영어로?", "sorry", ["I'm sorry", "I am sorry"], "s로 시작해요.", "미안합니다 = Sorry.")
      ] }
    },
    {
      id: "gm-h1", subject: "hanja", title: "기초 한자의 뜻", desc: "日·月·山·水·火·木의 뜻",
      a: { title: "A면 · 기초", items: [
        gi("gm-h1-a1", "한자 ‘日’의 뜻은?", "해", ["날", "해님"], "해가 떠 있는 모양을 닮았어요.", "日 = 해(날)"),
        gi("gm-h1-a2", "한자 ‘月’의 뜻은?", "달", ["달님"], "초승달 모양을 닮았어요.", "月 = 달"),
        gi("gm-h1-a3", "한자 ‘山’의 뜻은?", "뫼", ["산", "메"], "산봉우리 세 개가 솟은 모양이에요.", "山 = 뫼(산)")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-h1-b1", "한자 ‘水’의 뜻은?", "물", [], "물이 흐르는 모양이에요.", "水 = 물"),
        gi("gm-h1-b2", "한자 ‘火’의 뜻은?", "불", [], "불꽃이 타오르는 모양이에요.", "火 = 불"),
        gi("gm-h1-b3", "한자 ‘木’의 뜻은?", "나무", [], "나뭇가지와 뿌리 모양이에요.", "木 = 나무")
      ] }
    },
    {
      id: "gm-h2", subject: "hanja", title: "한자어 읽기", desc: "교과에 자주 나오는 두 글자·네 글자 한자어",
      a: { title: "A면 · 기초", items: [
        gi("gm-h2-a1", "漢字 ‘先生’을 읽으면?", "선생", ["선생님"], "먼저(先) 태어난(生) 사람이에요.", "先生 = 선생"),
        gi("gm-h2-a2", "漢字 ‘學生’을 읽으면?", "학생", [], "배우는(學) 사람(生)이에요.", "學生 = 학생"),
        gi("gm-h2-a3", "漢字 ‘新聞’을 읽으면?", "신문", [], "새(新) 소식을 듣는(聞) 글이에요.", "新聞 = 신문")
      ] },
      b: { title: "B면 · 응용", items: [
        gi("gm-h2-b1", "漢字 ‘天才’를 읽으면?", "천재", [], "하늘(天)이 재주(才)를 주었어요.", "天才 = 천재"),
        gi("gm-h2-b2", "漢字 ‘大韓民國’을 읽으면?", "대한민국", [], "우리나라의 정식 이름이에요.", "大韓民國 = 대한민국"),
        gi("gm-h2-b3", "漢字 ‘文化’를 읽으면?", "문화", [], "글(文)로 꽃피운(化) 것들이에요.", "文化 = 문화")
      ] }
    }
  ];

  var coach = {
    perfect: [
      "한 번에 모두 맞혔어요! 오늘 이 개념은 완전히 내 것이 됐어요. 내일은 B면처럼 조금 더 꼬아 놓은 문제에 도전해 봐요.",
      "첫 도전에 전부 정답! 머릿속에서 계산이 술술 굴러갔다는 증거예요. 칭찬해요.",
      "완벽한 하루예요. 이제 같은 문제를 남에게 설명해 보면 더 오래 기억에 남아요."
    ],
    fixed: [
      "틀린 문제를 바로 고쳐 냈어요. 구몬식 학습의 핵심은 ‘틀린 채로 넘기지 않기’예요. 오늘 고친 문제는 내일도 기억에 남습니다.",
      "정정을 거쳐 세트를 완성했어요! 틀려 봤기 때문에 오히려 더 단단해졌어요.",
      "고쳐 쓰는 손이 기억을 만듭니다. 오늘 스스로 끝까지 해 낸 것을 칭찬해요."
    ],
    hard: [
      "오늘은 조금 어려웠지요. 괜찮아요. 틀릴 때마다 힌트를 다시 보고 손으로 한 번 더 써 보면 금방 익숙해져요.",
      "모르는 문제를 만난 건 좋은 신호예요. 내가 무엇을 모르는지 알았으니까요. 내일 같은 면을 한 번 더 풀어 봐요.",
      "천천히 해도 괜찮아요. 작은 걸음(A면)을 먼저 완벽하게 만든 뒤 B면으로 가요."
    ]
  };

  /* ============================================================
   *  3) 온리원 라이브 2026 — 말뼈사전 & 메타인지 핀셋 코치
   * ============================================================ */
  function wb(id, word, subject, hanja, meaning, example, hint, parts, quizKeyword) {
    return {
      id: id, word: word, subject: subject, hanja: hanja || "",
      meaning: meaning, example: example, hint: hint,
      parts: parts || [], quizKeyword: quizKeyword || word
    };
  }
  var words = [
    /* 국어 */
    wb("wb-01", "비유", "kor", "比喩", "어떤 대상을 다른 대상에 빗대어 표현하는 방법.", "‘시간은 금과 같다’는 비유를 쓴 문장이다.", "‘견주다(比)’ + ‘깨우치다(喩)’ — 다른 것에 견주어 뜻을 깨닫게 해요.", [["比", "견줄 비", "두 사람이 나란히 선 모양 → 견주다"], ["喩", "깨우칠 유", "입(口)으로 알려 주어 깨닫게 해요"]], "비유"),
    wb("wb-02", "반의어", "kor", "反義語", "뜻이 서로 반대인 낱말.", "‘크다’의 반의어는 ‘작다’이다.", "돌이킬(反) + 뜻(義) + 말(語) — 뜻이 뒤집히는 말이에요.", [["反", "돌이킬 반", "거꾸로 뒤집다"], ["義", "뜻 의", "뜻"], ["語", "말씀 어", "말"]], "반의어"),
    wb("wb-03", "유의어", "kor", "類義語", "뜻이 서로 비슷한 낱말.", "‘기쁘다’와 ‘즐겁다’는 유의어이다.", "무리(類) + 뜻(義) + 말(語) — 같은 무리로 묶이는 말이에요.", [["類", "무리 류", "비슷한 것끼리 모인 무리"], ["義", "뜻 의", "뜻"], ["語", "말씀 어", "말"]], "유의어"),
    wb("wb-04", "속담", "kor", "俗談", "예로부터 전해 오는 교훈이나 풍자를 담은 짧은 말.", "‘가는 말이 고와야 오는 말이 곱다’는 속담이다.", "풍속(俗) + 말씀(談) — 오랜 풍속 속에서 전해 온 말이에요.", [["俗", "풍속 속", "사람들이 함께 지켜 온 풍속"], ["談", "말씀 담", "이야기·말"]], "속담"),
    wb("wb-05", "중심 내용", "kor", "中心內容", "글에서 가장 중요하게 전하려는 내용.", "이 글의 중심 내용은 물을 아껴 쓰자는 것이다.", "가운데(中) + 마음(心) + 속(內) + 얼굴(容) — 글의 한가운데 담긴 내용이에요.", [["中", "가운데 중", "한가운데"], ["心", "마음 심", "가운데 핵심"], ["內", "안 내", "안쪽"], ["容", "얼굴 용", "담긴 모습"]], "중심 내용"),
    wb("wb-06", "어간", "kor", "語幹", "동사·형용사의 기본이 되는 부분. ‘먹다’의 ‘먹-’.", "‘먹다’의 어간은 ‘먹-’이다.", "말(語) + 줄기(幹) — 낱말의 줄기 부분이에요.", [["語", "말씀 어", "말"], ["幹", "줄기 간", "줄기"]], "어간"),
    wb("wb-07", "문맥", "kor", "文脈", "글에서 앞뒤의 말이 이어지는 흐름.", "문맥을 보면 낱말의 뜻이 분명해진다.", "글(文) + 줄기(脈) — 글이 이어지는 혈관 같은 흐름이에요.", [["文", "글월 문", "글"], ["脈", "줄기 맥", "이어지는 줄기"]], "문맥"),
    wb("wb-08", "관용어", "kor", "慣用語", "두 개 이상의 낱말이 굳어져 특별한 뜻을 가진 표현.", "‘발이 넓다’는 아는 사람이 많다는 관용어이다.", "익숙할(慣) + 쓸(用) + 말(語) — 오래 익숙하게 쓰는 말이에요.", [["慣", "익숙할 관", "오래 익다"], ["用", "쓸 용", "쓰다"], ["語", "말씀 어", "말"]], "관용어"),
    wb("wb-09", "사자성어", "kor", "四字成語", "네 글자로 된 한자어 성어.", "‘오십보백보’는 사자성어이다.", "넉(四) + 글자(字) + 이룰(成) + 말(語) — 네 글자로 이룬 말이에요.", [["四", "넉 사", "네"], ["字", "글자 자", "글자"], ["成", "이룰 성", "이루다"], ["語", "말씀 어", "말"]], "사자성어"),
    wb("wb-10", "매체", "kor", "媒體", "정보를 여러 사람에게 전하는 수단(신문·방송·인터넷 등).", "영상은 힘이 센 매체이다.", "중매(媒) + 몸(體) — 정보와 사람 사이를 이어 주는 몸이에요.", [["媒", "중매 매", "사이를 잇다"], ["體", "몸 체", "몸·틀"]], "매체"),

    /* 수학 */
    wb("wb-11", "분수", "math", "分數", "전체를 똑같이 나눈 것 중의 일부분.", "피자 하나를 넷으로 나눈 한 조각은 1/4이다.", "나눌(分) + 셈(數) — 나누어 생긴 수예요.", [["分", "나눌 분", "여덟(八)과 칼(刀) → 나누다"], ["數", "셈 수", "셈·수"]], "분수"),
    wb("wb-12", "소수", "math", "小數", "분수를 0.1, 0.01…처럼 나타낸 수.", "1/2은 소수로 0.5이다.", "작을(小) + 셈(數) — 1보다 작은 부분을 나타내는 수예요.", [["小", "작을 소", "작다"], ["數", "셈 수", "셈·수"]], "소수"),
    wb("wb-13", "분모", "math", "分母", "분수에서 아래쪽에 있는 수.", "1/4에서 분모는 4이다.", "나눌(分) + 어미(母) — 전체를 나누는 기준이 되는 수예요.", [["分", "나눌 분", "나누다"], ["母", "어미 모", "아이를 낳는 어미처럼 기준"]], "분모"),
    wb("wb-14", "분자", "math", "分子", "분수에서 위쪽에 있는 수.", "3/5에서 분자는 3이다.", "나눌(分) + 아들(子) — 나뉜 조각의 수예요.", [["分", "나눌 분", "나누다"], ["子", "아들 자", "작은·아들"]], "분자"),
    wb("wb-15", "약수", "math", "約數", "어떤 수를 나누어떨어지게 하는 수.", "12의 약수는 1, 2, 3, 4, 6, 12이다.", "묶을(約) + 셈(數) — 나누어 떨어지게 묶어 주는 수예요.", [["約", "맺을 약", "묶다·약속"], ["數", "셈 수", "셈·수"]], "약수"),
    wb("wb-16", "배수", "math", "倍數", "어떤 수를 1배, 2배, 3배… 한 수.", "3의 배수는 3, 6, 9…이다.", "갑절(倍) + 셈(數) — 몇 갑절이 되는 수예요.", [["倍", "갑절 배", "두 배·갑절"], ["數", "셈 수", "셈·수"]], "배수"),
    wb("wb-17", "대분수", "math", "帶分數", "자연수와 진분수로 이루어진 분수.", "2와 1/3을 대분수로 쓴다.", "띠(帶) + 나눌(分) + 셈(數) — 자연수에 분수를 띠처럼 붙인 수예요.", [["帶", "띠 대", "허리에 띠처럼 붙다"], ["分", "나눌 분", "나누다"], ["數", "셈 수", "수"]], "대분수"),
    wb("wb-18", "정사각형", "math", "正四角形", "네 변의 길이와 네 각이 모두 같은 사각형.", "모눈종이에 정사각형을 그렸다.", "바를(正) + 넉(四) + 뿔(角) + 모양(形) — 바르고 반듯한 네 각 모양이에요.", [["正", "바를 정", "바르다"], ["四", "넉 사", "넷"], ["角", "뿔 각", "모서리·각"], ["形", "모양 형", "모양"]], "정사각형"),
    wb("wb-19", "넓이", "math", "", "어떤 평면이 차지하는 크기.", "직사각형의 넓이는 가로×세로이다.", "순우리말 — ‘넓다’에서 온 말이에요. 평면의 ‘넓은 정도’를 뜻해요.", [], "넓이"),
    wb("wb-20", "둘레", "math", "", "도형의 가장자리를 따라 한 바퀴 잰 길이.", "정사각형의 둘레는 한 변×4이다.", "순우리말 — ‘두르다’에서 온 말이에요. 가장자리를 한 바퀴 두른 길이가 둘레예요.", [], "둘레"),
    wb("wb-21", "규칙", "math", "規則", "반복되거나 변하는 일정한 질서.", "2, 4, 6, 8은 2씩 커지는 규칙이다.", "법(規) + 법칙(則) — 지켜야 할 일정한 법이에요.", [["規", "법 규", "그림쇠·법"], ["則", "법칙 칙", "칼로 새긴 법칙"]], "규칙"),

    /* 과학 */
    wb("wb-22", "겹눈", "sci", "", "여러 개의 낱눈이 모여 이루어진 곤충의 눈.", "잠자리는 겹눈으로 넓은 시야를 가진다.", "순우리말 — ‘겹(여러 층)’ + ‘눈’. 낱눈이 여러 겹으로 모인 눈이에요.", [], "겹눈"),
    wb("wb-23", "파동", "sci", "波動", "공간이나 물질 속을 통해 퍼지는 흔들림.", "소리는 공기를 타고 퍼지는 파동이다.", "물결(波) + 움직일(動) — 물결처럼 흔들리며 움직여 퍼져요.", [["波", "물결 파", "물결"], ["動", "움직일 동", "움직이다"]], "파동"),
    wb("wb-24", "증발", "sci", "蒸發", "액체가 표면에서 기체로 바뀌어 날아가는 현상.", "빨래가 마르는 것은 물의 증발 때문이다.", "김(蒸) + 날(發) — 김처럼 날아가는 현상이에요.", [["蒸", "찔 증", "김·찌다"], ["發", "필 발", "날아가다·피다"]], "증발"),
    wb("wb-25", "응고", "sci", "凝固", "액체가 고체로 굳는 현상.", "물이 얼음이 되는 것은 응고이다.", "엉길(凝) + 굳을(固) — 엉겨서 굳어요.", [["凝", "엉길 응", "엉기다"], ["固", "굳을 고", "굳다"]], "응고"),
    wb("wb-26", "용해", "sci", "溶解", "물질이 액체에 녹아 고루 섞이는 현상.", "설탕이 물에 용해되었다.", "녹을(溶) + 풀(解) — 녹아서 풀린대요.", [["溶", "녹을 용", "녹다"], ["解", "풀 해", "풀다"]], "용해"),
    wb("wb-27", "부력", "sci", "浮力", "물속에서 물체를 위로 밀어 올리는 힘.", "배가 뜨는 것은 부력 덕분이다.", "뜰(浮) + 힘(力) — 물 위로 띄워 주는 힘이에요.", [["浮", "뜰 부", "뜨다"], ["力", "힘 력", "힘"]], "부력"),
    wb("wb-28", "밀도", "sci", "密度", "같은 부피에 들어 있는 물질의 양, 즉 빽빽한 정도.", "얼음은 물보다 밀도가 작다.", "빽빽할(密) + 정도(度) — 얼마나 빽빽한지를 나타내요.", [["密", "빽빽할 밀", "빽빽하다"], ["度", "법도 도", "정도·재다"]], "밀도"),
    wb("wb-29", "화석", "sci", "化石", "오래전 생물의 몸이나 흔적이 돌처럼 굳어 남은 것.", "암모나이트 화석을 관찰했다.", "될(化) + 돌(石) — 생물이 오랜 세월 돌로 변한 것이에요.", [["化", "될 화", "변하다"], ["石", "돌 석", "돌"]], "화석"),
    wb("wb-30", "전기", "sci", "電氣", "전하의 움직임으로 생기는 에너지.", "전기로 전등을 켠다.", "번개(電) + 기운(氣) — 번개처럼 빠르게 흐르는 기운이에요.", [["電", "번개 전", "번개"], ["氣", "기운 기", "기운"]], "전기"),
    wb("wb-31", "중력", "sci", "重力", "물체를 지구 쪽으로 끌어당기는 힘.", "사과가 떨어지는 것은 중력 때문이다.", "무거울(重) + 힘(力) — 무거운 것을 아래로 끌어당겨요.", [["重", "무거울 중", "무겁다"], ["力", "힘 력", "힘"]], "중력"),
    wb("wb-32", "광합성", "sci", "光合成", "식물이 빛을 이용해 양분을 만드는 과정.", "나뭇잎은 광합성으로 산소를 만든다.", "빛(光) + 합할(合) + 이룰(成) — 빛을 합해 양분을 이루어요.", [["光", "빛 광", "빛"], ["合", "합할 합", "합하다"], ["成", "이룰 성", "이루다"]], "광합성"),

    /* 사회 */
    wb("wb-33", "민주주의", "soc", "民主主義", "국민이 주인이 되어 다스리는 정치 방식.", "선거는 민주주의의 기본이다.", "백성(民) + 주인(主) + 뜻(義) — 백성이 주인이 되는 이치예요.", [["民", "백성 민", "백성"], ["主", "주인 주", "주인"], ["義", "뜻 의", "뜻·이치"]], "민주주의"),
    wb("wb-34", "삼권분립", "soc", "三權分立", "국가의 힘을 입법·행정·사법 세 가지로 나누어 맡는 제도.", "헌법은 삼권분립을 기본으로 한다.", "셋(三) + 권한(權) + 나눌(分) + 설(立) — 세 권한을 나누어 세워요.", [["三", "석 삼", "셋"], ["權", "권세 권", "권한"], ["分", "나눌 분", "나누다"], ["立", "설 립", "서다"]], "삼권분립"),
    wb("wb-35", "지도", "soc", "地圖", "땅의 모습을 일정한 비율로 줄여 그린 그림.", "지도에서 우리 동네를 찾았다.", "땅(地) + 그림(圖) — 땅을 그린 그림이에요.", [["地", "땅 지", "땅"], ["圖", "그림 도", "그림·지도"]], "지도"),
    wb("wb-36", "인구", "soc", "人口", "어떤 지역에 사는 사람의 수.", "서울의 인구는 매우 많다.", "사람(人) + 입(口) — 먹을 입을 가진 사람의 수예요.", [["人", "사람 인", "사람"], ["口", "입 구", "입·사람 수"]], "인구"),
    wb("wb-37", "산업", "soc", "産業", "사람들이 물건이나 서비스를 만들어 돈을 버는 활동.", "농업·공업·서비스업은 산업이다.", "낳을(産) + 업(業) — 일을 낳아 이어 가는 일이에요.", [["産", "낳을 산", "낳다"], ["業", "업 업", "일·직업"]], "산업"),
    wb("wb-38", "시장", "soc", "市場", "물건을 사고파는 곳.", "아침 시장에서 과일을 샀다.", "저자(市) + 마당(場) — 저자가 서는 마당이에요.", [["市", "저자 시", "장터"], ["場", "마당 장", "마당"]], "시장"),
    wb("wb-39", "세금", "soc", "稅金", "국가가 공공 서비스를 위해 국민에게 걷는 돈.", "세금으로 도로와 학교를 만든다.", "거둘(稅) + 돈(金) — 나라가 걷는 돈이에요.", [["稅", "세금 세", "거두다"], ["金", "쇠 금", "돈"]], "세금"),
    wb("wb-40", "자치", "soc", "自治", "자기 마을이나 단체의 일을 스스로 다스림.", "지방 자치로 우리 동네 예산을 정한다.", "스스로(自) + 다스릴(治) — 스스로 다스려요.", [["自", "스스로 자", "자기·스스로"], ["治", "다스릴 치", "다스리다"]], "자치"),
    wb("wb-41", "환경", "soc", "環境", "사람을 둘러싸고 있는 자연과 생활 조건.", "깨끗한 환경을 지켜야 한다.", "고리(環) + 지경(境) — 고리처럼 우리를 둘러싼 곳이에요.", [["環", "고리 환", "둥근 고리"], ["境", "지경 경", "지경·곳"]], "환경"),
    wb("wb-42", "교통", "soc", "交通", "사람이나 물건이 장소를 오가며 오가는 일.", "지하철은 편리한 교통 수단이다.", "사귈(交) + 통할(通) — 서로 오가며 통해요.", [["交", "사귈 교", "오가다"], ["通", "통할 통", "통하다"]], "교통"),
    wb("wb-43", "조약", "soc", "條約", "두 나라 이상이 맺은 약속.", "두 나라는 평화 조약을 맺었다.", "가지(條) + 맺을(約) — 글로 적은 약속이에요.", [["條", "가지 조", "길고 가는 것"], ["約", "맺을 약", "약속"]], "조약"),

    /* 한국사 */
    wb("wb-44", "고조선", "hist", "古朝鮮", "우리 역사에 등장한 우리 민족 최초의 나라.", "고조선은 단군 이야기로 전해진다.", "옛(古) + 조선(朝鮮) — 옛 조선이에요.", [["古", "옛 고", "옛날"], ["朝", "아침 조", "아침"], ["鮮", "고울 선", "맑고 곱다"]], "고조선"),
    wb("wb-45", "삼국시대", "hist", "三國時代", "고구려·백제·신라 세 나라가 겨루던 시대.", "삼국시대에는 세 나라가 힘을 키웠다.", "셋(三) + 나라(國) + 때(時代) — 세 나라가 자리 잡은 시대예요.", [["三", "석 삼", "셋"], ["國", "나라 국", "나라"], ["時", "때 시", "때"], ["代", "대신할 대", "시대"]], "삼국시대"),
    wb("wb-46", "통일신라", "hist", "統一新羅", "신라가 백제와 고구려를 합쳐 만든 나라.", "통일신라는 불교 문화를 꽃피웠다.", "하나(統) + 한(一) + 새(新) + 신라(羅) — 하나로 합친 신라예요.", [["統", "거느릴 통", "하나로 묶다"], ["一", "한 일", "하나"], ["新", "새 신", "새롭다"], ["羅", "벌일 라", "신라"]], "통일신라"),
    wb("wb-47", "고려", "hist", "高麗", "918년 왕건이 세운 나라.", "고려는 팔만대장경을 만들었다.", "높을(高) + 고울(麗) — 높고 아름다운 나라예요.", [["高", "높을 고", "높다"], ["麗", "고울 려", "곱다"]], "고려"),
    wb("wb-48", "조선", "hist", "朝鮮", "1392년 이성계가 세운 나라.", "조선은 한글을 만들었다.", "아침(朝) + 고울(鮮) — 아침처럼 맑은 나라예요.", [["朝", "아침 조", "아침"], ["鮮", "고울 선", "맑다·곱다"]], "조선"),
    wb("wb-49", "훈민정음", "hist", "訓民正音", "세종대왕이 만든 한글의 옛 이름.", "훈민정음은 백성을 가르치는 바른 소리이다.", "가르칠(訓) + 백성(民) + 바를(正) + 소리(音) — 백성을 가르치는 바른 소리예요.", [["訓", "가르칠 훈", "가르치다"], ["民", "백성 민", "백성"], ["正", "바를 정", "바르다"], ["音", "소리 음", "소리"]], "훈민정음"),
    wb("wb-50", "임진왜란", "hist", "壬辰倭亂", "1592년 일본이 조선을 침략한 전쟁.", "이순신 장군이 임진왜란 때 활약했다.", "임진년(壬辰) + 왜(倭) + 난리(亂) — 임진년에 왜가 일으킨 전쟁이에요.", [["壬", "북방 임", "천간(임진년)"], ["辰", "용 진", "지지(임진년)"], ["倭", "왜국 왜", "일본"], ["亂", "어지러울 란", "난리"]], "임진왜란"),
    wb("wb-51", "대한민국", "hist", "大韓民國", "1948년 세워진 우리나라의 정식 이름.", "대한민국의 수도는 서울이다.", "큰(大) + 한국(韓) + 백성(民) + 나라(國) — 크고 하나 된 백성의 나라예요.", [["大", "큰 대", "크다"], ["韓", "한국 한", "한국"], ["民", "백성 민", "백성"], ["國", "나라 국", "나라"]], "대한민국"),
    wb("wb-52", "갑오개혁", "hist", "甲午改革", "1894년 갑오년에 정부가 추진한 개혁.", "갑오개혁으로 신분제가 없어졌다.", "갑오년(甲午) + 고칠(改革) — 갑오년에 일어난 개혁이에요.", [["甲", "갑옷 갑", "천간(갑오년)"], ["午", "낮 오", "지지(갑오년)"], ["改", "고칠 개", "고치다"], ["革", "가죽 혁", "바꾸다"]], "갑오개혁"),
    wb("wb-53", "발해", "hist", "渤海", "698년 대조영이 세운 나라.", "발해는 만주와 한반도 북쪽에 걸쳐 있었다.", "바다(渤海) — 바다처럼 넓은 나라라는 뜻이에요.", [["渤", "바다 발", "바다"], ["海", "바다 해", "바다"]], "발해"),
    wb("wb-54", "신라", "hist", "新羅", "기원전 57년에 세워진 삼국 중 하나.", "신라는 금관과 불국사를 남겼다.", "새(新) + 신라(羅) — 새로 세운 나라예요.", [["新", "새 신", "새롭다"], ["羅", "벌일 라", "그물·신라"]], "신라")
  ];

  /* ---------- 메타인지 핀셋 코치: 처방 문구 ---------- */
  var meta = {
    types: [
      { id: "slip", emoji: "✏️", label: "계산·읽기 실수였어요", short: "실수", tone: "amber",
        desc: "개념은 알지만 계산·조건·단위에서 놓쳤어요." },
      { id: "unknown", emoji: "❓", label: "개념을 진짜 몰랐어요", short: "진짜 모름", tone: "rose",
        desc: "이 개념·원리를 처음부터 다시 익혀야 해요." }
    ],
    slipTips: [
      "문제를 끝까지 읽고 ‘옳지 않은 것’, ‘아닌 것’, ‘단위’에 동그라미를 그려요.",
      "계산은 머리로만 하지 말고 손글씨 칸에 세로로 한 줄씩 적어요.",
      "답을 쓰기 전 3초 동안 문제와 내 답을 다시 짝지어 확인해요.",
      "시험은 5문항씩 끊어 풀고, 끊을 때마다 계산한 것을 검산해요.",
      "비슷한 문제를 2개 더 풀어서 ‘조건 읽기’를 손에 익혀요."
    ],
    unknownTips: [
      "개념 카드로 돌아가 오늘 배운 핵심 한 줄을 소리 내어 읽어요.",
      "개뼈노트에 ‘떠올리기 → 키워드 연결 → 내 말로 설명’ 순서로 정리해요.",
      "약점 클리닉의 처방 레슨을 듣고 확인 문제를 모두 맞혀 ‘극복 완료’를 받아요.",
      "같은 단원 문제를 다시 풀어 맞히면 진짜 아는 것이 됐어요.",
      "모르는 것을 부끄러워 말고 ‘내가 지금 모르는 것’으로 적어 두면 다음 공부가 쉬워져요."
    ]
  };

  ACAD.v4 = {
    lasbook: {
      title: "라스북 인문·융합 탐구 팩",
      intro: "자연·일상 속 ‘왜?’에서 출발해 수학·과학·사회·기술의 원리로 이어지는 하루 3분 원리 편지, 관찰→질문→원리→응용 4단계 생각 카드, 777 독서챌린지.",
      letters: letters,
      thinking: thinking,
      threeMin: 3,
      readingMin: 7
    },
    gumon: {
      title: "구몬식 100% 주관식·손글씨 풀이 팩",
      intro: "보기 없이 직접 답을 쓰고 손글씨로 풀이 과정을 남기는 스몰 스텝 학습. 하루 한 장(A면 기초 → B면 응용), 오답은 그 자리에서 고쳐야 세트 완료!",
      sets: sets,
      coach: coach
    },
    wordbook: {
      title: "말뼈사전",
      intro: "국어·수학·과학·사회·한국사 교과 핵심 어휘와 한자어의 뼈대(뜻·한자·부수·예문)를 한곳에서.",
      entries: words
    },
    meta: meta
  };
})(typeof window !== "undefined" ? window : this);
