/** Python laboratuvarının işçisiyle konuşma biçimi (0.9.7). */

/** Liste, sözlük ya da nesnenin içindeki öğe. */
export type PyOgesi = [anahtar: string, deger: string, tur: string];
export type PyDegiskeni = [
  ad: string,
  deger: string,
  tur: string,
  icerik?: PyOgesi[],
  /** Toplam öğe sayısı; `icerik` ilk 30 tanesidir. */
  uzunluk?: number,
];
/** Etkin fonksiyon. Ad boşsa programın kendisidir; `satir`, orada kalınan satırdır. */
export type PyCercevesi = [
  ad: string,
  degiskenler: PyDegiskeni[],
  satir: number,
];
/** Oklu değer: sayı ise o numaralı nesneyi gösterir, metin ise değerin kendisidir. */
export type NesneDegeri = string | number;
export type PyNesnesi = [
  no: number,
  tur: string,
  hucreler: [anahtar: string, deger: NesneDegeri][],
  uzunluk: number,
];
export interface PyAdimi {
  /** Bu adımda çalışacak satır; program bittiyse null. */
  s: number | null;
  /** Çağrı yığını, dıştan içe. */
  y: PyCercevesi[];
  /** O ana kadar yazılan çıktının uzunluğu. */
  o: number;
  /** Çerçevelerin gösterdiği nesneler: `b` ad → numara, `n` nesneler (0.9.8). */
  g?: { b: Record<string, number>[]; n: PyNesnesi[] };
  /** Satır kaçıncı kez çalışıyor. */
  n?: number;
  /** Fonksiyon bu değeri döndürüyor. */
  d?: string;
  /** if ve while koşulunun ya da for döngüsünün sonucu; sonraki satırdan anlaşılır (0.9.9). */
  k?: ["kosul" | "for", boolean];
  /** Program bu satırda bu hatayla durdu. */
  h?: string;
}

export interface PyIstegi {
  kod: string;
  /** Çalışan dosyanın adı, ".py" ile. */
  ad: string;
  /** Hazır yanıtlar; bitince program ekrandan yanıt bekler. */
  girdi: string[];
  /** Profildeki öteki .py dosyaları; import ile kullanılabilir. */
  moduller: Record<string, string>;
  /** Programın önceki çalışmalarda yazdığı dosyalar. */
  dosyalar: Record<string, string>;
  izle: boolean;
}
export type Gozlem =
  | {
      tur: "indeks";
      kap: string;
      uzunluk: number;
      indis: string;
      deger: number;
      cins: string;
    }
  | {
      tur: "anahtar";
      kap: string;
      indis: string;
      deger: string;
      anahtarlar: string[];
      uzunluk: number;
    }
  | { tur: "sifir"; indis: string }
  | { tur: "ad"; kap: string; yakin: string | null; sonra: boolean };
export interface PyHatasi {
  ad: string;
  ileti: string;
  satir: number | null;
  sutun: number | null;
  /** Hata içe aktarılan başka bir dosyadaysa "ad.py, satır". */
  dosya: string | null;
  yigin: [ad: string, satir: number][];
  gozlem: Gozlem | null;
}
export type PyBitis =
  "bitti" | "hata" | "adim" | "izboyu" | "cikti" | "bellek" | "acilmadi";
export interface PySonucu {
  bitis: PyBitis;
  hata: PyHatasi | null;
  degiskenler: [ad: string, tur: string, deger: string][];
  dosyalar: Record<string, string>;
  /** Program hatayla durduysa o andaki çağrı yığını. */
  hataAni?: PyCercevesi[];
  /** Yalnız izlemede: gerçek çalışmanın adımları. */
  adimlar?: PyAdimi[];
}
export type SatirTuru = "log" | "hata" | "girdi";
export type IsciIletisi =
  | { t: "hazir"; surum: string; canliGirdi: boolean }
  | { t: "yaz"; parcalar: [SatirTuru, string][] }
  | { t: "sor" }
  | { t: "son"; sonuc: PySonucu }
  | { t: "acilmadi"; neden: string };
/** Bir çalışmada ekrana yazılabilecek en çok karakter. */
export const CIKTI_EN_COK = 200_000;
export const BELLEK_EN_COK = 512 * 1024 * 1024;
