/* ===========================================================
   OSS 숲마을 v3 · catalog.js
   동물 캐릭터 · 10개 마켓 카테고리 · 낚시 도감 · 세계사 만화
   =========================================================== */
(function (global) {
  "use strict";

  /* ---------- 동물 캐릭터 8종 ---------- */
  var SPECIES = [
    { id: "rabbit", name: "토끼", emoji: "🐰", note: "깡총깡총 잘 뛰어요", fur: "#F3E7DA", ear: "#F7D9D3", belly: "#FFF8F1" },
    { id: "bear", name: "곰", emoji: "🐻", note: "포근한 숲의 친구", fur: "#B4835A", ear: "#C9986D", belly: "#EBD3B8" },
    { id: "fox", name: "여우", emoji: "🦊", note: "영리한 단풍 여우", fur: "#E8834B", ear: "#F4A471", belly: "#FFF0E2" },
    { id: "squirrel", name: "다람쥐", emoji: "🐿️", note: "도토리 부자", fur: "#C89660", ear: "#E0B584", belly: "#F7E9D4" },
    { id: "owl", name: "부엉이", emoji: "🦉", note: "밤의 책벌레", fur: "#9A8168", ear: "#B79C80", belly: "#E8DCCB" },
    { id: "dog", name: "강아지", emoji: "🐶", note: "충직한 산책 친구", fur: "#E2C79E", ear: "#CBAE83", belly: "#FFF6E7" },
    { id: "cat", name: "고양이", emoji: "🐱", note: "햇살 좋은 자리", fur: "#B9B3AB", ear: "#D6CFC6", belly: "#F6F1EA" },
    { id: "beaver", name: "비버", emoji: "🦫", note: "캐나다의 상징", fur: "#8E6547", ear: "#A87C5A", belly: "#DCC0A0" }
  ];

  var COLORS = ["#2D6A4F", "#D62828", "#1D4ED8", "#B5651D", "#7B4FA0", "#0F766E", "#C2410C", "#3F6212", "#9333EA", "#B45309"];

  /* ---------- 집 · 마당 테마 ---------- */
  var HOUSE = [
    { lv: 1, name: "작은 오두막", cost: 0 },
    { lv: 2, name: "굴뚝 있는 집", cost: 300 },
    { lv: 3, name: "꽃집", cost: 450 },
    { lv: 4, name: "현관 있는 집", cost: 650 },
    { lv: 5, name: "2층 집", cost: 900 },
    { lv: 6, name: "발코니 하우스", cost: 1200 },
    { lv: 7, name: "정원 하우스", cost: 1600 },
    { lv: 8, name: "탑이 있는 집", cost: 2100 },
    { lv: 9, name: "단풍 저택", cost: 2800 },
    { lv: 10, name: "숲마을 성", cost: 3600 }
  ];
  var THEMES = [
    { id: "meadow", name: "초록 초원", price: 0, note: "기본 마당", grass: "#79B96B", grass2: "#63A257", path: "#E3D3B4", sky: "#CFE9F5" },
    { id: "autumn", name: "단풍 마당", price: 400, note: "캐나다의 가을", grass: "#C8A96A", grass2: "#B08F52", path: "#E8D6B4", sky: "#F6DCC8" },
    { id: "sakura", name: "벚꽃 마당", price: 500, note: "봄날의 분홍", grass: "#9CCB8B", grass2: "#84B876", path: "#F3DEDF", sky: "#FBE3EC" },
    { id: "snow", name: "눈꽃 마당", price: 600, note: "겨울 숲", grass: "#EAF3F7", grass2: "#D6E6EE", path: "#CBD9E2", sky: "#DDEBF4" },
    { id: "korean", name: "태극 마당", price: 550, note: "우리 정원", grass: "#8FC08A", grass2: "#76AA70", path: "#EAD9BE", sky: "#D9EAF6" }
  ];

  /* ---------- 씨앗 10종 ---------- */
  var SEEDS = [
    { id: "carrot", name: "당근", icon: "🥕", price: 60, hours: 6, reward: 130, note: "가장 빨리 자라요", art: { t: "carrot", c: ["#FF9F43", "#F97316", "#4CAF50"] } },
    { id: "clover", name: "클로버", icon: "🍀", price: 70, hours: 7, reward: 150, note: "행운을 부르는 풀", art: { t: "clover", c: ["#6BCB77", "#3E9C57", "#B7E4C7"] } },
    { id: "strawberry", name: "딸기", icon: "🍓", price: 80, hours: 8, reward: 170, note: "새콤달콤", art: { t: "berry", c: ["#E63946", "#B71C2C", "#7AC74F"] } },
    { id: "blueberry", name: "블루베리", icon: "🫐", price: 90, hours: 9, reward: 190, note: "캐나다 숲의 보석", art: { t: "berry", c: ["#5B6FD8", "#3B459E", "#7AC74F"] } },
    { id: "apple", name: "사과", icon: "🍎", price: 100, hours: 10, reward: 210, note: "매일 하나씩", art: { t: "apple", c: ["#E23E3E", "#A81E1E", "#7A5230"] } },
    { id: "rose", name: "무궁화", icon: "🌺", price: 110, hours: 10, reward: 230, note: "우리나라 꽃", art: { t: "flower", c: ["#E765A8", "#B93E7F", "#FFD1E8"] } },
    { id: "maple", name: "메이플 묘목", icon: "🍁", price: 120, hours: 12, reward: 260, note: "캐나다의 가을", art: { t: "maple", c: ["#E4572E", "#B0341A", "#F0A868"] } },
    { id: "sunflower", name: "해바라기", icon: "🌻", price: 130, hours: 12, reward: 280, note: "키가 쑥쑥", art: { t: "sunflower", c: ["#FFC93C", "#E0A020", "#5B8C3E"] } },
    { id: "pumpkin", name: "호박", icon: "🎃", price: 140, hours: 14, reward: 300, note: "가을 수확", art: { t: "pumpkin", c: ["#F08A24", "#C96A12", "#6B8F3C"] } },
    { id: "cherry", name: "벚나무", icon: "🌸", price: 160, hours: 16, reward: 340, note: "봄이 오면", art: { t: "flower", c: ["#F7B6CF", "#DE8FB0", "#FFF0F5"] } }
  ];

  /* ---------- 10개 마켓 카테고리 ---------- */
  /* kind: decor(배치) · wear(장착) · tool(패시브) · emote(동작) */
  var ITEMS = [
    /* 2. 집·땅 */
    { id: "theme_autumn", cat: "land", kind: "theme", name: "단풍 마당 테마", price: 400, icon: "🍁", note: "마당 바닥이 단풍색으로", art: { t: "theme", c: ["#E4572E", "#C8A96A", "#F0A868"] }, theme: "autumn" },
    { id: "theme_sakura", cat: "land", kind: "theme", name: "벚꽃 마당 테마", price: 500, icon: "🌸", note: "분홍빛 봄 마당", art: { t: "theme", c: ["#F7B6CF", "#9CCB8B", "#FFF0F5"] }, theme: "sakura" },
    { id: "theme_korean", cat: "land", kind: "theme", name: "태극 마당 테마", price: 550, icon: "🇰🇷", note: "태극 문양 정원", art: { t: "theme", c: ["#2D6A4F", "#EAD9BE", "#D62828"] }, theme: "korean" },
    { id: "theme_snow", cat: "land", kind: "theme", name: "눈꽃 마당 테마", price: 600, icon: "❄️", note: "겨울 숲 마당", art: { t: "theme", c: ["#DDEBF4", "#EAF3F7", "#8FB6CC"] }, theme: "snow" },
    { id: "plot5", cat: "land", kind: "plot", name: "밭 한 칸 늘리기", price: 700, icon: "🌾", note: "밭이 5칸으로 늘어나요", art: { t: "plot", c: ["#8B6B45", "#A9855B", "#79B96B"] } },
    { id: "plot6", cat: "land", kind: "plot", name: "밭 두 칸 늘리기", price: 950, icon: "🌿", note: "밭이 6칸으로 (최대)", art: { t: "plot", c: ["#8B6B45", "#A9855B", "#8FD07A"] } },

    /* 3. 농부 도구 */
    { id: "watering", cat: "tool", kind: "tool", name: "물뿌리개", price: 400, icon: "🚿", note: "작물이 2시간 더 빨리 자라요", art: { t: "watering", c: ["#5BC0BE", "#2E8B94", "#B8E6E4"] }, boost: 2 },
    { id: "basket", cat: "tool", kind: "tool", name: "수확 바구니", price: 600, icon: "🧺", note: "수확 포인트 +8%", art: { t: "basket", c: ["#D9A65B", "#A97B3C", "#F2DCB4"] }, harvest: 0.08 },
    { id: "fertilizer", cat: "tool", kind: "tool", name: "마법 비료", price: 800, icon: "🧪", note: "작물이 4시간 더 빨리 자라요", art: { t: "potion", c: ["#9C6ADE", "#6B3FA0", "#DCCBF5"] }, boost: 4 },
    { id: "sprinkler", cat: "tool", kind: "tool", name: "자동 물뿌리개", price: 900, icon: "💦", note: "작물이 3시간 더 빨리 자라요", art: { t: "sprinkler", c: ["#6FB1D8", "#3B7FA8", "#CFE9F5"] }, boost: 3 },
    { id: "shovel", cat: "tool", kind: "tool", name: "황금 삽", price: 1200, icon: "🥇", note: "수확 포인트 +15%", art: { t: "shovel", c: ["#F2C14E", "#C99A1E", "#8B6B45"] }, harvest: 0.15 },

    /* 4. 독서용품 */
    { id: "lamp", cat: "reading", kind: "decor", name: "독서등", price: 450, icon: "💡", note: "마당 소품 · 독서록 +5P", art: { t: "lamp", c: ["#FFD98E", "#C99A1E", "#7A5230"] }, readBonus: 5 },
    { id: "rstand", cat: "reading", kind: "decor", name: "북스탠드", price: 500, icon: "📖", note: "마당 소품 · 독서록 +5P", art: { t: "bookstand", c: ["#8B6B45", "#FDFBF7", "#D62828"] }, readBonus: 5 },
    { id: "rug", cat: "reading", kind: "decor", name: "책 읽는 러그", price: 550, icon: "🧶", note: "마당 소품 · 독서록 +5P", art: { t: "rug", c: ["#D98CA2", "#B0647A", "#F6E3E8"] }, readBonus: 5 },
    { id: "shelf", cat: "reading", kind: "decor", name: "원목 책꽂이", price: 650, icon: "🗄️", note: "마당 소품 · 독서록 +8P", art: { t: "shelf", c: ["#A97B3C", "#7A5230", "#E9C46A"] }, readBonus: 8 },
    { id: "rchair", cat: "reading", kind: "decor", name: "독서의자", price: 700, icon: "🪑", note: "마당 소품 · 독서록 +8P", art: { t: "chair", c: ["#6FB1A0", "#3F7F70", "#CFE7DF"] }, readBonus: 8 },
    { id: "globe", cat: "reading", kind: "decor", name: "지구본", price: 800, icon: "🌍", note: "마당 소품 · 독서록 +10P", art: { t: "globe", c: ["#5B8FD8", "#3B6AA8", "#E9C46A"] }, readBonus: 10 },

    /* 5. 특별 의상 */
    { id: "cs_hoodie", cat: "costume", kind: "wear", slot: "costume", name: "메이플 후드", price: 500, icon: "🧥", note: "🍁 단풍 후드티", art: { t: "hoodie", c: ["#D62828", "#A81E1E", "#FDFBF7"] } },
    { id: "cs_explorer", cat: "costume", kind: "wear", slot: "costume", name: "탐험가 조끼", price: 550, icon: "🎒", note: "세계 여행 준비 완료", art: { t: "vest", c: ["#C8A96A", "#9A7B3E", "#5B8C3E"] } },
    { id: "cs_cape", cat: "costume", kind: "wear", slot: "costume", name: "슈퍼히어로 망토", price: 600, icon: "🦸", note: "바람에 펄럭펄럭", art: { t: "cape", c: ["#D62828", "#9B1B1B", "#F2C14E"] } },
    { id: "cs_hanbok", cat: "costume", kind: "wear", slot: "costume", name: "고운 한복", price: 650, icon: "👘", note: "고운 빛깔 우리 옷", art: { t: "hanbok", c: ["#E765A8", "#B93E7F", "#F7D9D3"] } },
    { id: "cs_robe", cat: "costume", kind: "wear", slot: "costume", name: "마법사 로브", price: 700, icon: "🧙", note: "별이 반짝이는 로브", art: { t: "robe", c: ["#6B4FA0", "#452F73", "#F2C14E"] } },
    { id: "cs_princess", cat: "costume", kind: "wear", slot: "costume", name: "공주 드레스", price: 750, icon: "👗", note: "동화 속 한 장면", art: { t: "dress", c: ["#F2A6C4", "#D9739B", "#FFF0F5"] } },
    { id: "cs_space", cat: "costume", kind: "wear", slot: "costume", name: "우주복", price: 900, icon: "🧑‍🚀", note: "별까지 걸어가요", art: { t: "space", c: ["#E8EDF2", "#B9C4CE", "#3B6AA8"] } },

    /* 6. 동작 */
    { id: "em_wave", cat: "emote", kind: "emote", name: "손 흔들기", price: 200, icon: "👋", note: "친구에게 인사", art: { t: "emoteWave", c: ["#F2C14E", "#C99A1E", "#FDFBF7"] } },
    { id: "em_read", cat: "emote", kind: "emote", name: "책 읽기 포즈", price: 250, icon: "📚", note: "앉아서 책장 넘기기", art: { t: "emoteRead", c: ["#5B8FD8", "#3B6AA8", "#FDFBF7"] } },
    { id: "em_jump", cat: "emote", kind: "emote", name: "만세 점프", price: 300, icon: "🙌", note: "하늘 높이 폴짝", art: { t: "emoteJump", c: ["#6BCB77", "#3E9C57", "#FDFBF7"] } },
    { id: "em_spin", cat: "emote", kind: "emote", name: "빙글 춤", price: 350, icon: "🌀", note: "빙글빙글 한 바퀴", art: { t: "emoteSpin", c: ["#9C6ADE", "#6B3FA0", "#FDFBF7"] } },
    { id: "em_heart", cat: "emote", kind: "emote", name: "하트 뿅", price: 400, icon: "💖", note: "하트가 뿅뿅", art: { t: "emoteHeart", c: ["#F26D8E", "#C94363", "#FFD1E8"] } },

    /* 7. 장식·놀이 */
    { id: "pinwheel", cat: "decor", kind: "decor", name: "바람개비", price: 90, icon: "🎡", note: "바람에 팔랑팔랑", art: { t: "pinwheel", c: ["#6FB1D8", "#F2C14E", "#F26D8E"] } },
    { id: "lantern", cat: "decor", kind: "decor", name: "등불", price: 110, icon: "✨", note: "은은한 불빛", art: { t: "lantern", c: ["#FFD98E", "#C99A1E", "#8B6B45"] } },
    { id: "mailbox", cat: "decor", kind: "decor", name: "우체통", price: 120, icon: "📮", note: "친구 편지를 받아요", art: { t: "mailbox", c: ["#E4572E", "#B0341A", "#F2C14E"] } },
    { id: "birdhouse", cat: "decor", kind: "decor", name: "새집", price: 130, icon: "🐦", note: "새가 놀러와요", art: { t: "birdhouse", c: ["#F2C14E", "#C99A1E", "#A97B3C"] } },
    { id: "flag_ca", cat: "decor", kind: "decor", name: "캐나다 국기", price: 150, icon: "🇨🇦", note: "단풍잎 깃발", art: { t: "flagCA", c: ["#D62828", "#FDFBF7", "#A81E1E"] } },
    { id: "flag_kr", cat: "decor", kind: "decor", name: "태극기", price: 150, icon: "🇰🇷", note: "우리 깃발", art: { t: "flagKR", c: ["#FDFBF7", "#D62828", "#1D4ED8"] } },
    { id: "bench", cat: "decor", kind: "decor", name: "나무 벤치", price: 160, icon: "🪑", note: "앉아서 책 읽기", art: { t: "bench", c: ["#A97B3C", "#7A5230", "#D9A65B"] } },
    { id: "table", cat: "decor", kind: "decor", name: "티 테이블", price: 170, icon: "☕", note: "마당 티타임", art: { t: "table", c: ["#FDFBF7", "#D9A65B", "#8B6B45"] } },
    { id: "flowerbed", cat: "decor", kind: "decor", name: "꽃밭", price: 190, icon: "🌷", note: "사계절 꽃", art: { t: "flowerbed", c: ["#F26D8E", "#F2C14E", "#79B96B"] } },
    { id: "swing", cat: "decor", kind: "decor", name: "그네", price: 200, icon: "🛝", note: "흔들흔들", art: { t: "swing", c: ["#A97B3C", "#D9A65B", "#6FB1D8"] } },
    { id: "bookcase", cat: "decor", kind: "decor", name: "야외 책장", price: 220, icon: "📚", note: "마당 작은 도서관", art: { t: "shelf", c: ["#8B6B45", "#5B4429", "#E9C46A"] } },
    { id: "balloon", cat: "decor", kind: "decor", name: "풍선 아치", price: 240, icon: "🎈", note: "축제 분위기", art: { t: "balloon", c: ["#F26D8E", "#F2C14E", "#6FB1D8"] } },
    { id: "hammock", cat: "decor", kind: "decor", name: "해먹", price: 260, icon: "🌴", note: "누워서 읽기", art: { t: "hammock", c: ["#6FB1A0", "#3F7F70", "#A97B3C"] } },
    { id: "seesaw", cat: "decor", kind: "decor", name: "시소", price: 280, icon: "🎠", note: "친구와 하나둘", art: { t: "seesaw", c: ["#F2C14E", "#D62828", "#6FB1D8"] } },
    { id: "trampoline", cat: "decor", kind: "decor", name: "트램펄린", price: 300, icon: "🤸", note: "통통 튀어요", art: { t: "trampoline", c: ["#5B8FD8", "#3B6AA8", "#F2C14E"] } },
    { id: "fountain", cat: "decor", kind: "decor", name: "분수", price: 350, icon: "⛲", note: "마당의 자랑", art: { t: "fountain", c: ["#8FD0E8", "#5B9DB8", "#E8EDF2"] } },

    /* 8. 캠핑·낚시 */
    { id: "campchair", cat: "camping", kind: "decor", name: "캠핑 의자", price: 140, icon: "🏕️", note: "호숫가에 두고 와요", art: { t: "campchair", c: ["#5B8C3E", "#3F6B2C", "#C8A96A"] } },
    { id: "campfire", cat: "camping", kind: "decor", name: "캠프파이어", price: 180, icon: "🔥", note: "캐나다 캠핑의 밤", art: { t: "campfire", c: ["#F08A24", "#D62828", "#8B6B45"] } },
    { id: "cooler", cat: "camping", kind: "decor", name: "캠핑 쿨러", price: 260, icon: "🧊", note: "시원한 간식 보관", art: { t: "cooler", c: ["#6FB1D8", "#FDFBF7", "#3B6AA8"] } },
    { id: "tent", cat: "camping", kind: "decor", name: "캠핑 텐트", price: 320, icon: "⛺", note: "별 보는 밤", art: { t: "tent", c: ["#F2A65A", "#D97E3A", "#5B4429"] } },
    { id: "rod_bamboo", cat: "camping", kind: "rod", name: "대나무 낚싯대", price: 500, icon: "🎣", note: "희귀어 확률 UP", art: { t: "rod", c: ["#8FBF6A", "#5B8C3E", "#D9A65B"] }, rare: 0.08 },
    { id: "rod_gold", cat: "camping", kind: "rod", name: "황금 낚싯대", price: 1200, icon: "🏆", note: "희귀어 확률 크게 UP", art: { t: "rod", c: ["#F2C14E", "#C99A1E", "#FDFBF7"] }, rare: 0.18 },

    /* 9. 모자 */
    { id: "hat_ca", cat: "hat", kind: "wear", slot: "hat", name: "캐나다 메이플 비니", price: 300, icon: "🇨🇦", note: "빨간 비니 + 단풍잎", art: { t: "beanie", c: ["#D62828", "#A81E1E", "#FDFBF7"] } },
    { id: "hat_kr", cat: "hat", kind: "wear", slot: "hat", name: "태극 갓", price: 320, icon: "🇰🇷", note: "갓에 태극 문양", art: { t: "gat", c: ["#3A3A3A", "#1F1F1F", "#D62828"] } },
    { id: "hat_straw", cat: "hat", kind: "wear", slot: "hat", name: "밀짚모자", price: 220, icon: "👒", note: "여름 산책", art: { t: "straw", c: ["#F2DCB4", "#D9BE8A", "#D62828"] } },
    { id: "hat_cap", cat: "hat", kind: "wear", slot: "hat", name: "탐험 모자", price: 260, icon: "🧢", note: "세계 여행 모자", art: { t: "cap", c: ["#5B8C3E", "#3F6B2C", "#F2C14E"] } },
    { id: "hat_flower", cat: "hat", kind: "wear", slot: "hat", name: "꽃 화관", price: 400, icon: "🌸", note: "봄날의 화관", art: { t: "wreath", c: ["#F7B6CF", "#79B96B", "#F2C14E"] } },
    { id: "hat_wizard", cat: "hat", kind: "wear", slot: "hat", name: "마법사 모자", price: 450, icon: "🧙", note: "별이 총총", art: { t: "wizardhat", c: ["#6B4FA0", "#452F73", "#F2C14E"] } },
    { id: "hat_crown", cat: "hat", kind: "wear", slot: "hat", name: "황금 왕관", price: 800, icon: "👑", note: "숲마을의 왕", art: { t: "crown", c: ["#F2C14E", "#C99A1E", "#D62828"] } },

    /* 10. 액세서리 */
    { id: "ac_pin", cat: "accessory", kind: "wear", slot: "accessory", name: "단풍 배지", price: 180, icon: "🍁", note: "가슴에 살짝", art: { t: "pin", c: ["#E4572E", "#B0341A", "#F2C14E"] } },
    { id: "ac_glasses", cat: "accessory", kind: "wear", slot: "accessory", name: "동글 안경", price: 250, icon: "👓", note: "책벌레의 상징", art: { t: "glasses", c: ["#3A3A3A", "#8FD0E8", "#FDFBF7"] } },
    { id: "ac_scarf", cat: "accessory", kind: "wear", slot: "accessory", name: "빨간 목도리", price: 280, icon: "🧣", note: "겨울 산책 필수", art: { t: "scarf", c: ["#D62828", "#A81E1E", "#FDFBF7"] } },
    { id: "ac_goggles", cat: "accessory", kind: "wear", slot: "accessory", name: "탐험 고글", price: 300, icon: "🥽", note: "호수 탐험대", art: { t: "goggles", c: ["#F2C14E", "#8B6B45", "#8FD0E8"] } },
    { id: "ac_backpack", cat: "accessory", kind: "wear", slot: "accessory", name: "탐험가 가방", price: 350, icon: "🎒", note: "책과 간식을 쏙", art: { t: "backpack", c: ["#5B8C3E", "#3F6B2C", "#C8A96A"] } },
    { id: "ac_wings", cat: "accessory", kind: "wear", slot: "accessory", name: "천사 날개", price: 700, icon: "🪽", note: "살랑살랑", art: { t: "wings", c: ["#FDFBF7", "#DCEBF4", "#F2C14E"] } }
  ];

  var PETS = [
    { id: "rabbit", name: "토끼", icon: "🐇", price: 200, note: "깡총깡총" },
    { id: "cat", name: "고양이", icon: "🐈", price: 240, note: "햇살 좋은 자리" },
    { id: "jindo", name: "진돗개", icon: "🐕", price: 280, note: "충직한 친구" },
    { id: "beaver", name: "비버", icon: "🦫", price: 300, note: "캐나다의 상징" },
    { id: "owl", name: "부엉이", icon: "🦉", price: 320, note: "밤의 책벌레" },
    { id: "moose", name: "무스", icon: "🫎", price: 400, note: "숲의 대장" }
  ];

  var CATEGORIES = [
    { id: "seed", name: "씨앗", icon: "🌱", desc: "심고, 자라고, 수확해요" },
    { id: "land", name: "집·땅", icon: "🏡", desc: "집을 키우고 마당을 바꿔요" },
    { id: "tool", name: "농부 도구", icon: "🧑‍🌾", desc: "작물이 더 빨리 자라요" },
    { id: "reading", name: "독서용품", icon: "📖", desc: "마당에서 책 읽는 기분" },
    { id: "costume", name: "특별 의상", icon: "👗", desc: "3D 캐릭터가 바로 입어요" },
    { id: "emote", name: "동작", icon: "🎵", desc: "캐릭터가 춤추고 뛰어요" },
    { id: "decor", name: "장식·놀이", icon: "🎈", desc: "마당을 놀이터로" },
    { id: "camping", name: "캠핑·낚시", icon: "⛺", desc: "호숫가 캠핑과 낚싯대" },
    { id: "hat", name: "모자", icon: "👒", desc: "머리에 쏙" },
    { id: "accessory", name: "액세서리", icon: "🧣", desc: "작은 멋을 더해요" }
  ];

  /* ---------- 낚시 도감 10종 ---------- */
  var FISH = [
    { id: "boot", name: "낡은 장화", icon: "🥾", value: 20, rarity: "trash", weight: 14, note: "누가 버렸을까…" },
    { id: "carp", name: "잉어", icon: "🐟", value: 90, rarity: "common", weight: 24, note: "호수 단골손님" },
    { id: "crucian", name: "붕어", icon: "🐠", value: 60, rarity: "common", weight: 22, note: "작고 귀여워요" },
    { id: "catfish", name: "메기", icon: "🐡", value: 110, rarity: "common", weight: 14, note: "수염이 멋져요" },
    { id: "trout", name: "송어", icon: "🐟", value: 150, rarity: "uncommon", weight: 10, note: "맑은 물의 친구" },
    { id: "salmon", name: "연어", icon: "🍣", value: 120, rarity: "uncommon", weight: 8, note: "강을 거슬러 오르는" },
    { id: "grayling", name: "은빛 열목어", icon: "✨", value: 220, rarity: "rare", weight: 4.5, note: "은빛으로 반짝" },
    { id: "maplefish", name: "캐나다 메이플 피쉬", icon: "🍁", value: 300, rarity: "rare", weight: 3, note: "단풍 무늬 지느러미" },
    { id: "starcarp", name: "별빛 잉어", icon: "🌟", value: 400, rarity: "epic", weight: 1.6, note: "밤에만 보여요" },
    { id: "goldcarp", name: "황금 붕어", icon: "👑", value: 500, rarity: "legend", weight: 0.9, note: "호수의 전설" }
  ];
  var RARITY_LABEL = { trash: "장난감", common: "흔함", uncommon: "조금 드묾", rare: "희귀", epic: "영웅", legend: "전설" };
  var RARITY_COLOR = { trash: "#8A9187", common: "#52B788", uncommon: "#3B82C4", rare: "#7B4FA0", epic: "#C2410C", legend: "#E8A33D" };

  /* ---------- 세계사 여행 ---------- */
  /* panels: who(동물) · expr(표정) · scene(배경 장면) · sfx(효과음) · narr(내레이션 박스) · text(말풍선) */
  var COUNTRIES = [
    {
      id: "canada", name: "캐나다", flag: "🇨🇦", cities: "오타와 · 밴쿠버", milestone: 0,
      color: "#D62828", bg: ["#FBE9E6", "#FDFBF7"], emoji: "🍁",
      theme: "단풍국과 원주민·이민의 역사",
      intro: "우리 마을이 처음 배운 책의 나라! 넓은 숲과 단풍, 그리고 여러 문화가 모여 사는 나라예요.",
      panels: [
        { who: "rabbit", expr: "wow", scene: "maple", sfx: "우와~!", narr: "가을이 물든 캐나다 숲",
          text: "숲이 온통 빨강·노랑! 여기가 바로 단풍국 캐나다야?" },
        { who: "beaver", expr: "proud", scene: "lake",
          text: "내가 만든 댐 좀 봐! 비버는 캐나다의 상징이야. 저 국기 가운데 잎도 단풍잎이지?" },
        { who: "owl", expr: "curious", scene: "cabin", sfx: "삐걱!",
          text: "통나무 오두막은 추운 겨울을 나려고 만든 집이야. 나무 사이에 공기가 갇혀서 따뜻하대." },
        { who: "bear", expr: "joy", scene: "flag", narr: "1867년 7월 1일",
          text: "여러 식민지가 뭉쳐 캐나다가 된 날! 그래서 7월 1일이 캐나다의 날이야." },
        { who: "squirrel", expr: "sparkle", scene: "syrup", sfx: "달콤~",
          text: "단풍나무 수액을 끓이면 메이플 시럽! 원주민이 먼저 알려 준 지혜란다." },
        { who: "fox", expr: "laugh", scene: "snow",
          text: "영어도 프랑스어도 같이 쓰고, 세계에서 두 번째로 넓은 나라래. 우리 마을보다 훨씬 크다!" }
      ],
      facts: ["수도는 오타와, 가장 큰 도시는 토론토", "영어와 프랑스어를 함께 쓰는 나라", "세계에서 두 번째로 넓은 나라", "7월 1일은 캐나다의 날"],
      quiz: { q: "캐나다의 수도는 어디일까요?", options: ["토론토", "오타와", "밴쿠버"], answer: 1, why: "캐나다의 수도는 오타와예요. 토론토와 밴쿠버는 큰 도시지만 수도는 아니에요." },
      videos: [
        { id: "VV5DB3s3UNM", title: "캐나다판 화담숲? 전설의 단풍 열차", ch: "EBS 세계테마기행", len: "33:00", why: "단풍국 캐나다의 가을을 기차·호수·숲으로 보여 줘요." }
      ]
    },
    {
      id: "usa", name: "미국", flag: "🇺🇸", cities: "뉴욕 · 보스턴", milestone: 1500,
      color: "#1D4ED8", bg: ["#E4EAFB", "#FDFBF7"], emoji: "🗽",
      theme: "자유의 여신상과 독립선언·이민사",
      intro: "자유의 여신상이 서 있는 뉴욕. 보스턴에서는 미국이 영국에서 독립한 이야기를 만나요.",
      panels: [
        { who: "fox", expr: "wow", scene: "harbor", sfx: "번쩍!", narr: "뉴욕항, 자유의 여신상",
          text: "저 초록색 여신상! 프랑스가 미국에 선물한 거래." },
        { who: "rabbit", expr: "curious", scene: "statue",
          text: "한 손엔 횃불, 다른 손엔 문서! 문서에는 1776년 7월 4일이 적혀 있어." },
        { who: "dog", expr: "worried", scene: "ship", sfx: "두근두근",
          text: "보스턴 항구로 이민자들이 배를 타고 왔어. 낯선 땅에서 새 삶을 시작하러." },
        { who: "owl", expr: "joy", scene: "brick", narr: "1776년 독립선언",
          text: "미국은 영국에 '우리는 자유롭다'고 선언했어. '모든 사람은 평등하게 태어났다'고!" },
        { who: "cat", expr: "laugh", scene: "school",
          text: "미국은 50개 주가 모인 나라야. 주마다 깃발도 규칙도 조금씩 달라." },
        { who: "bear", expr: "proud", scene: "flag",
          text: "그래서 미국 사람들은 자유와 투표를 아주 중요하게 생각한단다." }
      ],
      facts: ["수도는 워싱턴 D.C.", "자유의 여신상은 1886년에 세워졌어요", "1776년 7월 4일 독립선언", "50개 주가 모인 연방 국가"],
      quiz: { q: "미국이 영국에서 독립을 선언한 해는 언제일까요?", options: ["1620년", "1776년", "1886년"], answer: 1, why: "1776년 7월 4일에 독립선언을 했어요. 그래서 7월 4일이 미국의 독립기념일이에요." },
      videos: [
        { id: "0QDe8S3QSO0", title: "미국 독립 전쟁 이야기 · 조지 워싱턴 이야기", ch: "EBS 키즈 (EBS놀이터)", len: "26:08", why: "만화로 보는 미국 독립 전쟁, 우리 만화 4컷과 바로 이어져요." },
        { id: "Ifuptp3xDdA", title: "미국역사기행 4부 — 이민자의 도시 뉴욕 맨해튼", ch: "EBS 다큐", len: "19:45", why: "엘리스섬과 자유의 여신상을 실제로 걸어 봐요." }
      ]
    },
    {
      id: "mexico", name: "멕시코", flag: "🇲🇽", cities: "테오티우아칸 · 치첸이트사", milestone: 3000,
      color: "#0F766E", bg: ["#E2F5EB", "#FDFBF7"], emoji: "🌽",
      theme: "아즈텍·마야 문명과 초콜릿 이야기",
      intro: "거대한 피라미드가 있는 고대 문명의 나라. 우리가 먹는 초콜릿도 여기서 시작됐어요!",
      panels: [
        { who: "squirrel", expr: "wow", scene: "pyramid", sfx: "쿵!", narr: "치첸이트사, 쿠쿨칸 피라미드",
          text: "계단을 세어 봤더니 365개! 일 년 날짜랑 똑같아." },
        { who: "owl", expr: "sparkle", scene: "jungle",
          text: "봄·가을 해가 지면 계단에 뱀 그림자가 내려와. 마야 사람들은 별과 해를 척척 읽었어." },
        { who: "bear", expr: "curious", scene: "cocoa",
          text: "카카오를 처음 마신 건 마야와 아즈텍! 쓴맛 나는 '신의 음료'였대." },
        { who: "fox", expr: "laugh", scene: "food", sfx: "뜨거워!",
          text: "그 카카오에 우유와 설탕을 넣은 게 오늘날 초콜릿이야!" },
        { who: "rabbit", expr: "joy", scene: "desert",
          text: "선인장은 물을 몸에 저장해. 사막에서도 씩씩하게 자라지." },
        { who: "cat", expr: "proud", scene: "flag",
          text: "국기 가운데 독수리가 뱀을 물고 있지? 아즈텍 건국 이야기에서 왔대." }
      ],
      facts: ["수도는 멕시코시티", "아즈텍 문명의 수도는 테노치티틀란", "카카오 = '신의 음료'", "치첸이트사 피라미드 계단은 365개"],
      quiz: { q: "초콜릿의 원료 카카오를 처음 재배해 마신 문명은?", options: ["마야·아즈텍", "로마", "이집트"], answer: 0, why: "마야와 아즈텍 사람들이 카카오를 '신의 음료'라 부르며 마셨어요." },
      videos: [
        { id: "iaKofHyZ00c", title: "Exploring Maya Civilization for Kids", ch: "FreeSchool", len: "15:02", why: "마야의 피라미드·달력·카카오를 아이 눈높이로 설명해요." },
        { id: "1kwL90BqhlQ", title: "Pre-Hispanic City of Chichen-Itza", ch: "UNESCO/NHK", len: "2:56", why: "치첸이트사 피라미드를 3분에 둘러봐요." }
      ]
    },
    {
      id: "uk", name: "영국", flag: "🇬🇧", cities: "런던", milestone: 5000,
      color: "#7B4FA0", bg: ["#EDE7F6", "#FDFBF7"], emoji: "🎡",
      theme: "산업혁명과 대영박물관·셰익스피어",
      intro: "증기기관차가 처음 달린 나라. 런던의 박물관과 극장에서 역사가 살아 숨 쉬어요.",
      panels: [
        { who: "rabbit", expr: "wow", scene: "clock", sfx: "똑— 똑—", narr: "런던, 빅벤",
          text: "저 시계탑 종 이름이 빅벤이래! 1859년부터 런던에 시간을 알려 줬어." },
        { who: "bear", expr: "curious", scene: "bus",
          text: "빨간 2층 버스는 런던의 명물! 위층에 앉으면 구경이 최고래." },
        { who: "owl", expr: "proud", scene: "museum",
          text: "대영박물관에는 세계 곳곳의 유물이 있어. 원래 나라로 돌려달라는 이야기도 계속 나와." },
        { who: "fox", expr: "sparkle", scene: "theater",
          text: "셰익스피어는 《로미오와 줄리엣》을 쓴 사람! 런던 강가에 극장이 있었어." },
        { who: "cat", expr: "worried", scene: "train", sfx: "칙칙폭폭",
          text: "18세기 영국에서 증기기관과 공장이 처음 생겼어. 그게 산업혁명이야!" },
        { who: "squirrel", expr: "joy", scene: "bridge",
          text: "템즈강 위 다리와 배들… 런던은 강을 따라 자란 도시란다." }
      ],
      facts: ["수도는 런던", "산업혁명은 18세기 영국에서 시작", "셰익스피어는 1564년에 태어났어요", "빅벤은 시계탑 안 가장 큰 종의 이름"],
      quiz: { q: "산업혁명이 처음 시작된 나라는?", options: ["프랑스", "영국", "미국"], answer: 1, why: "18세기 영국에서 증기기관과 공장이 처음 발달하며 산업혁명이 시작됐어요." },
      videos: [
        { id: "fKmpld1PoPQ", title: "Big Ben for Kids", ch: "FreeSchool", len: "6:14", why: "빅벤(엘리자베스 타워)의 비밀을 6분에." },
        { id: "yh3lJ7C9t4A", title: "영국 역사 — 왕정복고 · 명예혁명", ch: "EBS 키즈 (EBS놀이터)", len: "27:44", why: "영국 의회와 왕의 역사를 만화로 배워요." }
      ]
    },
    {
      id: "france", name: "프랑스", flag: "🇫🇷", cities: "파리", milestone: 7000,
      color: "#3B6AA8", bg: ["#E4EFFB", "#FDFBF7"], emoji: "🗼",
      theme: "에펠탑과 프랑스 혁명·루브르",
      intro: "에펠탑과 루브르 박물관의 도시 파리. 자유·평등·우애를 외친 혁명의 나라이기도 해요.",
      panels: [
        { who: "rabbit", expr: "wow", scene: "tower", sfx: "번쩍!", narr: "파리, 에펠탑",
          text: "1889년에 세운 철탑! 그런데 처음엔 '못생겼다'고 욕을 먹었대." },
        { who: "fox", expr: "laugh", scene: "cafe",
          text: "지금은 파리에 이게 없으면 안 되는 명물 1호가 됐지!" },
        { who: "owl", expr: "curious", scene: "louvre",
          text: "루브르는 옛 왕궁을 박물관으로 바꾼 곳이야. 입구가 유리 피라미드란다." },
        { who: "bear", expr: "worried", scene: "flag", sfx: "와르르!",
          text: "1789년 프랑스 혁명! 백성들이 '자유·평등·우애'를 외쳤어." },
        { who: "cat", expr: "sparkle", scene: "art",
          text: "혁명 100년을 기념해 에펠탑을 세웠어. 탑에 역사가 새겨진 셈이지!" },
        { who: "squirrel", expr: "joy", scene: "food",
          text: "빵 냄새 솔솔~ 프랑스 사람들은 식사 시간을 아주 소중히 여긴대." }
      ],
      facts: ["수도는 파리", "에펠탑은 1889년 파리 만국박람회를 위해 지었어요", "프랑스 혁명은 1789년", "루브르는 옛 왕궁을 박물관으로 바꾼 곳"],
      quiz: { q: "에펠탑이 세워진 해는?", options: ["1789년", "1889년", "1920년"], answer: 1, why: "1889년 파리 만국박람회 때 세워졌어요. 프랑스 혁명 100주년을 기념한 것이었죠." },
      videos: [
        { id: "DUafW5QkASA", title: "The Eiffel Tower for Kids", ch: "FreeSchool", len: "3:14", why: "에펠탑이 어떻게 세워졌는지 3분에." },
        { id: "FZv8uaKRuNU", title: "프랑스 혁명과 루이16세 · 나폴레옹 이야기", ch: "EBS 키즈 (EBS놀이터)", len: "27:32", why: "프랑스 혁명을 만화로 차근차근." }
      ]
    },
    {
      id: "italy", name: "이탈리아", flag: "🇮🇹", cities: "로마 · 피렌체", milestone: 10000,
      color: "#C2410C", bg: ["#FBEDE2", "#FDFBF7"], emoji: "🏛️",
      theme: "로마 제국과 르네상스",
      intro: "콜로세움이 서 있는 로마, 예술이 꽃핀 피렌체. 유럽 역사의 심장이에요.",
      panels: [
        { who: "fox", expr: "wow", scene: "colosseum", sfx: "우와~!", narr: "로마, 콜로세움",
          text: "2천 년 전 경기장에 5만 명이 앉았대! 아치를 240개나 쌓았다니." },
        { who: "bear", expr: "curious", scene: "pisa", sfx: "기웃~",
          text: "피사의 사탑은 땅이 약해서 기울었어. 그런데도 안 무너지는 게 신기해!" },
        { who: "owl", expr: "sparkle", scene: "art",
          text: "피렌체에서 르네상스가 꽃폈어. 다빈치, 미켈란젤로가 여기서 일했지." },
        { who: "cat", expr: "laugh", scene: "gondola", sfx: "찰박찰박",
          text: "베네치아는 길이 물! 곤돌라를 타고 집에 간대." },
        { who: "rabbit", expr: "joy", scene: "food",
          text: "나폴리는 피자의 고향! 파스타도 이탈리아 음식이야." },
        { who: "dog", expr: "proud", scene: "bridge",
          text: "'모든 길은 로마로 통한다'는 말, 로마 제국이 놓은 길에서 나왔어." }
      ],
      facts: ["수도는 로마", "르네상스는 14세기 이탈리아 피렌체에서 시작", "콜로세움은 약 2,000년 전 건물", "베네치아는 운하의 도시"],
      quiz: { q: "르네상스 예술이 가장 먼저 꽃핀 도시는?", options: ["로마", "피렌체", "베네치아"], answer: 1, why: "피렌체에서 르네상스가 시작됐어요. 메디치 가문이 예술가들을 후원했거든요." },
      videos: [
        { id: "MnhH2pbXG4c", title: "로마 건축기술의 집약체 '콜로세움'", ch: "EBS 컬렉션 - 사이언스", len: "15:16", why: "콜로세움이 어떻게 2천 년을 버텼는지." },
        { id: "51HXYH67Mm0", title: "르네상스 이야기 · 레오나르도 다빈치", ch: "EBS 키즈 (EBS놀이터)", len: "26:13", why: "피렌체 르네상스를 만화로." }
      ]
    },
    {
      id: "egypt", name: "이집트", flag: "🇪🇬", cities: "기자", milestone: 14000,
      color: "#B45309", bg: ["#FAF0D7", "#FDFBF7"], emoji: "🔺",
      theme: "피라미드와 나일강 문명",
      intro: "사막 위 거대한 피라미드. 나일강 덕분에 문명이 꽃핀 아주 오래된 나라예요.",
      panels: [
        { who: "cat", expr: "wow", scene: "pyramid", sfx: "쿵쿵!", narr: "기자, 대피라미드",
          text: "4,500년 전 돌무덤인데 아직도 우뚝 서 있어!" },
        { who: "bear", expr: "worried", scene: "sphinx",
          text: "스핑크스는 사자 몸에 사람 얼굴이야. 코가 없어진 건 오랜 세월 때문이래." },
        { who: "owl", expr: "curious", scene: "nile",
          text: "나일강이 해마다 넘치면 흙이 기름져. 그래서 농사와 문명이 커졌어." },
        { who: "fox", expr: "sparkle", scene: "tomb",
          text: "파라오 무덤 벽에는 그림 글자, 상형문자가 가득해!" },
        { who: "rabbit", expr: "laugh", scene: "market",
          text: "상형문자를 읽는 법을 알아낸 건 1800년대야. 1,400년 동안 아무도 못 읽었대!" },
        { who: "squirrel", expr: "joy", scene: "flag",
          text: "이집트 국기 가운데 독수리는 힘과 자유의 상징이란다." }
      ],
      facts: ["수도는 카이로, 기자 피라미드는 카이로 근처", "대피라미드는 쿠푸 왕의 무덤", "나일강은 세계에서 가장 긴 강 중 하나", "상형문자는 로제타석으로 해독됐어요"],
      quiz: { q: "이집트 피라미드는 무엇으로 지은 무덤일까요?", options: ["신전", "파라오의 무덤", "시장"], answer: 1, why: "피라미드는 파라오(왕)의 무덤으로 지어졌어요." },
      videos: [
        { id: "qAvU6m5L008", title: "5,000년 고대 이집트 유적 여행", ch: "EBS 다큐 (세계테마기행)", len: "59:44", why: "피라미드·스핑크스·나일강을 직접 걸어 봐요." },
        { id: "7fN9THiOOSY", title: "피라미드와 고대 이집트 문명의 모든 것", ch: "EBS 지식", len: "34:44", why: "이집트 문명을 한 편으로 정리해요." }
      ]
    },
    {
      id: "korea", name: "대한민국", flag: "🇰🇷", cities: "경주 · 서울", milestone: 18000,
      color: "#2D6A4F", bg: ["#E2F5EB", "#FDFBF7"], emoji: "🇰🇷",
      theme: "세종대왕 한글과 세계 속의 한국",
      intro: "우리 마을의 두 번째 고향! 천년 고도 경주와 한글을 만든 서울 이야기.",
      panels: [
        { who: "rabbit", expr: "joy", scene: "palace", sfx: "번쩍!", narr: "서울, 경복궁",
          text: "기와지붕이 물결처럼 굽었지? 조선 왕이 살던 집이야." },
        { who: "owl", expr: "proud", scene: "book", narr: "1443년, 훈민정음",
          text: "세종대왕이 한글을 만들었어. 누구나 쉽게 읽고 쓰라고!" },
        { who: "cat", expr: "sparkle", scene: "namsan",
          text: "남산타워에 올라가면 서울이 한눈에! 옛 궁과 높은 빌딩이 같이 보여." },
        { who: "bear", expr: "curious", scene: "market",
          text: "경주 첨성대는 1,400년 전 천문대야. 별을 보려고 돌로 쌓았어." },
        { who: "fox", expr: "laugh", scene: "flag",
          text: "태극기는 하늘·땅·물·불을 담았어. 균형을 소중히 여기는 마음이지." },
        { who: "squirrel", expr: "joy", scene: "flower",
          text: "무궁화는 '영원히 피는 꽃'. 그래서 우리나라 꽃이 되었대." }
      ],
      facts: ["수도는 서울", "한글은 1443년 만들어져 1446년에 반포됐어요", "경주의 첨성대는 국보 제31호", "태극기는 하늘·땅·물·불을 뜻해요"],
      quiz: { q: "한글을 만든 왕은 누구일까요?", options: ["세종대왕", "광개토대왕", "정조"], answer: 0, why: "세종대왕이 1443년에 훈민정음(한글)을 만들었어요." },
      videos: [
        { id: "qaRoSkQxtcg", title: "위인극장 — 세종대왕, 한글을 만드시다", ch: "EBS 키즈", len: "25분", why: "세종대왕 이야기를 어린이 극으로." },
        { id: "HcePYBOcwGU", title: "역사채널e — 대왕, 세종", ch: "EBS 교양", len: "5:41", why: "우리가 몰랐던 세종대왕의 업적 5분." }
      ]
    }
  ];

  /* ---------- 낚시 상점/규칙 ---------- */
  var FISHING = {
    dailyCasts: 10,
    dailySellCap: 800,
    promptOpenMs: 2600,
    waitMin: 1300,
    waitMax: 3600
  };

  /* ---------- 스터디카페 규칙(15분 50P) ---------- */
  var STUDY_TIERS = [
    { min: 60, base: 200 },
    { min: 45, base: 150 },
    { min: 30, base: 100 },
    { min: 15, base: 50 }
  ];
  var STUDY_DAY_CAP = 300;

  /* ---------- helpers ---------- */
  var byId = {};
  ITEMS.concat(SEEDS).forEach(function (it) { byId[it.id] = it; });

  function item(id) { return byId[id] || null; }
  function species(id) { for (var i = 0; i < SPECIES.length; i++) if (SPECIES[i].id === id) return SPECIES[i]; return SPECIES[0]; }
  function category(id) { for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i]; return null; }
  function fish(id) { for (var i = 0; i < FISH.length; i++) if (FISH[i].id === id) return FISH[i]; return null; }
  function country(id) { for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].id === id) return COUNTRIES[i]; return null; }
  function theme(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return THEMES[0]; }
  function hats() { return ITEMS.filter(function (i) { return i.slot === "hat"; }); }
  function wearables(slot) { return ITEMS.filter(function (i) { return i.kind === "wear" && (!slot || i.slot === slot); }); }
  function ofCategory(cat) {
    if (cat === "seed") return SEEDS;
    return ITEMS.filter(function (i) { return i.cat === cat; });
  }

  global.Catalog = {
    SPECIES: SPECIES, COLORS: COLORS, HOUSE: HOUSE, THEMES: THEMES,
    SEEDS: SEEDS, ITEMS: ITEMS, PETS: PETS, CATEGORIES: CATEGORIES,
    FISH: FISH, RARITY_LABEL: RARITY_LABEL, RARITY_COLOR: RARITY_COLOR,
    COUNTRIES: COUNTRIES, FISHING: FISHING,
    STUDY_TIERS: STUDY_TIERS, STUDY_DAY_CAP: STUDY_DAY_CAP,
    item: item, species: species, category: category, fish: fish, country: country,
    theme: theme, hats: hats, wearables: wearables, ofCategory: ofCategory
  };
})(window);
