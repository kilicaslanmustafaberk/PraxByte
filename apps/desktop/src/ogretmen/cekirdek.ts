import { cev } from "../dil/index.ts";
/**
 * Yerel öğretmenin modelden bağımsız çekirdeği (0.9.3 hazırlığı). Hiçbir model yoktur ve bu dosya
 * yanıt üretmez. İki iş yapar: soruya uygun ders bölümlerini seçer ve ileride bir modelden gelecek
 * yanıtın yalnız bu bölümlere dayandığını denetler. Uygulama ekranlarına bağlı değildir.
 * Plan: docs/architecture/YEREL_YAPAY_ZEKA.md.
 */
import { sade } from "../lessons/arama.ts";
import type { LessonContent } from "../lessons/types.ts";

export interface Kaynak {
  /** "cpp.c05-for-dongusu#2" gibi; yanıtın dayanağı bununla gösterilir. */
  kimlik: string;
  dersId: string;
  baslik: string;
  metin: string;
  /** Dersin adı; konusu doğrudan bu ders olan parça öne geçer. */
  dersBasligi?: string;
}

/** Dersin okunabilir parçaları. Soruların cevabı ve çözümü bilerek alınmaz. */
export function dersKaynaklari(
  ders: LessonContent,
  dersBasligi?: string,
): Kaynak[] {
  const parca = [
    ...[...ders.intro, ...ders.details].map((b) => ({
      baslik: b.heading,
      metin: [...b.paragraphs, ...(b.code ?? [])].join("\n"),
    })),
    ...ders.mistakes.map((h) => ({
      baslik: h.mistake,
      metin: `${h.why}\n${h.fix}`,
    })),
    ...ders.terms.map((t) => ({
      baslik: `${t.tr} (${t.en})`,
      metin: t.meaning,
    })),
  ];
  return parca.map((p, i) => ({
    kimlik: `${ders.id}#${i}`,
    dersId: ders.id,
    ...p,
    ...(dersBasligi ? { dersBasligi } : {}),
  }));
}

/** Konu ile soru biçimini ayırmak için: "farkı", "nasıl yapılır" gibi sözcükler her derste geçer.
 * Konu belirtmeyen sık sözcükler; tek başına eşleşme sayılmaz. */
const BOS = new Set(
  "acaba ama bana ben bir bu cok da daha de diye en gibi hangi icin ile ise kac ki mi mu nasil ne neden nedir nerede niye niçin o olur olan sen su ve veya ya yani yapilir yaparim yapar yapma yarar calisir kullanilir kullanirim yazilir yazarim bulunur bulurum alirim olabilir demek anlama fark farki farklar arasindaki zaman var yok bugun misin musun yapmaliyim lazim gerekir"
    .split(" ")
    .map(sade),
);
const sozcukler = (s: string) =>
  sade(s)
    .split(" ")
    .filter((x) => x.length > 1 && !BOS.has(x));
const adlar = new WeakMap<Kaynak[], Map<string, Kaynak[]>>();
/** Terim ve ders adlarından bölümlere; bir eğitimin metni için bir kez kurulur. */
function adDizini(kaynaklar: Kaynak[]) {
  const eski = adlar.get(kaynaklar);
  if (eski) return eski;
  const m = new Map<string, Kaynak[]>();
  const ekle = (ad: string, k: Kaynak) => {
    const a = sozcukler(ad).join(" ");
    const l = m.get(a) ?? [];
    if (a && !l.some((x) => x.dersId === k.dersId)) m.set(a, [...l, k]);
  };
  // Terim başlığı "Türkçe (İngilizce)" biçimindedir; tanım, ders girişinden önce gelir.
  for (const k of kaynaklar) {
    const i = k.baslik.indexOf(" (");
    if (i < 0 || !k.baslik.endsWith(")")) continue;
    ekle(k.baslik.slice(0, i), k);
    ekle(k.baslik.slice(i + 2, -1), k);
  }
  for (const k of kaynaklar) if (k.dersBasligi) ekle(k.dersBasligi, k);
  adlar.set(kaynaklar, m);
  return m;
}
/** Soru bir terimin ya da dersin tam adıysa onun bölümleri; değilse boş. */
export const adBolumleri = (kaynaklar: Kaynak[], soru: string): Kaynak[] =>
  adDizini(kaynaklar).get(sozcukler(soru).join(" ")) ?? [];

/** Türkçe ekler sözcüğün sonuna geldiği için uzun sözcüğün başı karşılaştırılır. */
const kok = (x: string) => (x.length > 5 ? x.slice(0, 5) : x);

/** Tam eşleşme 1, yalnız kök eşleşmesi 0,4: "constructor" araması "const" ile karışmaz. */
function eslesme(metin: string) {
  const tam = new Set(sozcukler(metin));
  const kokler = new Set([...tam].map(kok));
  return (x: string) => (tam.has(x) ? 1 : kokler.has(kok(x)) ? 0.4 : 0);
}

/** Soruya en uygun parçalar. Yeterli eşleşme yoksa boş döner: "Bu konu derslerde yok" denmelidir. */
export function kaynakSec(
  kaynaklar: Kaynak[],
  soru: string,
  enCok = 3,
  /** Ders zaten belliyse eşik aranmaz; o dersin en yakın bölümleri verilir. */
  dersBelli = false,
): Kaynak[] {
  const aranan = [...new Set(sozcukler(soru))];
  if (!aranan.length) return [];
  const belge = kaynaklar.map((k) => ({
    k,
    ders: eslesme(k.dersBasligi ?? ""),
    baslik: eslesme(k.baslik),
    metin: eslesme(k.metin),
  }));
  // Az geçen sözcük konuyu daha iyi belirler.
  const agirlik = new Map(
    aranan.map((x) => {
      const n = belge.filter((b) => b.baslik(x) || b.metin(x)).length;
      return [x, n ? Math.log(1 + belge.length / n) : 0] as const;
    }),
  );
  const bulunan = aranan.filter((x) => agirlik.get(x));
  if (!dersBelli && bulunan.length * 2 < aranan.length) return [];
  return belge
    .map((b) => ({
      k: b.k,
      vuran: aranan.filter((x) => b.baslik(x) || b.metin(x)).length,
      // Sorunun bir sözcüğü derslerde hiç yoksa yalnız kök benzerliği yetmez ("dolanıklık" / "dolan").
      saglam:
        bulunan.length === aranan.length ||
        aranan.some((x) => b.baslik(x) === 1 || b.metin(x) === 1),
      puan: aranan.reduce(
        (t, x) =>
          t +
          (agirlik.get(x) ?? 0) *
            (Math.max(3 * b.baslik(x), b.metin(x)) + 1.5 * b.ders(x)),
        0,
      ),
    }))
    .filter((x) =>
      dersBelli ? x.vuran > 0 : x.saglam && x.vuran * 2 >= aranan.length,
    )
    .sort((a, b) => b.puan - a.puan)
    .slice(0, enCok)
    .map((x) => x.k);
}

/** Öğrencinin kendi tanımladığı fonksiyonun önünde bulunan sözcükler; böyle bir ad derslerde aranmaz. */
const TANIM =
  /^(def|class|function|const|let|var|void|int|double|float|char|bool|string|auto|long|struct|table|from|into|update|join|if|for|while|switch|catch|return)$/i;

/**
 * Soruda geçen ama o eğitimin hiçbir dersinde bulunmayan komut, fonksiyon ve özellik adları. Model var olmayan bir
 * adı gerçekmiş gibi anlatabildiği için bu denetimi uygulama yapar. Bulunmayan ad yanlış demek değildir; yalnız
 * derslerle doğrulanamamıştır ve öğrenciye böyle söylenir.
 */
export function dogrulanamayanAdlar(
  kaynaklar: Kaynak[],
  soru: string,
  kod = "",
): string[] {
  if (!kaynaklar.length) return [];
  const aday = new Set<string>();
  // ad(…), nesne.ad, alt_cizgili, ikiKelime ve üç parçalı-kisa-cizgili adlar kod sayılır.
  for (const m of soru.matchAll(
    /([\p{L}]+\s+)?([A-Za-z_][\w$]*(?:(?:\.|::)[A-Za-z_][\w$]*)*)(\s?\()?/gu,
  )) {
    const ad = m[2] ?? "";
    const son = ad.split(/\.|::/).at(-1) ?? "";
    if (son.length < 4 || TANIM.test((m[1] ?? "").trim())) continue;
    if (/\.(c|h|cpp|py|js|ts|html|css|txt|csv|json|md|asm|sql)$/i.test(ad))
      continue;
    if (
      (m[3] && !m[3].startsWith(" ")) ||
      /^[a-z]+(\.[a-z]+)*\.[a-z]+[A-Z_]\w*$/i.test(ad) ||
      /[a-zA-Z]_[a-zA-Z]/.test(son) ||
      /^[a-z]+[A-Z]/.test(son)
    )
      aday.add(son);
  }
  // Kısa çizgili özellik adı yalnız HTML ve CSS'tedir; "non-fast-forward" gibi hata sözleri ad sayılmaz.
  if (/^(web|html|css)\./.test(kaynaklar[0]?.dersId ?? ""))
    for (const m of soru.matchAll(/(?<![\w-])[a-z]+(?:-[a-z]+){2,}(?![\w-])/g))
      aday.add(m[0]);
  for (const m of soru.matchAll(/\bgit\s+([a-z]+(?:-[a-z]+)+)/g))
    if (m[1]) aday.add(m[1]);
  if (!aday.size) return [];
  const metin =
    `${kaynaklar.map((k) => `${k.baslik}\n${k.metin}`).join("\n")}\n${kod}`.toLowerCase();
  return [...aday].filter((a) => !metin.includes(a.toLowerCase())).slice(0, 3);
}

export type YanitDenetimi =
  | { gecerli: true; metin: string; kaynaklar: Kaynak[] }
  | { gecerli: false; neden: string };

/** Modelden gelecek ham yanıtı denetler; dayanağı olmayan ya da biçimi bozuk yanıt gösterilmez. */
export function yanitDenetle(
  ham: string,
  verilen: Kaynak[],
  /** Dayanaksız yanıt kabul edilir mi? Uydurma kaynak her durumda reddedilir. */
  kaynaksiz = false,
): YanitDenetimi {
  const red = (neden: string): YanitDenetimi => ({ gecerli: false, neden });
  let y: unknown;
  try {
    y = JSON.parse(ham);
  } catch {
    return red(cev("Yanıt okunamadı."));
  }
  const { metin, kaynaklar } = (y ?? {}) as Record<string, unknown>;
  if (typeof metin !== "string" || !metin.trim()) return red(cev("Yanıt boş."));
  if (metin.length > 4000) return red(cev("Yanıt çok uzun."));
  if (!Array.isArray(kaynaklar) || (!kaynaklar.length && !kaynaksiz))
    return red(cev("Yanıt hiçbir derse dayanmıyor."));
  const secilen = [...new Set(kaynaklar)].map((id) =>
    verilen.find((k) => k.kimlik === id),
  );
  if (secilen.some((k) => !k))
    return red(cev("Yanıt, verilmeyen bir kaynağı gösteriyor."));
  return {
    gecerli: true,
    metin: metin.trim(),
    kaynaklar: secilen as Kaynak[],
  };
}
