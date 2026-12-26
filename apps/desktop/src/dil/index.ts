import type { K } from "../lessons/etkilesim/konuYap.ts";
import type { DersCevirisi } from "./dersCeviri.ts";
import { type Metinler, tr } from "./tr.ts";

/**
 * Etkin arayüz dili. Varsayılan Türkçedir. İngilizce, içerik çevirisi tamamlanana kadar yalnız
 * geliştirme sunucusunda açılır; yayın paketine sözlük de ayardaki seçenek de girmez.
 */
let etkin: { kod: "tr" | "en"; metin: Metinler } = { kod: "tr", metin: tr };

export const metinler = () => etkin.metin;
export const dil = () => etkin.kod;

/** Ekran metinlerinin İngilizcesi (0.9.5); Türkçede boştur ve metin olduğu gibi döner. */
let arayuz: Record<string, string> | null = null;

/** Ekrandaki Türkçe metnin etkin dildeki karşılığı. `{0}`, `{1}` yerlerine değerler yazılır. */
export function cev(metin: string, ...deger: unknown[]): string {
  const m = arayuz?.[metin] ?? metin;
  return deger.length
    ? m.replace(/\{(\d)\}/g, (_, i) => String(deger[Number(i)] ?? ""))
    : m;
}

let adlar: Record<string, string> | null = null;

/** Veriden gelen ad (düzey, örnek, proje) için karşılık; bilinmeyen ad olduğu gibi döner. */
export const cevAd = (ad: string): string => adlar?.[ad] ?? ad;

/** Tarih ve sayı biçiminin dili. */
export const yerel = () => (etkin.kod === "en" ? "en-GB" : "tr-TR");

/** Kod, kimlik ve kaynak taşıyan alanlara dokunmadan görünen adları yerinde çevirir. */
function adlariCevir(o: unknown) {
  if (!o || typeof o !== "object") return;
  const n = o as Record<string, unknown>;
  for (const [k, v] of Object.entries(n)) {
    if (/^(id|kaynak|kod|dosya|betik|girdi|cikti|level)$/.test(k)) continue;
    if (typeof v === "string") {
      if (adlar?.[v]) n[k] = adlar[v];
    } else adlariCevir(v);
  }
}

/** Yalnız dil denemesinde dolar; Türkçede ders içeriğine dokunulmaz. */
let dersler: Record<string, DersCevirisi> = {};
export const dersCevirisi = (id: string): DersCevirisi | undefined =>
  dersler[id];

/** Alıştırmaları da çevrilmiş eğitimler; diğerlerinde ders ekranı alıştırmaların Türkçe olduğunu söyler. */
export const alistirmasiCevrili = (egitim: string) =>
  etkin.kod === "en" && (egitim === "web" || egitim === "javascript");

export async function dilDene() {
  dersler = (await import("./dersler-en.ts")).DERSLER_EN;
  arayuz = (await import("./arayuz-en.ts")).ARAYUZ_EN;
  const { KATALOG_EN } = await import("./katalog-en.ts");
  const { CATALOG } = await import("../lessons/catalog.ts");
  const { ureteciCevir } = await import("./alistirmaCeviri.ts");
  const alistirma: Record<string, Record<string, string>> = {
    web: (await import("./alistirma-en-web.ts")).ALISTIRMA_EN_WEB,
    javascript: (await import("./alistirma-en-js.ts")).ALISTIRMA_EN_JS,
  };
  // Kimlikler aynı kalır; görünen ad, özet ve (varsa) alıştırma metinleri değişir.
  for (const m of CATALOG) {
    m.title = KATALOG_EN[m.title] ?? m.title;
    m.summary = KATALOG_EN[m.summary] ?? m.summary;
    m.module.title = KATALOG_EN[m.module.title] ?? m.module.title;
    const s = alistirma[m.course.id];
    if (!s) continue;
    const yukle = m.load;
    let ceviri: ReturnType<typeof yukle> | undefined;
    m.load = () => {
      ceviri ??= yukle().then((d) => ({
        ...d,
        exercises: d.exercises.map((g) => ureteciCevir(g, s)),
      }));
      ceviri.catch(() => {
        ceviri = undefined;
      });
      return ceviri;
    };
  }
  const { konuMetni, konuyuCevir } = await import(
    "../lessons/etkilesim/ceviri.ts"
  );
  const { KONU_EN_JS } = await import("./konu-en-js.ts");
  const { JS_KONU_KIMLIKLERI, KONULAR } = await import(
    "../lessons/etkilesim/konular.ts"
  );
  for (const id of JS_KONU_KIMLIKLERI)
    KONULAR[id] = konuyuCevir(KONULAR[id] as K, (s) =>
      konuMetni(s, KONU_EN_JS),
    );
  const { KARSILASTIRMA_EN } = await import("./karsilastirma-en.ts");
  const { KARSILASTIRMALAR } = await import("../lessons/karsilastirmalar.ts");
  adlar = KARSILASTIRMA_EN;
  adlariCevir(KARSILASTIRMALAR);
  adlar = (await import("./adlar-en.ts")).ADLAR_EN;
  for (const m of CATALOG) m.course.title = cevAd(m.course.title);
  for (const o of await Promise.all([
    import("../lab/ornekler.ts").then((m) => [m.ORNEKLER, m.ORNEK_KONULARI]),
    import("../cpplab/bicim.ts").then((m) => [m.ORNEK_GRUPLARI, m.ORNEK_BILGI]),
    import("../projects/catalog.ts").then((m) => m.PROJECTS),
    import("../sqlgorsel/veritabanlari.ts").then((m) => m.VERITABANLARI),
    import("../lessons/kapaklar/index.ts").then((m) => m.KAPAKLAR),
  ]))
    adlariCevir(o);
  etkin = { kod: "en", metin: (await import("./en.ts")).en };
}

const ANAHTAR = "praxbyte.dil";

/** Uygulama modülleri yüklenmeden önce çağrılır: bazı metinler modül yüklenirken okunur. */
export async function dilYukle() {
  if (import.meta.env.DEV && localStorage.getItem(ANAHTAR) === "en")
    await dilDene();
}

/** Geliştirme ortamında dili değiştirir ve sayfayı yeniler. Profil verisine dokunmaz. */
export function dilSec(kod: "tr" | "en") {
  localStorage.setItem(ANAHTAR, kod);
  location.reload();
}
