/**
 * Güncelleme tercihi, geçmişi ve yarım kalan kurulumun anlaşılması (0137). Prototiptir; hiçbir ekrana ve ağa bağlı
 * değildir. Kayıt okunamazsa varsayılan tercihle sürer: güncelleme kaydı uygulamanın açılışını engellemez.
 */
import { type Durum, type Kanal, surumKarsilastir } from "./akis.ts";

export type Kip = "elle" | "otomatik";
export type Sonuc = "kuruldu" | "kurulamadi" | "vazgecildi";
export interface Olay {
  surum: string;
  zaman: number;
  sonuc: Sonuc;
}
export interface Takip {
  kip: Kip;
  kanal: Kanal;
  /** Son otomatik denetimin zamanı; başarısız denetim de sayılır ki çevrimdışıyken yinelenmesin. */
  sonDenetim: number;
  /** Kurulum başlatıldı, sonucu bilinmiyor. Bir sonraki açılışta sürüme bakılarak kapanır. */
  bekleyen: { surum: string; onceki: string; zaman: number } | null;
  gecmis: Olay[];
}

export const GUN = 86_400_000;
const GECMIS_SINIRI = 20;

/** İzin istenmeden ağa çıkılmaz: varsayılan elle denetim ve kararlı sürümdür. */
export const varsayilan = (): Takip => ({
  kip: "elle",
  kanal: "kararli",
  sonDenetim: 0,
  bekleyen: null,
  gecmis: [],
});

const zamanMi = (x: unknown): x is number =>
  typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
const surumMu = (x: unknown): x is string =>
  typeof x === "string" && x.length <= 60 && surumKarsilastir(x, x) === 0;

/** Bozuk alan tek başına atılır; geri kalan tercih ve geçmiş korunur. */
export function takipCoz(metin: string | null): Takip {
  const t = varsayilan();
  let j: Record<string, unknown> | null;
  try {
    j = JSON.parse(metin ?? "null");
  } catch {
    return t;
  }
  if (!j || typeof j !== "object") return t;
  if (j.kip === "otomatik") t.kip = "otomatik";
  if (j.kanal === "beta") t.kanal = "beta";
  if (zamanMi(j.sonDenetim)) t.sonDenetim = j.sonDenetim;
  const b = j.bekleyen as Takip["bekleyen"];
  if (b && surumMu(b.surum) && surumMu(b.onceki) && zamanMi(b.zaman))
    t.bekleyen = { surum: b.surum, onceki: b.onceki, zaman: b.zaman };
  if (Array.isArray(j.gecmis))
    t.gecmis = (j.gecmis as (Olay | null)[])
      .filter(
        (o): o is Olay =>
          !!o &&
          surumMu(o.surum) &&
          zamanMi(o.zaman) &&
          ["kuruldu", "kurulamadi", "vazgecildi"].includes(o.sonuc),
      )
      .slice(0, GECMIS_SINIRI)
      .map(({ surum, zaman, sonuc }) => ({ surum, zaman, sonuc }));
  return t;
}

export const olayEkle = (t: Takip, olay: Olay): Takip => ({
  ...t,
  gecmis: [olay, ...t.gecmis].slice(0, GECMIS_SINIRI),
});

/** Otomatik denetim günde en çok bir kezdir. Bilgisayarın saati geri alındıysa eski kayıt bekletmez. */
export const denetimZamani = (t: Takip, simdi: number): boolean =>
  t.kip === "otomatik" && (t.sonDenetim > simdi || simdi - t.sonDenetim >= GUN);

/** Otomatik denetim yalnız yeni sürümü söyler; internetin olmaması ya da bozuk bilgi öğrenciyi rahatsız etmez. */
export const gosterilir = (d: Durum, elle: boolean): boolean =>
  elle || d.ad === "yeni";

/** Kurulum dosyası çalıştırılmadan hemen önce yazılır; yazılamazsa kurulum başlatılmaz. */
export const kurulumBasliyor = (
  t: Takip,
  surum: string,
  onceki: string,
  zaman: number,
): Takip => ({ ...t, bekleyen: { surum, onceki, zaman } });

/**
 * Açılışta çağrılır. Beklenen sürüm (ya da daha yenisi) çalışıyorsa kurulmuştur; eski sürüm açıldıysa kurulum yarıda
 * kalmıştır. İki durumda da bekleyen kayıt silinir: başarısız kurulum kendiliğinden yinelenmez.
 */
export function acilista(
  t: Takip,
  yuklu: string,
  zaman: number,
): { takip: Takip; sonuc: Sonuc | null } {
  if (!t.bekleyen) return { takip: t, sonuc: null };
  const fark = surumKarsilastir(yuklu, t.bekleyen.surum);
  const sonuc = fark !== null && fark >= 0 ? "kuruldu" : "kurulamadi";
  const { surum } = t.bekleyen;
  return {
    takip: olayEkle({ ...t, bekleyen: null }, { surum, zaman, sonuc }),
    sonuc,
  };
}
