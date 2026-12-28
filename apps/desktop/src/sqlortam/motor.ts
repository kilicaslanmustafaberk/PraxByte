import { IN_TAURI } from "../app/platform.ts";

/**
 * SQL motoru arayüzü (0.9.5). Ekran yalnız bu sözleşmeyi bilir. Bugünkü tek motor, uygulamayla gelen
 * bellekteki SQLite'tır; SQL Server ya da MySQL bağlantısı aynı sözleşmeyle eklenir.
 */
export interface Hucre {
  tur: "bos" | "tam" | "ondalik" | "metin" | "ikili";
  deger: string;
}
export interface Sonuc {
  sutunlar: string[];
  satirlar: Hucre[][];
  toplam: number;
}
export interface Ifade {
  satir: number;
  metin: string;
  sonuc: Sonuc | null;
  etkilenen: number | null;
}
export interface SqlHatasi {
  kod: "sql" | "iptal" | "sure" | "bellek" | "yasak" | "sinir" | "oturum";
  ileti: string;
  satir: number | null;
  sutun: number | null;
}
export interface TabloBilgisi {
  ad: string;
  gorunum: boolean;
  satir: number | null;
  sutunlar: {
    ad: string;
    tur: string;
    bosOlabilir: boolean;
    birincil: boolean;
    hedef: [string, string] | null;
  }[];
}
export interface Calisma {
  ifadeler: Ifade[];
  hata: SqlHatasi | null;
  sureMs: number;
  islemAcik: boolean;
  tablolar: TabloBilgisi[];
}
export interface Degerlendirme {
  dogru: boolean;
  neden:
    | "sonucYok"
    | "sutunSayisi"
    | "sutunSirasi"
    | "satirSayisi"
    | "deger"
    | "sira"
    | "baskaVeri"
    | "hata"
    | null;
  hata: SqlHatasi | null;
  beklenen: Sonuc | null;
  gelen: Sonuc | null;
  adlarFarkli: boolean;
}
export interface DegerlendirmeIstegi {
  kurulum: string;
  degisiklikler: string[];
  cevap: string;
  ogrenci: string;
  kontrol: string | null;
  sirali: boolean;
}
export interface SqlMotoru {
  ad: string;
  /** `kayittan`: kurulum, daha önce alınmış dökümdür. */
  ac(
    kurulum: string,
    kayittan?: boolean,
  ): Promise<{ oturum: number; surum: string; tablolar: TabloBilgisi[] }>;
  /** `dokum` istenirse sonuçla birlikte veritabanını yeniden kuran SQL metni gelir. */
  calistir(
    oturum: number,
    betik: string,
    dokum?: boolean,
  ): Promise<
    Calisma & { dokum?: string | null | undefined; dokumHatasi?: boolean }
  >;
  iptal(): Promise<void>;
  kapat(oturum: number): Promise<void>;
  degerlendir(i: DegerlendirmeIstegi): Promise<Degerlendirme>;
}

async function cagir<T>(komut: string, a: Record<string, unknown> = {}) {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(komut, a);
}

const sqlite: SqlMotoru = {
  ad: "SQLite",
  ac: (kurulum, kayittan = false) => cagir("sql_ac", { kurulum, kayittan }),
  calistir: (oturum, betik, dokum = false) =>
    cagir("sql_calistir", { oturum, betik, dokum }),
  iptal: () => cagir("sql_iptal"),
  kapat: (oturum) => cagir("sql_kapat", { oturum }),
  degerlendir: (i) => cagir("sql_degerlendir", { ...i }),
};

export interface YerelMotor {
  kimlik: "sqlite" | "sqlserver" | "mysql";
  /** Uygulamayla gelen motor her zaman vardır; ötekiler yalnız bilgisayarda kuruluysa bulunur. */
  bulundu: boolean;
  surum: string | null;
}
/** Kurulu motorları yalnız dosya adından tanır; hiçbir sunucuya bağlanmaz ve program başlatmaz. */
export const yerelMotorlar = async (): Promise<YerelMotor[] | null> =>
  IN_TAURI ? cagir<YerelMotor[]>("sql_motorlar").catch(() => null) : null;

/** Tarayıcı önizlemesinde motor yoktur. */
export const SQL_MOTORU: SqlMotoru | null = IN_TAURI ? sqlite : null;

export const hataMi = (e: unknown): e is SqlHatasi =>
  typeof (e as SqlHatasi | null)?.kod === "string" &&
  typeof (e as SqlHatasi).ileti === "string";
