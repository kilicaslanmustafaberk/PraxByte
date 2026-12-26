import { cev, yerel } from "../dil/index.ts";
/** Takma ad kuralları; Rust tarafıyla aynı (storage::NAME_MAX_CHARS). */
export const NAME_MAX_CHARS = 40;

export type NameCheck =
  { ok: true; name: string } | { ok: false; reason: string };

/** Baştaki ve sondaki boşlukları temizler; boş, uzun veya denetim karakterli adı reddeder. */
export function checkName(raw: string): NameCheck {
  const name = raw.trim();
  if (!name) return { ok: false, reason: cev("Takma ad boş olamaz.") };
  if ([...name].length > NAME_MAX_CHARS)
    return {
      ok: false,
      reason: cev("Takma ad en çok {0} karakter olabilir.", NAME_MAX_CHARS),
    };
  // biome-ignore lint/suspicious/noControlCharactersInRegex: denetim karakterlerini reddetmek için
  if (/[\u0000-\u001f\u007f-\u009f]/.test(name))
    return { ok: false, reason: cev("Takma ad görünmeyen karakter içeremez.") };
  return { ok: true, name };
}

const FOLD: Record<string, string> = {
  ç: "c",
  ğ: "g",
  ı: "i",
  i: "i",
  ö: "o",
  ş: "s",
  ü: "u",
};

/** Karşılaştırma anahtarı: Türkçe küçük harf, aksansız, boşluk ve noktalama yok sayılır. */
export function nameKey(name: string): string {
  return [...name.normalize("NFC").toLocaleLowerCase("tr")]
    .map((c) => FOLD[c] ?? c)
    .join("")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
}

/** Aynı veya benzer (yalnız büyük/küçük harf, Türkçe harf veya boşluk farkı) adlar. */
export function similarNames(
  name: string,
  existing: readonly string[],
): string[] {
  const key = nameKey(name);
  if (!key) return [];
  return existing.filter((e) => nameKey(e) === key);
}

/** "3 dakika önce" biçiminde kısa son kullanım bilgisi. */
export function lastUsedText(iso: string, now: Date = new Date()): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "Bilinmiyor";
  const min = Math.max(0, Math.round((now.getTime() - t) / 60000));
  if (min < 1) return cev("Az önce");
  if (min < 60) return cev("{0} dakika önce", min);
  const h = Math.round(min / 60);
  if (h < 24) return cev("{0} saat önce", h);
  const d = Math.round(h / 24);
  if (d < 30) return cev("{0} gün önce", d);
  return new Date(t).toLocaleDateString(yerel());
}
