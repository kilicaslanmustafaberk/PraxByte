/**
 * Yeni konuların ortak görsel parçaları (0.9.2). Konu, her adımda ekranda duracak parçaları veri olarak
 * üretir; çizimi Parcalar.tsx yapar. Böylece her konu için ayrı ekran yazılmaz ve hesap ekrandan bağımsız
 * sınanır.
 */
import type { Adim } from "./tip.ts";

export type Rol = "kaynak" | "hedef";
export type SatirIsareti = "etkin" | "gecti" | "elendi";
export type Hucre = string | number | null;

export interface Kutucuk {
  ad: string;
  /** null: henüz yok. */
  v: Hucre;
  /** Uçan değerin kaynak ve hedef adı. */
  u?: string;
  rol?: Rol | null;
  alt?: string;
}
export interface TabloParcasi {
  ad: string;
  s: string[];
  r: Hucre[][];
  d?: (SatirIsareti | null)[];
  bos?: string;
}
export type Parca =
  | { t: "kutu"; k: Kutucuk[] }
  /** Yan yana elemanlar: dizi, metin, vector. */
  | {
      t: "sira";
      ad: string;
      o: {
        v: Hucre;
        alt?: string;
        rol?: Rol | null;
        u?: string;
        not?: string;
      }[];
    }
  | { t: "tablo"; l: TabloParcasi[] }
  /** Bit satırları, en değerli bit solda. */
  | {
      t: "bit";
      ad: string;
      r: { ad: string; b: Hucre[]; tur?: "elde" | "sonuc" }[];
      e?: number | null;
    }
  | {
      t: "yazmac";
      y: { ad: string; v: number; rol?: Rol | null; yarim?: "H" | "L" }[];
    }
  /** null: 8086 belgesinde tanımsız. */
  | { t: "bayrak"; v: Record<string, number | null> | null; ad?: string[] }
  | { t: "izgara"; ad: string; r: string[][]; e?: [number, number] | null }
  /** Sırayla denenen yollar ya da çalışan aşamalar. */
  | {
      t: "yol";
      ad: string;
      o: { m: string; d?: SatirIsareti | null; yazi?: string }[];
    }
  | { t: "cikti"; v: string }
  | { t: "not"; v: string };

export interface ParcaDurumu {
  p: Parca[];
  /** Denetim verileri; yalnız son adımda bulunur ve bağımsız araçlarla karşılaştırılır. */
  cikti?: string;
  kayit?: Record<string, number | null>;
  /** Denetleyicinin başlangıç durumu (ör. sanal portta bekleyen değer). */
  ilk?: Record<string, number>;
  sonuc?: Hucre[][];
}

export function sahneci() {
  const adimlar: Adim<ParcaDurumu>[] = [];
  return {
    adimlar,
    ek(
      satir: number | number[],
      metin: string,
      p: Parca[],
      ucus?: Adim<ParcaDurumu>["ucus"],
    ) {
      adimlar.push({
        satir: [satir].flat(),
        metin,
        durum: { p: structuredClone(p) },
        ucus,
      });
    },
    /** Son adıma sınamada karşılaştırılacak sonucu ekler. */
    bitir(sonuc: Omit<ParcaDurumu, "p">) {
      const son = adimlar.at(-1);
      if (son) Object.assign(son.durum, sonuc);
      return adimlar;
    },
  };
}
