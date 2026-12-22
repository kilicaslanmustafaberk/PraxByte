import type { Family } from "../types.ts";

/*
 * Öğrenme sırası (0.8.9B). Bazı erken sorular, kendi dersi daha sonra gelen bir yazımı gösterir.
 * Bu tablo sorunun metnini düzenler: ya istek düz Türkçe sorulur ve SQL yalnız tanışma için kalır ya da
 * gereken yazım tek cümleyle açıklanır. Sorunun verisi, cevabı ve kimliği değişmez; soru özeti değiştiği
 * için geçmişteki eski metin yeni soru gibi gösterilmez (soru.ts).
 */

const TANISMA =
  "Alttaki kod aynı isteğin SQL yazımıdır; onu henüz okuman gerekmiyor, T01 ve T02 bölümlerinde öğreneceksin.";
const SUZ =
  "WHERE, yazılan koşula uyan satırları bırakır; ayrıntısı T02 bölümünde.";
const ISLEM =
  "(İşlem: birlikte onaylanan ya da geri alınan değişiklikler. COMMIT onaylar, ROLLBACK geri alır; ayrıntısı T11 bölümünde.)";

type Duzenle = (soru: string, kod: string[]) => string;
const ekle =
  (not: string): Duzenle =>
  (soru) =>
    `${soru} ${not}`;

const ISLEC: Record<string, (d: string) => string> = {
  "=": (d) => `${d} olan`,
  "<>": (d) => `${d} değerinden farklı olan`,
  "<": (d) =>
    /^\d{4}-/.test(d)
      ? `${d} tarihinden önce olan`
      : `${d} değerinden küçük olan`,
  ">=": (d) => `en az ${d} olan`,
};

/** `WHERE Sinif = 1;` koşulunu düz Türkçe istek olarak söyler. */
const duzTurkce: Duzenle = (_, kod) => {
  const m = /^WHERE (\S+) (=|<>|<|>=) (.+);$/.exec(kod.at(-1) ?? "");
  const yaz = ISLEC[m?.[2] ?? ""];
  if (!m || !yaz) throw new RangeError(`Koşul okunamadı: ${kod.join(" ")}`);
  const deger = (m[3] ?? "").replace(/^N?'(.*)'$/, "$1");
  return `${m[1]} değeri ${yaz(deger)} satırları tabloda işaretle. ${TANISMA}`;
};

export const ON_BILGI: Record<string, Record<string, Duzenle>> = {
  tablo: { "Koşula uyan satırları bul": duzTurkce },
  pk: {
    "Anahtarla tek satır": duzTurkce,
    "Ad mı, numara mı?": ekle(
      "(WHERE burada “şu koşula uyan satırlar” demektir.)",
    ),
  },
  fk: { "Aynı kayda bağlı satırlar": duzTurkce },
  null: {
    "NULL olan satır döner mi?": duzTurkce,
    "Hesapta kaç NULL çıkar?": ekle(
      "(SELECT, her satır için yanındaki hesabı gösterir; Yeni bu hesabın başlığıdır.)",
    ),
    "NULL ile ters koşul": ekle(
      "(WHERE “şu koşula uyan satırlar”, = eşit, <> farklı demektir.)",
    ),
    "Doğru, yanlış, bilinmiyor": ekle(
      "(WHERE “şu koşula uyan satırlar” demektir.)",
    ),
  },
  araclar: {
    "Hangi ürün için?": ekle(
      "Sorgunun ne yaptığını bilmen gerekmiyor; iki ürünün yazım farkını gösteren sözcüğü ara.",
    ),
    "MySQL sorgusunu T-SQL yap": ekle(
      "(ORDER BY satırı sonucu sıralar; aynen kalır.)",
    ),
    "Sorguyu eksiksiz taşı": ekle(
      "(ORDER BY sonucu sıralar. DESC büyükten küçüğe demektir; yazılmazsa sıra küçükten büyüğedir.)",
    ),
  },
  hesap: {
    "Hesabın sonucu": ekle(SUZ),
    "Tablodaki değer, sonuçtaki değer": ekle(SUZ),
    "Takma ad geçerli mi?": ekle(
      "(WHERE koşula uyan satırları bırakır, ORDER BY sonucu sıralar.)",
    ),
    "Süzmeyi düzelt": ekle(SUZ),
  },
  distinct: {
    "Önce süz, sonra teke indir": ekle(SUZ),
    "DISTINCT gerekli mi?": ekle(SUZ),
  },
  "sayi-fonksiyonlari": {
    "İki hesabı karşılaştır": (soru, kod) =>
      kod.some((l) => l.includes("CAST("))
        ? `${soru} (CAST(… AS int) sonucu tam sayı türüne çevirir; ayrıntısı bu bölümün “CAST ve CONVERT” dersinde.)`
        : soru,
  },
  "cogalan-satir-hatasi": {
    "Önce topla, sonra birleştir": ekle(
      "(WITH ad AS (…), parantezdeki sorgunun sonucuna yalnız bu sorgu boyunca bir ad verir; ayrıntısı T07 bölümünde.)",
    ),
  },
  "where-unutmanin-sonucu": {
    "Güvenli sıra": ekle(ISLEM),
    "Kaza anı": ekle(ISLEM),
  },
  "output-ve-truncate": {
    "TRUNCATE neden çalışmadı?": (soru) =>
      soru.includes("ROLLBACK") ? `${soru} ${ISLEM}` : soru,
  },
  "create-table": {
    "GO ve USE": (soru) =>
      soru.includes("@Sayi")
        ? `${soru} (DECLARE, geçici bir değere @ ile başlayan bir ad verir; ayrıntısı T12 bölümünde.)`
        : soru,
  },
  "begin-commit-ve-rollback": {
    "Ara değere aldanma": ekle(
      "(DECLARE @Stok geçici bir değer tanımlar, PRINT onu iletiler bölümüne yazar; ayrıntısı T12 bölümünde.)",
    ),
  },
};

/** Dersin ailelerine ön bilgi notlarını uygular. `id` üreteç kimliğindeki ders adıdır. */
export function onBilgiEkle(id: string, aileler: Family[]): Family[] {
  const notlar = ON_BILGI[id];
  if (!notlar) return aileler;
  return aileler.map((f) => {
    const duzenle = notlar[f.name];
    if (!duzenle) return f;
    return {
      name: f.name,
      make: (r, ilk) => {
        const b = f.make(r, ilk);
        return { ...b, prompt: duzenle(b.prompt, b.code) };
      },
    };
  });
}
