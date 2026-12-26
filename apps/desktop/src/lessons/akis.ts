import { cev } from "../dil/index.ts";
/**
 * Tek döngülü C++ örnekleri için akış şeması verisi (0.9.0). Şema, örneğin kodundan ve hazır
 * izlemesinden çıkarılır; ayrıca yazılmaz, bu yüzden kodla çelişemez. Emin olunamayan kodda şema yoktur.
 */
import { type AdimBilgisi, kosulMetni } from "./izBilgisi.ts";
import type { Trace } from "./types.ts";

export interface Akis {
  tur: "for" | "while";
  baslangic?: string;
  kosul: string;
  govde: string;
  guncelleme?: string;
  sonra: string;
  /** Döngü başlığının ve bloğun kapandığı satır. */
  ilk: number;
  son: number;
}
export type AkisParcasi =
  "baslangic" | "kosul" | "evet" | "hayir" | "govde" | "guncelleme" | "sonra";

const girinti = (s: string) => s.length - s.trimStart().length;
const kisalt = (s: string) => (s.length > 28 ? `${s.slice(0, 27)}…` : s);

export function akisCikar(t: Trace): Akis | null {
  const basliklar = t.code.flatMap((s, i) =>
    /\b(for|while|do)\b/.test(s.replace(/"[^"]*"|\/\/.*$/g, "")) ? [i] : [],
  );
  const [ilk] = basliklar;
  if (ilk === undefined || basliklar.length !== 1) return null;
  const satir = t.code[ilk] ?? "";
  const k = kosulMetni(satir);
  if (!k?.kosul || k.tur === "if") return null;
  const son = t.code.findIndex(
    (s, i) =>
      i > ilk && s.trim().startsWith("}") && girinti(s) === girinti(satir),
  );
  if (son < 0) return null;
  const govde = t.code.slice(ilk + 1, son).filter((s) => s.trim());
  // Turu yarıda kesen komut varsa basit şema yanıltıcı olur.
  if (!govde.length || govde.some((s) => /\b(break|continue|return)\b/.test(s)))
    return null;
  const sonra = t.code.slice(son + 1).find((s) => /[;{]/.test(s));
  const parca = /\((.*)\)/.exec(satir)?.[1]?.split(";") ?? [];
  return {
    tur: k.tur === "for" ? "for" : "while",
    ...(k.tur === "for"
      ? {
          baslangic: kisalt(parca[0]?.trim() ?? ""),
          guncelleme: kisalt(parca[2]?.trim() ?? ""),
        }
      : {}),
    kosul: kisalt(k.kosul),
    govde:
      govde.length === 1
        ? kisalt((govde[0] ?? "").trim())
        : cev("{0} satır ({1}–{2})", govde.length, ilk + 2, son),
    sonra: sonra ? kisalt(sonra.trim()) : cev("program sürer"),
    ilk,
    son,
  };
}

/** Adımda çalışan parçalar; döngüyle ilgisi yoksa boş. */
export function akisAdimi(
  a: Akis,
  t: Trace,
  bilgi: AdimBilgisi[],
  i: number,
): AkisParcasi[] {
  const satir = t.steps[i]?.line ?? null;
  if (satir === null || satir < a.ilk) return [];
  if (satir > a.son) return ["sonra"];
  if (satir !== a.ilk) return ["govde"];
  const onceki = t.steps[i - 1]?.line ?? null;
  const donus = onceki !== null && onceki >= a.ilk && onceki <= a.son;
  const p: AkisParcasi[] = ["kosul", bilgi[i]?.kosul?.sonuc ? "evet" : "hayir"];
  if (a.tur === "for") p.unshift(donus ? "guncelleme" : "baslangic");
  return p;
}

/**
 * Bir değişkenin adımdaki "önce" ve "sonra" metni. İz, o satırda erişilemeyen değişkeni boş bırakır:
 * hiç oluşmadıysa "henüz yok", daha önce değeri vardıysa (başka fonksiyona girildi ya da kapsamı
 * bitti) "burada yok" yazılır. Görünmez olmak değer değişikliği sayılmaz.
 */
export function degiskenDurumu(
  adimlar: readonly { vars: Record<string, string> }[],
  i: number,
  ad: string,
): { once: string; sonra: string; degisti: boolean } {
  const son = (n: number) =>
    adimlar.reduce(
      (bulunan, a, k) => (k <= n && a.vars[ad] !== undefined ? k : bulunan),
      -1,
    );
  const metin = (n: number) =>
    adimlar[n]?.vars[ad] ?? (son(n) < 0 ? cev("henüz yok") : cev("burada yok"));
  const simdi = adimlar[i]?.vars[ad];
  return {
    once: i === 0 ? "–" : metin(i - 1),
    sonra: metin(i),
    degisti:
      i > 0 && simdi !== undefined && simdi !== adimlar[son(i - 1)]?.vars[ad],
  };
}
