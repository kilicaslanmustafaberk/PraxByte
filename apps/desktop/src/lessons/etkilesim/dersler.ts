import type { Degerler } from "./tip.ts";

export type KonuId =
  | "degisken"
  | "kosul"
  | "for"
  | "dizi"
  | "mov"
  | "add"
  | "yigin"
  | "select"
  | "where"
  | "join";

/** Etkileşimli anlatımı olan dersler (0.9.1); aynı konu iki derste farklı başlangıç değeriyle açılabilir. */
export const ETKILESIMLI: Record<
  string,
  { konu: KonuId; baslangic?: Degerler }
> = {
  "cpp.c02-degiskenler": { konu: "degisken" },
  "cpp.c04-if-else": { konu: "kosul" },
  "cpp.c05-for-dongusu": { konu: "for" },
  "cpp.c06-diziler": { konu: "dizi" },
  "asm8086.01-mov": { konu: "mov" },
  "asm8086.a04-add": { konu: "add" },
  "asm8086.a04-bayraklar": { konu: "add", baslangic: { x: 100, y: 50 } },
  "asm8086.a14-yigin": { konu: "yigin" },
  "tsql.t01-select-from": { konu: "select" },
  "tsql.t02-where": { konu: "where" },
  "tsql.t02-is-null": { konu: "where", baslangic: { op: "null" } },
  "tsql.t06-inner-join": { konu: "join" },
  "tsql.t06-left-join": { konu: "join", baslangic: { tur: "LEFT" } },
};
