export type Product = {
  id: string;
  name: string;
  price: number;
  category: "식사빵" | "디저트";
  remaining: number;
  tile: "갈색" | "크림색";
};

export const products: Product[] = [
  { id: "salt", name: "소금빵", price: 3500, category: "식사빵", remaining: 6, tile: "갈색" },
  {
    id: "croissant",
    name: "크루아상",
    price: 4200,
    category: "디저트",
    remaining: 4,
    tile: "크림색",
  },
  { id: "milk", name: "우유식빵", price: 5800, category: "식사빵", remaining: 3, tile: "크림색" },
  { id: "baguette", name: "바게트", price: 4000, category: "식사빵", remaining: 5, tile: "갈색" },
  { id: "angbutter", name: "앙버터", price: 4500, category: "디저트", remaining: 2, tile: "갈색" },
  { id: "redbean", name: "단팥빵", price: 3000, category: "디저트", remaining: 0, tile: "크림색" },
];

export const pickupTimes = [
  "오전 07:45 ~ 오전 09:30",
  "오전 10:45 ~ 오후 13:30",
  "오후 14:45 ~ 오후 18:30",
];

export const pastReservations = [
  {
    id: "지난-1",
    date: "어제",
    quantities: { salt: 2 },
    pickupTime: "오전 07:10",
    status: "픽업 완료" as const,
  },
  {
    id: "지난-2",
    date: "3일 전",
    quantities: { croissant: 1 },
    pickupTime: "오전 11:10",
    status: "픽업 완료" as const,
  },
];
