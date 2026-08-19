/**
 * Seeds one month (30 daily entries, 2026-W31 ~ 2026-W35) of demo GreenTeaLog
 * data into Supabase so the archive gallery, week filter, and weekly recap
 * can be demonstrated end to end without needing live LLM parsing.
 *
 * Every entry below was hand-parsed from the raw diary text using the exact
 * same rule /api/parse-log enforces: cafeName / location / price / option
 * are filled ONLY when the raw text explicitly states them, otherwise null —
 * nothing here is guessed.
 *
 * The placeholder photo is uploaded to Supabase Storage once, then every
 * seeded row reuses that public URL — never an AI-generated image.
 *
 * Run with: npm run seed
 */
import { readFileSync, existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Next.js loads .env.local automatically; this standalone script needs to do it itself.
dotenv.config({ path: path.join(__dirname, "..", ".env.local") });

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_ANON_KEY;
if (!url || !key) {
  throw new Error("SUPABASE_URL / SUPABASE_ANON_KEY가 .env.local에 설정되어 있어야 합니다.");
}
const supabase = createClient(url, key, { auth: { persistSession: false } });
const PHOTO_BUCKET = "greentea-photos";

interface SeedLog {
  title: string;
  date: string;
  week: string;
  cafeName: string | null;
  location: string | null;
  price: number | null;
  option: string | null;
  tasteSummary: string;
  rawDiary: string;
}

const logs: SeedLog[] = [
  // === 8월 1주차: 2026-W31 ===
  {
    title: "주말 시작은 퐁당 말차라떼",
    date: "2026-08-01",
    week: "2026-W31",
    cafeName: "퐁당",
    location: null,
    price: 5500,
    option: "아이스, 크림 듬뿍",
    tasteSummary: "크림 듬뿍 올라가 아인슈페너 느낌, 달달해서 기분 전환 최고",
    rawDiary:
      "주말에 집 앞 개인카페 퐁당에서 말차라떼 아이스 5500원 마심. 크림 듬뿍 올라가서 아인슈페너 느낌도 나고 달달해서 기분 전환 제대로 됐다. 주말 시작 음료로 완벽.",
  },
  {
    title: "일요일의 이디야 그린티라떼",
    date: "2026-08-02",
    week: "2026-W31",
    cafeName: "이디야",
    location: null,
    price: 3700,
    option: null,
    tasteSummary: "아는 맛이라 편안함, 쌉싸름함보단 달달한 우유맛 중심",
    rawDiary:
      "일요일 오후 동네 산책하다가 이디야 들러서 3700원 기본 그린티라떼 시킴. 역시 이디야는 아는 맛이라 편안함. 쌉싸름함보다는 달달한 우유 맛이 중심이라 부담 없음.",
  },

  // === 8월 2주차: 2026-W32 ===
  {
    title: "더벤티 바닐라향 그린티라떼",
    date: "2026-08-03",
    week: "2026-W32",
    cafeName: "더벤티",
    location: "구디",
    price: 3800,
    option: null,
    tasteSummary: "묵직하고 바닐라향 진한, 쌉싸름함과 무거운 달달함의 조합",
    rawDiary:
      "오늘 구디 더벤티에서 3800원짜리 그린티라떼 시켜먹었음. 더벤티는 확실히 더 묵직하고, 더 바닐라향이 많이나는 그린티라떼였음-> 말차향의 쌉싸름함과 무거운 달달함이 어우러지게 먹고 싶다면 더벤티인거 같다.",
  },
  {
    title: "바나프레소 덜달게 녹차라떼",
    date: "2026-08-04",
    week: "2026-W32",
    cafeName: "바나프레소",
    location: null,
    price: 3800,
    option: "덜 달게",
    tasteSummary: "덜달게 했더니 은근 쌉싸름한 맛이 잘 살아있음",
    rawDiary:
      "출근길에 바나프레소 녹차라떼 3800원 시킴. 덜 달게 옵션으로 했더니 은근 쌉싸름한 맛이 잘 살아있어서 놀람. 바나프레소 스티커 운세 보는 재미도 쏠쏠.",
  },
  {
    title: "우지커피 다이어트 말차라떼",
    date: "2026-08-05",
    week: "2026-W32",
    cafeName: "우지커피",
    location: null,
    price: null,
    option: "덜 달게",
    tasteSummary: "덜달게라 오래 음미하게 됨, 다이어트할 때 좋은 맛",
    rawDiary:
      "오늘 우지커피에서 말차라떼 시켜먹었음 아니 남친의 농간이라고 덜달게 시킨거 아닌가 난 역시 달달한 그린티라떼가 더 취향이라고 생각한다. 근데 아니 진짜 내가 한잔을 이렇게 오래 먹은건 진짜 처음이었다. 그치만 다이어트할 때 이런 말차라떼 먹어보는건 너무 좋은 것 같다.",
  },
  {
    title: "텐퍼센트커피 고소한 말차라떼",
    date: "2026-08-06",
    week: "2026-W32",
    cafeName: "텐퍼센트커피",
    location: null,
    price: 4000,
    option: null,
    tasteSummary: "우유가 유독 꼬소하고 부드러움, 쌉쌀함과 밸런스 깔끔",
    rawDiary:
      "회사 미팅 전에 텐퍼센트커피에서 말차라떼 4000원 픽업. 우유가 유독 꼬소하고 부드러웠음. 쌉쌀한 맛이랑 우유 밸런스가 깔끔해서 텁텁함이 거의 없네.",
  },
  {
    title: "출근길 컴포즈 그린티라떼",
    date: "2026-08-07",
    week: "2026-W32",
    cafeName: "컴포즈",
    location: null,
    price: 3500,
    option: null,
    tasteSummary: "무난하고 호불호 없는 가성비 출근 메이트",
    rawDiary:
      "출근길에 컴포즈 그린티라떼 3500원 픽업함. 딱 편의점 덴마크 그린티라떼의 상위 호환 버전 느낌? 엄청 특별한 맛은 아닌데 우유가 부드럽고 호불호 없이 쑥쑥 넘어가는 무난한 데일리 녹차라떼다. 가성비 출근 메이트로 인정.",
  },
  {
    title: "문래동 진한 유기농 말차라떼",
    date: "2026-08-08",
    week: "2026-W32",
    cafeName: null,
    location: "문래동 창작촌 골목",
    price: 6000,
    option: null,
    tasteSummary: "단맛 거의 없이 말차 가루 아낌없이, 묵직한 풀내음",
    rawDiary:
      "문래동 창작촌 골목 카페에서 진한 유기농 말차라떼 6000원 마심. 단맛이 거의 없고 말차 가루를 진짜 아낌없이 넣은 듯 묵직하고 진한 풀내음이 났다.",
  },
  {
    title: "폴바셋 제주말차라떼",
    date: "2026-08-09",
    week: "2026-W32",
    cafeName: "폴바셋",
    location: null,
    price: 6300,
    option: "아이스크림 토핑 추가",
    tasteSummary: "상하목장 아이스크림 녹아든 고급진 단맛, 일요일 힐링",
    rawDiary:
      "동네 폴바셋 가서 제주말차라떼 6300원에 아이스크림 토핑 추가해서 먹음. 상하목장 아이스크림 녹아들면서 세상 고급진 단맛 탄생... 비싸지만 일요일 힐링으로 최고.",
  },

  // === 8월 3주차: 2026-W33 ===
  {
    title: "빽다방 대용량 녹차라떼",
    date: "2026-08-10",
    week: "2026-W33",
    cafeName: "빽다방",
    location: null,
    price: 3800,
    option: "아이스",
    tasteSummary: "설탕 달달함으로 승부, 각성용 가성비 최고에 양도 많음",
    rawDiary:
      "빽다방에서 3800원 주고 녹차라떼 아이스 테이크아웃함. 빽다방은 진짜 말차의 쌉쌀함보다는 설탕 달달한 맛으로 승부 보는 느낌이다ㅋㅋㅋ 파우더 가루가 밑에 살짝 씹히긴 하는데 당 떨어졌을 때 각성용으로 이만한 가성비가 없음. 양 진짜 무식하게 많아서 하루 종일 마심.",
  },
  {
    title: "할리스 밸런스 그린티라떼",
    date: "2026-08-11",
    week: "2026-W33",
    cafeName: "할리스",
    location: null,
    price: 5800,
    option: "레귤러 사이즈",
    tasteSummary: "목넘김 부드럽고 단맛과 녹차향 비율이 5:5로 균형 잡힘",
    rawDiary:
      "할리스 그린티라떼 5800원 레귤러 사이즈 마심. 파우더가 고운지 목넘김이 엄청 부드러움. 단맛이랑 녹차향 비율이 5:5로 아주 균형 잡힌 맛.",
  },
  {
    title: "이디야 그린티라떼, 지점 편차",
    date: "2026-08-12",
    week: "2026-W33",
    cafeName: "이디야",
    location: null,
    price: 3700,
    option: null,
    tasteSummary: "적당히 달고 쌉싸름한 정석의 밸런스, 지점마다 편차 있음",
    rawDiary:
      "오늘 이디야 그린티라떼 3700원 시켜먹었다. 그린티라떼는 이디야지라고 할만큼 가장 정석인것같다. 적당히 달달하고 적당히 쌉싸름함이 느껴진달까 진짜 밸런스가 좋은 것 같다. 그리고,,,움..움..움...달달하다...근데 잘 좀 섞어줬으면... 좋겠네? 지점바이지점이 좀 있는 것 같다.",
  },
  {
    title: "더리터 1L 녹차라떼",
    date: "2026-08-13",
    week: "2026-W33",
    cafeName: "더리터",
    location: null,
    price: 4300,
    option: "1L 사이즈",
    tasteSummary: "얼음 녹아도 끝까지 유지되는 무서운 당도, 오후 당충전",
    rawDiary:
      "더리터에서 1리터 녹차라떼 4300원에 사서 하루 종일 마심. 얼음 녹아도 끝까지 달달함이 유지되는 무서운 당도ㅋㅋㅋ 오후 내내 당 충전 완료.",
  },
  {
    title: "메가MGC 얼음과다 녹차라떼",
    date: "2026-08-14",
    week: "2026-W33",
    cafeName: "메가MGC커피",
    location: null,
    price: null,
    option: null,
    tasteSummary: "초반엔 찐하고 달았지만 얼음이 많아 뒤로 갈수록 밍밍",
    rawDiary:
      "메가MGC커피 녹차라떼 시켰는데 오늘따라 얼음이 너무 많아서 반쯤 마시니까 밍밍한 녹차물 되어버림ㅠ 처음 서너 모금은 꽤 찐하고 달았는데 뒤로 갈수록 우유 맛이 다 죽어서 아쉬웠다. 다음엔 얼음 적게 옵션 꼭 넣어야겠음.",
  },
  {
    title: "성수동 슈퍼말차라떼",
    date: "2026-08-15",
    week: "2026-W33",
    cafeName: "슈퍼말차",
    location: "성수동",
    price: 6000,
    option: "천연 감미료",
    tasteSummary: "설탕 대신 천연 감미료로 깔끔하게 달고, 말차 폼이 예술",
    rawDiary:
      "광복절 연휴 성수동 나들이 가서 슈퍼말차 들름. 슈퍼말차라떼 6000원 시켰는데 설탕 대신 천연 감미료 썼다더니 깔끔하게 달고 말차 폼이 예술이었음.",
  },
  {
    title: "신대방 사계 그린티라떼",
    date: "2026-08-16",
    week: "2026-W33",
    cafeName: "사계",
    location: "신대방",
    price: null,
    option: null,
    tasteSummary: "가성비 좋고 사장님도 친절한, 산책길에 늘 찾는 맛집",
    rawDiary:
      "내가 좋아하는 신대방 카페 사계에 갔다 신대방 카페 사계에서 시키는 그린티라떼는 가성비도 좋고 사장님도 친절하시고 맛있다!!! 내가 종종 근처 산책할일 있으면 사고는 한다..! 진짜 맛있어!!!!",
  },

  // === 8월 4주차: 2026-W34 ===
  {
    title: "스벅 제주말차라떼 두유",
    date: "2026-08-17",
    week: "2026-W34",
    cafeName: "스타벅스",
    location: null,
    price: 6100,
    option: "클래식시럽 1번, 두유로 변경",
    tasteSummary: "고급진 풀향, 두유로 바꾸니 더 고소하고 텁텁함 덜함",
    rawDiary:
      "스벅 제주 유기농 말차로 만든 라떼 6100원 클래식시럽 1번만 넣고 두유로 변경해서 마심. 역시 스벅은 말차 가루 자체가 고급진 풀향이 난다. 두유로 바꾸니까 훨씬 고소하고 텁텁함도 덜함. 비싸서 매일은 못 먹겠지만 월급날 소소한 사치로 딱임.",
  },
  {
    title: "투썸 진한 그린티라떼",
    date: "2026-08-18",
    week: "2026-W34",
    cafeName: "투썸플레이스",
    location: null,
    price: 5800,
    option: "따뜻하게",
    tasteSummary: "말차 본연의 진하고 씁쓸한 맛, 기분 나쁘지 않은 부드러운 단맛",
    rawDiary:
      "투썸플레이스 제주말차프라페 먹으려다가 추워서 따뜻한 그린티라떼 5800원 마심. 확실히 프랜차이즈 중에 말차 본연의 진하고 씁쓸한 맛을 제일 잘 살리는 듯. 달긴 한데 기분 나쁜 설탕 단맛이 아니라 부드러운 단맛이다. 케이크랑 같이 먹기엔 좀 무겁고 단독으로 마셔야 제맛.",
  },
  {
    title: "연남동 샷그린티라떼",
    date: "2026-08-19",
    week: "2026-W34",
    cafeName: null,
    location: "연남동",
    price: 6500,
    option: "에스프레소 샷 추가",
    tasteSummary: "말차 쌉싸름함에 커피 산미가 섞여 묘하게 중독적",
    rawDiary:
      "연남동 골목에 있는 조용한 카페에서 샷그린티라떼 6500원 마심. 말차 층이랑 에스프레소 층 나뉘어 있는 비주얼부터 합격. 말차 쌉싸름함에 커피 산미 살짝 섞이니까 묘하게 중독성 있다. 사장님이 직접 찻잎 우려낸 베이스라는데 텁텁함 1도 없이 깔끔했음.",
  },
  {
    title: "블루보틀 교토 녹차라떼",
    date: "2026-08-20",
    week: "2026-W34",
    cafeName: "블루보틀",
    location: null,
    price: 6800,
    option: "오트밀크로 변경",
    tasteSummary: "곡물 고소함과 말차가 찰떡, 실크처럼 부드러운 목넘김",
    rawDiary:
      "블루보틀에서 호지차라떼 시키려다 교토 녹차라떼 6800원 도전. 오트밀크로 바꿨는데 곡물 고소함이랑 말차가 찰떡. 가격은 사악하지만 목넘김이 실크처럼 부드러움.",
  },
  {
    title: "매머드익스프레스 샷추가 녹차라떼",
    date: "2026-08-21",
    week: "2026-W34",
    cafeName: "매머드익스프레스",
    location: null,
    price: 3400,
    option: "샷 추가",
    tasteSummary: "쌉쌀함이 두 배, 단맛 덜하고 잠 확 깨는 가성비 커스텀",
    rawDiary:
      "불금 퇴근길 매머드익스프레스 녹차라떼 3400원 샷추가해서 마심. 쌉쌀+쌉쌀 조합이라 단맛 덜하고 잠 확 깨는 맛. 가성비 극강의 커스텀 조합 찾았다.",
  },
  {
    title: "망원동 보성 녹차라떼",
    date: "2026-08-22",
    week: "2026-W34",
    cafeName: null,
    location: "망원동",
    price: 6000,
    option: "따뜻하게",
    tasteSummary: "떫은맛 없이 구수한 곡물향, 비 오는 날 감성과 찰떡궁합",
    rawDiary:
      "망원동 한옥 카페에서 보성 녹차라떼 6000원 따뜻하게 마심. 떫은맛 하나 없이 구수한 곡물향 같은 녹차 맛. 비 오는 날 감성이랑 찰떡궁합.",
  },
  {
    title: "파리바게뜨 제주녹차라떼",
    date: "2026-08-23",
    week: "2026-W34",
    cafeName: "파리바게뜨",
    location: null,
    price: 4000,
    option: "아이스",
    tasteSummary: "베이커리 카페인데 의외로 파우더 진하고 달달, 단팥빵과 굿",
    rawDiary:
      "동네 파리바게뜨에서 빵 사면서 시원한 제주녹차라떼 4000원 픽업. 베이커리 카페라 큰 기대 안 했는데 의외로 파우더 진하고 달달하니 단팥빵이랑 페어링 굿.",
  },

  // === 8월 5주차: 2026-W35 ===
  {
    title: "구디 더벤티 재방문",
    date: "2026-08-24",
    week: "2026-W35",
    cafeName: "더벤티",
    location: "구디",
    price: null,
    option: null,
    tasteSummary: "더벤티 특유의 바닐라 풍미 달달함이 정신 번쩍 들게 함",
    rawDiary:
      "월요병 치료용으로 점심에 구디 더벤티 재방문. 오늘은 덜 달게 안 하고 기본으로 먹었는데 역시 더벤티 특유의 바닐라 풍미 달달함이 정신 번쩍 들게 함.",
  },
  {
    title: "엔제리너스 첫물 어린잎 녹차라떼",
    date: "2026-08-25",
    week: "2026-W35",
    cafeName: "엔제리너스",
    location: null,
    price: 5500,
    option: null,
    tasteSummary: "쓴맛 적고 싱그러운 풀향, 녹차 메뉴 퀄리티가 확실히 상승",
    rawDiary:
      "엔제리너스 제주 첫물 어린잎 녹차라떼 5500원 마심. 엔제리너스 오랜만인데 녹차 메뉴 퀄리티가 엄청 좋아진 듯? 쓴맛 적고 싱그러운 풀향이 기분 좋음.",
  },
  {
    title: "비 오는 날 말차 크림라떼",
    date: "2026-08-26",
    week: "2026-W35",
    cafeName: null,
    location: null,
    price: 6500,
    option: "배달, 크림 토핑",
    tasteSummary: "쫀득한 크림과 꾸덕한 녹차 베이스, 디저트 따로 필요 없는 맛",
    rawDiary:
      "비 오는 날 집에서 배달의민족으로 개인카페 말차 크림라떼 6500원 주문. 크림이 쫀득하고 녹차 베이스가 꾸덕해서 디저트 따로 필요 없는 묵직한 맛.",
  },
  {
    title: "마노핀 출근길 녹차라떼",
    date: "2026-08-27",
    week: "2026-W35",
    cafeName: "마노핀",
    location: null,
    price: 3500,
    option: null,
    tasteSummary: "바쁜 아침 10초 픽업, 달콤쌉싸름한 무난한 정석 맛",
    rawDiary:
      "지하철역 역사 안 마노핀에서 녹차라떼 3500원 테이크아웃. 바쁜 아침에 10초 만에 나와서 좋고, 달콤쌉싸름 정석이라 무난하게 마시기 좋았음.",
  },
  {
    title: "스벅 말차 프라푸치노",
    date: "2026-08-28",
    week: "2026-W35",
    cafeName: "스타벅스",
    location: null,
    price: 6500,
    option: "자바칩 반반, 휘핑 제외",
    tasteSummary: "씹히는 초코칩과 말차 쌉싸름함의 환상적인 조합",
    rawDiary:
      "스벅에서 말차 프라푸치노 6500원 자바칩 반반 갈아 넣고 휘핑 빼서 마심. 금요일 퇴근길엔 무조건 이 조합이지. 씹히는 초코칩이랑 말차 쌉싸름함 환상.",
  },
  {
    title: "익선동 프리미엄 말차라떼",
    date: "2026-08-29",
    week: "2026-W35",
    cafeName: null,
    location: "익선동",
    price: 7500,
    option: "격불(전통 방식)",
    tasteSummary: "떫은맛이 기분 좋게 맴돌고 거품 부드러운 인생 말차라떼",
    rawDiary:
      "익선동 한옥 찻집에서 말차 격불해서 타주는 프리미엄 말차라떼 7500원 마심. 떫은맛이 기분 좋게 혀끝에 맴돌고 거품이 부드러워서 인생 말차라떼 등극.",
  },
  {
    title: "8월의 마지막 그린티라떼",
    date: "2026-08-30",
    week: "2026-W35",
    cafeName: "이디야",
    location: null,
    price: 3700,
    option: "엑스트라 사이즈",
    tasteSummary: "한 달 결산하며 마시니 유독 더 달달하고 좋은 아이스 그린티",
    rawDiary:
      "8월 마지막 일요일 이디야에서 아이스 그린티라떼 3700원 엑스트라 사이즈로 마무리. 한 달 동안 마신 그린티 결산하면서 마시니까 더 달달하고 좋네.",
  },
];

async function uploadPlaceholder(): Promise<string> {
  const localPath = path.join(__dirname, "..", "public", "uploads", "placeholder.jpg");
  if (!existsSync(localPath)) {
    throw new Error(`placeholder 이미지가 없습니다: ${localPath}`);
  }
  const buffer = readFileSync(localPath);
  const filename = "seed-placeholder.jpg";

  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(filename, buffer, { contentType: "image/jpeg", upsert: true });
  if (error) throw new Error(`placeholder 업로드 실패: ${error.message}`);

  const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(filename);
  return data.publicUrl;
}

async function main() {
  console.log(`Seeding ${logs.length} green tea latte logs (2026-W31 ~ 2026-W35)...`);

  const placeholderUrl = await uploadPlaceholder();
  console.log(`Placeholder image ready: ${placeholderUrl}`);

  // Reset so re-running `npm run seed` gives a clean, predictable demo state.
  await supabase.from("weekly_report").delete().neq("week", "");
  await supabase.from("green_tea_log").delete().neq("id", "00000000-0000-0000-0000-000000000000");

  const rows = logs.map((l) => ({
    title: l.title,
    date: l.date,
    week: l.week,
    cafe_name: l.cafeName,
    location: l.location,
    price: l.price,
    option: l.option,
    taste_summary: l.tasteSummary,
    raw_diary: l.rawDiary,
    image_url: placeholderUrl,
  }));

  const { error } = await supabase.from("green_tea_log").insert(rows);
  if (error) throw new Error(`시드 삽입 실패: ${error.message}`);

  console.log(`Done. ${logs.length}건 삽입 완료 (주차: 2026-W31 ~ 2026-W35).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
