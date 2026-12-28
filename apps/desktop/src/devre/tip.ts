/** Devre laboratuvarının veri biçimi (0.9.7). Uç adı "parça.uç" biçimindedir: "d1.a". */
export type ParcaTuru =
  | "pil"
  | "direnc"
  | "led"
  | "anahtar"
  | "buton"
  | "pot"
  | "ldr"
  | "sicaklik"
  | "kondansator"
  | "diyot"
  | "transistor"
  | "servo"
  | "zil"
  | "rgb"
  | "gosterge"
  | "motor"
  | "role"
  | "pir"
  | "mesafe"
  | "arduino";

export interface Parca {
  id: string;
  tur: ParcaTuru;
  x: number;
  y: number;
  /** pil: volt, direnç: ohm, pot ve ışık: yüzde, sıcaklık: °C, kondansatör: µF, mesafe: cm, hareket: 0 ya da 1. */
  deger: number;
  /** Anahtar ya da buton kapalı devrede mi (basılı mı). */
  basili?: boolean;
  renk?: LedRengi;
  /** Breadboard görünümündeki yeri (0.9.8); yoksa kendiliğinden yerleşir. Bağlantıyı değiştirmez. */
  tahta?: TahtaYeri;
}
export interface TahtaYeri {
  /** İlk bacağın sütunu, 0'dan başlar. */
  s: number;
  yari: "ust" | "alt";
  /** Yarım tur çevrilmiş. */
  ters?: boolean;
}
export type LedRengi = "kirmizi" | "sari" | "yesil" | "mavi";
/** Adlı renk (kablo.ts) ya da "#rrggbb". 0.9.8 yeni adları tanımaz: rengi çizmez ama kaydı aynen korur. */
export type KabloRengi = string;
export interface Kablo {
  a: string;
  b: string;
  renk?: KabloRengi;
  /** Kullanıcının verdiği kısa ad (0130). */
  ad?: string;
  kalin?: "ince" | "kalin";
  /** Şemada elle çekilen güzergâhın geçtiği nokta (0128); yoksa yol kendiliğinden bulunur. */
  orta?: [number, number];
}
export interface Devre {
  parcalar: Parca[];
  kablolar: Kablo[];
}

/** Arduino bacağının o anki hâli; çalışan programdan gelir. */
export interface Bacak {
  kip: "giris" | "cekmeli" | "cikis";
  /** 0–1: çıkışın HIGH kaldığı süre oranı. */
  oran: number;
  /** Bağlı servoya gönderilen açı. */
  aci?: number;
  /** tone ile verilen sıklık, hertz. */
  ses?: number;
}
export type Bacaklar = Record<number, Bacak>;

export interface ParcaSonucu {
  /** Amper. LED, diyot ve direnç için ilk uçtan ikinciye. */
  akim: number;
  /** Volt; ilk uç ile ikinci uç arasındaki fark. */
  gerilim: number;
}
export interface Cozum {
  /** Uç başına gerilim, volt. */
  uclar: Record<string, number>;
  parcalar: Record<string, ParcaSonucu>;
  /** Hiçbir kaynağa bağlı olmayan (boşta) uçlar. */
  bosta: Set<string>;
}
export interface Bulgu {
  id: string;
  tur: "hata" | "uyari" | "bilgi";
  parca?: string;
  ad: string;
  neden: string;
  oneri: string;
  ders?: string;
}
