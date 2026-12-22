/**
 * Etkileşimli ders anlatımı (0.9.1). Bir konu, öğrencinin seçtiği sınırlı değerlerden kodu, adımları
 * ve her adımdaki durumu birlikte üretir; kod, açıklama, görsel ve çıktı bu yüzden hep aynı örneğe
 * aittir. Öğrencinin yazdığı kod çalıştırılmaz. Hesap modülleri ekrandan bağımsızdır ve testlerde
 * gerçek derleyiciyle, 8086 simülatörüyle ve sorgu değerlendiricisiyle karşılaştırılır.
 */
export type Deger = string | number | boolean;
export type Degerler = Record<string, Deger>;

export type Girdi =
  | { id: string; ad: string; tur: "sayi"; v: number; min: number; max: number }
  /** Değer sayı olarak tutulur, onaltılık yazılır. */
  | { id: string; ad: string; tur: "hex"; v: number; hane: number }
  | { id: string; ad: string; tur: "sec"; v: string; sec: [string, string][] }
  | { id: string; ad: string; tur: "kutu"; v: boolean };

export interface Adim<D> {
  /** Vurgulanan kod satırları (0 tabanlı). */
  satir: number[];
  /** `**kalın**` işaretli kısa anlatım. */
  metin: string;
  durum: D;
  /** Kopyalanan değerin gidişi: kaynak ve hedef parçanın adı, üstündeki yazı. */
  ucus?: { kaynak: string; hedef: string; yazi: string };
}

export interface Anlatim<D> {
  kod: string[];
  adimlar: Adim<D>[];
}

export interface Tahmin {
  soru: string;
  cevap: string;
  neden: string;
}

export interface Gorev {
  metin: string;
  ipucu: string;
  tamam: (p: Degerler) => boolean;
}

export interface Konu<D> {
  ad: string;
  /** Anlatımın sınırını söyleyen kısa not. */
  not: string;
  girdiler: Girdi[];
  /** Değerler birlikte geçersizse nedenini söyler. */
  denetle?: (p: Degerler) => string | null;
  hesapla: (p: Degerler) => Anlatim<D>;
  tahmin: (p: Degerler) => Tahmin;
  /** "Kendin dene" görevleri; öğrencinin seçtiği değerlerle denetlenir. */
  gorevler: Gorev[];
}

export const sayi = (p: Degerler, k: string) => Number(p[k]);

/** Adımları toplar; her adım durumun o andaki kopyasını saklar. */
export function adimlayici<D extends object>(durum: D) {
  const adimlar: Adim<D>[] = [];
  return {
    adimlar,
    ek(satir: number | number[], metin: string, ucus?: Adim<D>["ucus"]) {
      adimlar.push({
        satir: [satir].flat(),
        metin,
        durum: structuredClone(durum),
        ucus,
      });
    },
  };
}

export const varsayilanlar = (k: Pick<Konu<unknown>, "girdiler">): Degerler =>
  Object.fromEntries(k.girdiler.map((g) => [g.id, g.v]));

/** Yazılan metni değere çevirir; geçersizse kullanıcıya gösterilecek iletiyi verir. */
export function girdiOku(
  g: Girdi,
  ham: string | boolean,
): { deger: Deger } | { hata: string } {
  if (g.tur === "kutu") return { deger: ham === true };
  const m = String(ham).trim();
  if (g.tur === "sec")
    return g.sec.some(([v]) => v === m)
      ? { deger: m }
      : { hata: `${g.ad}: listeden bir seçenek seç.` };
  if (g.tur === "sayi") {
    const n = Number(m);
    return /^-?\d{1,6}$/.test(m) && n >= g.min && n <= g.max
      ? { deger: n }
      : { hata: `${g.ad}: ${g.min} ile ${g.max} arasında bir tam sayı yaz.` };
  }
  return new RegExp(`^[0-9a-f]{1,${g.hane}}h?$`, "i").test(m)
    ? { deger: Number.parseInt(m, 16) }
    : {
        hata: `${g.ad}: en çok ${g.hane} onaltılık basamak yaz (0-9 ve A-F).`,
      };
}

export const hex = (n: number, hane: number) =>
  (n >>> 0).toString(16).toUpperCase().padStart(hane, "0").slice(-hane);

/** Tahmin karşılaştırması: büyük/küçük harf, boşluk ve onaltılık sondaki h önemsizdir. */
export const ayniYanit = (a: string, b: string) => {
  const duz = (s: string) =>
    s
      .trim()
      .toLocaleLowerCase("tr")
      .replace(/\s+/g, " ")
      .replace(/^([0-9a-f]{4})h$/, "$1");
  return duz(a) === duz(b);
};
