import type { Product } from "./mockData";

export const serviceInfo = {
  serviceName: "봄빛 픽업",
  storeName: "봄빛베이커리",
  address: "서울시 마포구 봄빛로 12",
  directions: "합정역 2번 출구에서 걸어서 3분",
  hours: "7:00~20:00",
  closed: "월요일 휴무",
  bakeTimes: ["7:00", "11:00", "15:00"],
  nextBakeTime: "11:00",
  pickupTimes: ["7:10", "11:10", "15:10"],
};

export const businessInfo = [
  ["상호", serviceInfo.storeName],
  ["대표자", "[예시] 김봄빛"],
  ["영업소 소재지", serviceInfo.address],
  ["소비자 불만 처리 주소", serviceInfo.address],
  ["전화", "[예시] 02-0000-0000"],
  ["이메일", "[예시] help@bomvit.example"],
  ["사업자등록번호", "[예시] 000-00-00000"],
  ["통신판매업 신고번호", "[예시] 제2026-서울마포-0000호"],
  ["호스팅 제공자", "[예시] 호스팅 제공자명"],
] as const;

export const purchaseSafety = "[예시] 가입 여부와 서비스명 입력";

export const productLegalInfo: Record<
  Product["id"],
  ReadonlyArray<readonly [string, string]>
> = Object.fromEntries(
  ["salt", "croissant", "milk", "baguette", "angbutter", "redbean"].map((id) => [
    id,
    [
      ["식품의 유형", "[예시] 빵류"],
      ["제조연월일", "[예시] 픽업 당일"],
      ["소비기한", "[예시] 제조일 당일"],
      ["내용량", "[예시] 1개"],
      ["원재료명", "[예시] 상품별 원재료 입력"],
      ["알레르기 유발물질", "[예시] 상품별 해당 항목 입력"],
      ["원산지", "[예시] 상품별 원산지 입력"],
      ["소비자상담 전화번호", "[예시] 02-0000-0000"],
    ],
  ]),
);
