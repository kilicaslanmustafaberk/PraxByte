/** JavaScript ve web laboratuvarının dosyaları (0.9.5). Her dosya ayrı kayıttır; profille birlikte yedeklenir. */
import { kayitDeposu } from "../profile/ogrenciKaydi.ts";

export interface JsDosyasi {
  id: string;
  ad: string;
  kod: string;
  html: string;
  /** Yalnız web laboratuvarı. */
  css?: string;
  /** Web laboratuvarında index.html dışındaki sayfalar (0.9.6). */
  sayfalar?: { ad: string; html: string }[];
  girdi: string;
  /** localStorage içeriği; dosyalar birbirinin kaydını görmez. */
  yerel: Record<string, string>;
  zaman: number;
}
type Depo = Pick<Storage, "getItem" | "setItem"> &
  Partial<Pick<Storage, "removeItem">>;
export const DOSYA_EN_COK = 60;
export const METIN_EN_COK = 100_000;
export type Aile =
  "js-kayit" | "web-kayit" | "py-kayit" | "c-kayit" | "devre-kayit";
const yazi = (x: unknown): x is string =>
  typeof x === "string" && x.length <= METIN_EN_COK;

/** Dosya kimlikleri, son açılan önde. */
function kimlikler(profil: string, depo: Depo, aile: Aile): string[] | null {
  try {
    const l = JSON.parse(depo.getItem(`${aile}-${profil}`) ?? "[]");
    return Array.isArray(l) &&
      l.every((x) => typeof x === "string" && /^[\w-]{1,40}$/.test(x))
      ? l
      : null;
  } catch {
    return null;
  }
}
function oku(
  profil: string,
  id: string,
  depo: Depo,
  aile: Aile,
): JsDosyasi | null {
  try {
    const d = JSON.parse(depo.getItem(`${aile}-${profil}/${id}`) ?? "null");
    if (!d || !yazi(d.ad) || !yazi(d.kod)) return null;
    return {
      id,
      ad: d.ad.slice(0, 60),
      kod: d.kod,
      html: yazi(d.html) ? d.html : "",
      ...(yazi(d.css) ? { css: d.css } : {}),
      ...(Array.isArray(d.sayfalar) && d.sayfalar.length
        ? {
            sayfalar: d.sayfalar
              .filter(
                (s: { ad?: unknown; html?: unknown } | null) =>
                  /^[\w-]{1,50}\.html$/.test(String(s?.ad)) && yazi(s?.html),
              )
              .slice(0, 9)
              .map((s: { ad: string; html: string }) => ({
                ad: s.ad,
                html: s.html,
              })),
          }
        : {}),
      girdi: yazi(d.girdi) ? d.girdi : "",
      yerel: Object.fromEntries(
        Object.entries(d.yerel ?? {}).filter((x): x is [string, string] =>
          yazi(x[1]),
        ),
      ),
      zaman: Number.isFinite(d.zaman) ? d.zaman : 0,
    };
  } catch {
    return null;
  }
}
export const dosyalar = (
  profil: string,
  depo: Depo = kayitDeposu,
  aile: Aile = "js-kayit",
): JsDosyasi[] =>
  (kimlikler(profil, depo, aile) ?? []).flatMap(
    (id) => oku(profil, id, depo, aile) ?? [],
  );

/** Dosyayı saklar ve listenin başına alır. Yer yoksa ya da depo doluysa false. */
export function sakla(
  profil: string,
  d: JsDosyasi,
  depo: Depo = kayitDeposu,
  aile: Aile = "js-kayit",
): boolean {
  if (
    !/^[\w-]{1,40}$/.test(d.id) ||
    !yazi(d.ad) ||
    !yazi(d.kod) ||
    !yazi(d.html) ||
    !yazi(d.girdi) ||
    !yazi(d.css ?? "") ||
    d.sayfalar?.some((s) => !yazi(s.html))
  )
    return false;
  const l = kimlikler(profil, depo, aile);
  if (!l) return false;
  if (!l.includes(d.id) && l.length >= DOSYA_EN_COK) return false;
  try {
    const { id, ...govde } = d;
    // storage/kayit.rs sınırı, kopya ve JSON kaçışları dahil UTF-8 bayt sayısı.
    const metin = JSON.stringify(govde);
    const sinir = 1 << 20;
    if (
      metin.length * 3 > sinir &&
      new TextEncoder().encode(metin).length > sinir
    )
      return false;
    depo.setItem(`${aile}-${profil}/${id}`, metin);
    if (l[0] !== id)
      depo.setItem(
        `${aile}-${profil}`,
        JSON.stringify([id, ...l.filter((x) => x !== id)]),
      );
    return true;
  } catch {
    return false;
  }
}
export function sil(
  profil: string,
  id: string,
  depo: Depo = kayitDeposu,
  aile: Aile = "js-kayit",
) {
  const l = kimlikler(profil, depo, aile);
  if (!l) return;
  depo.setItem(`${aile}-${profil}`, JSON.stringify(l.filter((x) => x !== id)));
  depo.removeItem?.(`${aile}-${profil}/${id}`);
}

/** Aynı adda dosya varsa sonuna sayı ekler: "deneme", "deneme 2". */
export function bosAd(ad: string, var_: readonly string[]): string {
  const kucuk = new Set(var_.map((x) => x.toLocaleLowerCase("tr")));
  const temiz = ad.trim().slice(0, 50) || "deneme";
  if (!kucuk.has(temiz.toLocaleLowerCase("tr"))) return temiz;
  let n = 2;
  while (kucuk.has(`${temiz} ${n}`.toLocaleLowerCase("tr"))) n++;
  return `${temiz} ${n}`;
}
export const yeniKimlik = () =>
  `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
