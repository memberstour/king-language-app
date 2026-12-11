/* 킹홈트 — 운동 데이터
 * 동작 36개(맞춤 안전 18 · 일반 전신 18), 코스 10개(모드별 5개).
 * 운동 시간은 동작마다 30~45초, 동작 사이 휴식은 15초로 고정입니다.
 */
window.KF_DATA = (function () {
  var REST_SEC = 15;

  var MODES = {
    safe: {
      id: "safe",
      name: "맞춤 안전",
      emoji: "🪑",
      short: "맞춤 안전",
      tagline: "의자·매트에서, 한쪽 부담 줄여서",
      desc:
        "의자와 매트만으로 하는 루틴이에요. 앉아서 하는 상체 운동, 누워서 하는 엉덩이·코어, " +
        "벽을 잡고 하는 균형 운동으로 짰고, 한쪽 손·발이 불편해도 할 수 있게 한쪽씩 나눠 하거나 " +
        "체중을 덜 싣는 방법을 동작마다 적어 두었어요."
    },
    full: {
      id: "full",
      name: "일반 전신",
      emoji: "🔥",
      short: "일반 전신",
      tagline: "10분 가볍게부터 25분 집중까지",
      desc:
        "제자리에서 뛰지 않아도 되는 동작 위주로 짠 전신 루틴이에요. " +
        "가볍게 10분, 표준 15분, 2라운드 서킷 25분 중에 오늘 몸 상태에 맞게 고르세요."
    }
  };

  var EX = [
    /* ───── 맞춤 안전 모드 (의자·매트·벽) ───── */
    {
      id: "s-neck",
      yt: "앉아서 목 옆 스트레칭 방법",
      name: "앉아서 목 좌우 스트레칭",
      mode: "safe",
      part: "목·어깨",
      equip: "의자",
      sec: 30,
      met: 2.3,
      cues: [
        "의자에 엉덩이를 깊이 붙이고 허리를 세워 앉아요",
        "오른손을 머리 옆에 대고 머리를 오른쪽으로 살짝 기울여요",
        "왼쪽 어깨는 아래로 내리고 힘을 빼요"
      ],
      breath: "왼쪽 목이 늘어난 채로 천천히 숨을 내쉬어요. 15초 오른쪽, 15초 왼쪽.",
      caution: "머리를 손으로 세게 당기지 마세요. 목이 아프면 손을 대기만 해도 좋아요.",
      alt: "왼손이 불편하면 오른손만으로 머리 옆을 가볍게 눌러도 똑같이 늘어나요.",
      pose: { fam: "sit", torso: 2, arm: "head", headTilt: 8, arrow: "tilt" }
    },
    {
      id: "s-shoulder-roll",
      yt: "앉아서 어깨 돌리기 스트레칭",
      name: "앉아서 어깨 돌리기",
      mode: "safe",
      part: "어깨",
      equip: "의자",
      sec: 40,
      met: 2.5,
      cues: [
        "양손을 어깨에 살짝 올리고 팔꿈치를 옆으로 벌려요",
        "팔꿈치로 큰 원을 그리듯 앞에서 위로 뒤로 천천히 돌려요",
        "10초마다 반대 방향으로 돌려요"
      ],
      breath: "어깨를 올릴 때 숨을 마시고, 뒤로 내릴 때 길게 내쉬어요.",
      caution: "목을 움츠리지 말고 어깨만 부드럽게 움직이세요.",
      alt: "한쪽 팔이 잘 안 올라가면 그쪽은 팔꿈치만 작게 돌려도 충분해요.",
      pose: { fam: "sit", torso: 2, arm: "shoulder", arrow: "rotate" }
    },
    {
      id: "s-chest-open",
      yt: "앉아서 가슴 열기 스트레칭",
      name: "앉아서 가슴 열기",
      mode: "safe",
      part: "가슴·등",
      equip: "의자",
      sec: 40,
      met: 2.5,
      cues: [
        "팔꿈치를 옆구리에 붙이고 손바닥을 위로 향하게 해요",
        "팔꿈치를 몸 뒤로 보내며 가슴을 활짝 열어요",
        "어깨 날개뼈를 서로 모은다는 느낌으로 3초 버텨요"
      ],
      breath: "가슴을 열 때 숨을 마시고, 힘을 뺄 때 내쉬어요.",
      caution: "허리를 과하게 젖히지 말고 가슴만 열어요.",
      alt: "어깨가 아프면 팔꿈치를 몸에 붙인 채 손바닥만 돌려도 좋아요.",
      pose: { fam: "sit", torso: -3, arm: "back", arrow: "open" }
    },
    {
      id: "s-front-raise",
      yt: "앉아서 팔 앞으로 들어올리기 운동",
      name: "앉아서 팔 앞으로 들기",
      mode: "safe",
      part: "어깨·팔",
      equip: "의자",
      sec: 40,
      met: 2.8,
      cues: [
        "허리를 세우고 팔을 몸 옆에 내려요",
        "팔을 어깨 높이까지 천천히 앞으로 들어요",
        "2초 버틴 뒤 3초에 걸쳐 천천히 내려요"
      ],
      breath: "들 때 숨을 내쉬고, 내릴 때 마셔요.",
      caution: "어깨가 으쓱 올라가지 않게 목과 어깨 힘을 빼세요.",
      alt: "왼팔이 무거우면 오른팔 먼저 20초, 왼팔은 들 수 있는 높이까지만 해요.",
      pose: { fam: "sit", torso: 2, arm: "front", arrow: "up" }
    },
    {
      id: "s-twist",
      yt: "앉아서 상체 비틀기 스트레칭",
      name: "앉아서 상체 비틀기",
      mode: "safe",
      part: "허리·옆구리",
      equip: "의자",
      sec: 40,
      met: 2.6,
      cues: [
        "골반은 정면에 고정하고 양손을 가슴 앞에 모아요",
        "숨을 내쉬며 상체를 오른쪽으로 천천히 돌려요",
        "20초 뒤 반대쪽으로 돌려요"
      ],
      breath: "돌 때 숨을 내쉬고, 가운데로 돌아올 때 마셔요.",
      caution: "허리가 아프면 돌리는 각도를 줄이고 골반은 움직이지 마세요.",
      alt: "한 손으로 의자 등받이를 잡고 돌리면 힘 조절이 쉬워요.",
      pose: { fam: "sit", torso: 2, arm: "twist", arrow: "rotate" }
    },
    {
      id: "s-knee-ext",
      yt: "앉아서 다리 펴기 무릎 운동",
      name: "앉아서 한쪽 다리 펴기",
      mode: "safe",
      part: "허벅지",
      equip: "의자",
      sec: 40,
      met: 2.8,
      cues: [
        "의자에 앉아 등받이에 허리를 붙여요",
        "한쪽 무릎을 펴서 다리를 앞으로 쭉 뻗어요",
        "발끝을 위로 당겨 3초 버틴 뒤 천천히 내려요"
      ],
      breath: "다리를 펼 때 숨을 내쉬고, 내릴 때 마셔요.",
      caution: "무릎이 아프면 완전히 펴지 말고 80%까지만 펴세요.",
      alt: "왼쪽 다리가 불편하면 오른쪽 20초, 왼쪽 20초로 나눠서 해요.",
      pose: { fam: "sit", torso: 0, arm: "knee", extend: 1, arrow: "up" }
    },
    {
      id: "s-ankle",
      yt: "앉아서 발목 돌리기 운동",
      name: "앉아서 발목 돌리기",
      mode: "safe",
      part: "발목·종아리",
      equip: "의자",
      sec: 30,
      met: 2.2,
      cues: [
        "한쪽 발을 살짝 들어 발끝을 위아래로 움직어요",
        "발목으로 원을 그리며 바깥으로 10초 돌려요",
        "반대 방향으로 10초, 나머지는 반대 발로 해요"
      ],
      breath: "편하게 호흡을 이어 가요.",
      caution: "발목이 부어 있거나 아프면 움직이는 범위를 작게 해요.",
      alt: "왼발 감각이 둔하면 눈으로 보고 움직임을 확인하며 해요.",
      pose: { fam: "sit", torso: 0, arm: "lap", extend: 0.35, arrow: "rotate" }
    },
    {
      id: "s-fold",
      yt: "앉아서 앞으로 숙이기 스트레칭",
      name: "앉아서 앞으로 숙이기",
      mode: "safe",
      part: "등·허리",
      equip: "의자",
      sec: 40,
      met: 2.4,
      cues: [
        "의자에 앉아 양발을 어깨너비로 벌려요",
        "숨을 내쉬며 가슴을 무릎 쪽으로 천천히 숙여요",
        "손은 정강이에 올려 두고 20초 머물러요"
      ],
      breath: "숙일 때 길게 내쉬고, 올라올 때 숨을 마셔요.",
      caution: "어지럽거나 허리가 저리면 바로 일어나 앉아요.",
      alt: "왼손은 허벅지 위에 얹고 오른손만 정강이를 짚어도 좋아요.",
      pose: { fam: "sit", torso: 42, arm: "knee", arrow: "down" }
    },
    {
      id: "s-calf",
      yt: "벽 잡고 발끝 들기 종아리 운동",
      name: "벽 잡고 발끝 들기",
      mode: "safe",
      part: "종아리",
      equip: "벽",
      sec: 40,
      met: 2.9,
      cues: [
        "벽을 한 손으로 짚고 발을 어깨너비로 벌려요",
        "발끝으로 천천히 올라가 2초 버텨요",
        "3초에 걸쳐 뒤꿈치를 천천히 내려요"
      ],
      breath: "올라갈 때 숨을 내쉬고, 내려올 때 마셔요.",
      caution: "균형이 흔들리면 벽에 두 손을 대고 해요.",
      alt: "한 발이 불편하면 두 발로 함께 올라가도 종아리는 똑같이 쓰여요.",
      pose: { fam: "stand", arm: 92, legs: "calf", wall: true, arrow: "up" }
    },
    {
      id: "s-balance",
      yt: "벽 잡고 한쪽 무릎 들기 균형 운동",
      name: "벽 잡고 무릎 들기",
      mode: "safe",
      part: "균형·엉덩이",
      equip: "벽",
      sec: 40,
      met: 3.0,
      cues: [
        "벽을 짚고 허리를 세워 서요",
        "한쪽 무릎을 천천히 들어 5초 버텨요",
        "내려놓고 반대쪽도 같은 시간만큼 해요"
      ],
      breath: "무릎을 들 때 숨을 마시고, 버티는 동안 천천히 내쉬어요.",
      caution: "휘청이면 벽을 잡은 손에 힘을 주고 무릎 높이를 낮춰요.",
      alt: "왼쪽 균형이 어려우면 오른쪽 25초, 왼쪽 15초처럼 나눠 해요.",
      pose: { fam: "stand", arm: 92, legs: "kneelift", wall: true, arrow: "up" }
    },
    {
      id: "s-wall-push",
      yt: "벽 짚고 팔굽혀펴기 초보",
      name: "벽 밀어 팔굽혀펴기",
      mode: "safe",
      part: "가슴·팔",
      equip: "벽",
      sec: 40,
      met: 3.2,
      cues: [
        "벽에서 한 발짝 떨어져 두 손을 어깨 높이로 짚어요",
        "팔꿈치를 굽혀 가슴을 벽으로 천천히 보내요",
        "5초에 걸쳐 다시 밀어내요"
      ],
      breath: "가까이 갈 때 숨을 마시고, 밀 때 내쉬어요.",
      caution: "허리가 꺾이지 않게 배에 힘을 주고 일직선을 유지해요.",
      alt: "한 손목이 약하면 벽을 조금 더 가까이 서서 체중을 덜 실어요.",
      pose: { fam: "stand", arm: 96, legs: "hinge", wall: true, leaning: true, arrow: "fwd" }
    },
    {
      id: "s-bridge",
      yt: "힙 브릿지 자세 엉덩이 운동",
      name: "매트 힙 브릿지",
      mode: "safe",
      part: "엉덩이·허리",
      equip: "매트",
      sec: 40,
      met: 3.2,
      cues: [
        "누워서 무릎을 세우고 발바닥을 매트에 붙여요",
        "엉덩이에 힘을 주며 골반을 천천히 들어요",
        "무릎·골반·어깨가 일직선이 되면 2초 버텨요"
      ],
      breath: "들 때 숨을 내쉬고, 내릴 때 마셔요.",
      caution: "허리를 꺾어 올리지 말고 엉덩이 힘으로 들어요.",
      alt: "한쪽 다리가 불편하면 두 발을 바닥에 둔 지금 방식이 가장 안전해요.",
      pose: { fam: "mat", pts: { head: [40, 150], shoulder: [58, 148], hip: [112, 130], knee: [150, 118], ankle: [162, 154], elbow: [62, 158], hand: [84, 160] }, arrow: "up" }
    },
    {
      id: "s-bridge-one",
      yt: "한쪽 다리 힙 브릿지 운동",
      name: "한쪽 다리 힙 브릿지",
      mode: "safe",
      part: "엉덩이",
      equip: "매트",
      sec: 40,
      met: 3.4,
      cues: [
        "힙 브릿지 자세에서 한쪽 다리를 위로 들어요",
        "골반이 기울지 않게 엉덩이에 힘을 주고 들어요",
        "20초 뒤 다리를 바꿔요"
      ],
      breath: "숨을 내쉬며 골반을 들고, 버티는 동안 짧게 호흡해요.",
      caution: "허리가 아프면 두 발을 모두 바닥에 두는 힙 브릿지로 바꿔요.",
      alt: "든 다리는 무릎만 살짝 펴도 충분해요. 왼쪽은 덜 들거나 그대로 두어도 돼요.",
      pose: { fam: "mat", pts: { head: [40, 150], shoulder: [58, 148], hip: [112, 128], knee: [150, 122], ankle: [160, 154], knee2: [138, 106], ankle2: [144, 78], elbow: [62, 158], hand: [84, 160] }, arrow: "up" }
    },
    {
      id: "s-deadbug",
      yt: "데드버그 배 코어 운동 자세",
      name: "매트 데드버그",
      mode: "safe",
      part: "배·허리",
      equip: "매트",
      sec: 40,
      met: 3.0,
      cues: [
        "누워서 무릎을 90도로 세우고 팔을 천장으로 뻗어요",
        "허리가 매트에서 뜨지 않게 배에 힘을 줘요",
        "한쪽 팔만 머리 뒤로 천천히 내려 3초 버텨요"
      ],
      breath: "팔을 내릴 때 숨을 내쉬고, 올라올 때 마셔요.",
      caution: "허리가 뜨면 팔을 내리는 범위를 줄이세요.",
      alt: "왼팔이 불편하면 오른팔만 반복하고, 왼팔은 가슴 위에 두어도 돼요.",
      pose: { fam: "mat", pts: { head: [46, 152], shoulder: [64, 150], hip: [130, 152], knee: [156, 126], ankle: [170, 152], knee2: [172, 148], ankle2: [204, 150], elbow: [76, 130], hand: [82, 106], elbow2: [70, 126], hand2: [48, 116] }, arrow: "up" }
    },
    {
      id: "s-sideleg",
      yt: "옆으로 누워 다리 들기 운동",
      name: "옆으로 누워 다리 들기",
      mode: "safe",
      part: "옆구리·엉덩이",
      equip: "매트",
      sec: 40,
      met: 3.0,
      cues: [
        "옆으로 누워 아래팔에 머리를 대고 다리를 포개요",
        "위쪽 다리를 발끝까지 펴서 천천히 들어요",
        "20초 한쪽, 20초 반대쪽으로 해요"
      ],
      breath: "다리를 들 때 숨을 내쉬고, 내릴 때 마셔요.",
      caution: "허리가 뒤로 돌아가지 않게 배에 힘을 주세요.",
      alt: "왼쪽으로 누워 있기 어려우면 오른쪽으로 누워 30초, 왼쪽은 10초만 해요.",
      pose: { fam: "mat", pts: { head: [46, 142], shoulder: [64, 146], hip: [128, 150], knee: [162, 152], ankle: [192, 156], elbow: [54, 156], hand: [42, 160], elbow2: [94, 138], hand2: [114, 144], knee2: [162, 130], ankle2: [194, 116] }, arrow: "up" }
    },
    {
      id: "s-twist-supine",
      yt: "누워서 무릎 비틀기 허리 스트레칭",
      name: "누워서 무릎 비틀기",
      mode: "safe",
      part: "허리·골반",
      equip: "매트",
      sec: 40,
      met: 2.4,
      cues: [
        "누워서 무릎을 세우고 팔을 옆으로 벌려요",
        "무릎을 한쪽으로 천천히 넘겨 20초 머물러요",
        "가운데로 돌아와 반대쪽도 20초 해요"
      ],
      breath: "무릎이 넘어간 쪽 옆구리로 길게 숨을 내쉬어요.",
      caution: "어깨가 매트에서 뜨지 않게 하고, 허리 통증이 있으면 작게만 해요.",
      alt: "왼쪽으로 넘기기 어려우면 오른쪽으로만 2번 해도 허리는 충분히 풀려요.",
      pose: { fam: "mat", pts: { head: [44, 150], shoulder: [62, 150], hip: [126, 150], knee: [148, 128], ankle: [172, 146], elbow: [58, 162], hand: [40, 166], elbow2: [78, 134], hand2: [102, 132] }, arrow: "rotate" }
    },
    {
      id: "s-anklepump",
      yt: "누워서 발목 펌프 운동",
      name: "누워서 발목 펌프",
      mode: "safe",
      part: "발목·종아리",
      equip: "매트",
      sec: 30,
      met: 2.2,
      cues: [
        "누워서 다리를 편하게 뻗어요",
        "발끝을 몸 쪽으로 당겼다가 앞으로 밀어요",
        "1초에 한 번씩 리듬을 타며 반복해요"
      ],
      breath: "편안하게 계속 호흡해요.",
      caution: "종아리가 당기면 무릎 아래에 베개를 받쳐 주세요.",
      alt: "왼발은 움직임이 작아도 괜찮아요. 손으로 발목을 살짝 도와주세요.",
      pose: { fam: "mat", pts: { head: [40, 150], shoulder: [58, 150], hip: [126, 152], knee: [166, 150], ankle: [198, 144], elbow: [66, 158], hand: [90, 160] }, arrow: "rotate" }
    },
    {
      id: "s-breath",
      yt: "앉아서 복식호흡 4초 6초",
      name: "앉아서 깊은 호흡 마무리",
      mode: "safe",
      part: "마무리",
      equip: "의자",
      sec: 45,
      met: 2.0,
      cues: [
        "의자에 편하게 앉아 두 손을 배 위에 올려요",
        "코로 4초 마시고, 6초에 걸쳐 입으로 내쉬어요",
        "어깨를 내리고 온몸 힘을 풀어요"
      ],
      breath: "4초 마시기 · 6초 내쉬기를 4번 반복해요.",
      caution: "어지러우면 숨을 얕게 하고 잠시 쉬어요.",
      alt: "한 손을 배에 두기 어려우면 손은 무릎 위에 두고 호흡만 세요.",
      pose: { fam: "sit", torso: 3, arm: "lap", arrow: "none" }
    },

    /* ───── 일반 전신 모드 ───── */
    {
      id: "f-march",
      yt: "제자리 걷기 유산소 운동",
      name: "제자리 걷기",
      mode: "full",
      part: "유산소",
      equip: "맨몸",
      sec: 45,
      met: 3.8,
      cues: [
        "허리를 세우고 제자리에서 팔을 흔들며 걸어요",
        "무릎은 배꼽 높이까지 올려요",
        "발바닥 전체로 부드럽게 디뎌요"
      ],
      breath: "걷는 리듬에 맞춰 숨을 편하게 이어 가요.",
      caution: "무릎이 아프면 발을 조금만 들어요.",
      alt: "어지럽거나 균형이 흔들리면 의자를 짚고 해요.",
      pose: { fam: "stand", arm: 34, arm2: -28, legs: "march", arrow: "up" }
    },
    {
      id: "f-kneeup",
      yt: "제자리 높이 무릎 들기 운동",
      name: "높이 무릎 들기",
      mode: "full",
      part: "유산소·복부",
      equip: "맨몸",
      sec: 40,
      met: 5.0,
      cues: [
        "서서 무릎을 번갈아 배꼽 높이까지 빠르게 들어요",
        "상체는 곧게, 배에 힘을 주세요",
        "팔은 무릎 반대 방향으로 흔들어요"
      ],
      breath: "짧고 빠르게, 리듬을 놓치지 않게 호흡해요.",
      caution: "허리가 아프면 무릎 높이를 낮춰요.",
      alt: "무릎을 높이 들기 어려우면 제자리 걷기로 바꿔요.",
      pose: { fam: "stand", arm: 46, arm2: -22, legs: "kneeup", arrow: "up" }
    },
    {
      id: "f-stepjack",
      yt: "스텝 잭 운동 방법",
      name: "스텝 잭",
      mode: "full",
      part: "유산소",
      equip: "맨몸",
      sec: 40,
      met: 5.5,
      cues: [
        "한 발씩 옆으로 벌리며 양팔을 머리 위로 올려요",
        "발을 모으며 팔을 내려요",
        "점프 없이 부드럽게 스텝만 밟아요"
      ],
      breath: "팔을 올릴 때 마시고, 내릴 때 내쉬어요.",
      caution: "무릎을 안쪽으로 모으지 말고 발끝과 같은 방향으로 두세요.",
      alt: "팔을 머리 위까지 못 올리면 어깨 높이까지만 올려요.",
      pose: { fam: "front", arms: "up", legs: 1, arrow: "up" }
    },
    {
      id: "f-squat",
      yt: "맨몸 스쿼트 정확한 자세 초보",
      name: "스쿼트",
      mode: "full",
      part: "하체",
      equip: "맨몸",
      sec: 40,
      met: 5.0,
      cues: [
        "발을 어깨너비로 벌리고 가슴을 들어요",
        "엉덩이를 뒤로 빼며 의자에 앉듯 내려가요",
        "무릎이 발끝을 넘지 않게, 허벅지가 바닥과 평행이 되면 올라와요"
      ],
      breath: "내려갈 때 숨을 마시고, 올라올 때 내쉬어요.",
      caution: "무릎이 아프면 의자에 앉았다 일어나는 동작으로 바꿔요.",
      alt: "한쪽 다리가 약하면 두 발을 넓게 벌려 체중을 나눠 실어요.",
      pose: { fam: "stand", arm: 85, legs: "squat", arrow: "down" }
    },
    {
      id: "f-lunge",
      yt: "런지 정확한 자세 초보",
      name: "런지",
      mode: "full",
      part: "하체·엉덩이",
      equip: "맨몸",
      sec: 40,
      met: 5.0,
      cues: [
        "한 발을 크게 앞으로 내디뎌요",
        "두 무릎을 90도로 굽혀 상체를 수직으로 내려요",
        "앞발로 밀어 일어나며 다리를 바꿔요"
      ],
      breath: "내려갈 때 마시고, 올라올 때 내쉬어요.",
      caution: "무릎이 흔들리면 벽을 짚고 해요.",
      alt: "한쪽 다리에 힘이 안 들어가면 그쪽은 제자리 딛기만 해도 좋아요.",
      pose: { fam: "stand", arm: 20, legs: "lunge", arrow: "down" }
    },
    {
      id: "f-pushup",
      yt: "무릎 대고 팔굽혀펴기 초보",
      name: "무릎 대고 팔굽혀펴기",
      mode: "full",
      part: "가슴·팔",
      equip: "매트",
      sec: 40,
      met: 4.5,
      cues: [
        "무릎을 대고 손을 어깨보다 조금 넓게 짚어요",
        "머리부터 무릎까지 일직선을 유지해요",
        "팔꿈치를 굽혀 가슴을 매트로 5cm까지 보내요"
      ],
      breath: "내려갈 때 마시고, 밀어낼 때 내쉬어요.",
      caution: "허리가 처지지 않게 배에 힘을 주세요.",
      alt: "손목이 아프면 주먹을 쥐고 하거나 벽 팔굽혀펴기로 바꿔요.",
      pose: { fam: "mat", pts: { head: [62, 120], shoulder: [80, 130], hip: [136, 138], knee: [166, 154], ankle: [194, 148], elbow: [68, 142], hand: [56, 154], elbow2: [70, 144], hand2: [60, 156] }, arrow: "down" }
    },
    {
      id: "f-goodmorning",
      yt: "힙 힌지 굿모닝 운동 자세",
      name: "힙 힌지 굿모닝",
      mode: "full",
      part: "등·엉덩이",
      equip: "맨몸",
      sec: 40,
      met: 4.0,
      cues: [
        "발을 어깨너비로 벌리고 무릎을 살짝 굽혀요",
        "엉덩이를 뒤로 보내며 상체를 45도까지 숙여요",
        "엉덩이에 힘을 주며 일어나요"
      ],
      breath: "숙일 때 마시고, 일어날 때 내쉬어요.",
      caution: "등이 굽지 않게 가슴을 열고 시선은 정면 아래를 봐요.",
      alt: "허리가 불편하면 손을 허리에 대고 범위를 절반으로 줄여요.",
      pose: { fam: "stand", arm: 15, legs: "hinge", arrow: "down" }
    },
    {
      id: "f-mountain",
      yt: "마운틴 클라이머 자세",
      name: "마운틴 클라이머",
      mode: "full",
      part: "유산소·코어",
      equip: "매트",
      sec: 40,
      met: 7.0,
      cues: [
        "플랭크 자세에서 무릎을 번갈아 가슴 쪽으로 당겨요",
        "엉덩이가 위로 솟지 않게 해요",
        "발은 가볍게, 빠르게 번갈아요"
      ],
      breath: "동작에 맞춰 짧게 호흡해요.",
      caution: "허리가 아프면 무릎을 가슴까지 당기지 말고 작게 해요.",
      alt: "팔 힘이 부족하면 벤치나 의자에 손을 올리고 해요.",
      pose: { fam: "mat", pts: { head: [54, 112], shoulder: [72, 120], hip: [132, 132], knee: [168, 146], ankle: [200, 150], knee2: [106, 140], ankle2: [110, 152], elbow: [62, 142], hand: [52, 152] }, arrow: "fwd" }
    },
    {
      id: "f-plank",
      yt: "플랭크 정확한 자세",
      name: "플랭크",
      mode: "full",
      part: "코어",
      equip: "매트",
      sec: 40,
      met: 4.0,
      cues: [
        "팔꿈치를 어깨 아래에 두고 매트를 짚어요",
        "머리·등·골반·발뒤꿈치를 일직선으로 만들어요",
        "배와 엉덩이에 힘을 주고 버텨요"
      ],
      breath: "숨을 참지 말고 3초에 한 번씩 호흡해요.",
      caution: "허리가 처지면 무릎을 매트에 내려놓아요.",
      alt: "어깨가 아프면 팔을 편 상태(하이 플랭크) 대신 지금 자세를 유지해요.",
      pose: { fam: "mat", pts: { head: [56, 114], shoulder: [72, 122], hip: [136, 132], knee: [174, 144], ankle: [202, 150], elbow: [60, 142], hand: [50, 152], elbow2: [58, 144], hand2: [46, 154] }, arrow: "none" }
    },
    {
      id: "f-sideplank",
      yt: "사이드 플랭크 자세",
      name: "사이드 플랭크",
      mode: "full",
      part: "옆구리",
      equip: "매트",
      sec: 30,
      met: 4.0,
      cues: [
        "옆으로 누워 아래팔로 매트를 짚어요",
        "골반을 들어 머리부터 발까지 일직선을 만들어요",
        "15초 한쪽, 15초 반대쪽으로 해요"
      ],
      breath: "버티는 동안 숨을 계속 내쉬어요.",
      caution: "어깨가 아프면 팔꿈치 위치를 어깨 바로 아래로 맞춰요.",
      alt: "왼쪽이 어려우면 오른쪽만 30초 해도 옆구리는 충분히 자극돼요.",
      pose: { fam: "mat", pts: { head: [54, 118], shoulder: [74, 126], hip: [138, 146], knee: [174, 150], ankle: [204, 154], elbow: [62, 144], hand: [52, 156], elbow2: [80, 108], hand2: [88, 86] }, arrow: "up" }
    },
    {
      id: "f-birddog",
      yt: "버드독 운동 자세",
      name: "버드독",
      mode: "full",
      part: "코어·등",
      equip: "매트",
      sec: 40,
      met: 3.5,
      cues: [
        "손과 무릎을 어깨·골반 너비로 짚고 네발 자세를 만들어요",
        "한쪽 팔과 반대쪽 다리를 길게 뻗어요",
        "허리가 돌아가지 않게 3초 버텨요"
      ],
      breath: "뻗을 때 숨을 내쉬고, 돌아올 때 마셔요.",
      caution: "허리가 흔들리면 다리만 먼저 뻗어요.",
      alt: "왼팔이 불편하면 다리만 뻗는 동작으로 바꿔도 코어는 똑같이 쓰여요.",
      pose: { fam: "mat", pts: { head: [56, 124], shoulder: [74, 134], hip: [136, 138], knee: [168, 152], ankle: [190, 156], elbow: [46, 128], hand: [32, 116], knee2: [178, 124], ankle2: [206, 112] }, arrow: "fwd" }
    },
    {
      id: "f-superman",
      yt: "슈퍼맨 운동 허리 강화",
      name: "슈퍼맨",
      mode: "full",
      part: "등·엉덩이",
      equip: "매트",
      sec: 40,
      met: 3.5,
      cues: [
        "엎드려서 팔을 앞으로 뻗어요",
        "팔과 다리를 함께 천천히 들어요",
        "3초 버틴 뒤 천천히 내려요"
      ],
      breath: "들 때 숨을 내쉬고, 내릴 때 마셔요.",
      caution: "허리를 꺾어 과하게 들지 말고 5cm만 들어요.",
      alt: "허리가 아프면 팔만 또는 다리만 번갈아 들어요.",
      pose: { fam: "mat", pts: { head: [46, 140], shoulder: [66, 142], hip: [132, 148], knee: [168, 142], ankle: [198, 130], elbow: [44, 132], hand: [26, 122], elbow2: [44, 136], hand2: [24, 132] }, arrow: "up" }
    },
    {
      id: "f-crunch",
      yt: "크런치 복부 운동 자세",
      name: "크런치",
      mode: "full",
      part: "복부",
      equip: "매트",
      sec: 40,
      met: 4.0,
      cues: [
        "누워서 무릎을 세우고 손을 머리 옆에 둬요",
        "숨을 내쉬며 어깨를 매트에서 10cm 들어요",
        "허리는 바닥에 붙인 채 2초 버텨요"
      ],
      breath: "올라올 때 내쉬고, 내려갈 때 마셔요.",
      caution: "손으로 목을 당기지 마세요.",
      alt: "목이 아프면 손을 가슴 위에 모으고 해요.",
      pose: { fam: "mat", pts: { head: [60, 132], shoulder: [74, 138], hip: [128, 150], knee: [156, 128], ankle: [168, 154], elbow: [84, 128], hand: [102, 122], elbow2: [86, 132], hand2: [104, 126] }, arrow: "up" }
    },
    {
      id: "f-glutebridge",
      yt: "힙 쓰러스트 자세",
      name: "힙 쓰러스트",
      mode: "full",
      part: "엉덩이",
      equip: "매트",
      sec: 45,
      met: 4.5,
      cues: [
        "누워서 발을 엉덩이 가까이 당기고 무릎을 세워요",
        "엉덩이에 힘을 주며 골반을 최대한 높이 들어요",
        "정점에서 2초 버티고 천천히 내려요"
      ],
      breath: "올라갈 때 내쉬고, 내려올 때 마셔요.",
      caution: "허리를 젖혀 올리지 말고 엉덩이로 밀어 올려요.",
      alt: "종아리나 발목이 불편하면 발을 조금 멀리 두고 해요.",
      pose: { fam: "mat", pts: { head: [40, 150], shoulder: [58, 148], hip: [110, 126], knee: [150, 116], ankle: [164, 154], elbow: [62, 158], hand: [84, 160] }, arrow: "up" }
    },
    {
      id: "f-skater",
      yt: "스케이터 스텝 유산소 운동",
      name: "스케이터 스텝",
      mode: "full",
      part: "유산소·하체",
      equip: "맨몸",
      sec: 40,
      met: 5.5,
      cues: [
        "한 발로 옆으로 크게 디디며 팔을 앞뒤로 흔들어요",
        "반대 발을 뒤로 살짝 교차해요",
        "좌우로 리듬 있게 이어 가요"
      ],
      breath: "리듬에 맞춰 자연스럽게 호흡해요.",
      caution: "무릎이 안쪽으로 흔들리지 않게 발끝 방향을 지켜요.",
      alt: "균형이 어려우면 의자를 짚고 발만 옆으로 디뎌요.",
      pose: { fam: "front", arms: "side", legs: 1.6, lean: 1, arrow: "rotate" }
    },
    {
      id: "f-calfkick",
      yt: "뒤꿈치 차기 유산소 운동",
      name: "뒤꿈치 차기",
      mode: "full",
      part: "유산소·다리",
      equip: "맨몸",
      sec: 40,
      met: 4.5,
      cues: [
        "제자리에서 뒤꿈치를 엉덩이 쪽으로 번갈아 차요",
        "허벅지는 바닥과 수직을 유지해요",
        "팔은 가볍게 앞뒤로 흔들어요"
      ],
      breath: "빠른 동작에 맞춰 짧게 호흡해요.",
      caution: "무릎을 뒤로 과하게 차지 말고 가볍게 해요.",
      alt: "무릎이 불편하면 제자리 걷기로 바꿔요.",
      pose: { fam: "stand", arm: 18, arm2: -14, legs: "kickback", arrow: "up" }
    },
    {
      id: "f-stretch-ham",
      yt: "앉아서 햄스트링 스트레칭",
      name: "앉아서 햄스트링 늘리기",
      mode: "full",
      part: "마무리",
      equip: "매트",
      sec: 40,
      met: 2.4,
      cues: [
        "매트에 앉아 한쪽 다리를 앞으로 뻗어요",
        "허리를 세운 채 가슴을 발끝 쪽으로 숙여요",
        "20초 한쪽, 20초 반대쪽으로 해요"
      ],
      breath: "숙일 때 길게 내쉬어요.",
      caution: "무릎을 억지로 펴지 말고 편한 만큼만 숙여요.",
      alt: "왼쪽 다리가 뻣뻣하면 그쪽은 무릎을 살짝 굽혀도 좋아요.",
      pose: { fam: "mat", pts: { head: [116, 92], shoulder: [122, 108], hip: [128, 146], knee: [88, 150], ankle: [48, 148], elbow: [104, 124], hand: [72, 142], knee2: [136, 124], ankle2: [152, 150] }, arrow: "fwd" }
    },
    {
      id: "f-stretch-chest",
      yt: "서서 가슴 스트레칭",
      name: "서서 가슴 늘리기",
      mode: "full",
      part: "마무리",
      equip: "맨몸",
      sec: 30,
      met: 2.3,
      cues: [
        "두 손을 등 뒤에서 깍지 끼고 팔을 펴요",
        "가슴을 열며 손을 뒤로 천천히 들어요",
        "어깨가 편한 높이에서 20초 머물러요"
      ],
      breath: "가슴을 열 때 숨을 마시고 6초에 걸쳐 내쉬어요.",
      caution: "어깨가 아프면 손을 잡지 않고 팔만 뒤로 보내요.",
      alt: "한 손이 불편하면 벽에 손을 짚고 몸을 돌려 가슴을 늘여요.",
      pose: { fam: "stand", arm: -35, legs: "stand", arrow: "open" }
    }
  ];

  var ROUTINES = [
    /* 맞춤 안전 모드 */
    {
      id: "safe-chair-8",
      yt: "의자 앉아서 하는 상체 홈트 10분",
      name: "의자 앉아 상체 8분",
      mode: "safe",
      level: 1,
      emoji: "🪑",
      desc: "의자에 앉아 목·어깨·허리를 푸는 기본 코스. 앉은 채로 끝나요.",
      items: ["s-neck", "s-shoulder-roll", "s-chest-open", "s-front-raise", "s-twist", "s-fold", "s-knee-ext", "s-ankle", "s-breath"]
    },
    {
      id: "safe-mat-7",
      yt: "매트 누워서 하는 홈트 10분",
      name: "매트 누워서 7분",
      mode: "safe",
      level: 2,
      emoji: "🧘",
      desc: "누워서 엉덩이와 코어를 쓰는 코스. 허리에 부담이 적어요.",
      items: ["s-bridge", "s-bridge-one", "s-deadbug", "s-sideleg", "s-twist-supine", "s-anklepump", "s-neck", "s-breath"]
    },
    {
      id: "safe-wall-4",
      yt: "벽 잡고 하는 홈트 스트레칭",
      name: "벽 잡고 서서 4분",
      mode: "safe",
      level: 1,
      emoji: "🧱",
      desc: "벽을 짚고 서서 종아리·균형·가슴을 쓰는 짧은 코스.",
      items: ["s-calf", "s-balance", "s-wall-push", "s-neck", "s-breath"]
    },
    {
      id: "safe-morning-5",
      yt: "아침 의자 스트레칭 5분",
      name: "아침 의자 5분",
      mode: "safe",
      level: 1,
      emoji: "🌅",
      desc: "아침에 일어나 의자에서 몸을 깨우는 코스. 5분이면 끝나요.",
      items: ["s-neck", "s-shoulder-roll", "s-chest-open", "s-twist", "s-ankle", "s-breath"]
    },
    {
      id: "safe-evening-10",
      yt: "저녁 전신 홈트 10분 초보",
      name: "저녁 전신 10분",
      mode: "safe",
      level: 2,
      emoji: "🌙",
      desc: "의자·벽·매트를 오가며 상체부터 마무리까지 하는 종합 코스.",
      items: ["s-shoulder-roll", "s-front-raise", "s-twist", "s-knee-ext", "s-calf", "s-balance", "s-wall-push", "s-bridge", "s-deadbug", "s-twist-supine", "s-breath"]
    },

    /* 일반 전신 모드 */
    {
      id: "full-10",
      yt: "10분 전신 홈트 초보",
      name: "10분 가볍게",
      mode: "full",
      level: 1,
      emoji: "🌤️",
      desc: "몸을 깨우는 전신 코스. 유산소로 시작해 코어, 마무리 스트레칭까지.",
      items: ["f-march", "f-kneeup", "f-stepjack", "f-squat", "f-calfkick", "f-goodmorning", "f-mountain", "f-plank", "f-crunch", "f-superman", "f-stretch-chest"]
    },
    {
      id: "full-15",
      yt: "15분 전신 홈트",
      name: "15분 표준",
      mode: "full",
      level: 2,
      emoji: "⚡",
      desc: "유산소·근력·코어·마무리를 모두 담은 표준 코스.",
      items: ["f-march", "f-kneeup", "f-squat", "f-lunge", "f-pushup", "f-goodmorning", "f-stepjack", "f-plank", "f-birddog", "f-glutebridge", "f-crunch", "f-mountain", "f-sideplank", "f-superman", "f-skater", "f-stretch-ham", "f-stretch-chest"]
    },
    {
      id: "full-25",
      yt: "25분 홈트 서킷",
      name: "25분 집중",
      mode: "full",
      level: 3,
      emoji: "🔥",
      desc: "같은 동작을 2라운드 도는 서킷 코스. 땀이 제대로 나요.",
      rounds: 2,
      items: ["f-march", "f-kneeup", "f-squat", "f-pushup", "f-lunge", "f-stepjack", "f-plank", "f-glutebridge", "f-mountain", "f-crunch", "f-superman", "f-skater", "f-birddog", "f-stretch-ham"]
    },
    {
      id: "full-core-10",
      yt: "10분 코어 홈트",
      name: "10분 코어 집중",
      mode: "full",
      level: 2,
      emoji: "🎯",
      desc: "배·허리·옆구리를 집중해서 쓰는 코스.",
      items: ["f-plank", "f-sideplank", "f-birddog", "f-crunch", "f-superman", "f-mountain", "f-glutebridge", "f-kneeup", "f-squat", "f-stretch-ham", "f-stretch-chest"]
    },
    {
      id: "full-lower-11",
      yt: "하체 엉덩이 홈트 10분",
      name: "11분 하체·엉덩이",
      mode: "full",
      level: 2,
      emoji: "🦵",
      desc: "스쿼트·런지·힙 쓰러스트로 하체와 엉덩이를 쓰는 코스.",
      items: ["f-march", "f-squat", "f-lunge", "f-goodmorning", "f-glutebridge", "f-skater", "f-calfkick", "f-kneeup", "f-stepjack", "f-plank", "f-sideplank", "f-stretch-ham", "f-stretch-chest"]
    }
  ];

  /* id → 동작, id → 코스 빠른 조회 */
  var byId = {};
  EX.forEach(function (e) { byId[e.id] = e; });

  /* 코스의 실제 진행 순서(라운드 펼치기) */
  function routineItems(routine) {
    var out = [];
    var rounds = routine.rounds || 1;
    for (var rd = 1; rd <= rounds; rd++) {
      for (var i = 0; i < routine.items.length; i++) {
        var ex = byId[routine.items[i]];
        if (ex) out.push({ ex: ex, round: rd, rounds: rounds, indexInRound: i });
      }
    }
    return out;
  }

  /* 코스 시간·칼로리 계산 (앱과 검사 도구가 같은 식을 씁니다) */
  function routineStats(routine, weightKg) {
    var items = routineItems(routine);
    var work = 0, metSec = 0;
    items.forEach(function (it) {
      work += it.ex.sec;
      metSec += it.ex.sec * it.ex.met;
    });
    var rests = Math.max(0, items.length - 1);
    var rest = rests * REST_SEC;
    var total = work + rest;
    var kg = weightKg || 70;
    // kcal/min = MET × 3.5 × kg / 200, 휴식은 1.3 MET 로 계산
    var kcal = (metSec / 60 * 3.5 * kg / 200) + (rest / 60 * 1.3 * 3.5 * kg / 200);
    return {
      count: items.length,
      work: work,
      rest: rest,
      total: total,
      minutes: total / 60,
      kcal: Math.round(kcal)
    };
  }

  return {
    REST_SEC: REST_SEC,
    modes: MODES,
    exercises: EX,
    routines: ROUTINES,
    byId: byId,
    routineItems: routineItems,
    routineStats: routineStats
  };
})();
