/**
 * Ders yardımcısının bulunduğu yer (0.9.5). Açık ekran ne gösterdiğini buraya yazar; yardımcı da bilgiyi
 * yalnız buradan okur. Kod ve hata, düğmeye basıldığı anda sorulur; hiçbir yere kaydedilmez ve gönderilmez.
 */
import { useEffect, useSyncExternalStore } from "react";
import type { Uygulama } from "../uygulamalar/tip.ts";

export type YardimDili =
  | "cpp"
  | "asm8086"
  | "tsql"
  | "javascript"
  | "web"
  | "git"
  | "python"
  | "c"
  | "elektronik"
  | "donanim";
export interface Baglam {
  /** Panelde görünen yer adı. */
  yer: string;
  dil?: YardimDili | undefined;
  ders?: string | undefined;
  /** Açık kod; yoksa boş metin. */
  kod?: (() => string) | undefined;
  /** İmlecin satırı, 1'den başlar. */
  satir?: (() => number) | undefined;
  /** Editörde seçili metin; seçim yoksa boş. */
  secim?: (() => string) | undefined;
  /** Son hata iletisi. */
  hata?: (() => string | null) | undefined;
  /** Hatanın bildirildiği satır; bilinmiyorsa boş. */
  hataSatiri?: (() => number | null | undefined) | undefined;
  /**
   * Hatanın çalışan programdan ya da koddan kesin olarak bilinen nedeni ve küçük düzeltme örneği (0.9.7).
   * Emin olunamayan bilgi buraya yazılmaz; model de bunu değiştiremez.
   */
  olgu?:
    | (() => {
        neden: string;
        duzeltme?: string | undefined;
        ders?: string | undefined;
      } | null)
    | undefined;
  /** Son çalıştırmanın gerçek çıktısı; program çalıştırılmadıysa boş. */
  cikti?: (() => string | null) | undefined;
  uygulama?: Uygulama | undefined;
  /** Çalışılan görevin yazılmış ipuçları; ilk satır en genel olandır. */
  ipuclari?: string[] | undefined;
  /** Süren sınav: yardım kapalıdır. */
  sinav?: boolean | undefined;
}

let yigin: Baglam[] = [];
const ACIK = "praxbyte.yardim";
/** Sayfa yenilenince de açık kalır: kaynak dersi açmak bütün sayfayı yenileyebilir. */
let acik =
  typeof sessionStorage !== "undefined" && !!sessionStorage.getItem(ACIK);
const dinleyen = new Set<() => void>();
const haber = () => {
  for (const f of dinleyen) f();
};
const abone = (f: () => void) => {
  dinleyen.add(f);
  return () => dinleyen.delete(f);
};

export const yardimAc = (v: boolean) => {
  acik = v;
  if (v) sessionStorage.setItem(ACIK, "1");
  else sessionStorage.removeItem(ACIK);
  haber();
};
export const useYardimAcik = () => useSyncExternalStore(abone, () => acik);
export const useBaglam = () =>
  useSyncExternalStore(abone, () => yigin.at(-1) ?? null);

/** Ekranın bağlamını bildirir. İç içe ekranlarda en son bildirilen geçerlidir. */
export function useYardimBaglami(kur: () => Baglam | null, bagli: unknown[]) {
  useEffect(() => {
    const b = kur();
    if (!b) return;
    yigin = [...yigin, b];
    haber();
    return () => {
      yigin = yigin.filter((x) => x !== b);
      haber();
    };
    // biome-ignore lint/correctness/useExhaustiveDependencies: bağımlılıkları çağıran ekran verir
  }, bagli);
}
