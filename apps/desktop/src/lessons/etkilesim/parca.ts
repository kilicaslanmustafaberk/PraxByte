/**
 * Yeni konuların ortak görsel parçaları (0.9.2). Konu, her adımda ekranda duracak parçaları veri olarak
 * üretir; çizimi Parcalar.tsx yapar. Böylece her konu için ayrı ekran yazılmaz ve hesap ekrandan bağımsız
 * sınanır.
 */
import type { Adim } from "./tip.ts";

export type Rol = "kaynak" | "hedef";
/** "bilinmez" (0.9.5): NULL yüzünden koşulun sonucu bilinmiyor; yanlış olan satırdan ayrı gösterilir. */
export type SatirIsareti = "etkin" | "gecti" | "elendi" | "bilinmez";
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
  /** Satırın grubu (0, 1, 2…). Renkle birlikte grup numarası da yazılır. */
  g?: (number | null)[];
}
/** Soldaki a. satırdan sağdaki b. satıra; e: bu adımda anlatılan çizgi. */
export interface Cizgi {
  a: number | null;
  b: number | null;
  e?: boolean;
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
        /** Artık bakılmayan eleman. */
        soluk?: boolean;
      }[];
    }
  | { t: "tablo"; l: TabloParcasi[] }
  /**
   * İki tablonun satırları arasında çizgiler (0.9.5): birleştirmede eş, sıralamada satırın eski ve yeni yeri.
   * Bir ucu null olan çizgi eşi bulunmayan satırdır.
   */
  | {
      t: "esle";
      sol: TabloParcasi;
      sag: TabloParcasi;
      c: Cizgi[];
    }
  /** İşlemlerin tuttuğu ve beklediği kaynaklar (0.9.5). */
  | {
      t: "bekle";
      ad: string;
      islem: { ad: string; v: string; d?: "etkin" | "bitti" | null }[];
      kaynak: string[];
      ok: { i: number; k: number; tur: "tutuyor" | "bekliyor" }[];
      /** Bekleme döngüsü oluştu. */
      dongu?: boolean;
    }
  /** Çizgilerle bağlı ağaç (0.9.5). x: 0–100 arası yatay yer, y: kat. */
  | {
      t: "agac";
      ad: string;
      o: {
        v: string;
        x: number;
        y: number;
        /** Üst düğümün sırası. */
        ust?: number;
        d?: SatirIsareti | null;
        alt?: string;
        /** Kutu genişliği; verilmezse kısa değere göredir. */
        w?: number;
      }[];
    }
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
  | {
      t: "izgara";
      ad: string;
      r: string[][];
      e?: [number, number] | null;
      /** Daha önce ziyaret edilen hücreler. */
      z?: [number, number][];
    }
  /** Üst üste duran kayıtlar; ilk eleman en üsttedir. */
  | {
      t: "yigin";
      ad: string;
      o: { ad: string; v: string; d?: "etkin" | "bitti" | null }[];
    }
  /** Okla bağlanan düğümler: bağlı liste, adres ve değer. */
  | {
      t: "bag";
      ad: string;
      o: { ad: string; v: Hucre; rol?: Rol | null; ok?: string }[];
      son?: string;
    }
  /** Tabloların sütunları ve aralarındaki anahtar bağları. */
  | {
      t: "sema";
      ad: string;
      l: { ad: string; s: { ad: string; a?: "PK" | "FK" }[]; e?: boolean }[];
      b: string[];
    }
  /** Sırayla denenen yollar ya da çalışan aşamalar. */
  | {
      t: "yol";
      ad: string;
      o: { m: string; d?: SatirIsareti | null; yazi?: string }[];
    }
  /** Sayıları uzunluğuyla karşılaştıran yatay çubuklar (0.9.5). En büyük değer tam genişliktir. */
  | {
      t: "cubuk";
      ad: string;
      o: { ad: string; v: number; e?: boolean }[];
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
