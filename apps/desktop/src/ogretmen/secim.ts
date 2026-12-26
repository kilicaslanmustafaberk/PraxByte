import { cev } from "../dil/index.ts";
/**
 * Editörde seçilen kod üzerinden sorulan sorular (0.9.7). Modele yalnız seçilen satırlar, dilin adı ve satırların
 * dosyadaki numarası gider; dosyanın tamamı ancak öğrenci işaretlerse eklenir.
 */
import type { YardimDili } from "./baglam.ts";
import { satirAcikla } from "./satir.ts";
import { dersAdi, type Secenek, type Yanit } from "./yardimci.ts";

export const SECIM_SORULARI = [
  "neYapiyor",
  "nedenCalismiyor",
  "degisken",
  "cikti",
  "sade",
  "tekrar",
] as const;
export type SecimSorusu = (typeof SECIM_SORULARI)[number];

export const secimAdi = (s: SecimSorusu): string =>
  ({
    neYapiyor: cev("Bu kod ne yapıyor?"),
    nedenCalismiyor: cev("Bu kod neden çalışmıyor?"),
    degisken: cev("Bu değişken neden değişti?"),
    cikti: cev("Çıktı neden böyle?"),
    sade: cev("Daha basit nasıl yazılır?"),
    tekrar: cev("Hangi konuyu tekrar etmeliyim?"),
  })[s];

/** Model yokken aynı soruyu derslerden yanıtlayan hazır seçenek. */
export const SECIM_YERINE: Record<
  Exclude<SecimSorusu, "tekrar">,
  Exclude<Secenek, "soru" | "benzer" | "tekrar" | "once">
> = {
  neYapiyor: "tumu",
  nedenCalismiyor: "hata",
  degisken: "tumu",
  cikti: "cikti",
  sade: "degerlendir",
};

export function secimGorevi(s: Exclude<SecimSorusu, "tekrar">): string {
  switch (s) {
    case "neYapiyor":
      return "Seçilen kodun ne yaptığını anlat: önce bir cümlelik özet, sonra her satır için kısa açıklama. Seçimde görünmeyen bir değişkenin değerini tahmin etme; “seçimde görünmüyor” de.";
    case "nedenCalismiyor":
      return "Seçilen kodun neden çalışmadığını açıkla: önce hatanın bulunduğu satır, sonra nedeni, sonra yalnız düzeltilecek satırın doğru hali. DOĞRULANMIŞ BİLGİ varsa yalnız ona dayan. Hata görmüyorsan bunu söyle; hata uydurma.";
    case "degisken":
      return "Seçilen kodda değeri değişen her değişken için hangi satırda, hangi işlemle ve hangi değerden hangi değere geçtiğini sırayla yaz. İlk değeri seçimde yoksa bunu söyle ve değer uydurma.";
    case "cikti":
      return "Seçilen kodun çıktısının nedenini adım adım açıkla. GERÇEK ÇIKTI verilmişse onu esas al ve hangi satırın hangi bölümünü yazdığını söyle; verilmemişse kodun henüz çalıştırılmadığını belirt.";
    case "sade":
      return "Seçilen kodu aynı işi yapacak biçimde daha okunur yaz. Önce neyin sadeleştiğini bir cümleyle söyle, sonra yeni kodu yaz. Davranış değişiyorsa bunu açıkça belirt. Kod zaten sadeyse bunu söyle ve değiştirme.";
  }
}

export interface Secim {
  kod: string;
  /** Seçimin dosyadaki ilk satırı. */
  bas: number;
  satirSayisi: number;
}
/** Seçilen metni tam satırlara yuvarlamaz; yalnız dosyadaki yerini bulur. Yinelenen metinde imlece en yakını seçilir. */
export function secimBul(
  tam: string,
  secili: string,
  imlec: number,
): Secim | null {
  const kod = secili.replace(/^\s*\n|\s+$/g, "");
  if (!kod.trim()) return null;
  let bas = 0;
  for (let i = tam.indexOf(kod); i >= 0; i = tam.indexOf(kod, i + 1)) {
    const s = tam.slice(0, i).split("\n").length;
    if (!bas || Math.abs(s - imlec) < Math.abs(bas - imlec)) bas = s;
  }
  return { kod, bas: bas || imlec, satirSayisi: kod.split("\n").length };
}

/** Seçimdeki satırların bağlı olduğu dersler, en çok geçen önce. Model gerektirmez. */
export function secimDersleri(
  kod: string,
  dil: YardimDili,
  acikDers?: string,
): Yanit {
  const say = new Map<string, number>();
  for (const s of kod.split("\n")) {
    const d = satirAcikla(s, dil)?.ders;
    if (d) say.set(d, (say.get(d) ?? 0) + 1);
  }
  const l = [...say].sort((a, b) => b[1] - a[1]).map(([d]) => d);
  const dersler = (l.length ? l : acikDers ? [acikDers] : []).slice(0, 4);
  return dersler.length
    ? {
        parcalar: [
          {
            tur: "metin",
            metin: l.length
              ? cev(
                  "Seçtiğin satırlarda şu konular geçiyor: {0}. Hangisi yabancı geliyorsa ondan başla.",
                  dersler.map(dersAdi).join(", "),
                )
              : cev(
                  "Seçimde tanıdığım bir yapı bulamadım. Açık olan dersle başlayabilirsin.",
                ),
          },
        ],
        dersler,
        dayanak: "ders",
      }
    : {
        parcalar: [
          {
            tur: "metin",
            metin: cev(
              "Seçimde tanıdığım bir yapı bulamadım. Daha çok satır seçip yeniden dene.",
            ),
          },
        ],
        dersler: [],
        dayanak: "yok",
      };
}
