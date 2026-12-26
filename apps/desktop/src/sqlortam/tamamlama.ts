/**
 * SQL çalışma ortamının tamamlama önerileri (0.9.5): açık veritabanının tablo ve sütun adları.
 * Sorgu tam olarak çözümlenmez; FROM, JOIN, UPDATE ve INTO sonrasındaki tablo adı ile takma adı okunur.
 */
import type { CompletionEntry } from "../editor/completion";
import type { TabloBilgisi } from "./motor";

const AD = "[\\p{L}_][\\p{L}\\p{N}_]*";
/** Takma ad sanılmaması gereken sözcükler. */
const ANAHTAR =
  "(?:as|from|on|where|join|inner|left|right|full|cross|outer|natural|group|order|having|limit|union|except|intersect|set|values|select|using|default|window|offset)\\b";

const kucuk = (s: string) => s.toLowerCase();

/** Metin ve yorumların içi boşlukla değiştirilir; uzunluk korunduğu için konumlar kaymaz. */
const temizle = (sql: string) =>
  sql.replace(
    /'(?:[^']|'')*'?|--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/g,
    (m, yer: number) =>
      // İmleç açık bir metnin ya da yorumun içindeyse öneri verilmesin diye son karakter işaretlenir.
      yer + m.length === sql.length && !/^'(?:[^']|'')*'$|\*\/$/.test(m)
        ? `${" ".repeat(m.length - 1)}\u0000`
        : " ".repeat(m.length),
  );

/** İmlecin bulunduğu deyimde geçen tablolar: takma ad ya da ad (küçük harf) → tablo. */
export function sorgudakiTablolar(
  sql: string,
  tablolar: readonly TabloBilgisi[],
): Map<string, TabloBilgisi> {
  const adla = new Map(tablolar.map((t) => [kucuk(t.ad), t]));
  const sonuc = new Map<string, TabloBilgisi>();
  const desen = new RegExp(
    `(?:\\b(?:from|join|update|into)\\s+|,\\s*)(${AD})(?:\\s+(?:as\\s+)?(?!${ANAHTAR})(${AD}))?`,
    "giu",
  );
  for (const m of sql.matchAll(desen)) {
    const t = adla.get(kucuk(m[1] ?? ""));
    if (!t) continue;
    sonuc.set(kucuk(m[2] ?? m[1] ?? ""), t);
  }
  return sonuc;
}

export interface SqlOnerileri {
  /** Değiştirilecek metnin başladığı konum. */
  bas: number;
  oneriler: CompletionEntry[];
}

/** İmleç konumuna uygun tablo ve sütunlar; uygun öneri yoksa null. */
export function sqlOner(
  metin: string,
  konum: number,
  tablolar: readonly TabloBilgisi[],
): SqlOnerileri | null {
  const once = temizle(metin.slice(0, konum));
  if (once.endsWith("\u0000")) return null;
  const m = new RegExp(`(?:(${AD})\\.)?((?:${AD})?)$`, "u").exec(once);
  const sahip = m?.[1];
  const parca = m?.[2] ?? "";
  if (!sahip && !parca) return null;
  const bas = konum - parca.length;
  // Yalnız imlecin içinde bulunduğu deyim: FROM çoğu kez imleçten sonra yazılıdır.
  const temiz = once + temizle(metin.slice(konum));
  const ilk = once.lastIndexOf(";") + 1;
  const son = temiz.indexOf(";", konum);
  const kullanilan = sorgudakiTablolar(
    temiz.slice(ilk, son < 0 ? undefined : son),
    tablolar,
  );
  const sutunlar = (t: TabloBilgisi): CompletionEntry[] =>
    t.sutunlar.map((s) => ({
      label: s.ad,
      kind: "column",
      detail: s.tur ? `${t.ad} · ${s.tur}` : t.ad,
    }));
  if (sahip) {
    const t =
      kullanilan.get(kucuk(sahip)) ??
      tablolar.find((x) => kucuk(x.ad) === kucuk(sahip));
    return t ? { bas, oneriler: sutunlar(t) } : null;
  }
  const tabloOnerileri = tablolar.map(
    (t): CompletionEntry => ({ label: t.ad, kind: "table" }),
  );
  // FROM ve JOIN sonrasında yalnız tablo adı yazılabilir.
  if (/\b(?:from|join|update|into)\s+$/i.test(once.slice(0, bas)))
    return { bas, oneriler: tabloOnerileri };
  const gorulen = new Set<string>();
  const kaynak = kullanilan.size ? [...new Set(kullanilan.values())] : tablolar;
  const tek = kaynak.flatMap(sutunlar).filter((s) => {
    if (gorulen.has(s.label)) return false;
    gorulen.add(s.label);
    return true;
  });
  return { bas, oneriler: [...tek, ...tabloOnerileri] };
}
