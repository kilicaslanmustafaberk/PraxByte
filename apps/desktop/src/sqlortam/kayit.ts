/** SQLite çalışma ortamının öğrenci kaydı (0.9.5): görev durumu, geçmiş, saklanan sorgular ve taslaklar. */
import { kayitDeposu } from "../profile/ogrenciKaydi.ts";

export interface GorevKaydi {
  deneme: number;
  /** İlk doğru çözüm, ms; çözülmediyse null. */
  cozuldu: number | null;
  /** İlk denemede ve çözüme bakmadan doğru. */
  ilk: boolean;
  /** Çözüm, görev çözülmeden önce açıldı. */
  cozumGoruldu: boolean;
}
export interface GecmisKaydi {
  vt: string;
  sql: string;
  zaman: number;
  tamam: boolean;
}
export interface SakliSorgu {
  id: string;
  ad: string;
  vt: string;
  sql: string;
  zaman: number;
}
export interface SqlKaydi {
  gorev: Record<string, GorevKaydi>;
  gecmis: GecmisKaydi[];
  sakli: SakliSorgu[];
  /** Son yazılan metin: veritabanı ya da görev kimliğine göre. */
  taslak: Record<string, string>;
}
type Depo = Pick<Storage, "getItem" | "setItem">;

export const BOS: SqlKaydi = { gorev: {}, gecmis: [], sakli: [], taslak: {} };
export const GECMIS_EN_COK = 40;
export const SAKLI_EN_COK = 100;
const METIN_EN_COK = 32 * 1024;
const TASLAK_EN_COK = 80;

const anahtar = (profil: string) => `sql-kayit-${profil}`;
const sayi = (x: unknown): x is number =>
  typeof x === "number" && Number.isFinite(x) && x >= 0;
const metin = (x: unknown): x is string =>
  typeof x === "string" && x.length <= METIN_EN_COK;
const liste = <T>(v: unknown, uygun: (x: T) => boolean): T[] =>
  Array.isArray(v) ? v.filter((x) => !!x && uygun(x)) : [];
const nesne = (v: unknown) =>
  Object.entries(v && typeof v === "object" ? v : {});

export function oku(profil: string, depo: Depo = kayitDeposu): SqlKaydi {
  try {
    const v = JSON.parse(depo.getItem(anahtar(profil)) ?? "null");
    if (!v || typeof v !== "object") return BOS;
    return {
      gorev: Object.fromEntries(
        nesne(v.gorev).filter(
          (x): x is [string, GorevKaydi] =>
            sayi(x[1]?.deneme) &&
            (x[1].cozuldu === null || sayi(x[1].cozuldu)) &&
            typeof x[1].ilk === "boolean" &&
            typeof x[1].cozumGoruldu === "boolean",
        ),
      ),
      gecmis: liste<GecmisKaydi>(
        v.gecmis,
        (x) =>
          metin(x.vt) &&
          metin(x.sql) &&
          sayi(x.zaman) &&
          typeof x.tamam === "boolean",
      ),
      sakli: liste<SakliSorgu>(
        v.sakli,
        (x) =>
          metin(x.id) &&
          metin(x.ad) &&
          metin(x.vt) &&
          metin(x.sql) &&
          sayi(x.zaman),
      ),
      taslak: Object.fromEntries(
        nesne(v.taslak).filter((x): x is [string, string] => metin(x[1])),
      ),
    };
  } catch {
    return BOS;
  }
}
export function yaz(
  profil: string,
  k: SqlKaydi,
  depo: Depo = kayitDeposu,
): boolean {
  try {
    depo.setItem(anahtar(profil), JSON.stringify(k));
    return true;
  } catch {
    return false;
  }
}

/** Öğrencinin kendi veritabanı: yeniden kuran SQL metni. Profille yedeklenir. */
export const vtYeri = (profil: string) => `${anahtar(profil)}/vt`;
/** Son sıfırlamadan önceki hâli. */
export const vtOncekiYeri = (profil: string) => `${anahtar(profil)}/vt-onceki`;
export function vtOku(yer: string, depo: Depo = kayitDeposu): string {
  try {
    const v = JSON.parse(depo.getItem(yer) ?? '""');
    return typeof v === "string" ? v : "";
  } catch {
    return "";
  }
}
/** Profil dosyası yalnız JSON gövde kabul eder; SQL metni bu yüzden JSON dizgisi olarak yazılır. */
export function vtYaz(
  yer: string,
  sql: string,
  depo: Depo = kayitDeposu,
): boolean {
  try {
    depo.setItem(yer, JSON.stringify(sql));
    return true;
  } catch {
    return false;
  }
}

/** Art arda aynı sorgu geçmişte tek kayıttır. */
export function gecmiseEkle(k: SqlKaydi, g: GecmisKaydi): SqlKaydi {
  if (!g.sql.trim() || g.sql.length > METIN_EN_COK) return k;
  const l = k.gecmis.filter((x) => x.vt !== g.vt || x.sql !== g.sql);
  return { ...k, gecmis: [g, ...l].slice(0, GECMIS_EN_COK) };
}

export function denemeIsle(
  k: SqlKaydi,
  gorev: string,
  dogru: boolean,
  simdi: number,
): SqlKaydi {
  const e = k.gorev[gorev];
  return {
    ...k,
    gorev: {
      ...k.gorev,
      [gorev]: {
        deneme: (e?.deneme ?? 0) + 1,
        cozuldu: e?.cozuldu ?? (dogru ? simdi : null),
        ilk: e ? e.ilk || (dogru && !e.deneme && !e.cozumGoruldu) : dogru,
        cozumGoruldu: e?.cozumGoruldu ?? false,
      },
    },
  };
}
export function cozumAcildi(k: SqlKaydi, gorev: string): SqlKaydi {
  const e = k.gorev[gorev];
  if (e?.cozuldu || e?.cozumGoruldu) return k;
  return {
    ...k,
    gorev: {
      ...k.gorev,
      [gorev]: {
        deneme: e?.deneme ?? 0,
        cozuldu: null,
        ilk: false,
        cozumGoruldu: true,
      },
    },
  };
}
export function taslakYaz(k: SqlKaydi, yer: string, sql: string): SqlKaydi {
  if (sql.length > METIN_EN_COK || k.taslak[yer] === sql) return k;
  // En son yazılan sona gelir; sınır aşılırsa en eskisi düşer.
  const l = nesne(k.taslak).filter(([y]) => y !== yer) as [string, string][];
  return {
    ...k,
    taslak: Object.fromEntries([...l, [yer, sql]].slice(-TASLAK_EN_COK)),
  };
}
