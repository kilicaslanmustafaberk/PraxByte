/**
 * Yerel yapay zekâ modelinin uygulamadaki durumu (0.9.6). Model, öğrenci "Aç" düğmesine basmadan yüklenmez.
 * Süreç, dosya denetimi ve ağ Rust tarafındadır; burada yalnız komutlar çağrılır ve durum izlenir.
 */
import { useEffect, useSyncExternalStore } from "react";
import { IN_TAURI } from "../app/platform.ts";
import {
  type ModelIstegi,
  type Saglayici,
  saglayici,
  saglayiciKaydet,
} from "./saglayici.ts";
import { jetonSiniri, mesajlariKur, sozlesmeyeCevir } from "./yerelModel.ts";

export interface YzHata {
  kod: string;
  ileti: string;
}
export interface YzDurum {
  durum: "kapali" | "yukleniyor" | "hazir" | "hata";
  model: string | null;
  hata: YzHata | null;
  motor: boolean;
  modeller: YzModel[];
  klasor: string;
  yuklemeMs: number | null;
  islemci: boolean;
  indirme: YzIndirme | null;
}
export interface YzModel {
  kimlik: string;
  ad: string;
  boyut: number;
  var: boolean;
  /** Yarım kalmış indirmenin boyutu. */
  yarim: number;
  ramMb: number;
  vramMb: number;
  /** Bellek değerleri ölçüldü mü, yoksa tahmin mi? */
  olculdu: boolean;
}
export interface YzIndirme {
  kimlik: string;
  durum: "iniyor" | "denetleniyor" | "durdu" | "hata" | "bitti";
  toplam: number;
  inen: number;
  hata: YzHata | null;
}
export interface YzDonanim {
  ram: number;
  kart: string | null;
  vram: number | null;
  bosDisk: number | null;
}

const komut = async <T>(ad: string, a?: Record<string, unknown>) =>
  (await import("@tauri-apps/api/core")).invoke<T>(ad, a);

let durum: YzDurum | null = null;
const dinleyen = new Set<() => void>();
const ayni = (a: YzDurum | null, b: YzDurum | null) =>
  JSON.stringify(a) === JSON.stringify(b);

/** Kesilen yanıtın ve sürenin panelde gösterilmesi için son yanıtın ölçüsü. */
export let sonYanit: { son: string; toplamMs: number } | null = null;
/** Saatten başlar: sayfa yenilenince eski “durdur” numarası yeni soruyu durdurmaz. */
let sayac = Date.now();
/** Süren istek; durdurulan istek kapanmadan gelen yeni soru motorda “meşgul” yanıtı alırdı. */
let suren: Promise<unknown> = Promise.resolve();

const yerelSaglayici = (kimlik: string, ad: string): Saglayici => ({
  kimlik,
  ad,
  yerel: true,
  sinama: false,
  durum: async () => {
    const d = await yzYenile();
    return d?.durum === "hazir"
      ? "hazir"
      : d?.durum === "yukleniyor"
        ? "yukleniyor"
        : "yok";
  },
  yanitla: async (i: ModelIstegi, iptal, parca) => {
    const no = ++sayac;
    const { listen } = await import("@tauri-apps/api/event");
    const birak = await listen<{ no: number; metin: string }>(
      "pb-yapay-zeka",
      ({ payload }) => {
        if (payload.no !== no) return;
        const s = sozlesmeyeCevir(payload.metin, i.kaynaklar, false);
        if (s) parca?.(s);
      },
    );
    const durdur = () => void komut("yz_durdur", { no }).catch(() => {});
    iptal.addEventListener("abort", durdur);
    try {
      await suren;
      if (iptal.aborted) return "";
      const is = komut<{ metin: string; son: string; toplamMs: number }>(
        "yz_sor",
        { no, mesajlar: mesajlariKur(i), enCok: jetonSiniri(i.uzunluk) },
      );
      suren = is.catch(() => {});
      const y = await is;
      sonYanit = { son: y.son, toplamMs: y.toplamMs };
      return sozlesmeyeCevir(y.metin, i.kaynaklar, true) ?? "";
    } finally {
      iptal.removeEventListener("abort", durdur);
      birak();
    }
  },
});

function yaz(d: YzDurum | null) {
  if (ayni(d, durum)) return;
  durum = d;
  const acik =
    d?.durum === "hazir"
      ? d.modeller.find((m) => m.kimlik === d.model)
      : undefined;
  if (acik && saglayici()?.kimlik !== acik.kimlik)
    saglayiciKaydet(yerelSaglayici(acik.kimlik, acik.ad));
  if (!acik && saglayici() && !saglayici()?.sinama) saglayiciKaydet(null);
  for (const f of dinleyen) f();
}

/** Durumu Rust'tan okur. Tarayıcı önizlemesinde yapay zekâ yoktur. */
export async function yzYenile(): Promise<YzDurum | null> {
  if (!IN_TAURI) return null;
  try {
    yaz(await komut<YzDurum>("yz_durum"));
  } catch {
    yaz(null);
  }
  return durum;
}

/** Modeli yükler; bitene kadar durum yarım saniyede bir yenilenir. Hata `durum.hata` içinde görünür. */
export async function yzAc(model: string, islemci: boolean): Promise<void> {
  const is = komut<void>("yz_ac", { model, islemci }).catch(() => {});
  const izle = setInterval(() => void yzYenile(), 500);
  try {
    await is;
  } finally {
    clearInterval(izle);
    await yzYenile();
  }
}
export async function yzKapat(): Promise<void> {
  await komut<void>("yz_kapat").catch(() => {});
  await yzYenile();
}

/** İndirme, doğrulama ve kaldırma. İlerleme yarım saniyede bir okunur; hata metni döner. */
export async function yzDosya(
  is: "yz_indir" | "yz_dogrula" | "yz_kaldir",
  kimlik: string,
): Promise<string | null> {
  const izle = setInterval(() => void yzYenile(), 500);
  try {
    await komut<void>(is, { kimlik });
    return null;
  } catch (h) {
    const y = h as Partial<YzHata>;
    return y.kod === "durdu" ? null : (y.ileti ?? String(h));
  } finally {
    clearInterval(izle);
    await yzYenile();
  }
}
export const yzIndirmeDurdur = () =>
  komut<void>("yz_indirme_durdur").catch(() => {});
export const yzDonanim = () =>
  IN_TAURI
    ? komut<YzDonanim>("yz_donanim").catch(() => null)
    : Promise.resolve(null);
export const yzKlasorAc = () => komut<void>("yz_klasor_ac").catch(() => {});

/**
 * Modelin bu bilgisayara uygunluğu. Ekran kartı ve RAM değerleri konuşma alanıyla birlikte yaklaşıktır;
 * "sınırda" model açılabilir ama bir bölümü RAM'e taşar ve yavaşlar.
 */
export type Uygunluk = "rahat" | "sinirda" | "islemci" | "yetersiz";
export function uygunluk(
  m: Pick<YzModel, "ramMb" | "vramMb">,
  d: Pick<YzDonanim, "ram" | "vram">,
): Uygunluk {
  const MB = 1024 ** 2;
  // Windows ve açık programlar için ekran kartında yaklaşık 1 GB, RAM'de yaklaşık 4 GB bırakılır.
  const vram = (d.vram ?? 0) / MB - 1024;
  const ram = d.ram / MB - 4096;
  const tasan = m.vramMb - vram;
  if (tasan <= 0 && m.ramMb <= ram) return "rahat";
  if (m.ramMb + Math.max(0, tasan) > ram) return "yetersiz";
  return tasan <= m.vramMb * 0.5 ? "sinirda" : "islemci";
}
/** Rahat çalışanların en büyüğü; hiçbiri rahat değilse en küçüğü. */
export function onerilen<T extends Pick<YzModel, "ramMb" | "vramMb" | "boyut">>(
  l: readonly T[],
  d: Pick<YzDonanim, "ram" | "vram">,
): T | null {
  const s = [...l].sort((a, b) => b.boyut - a.boyut);
  return s.find((m) => uygunluk(m, d) === "rahat") ?? s.at(-1) ?? null;
}

export function useYapayZeka(): YzDurum | null {
  useEffect(() => {
    void yzYenile();
    // Boşta kapanan model de panelde doğru görünsün.
    const z = setInterval(() => void yzYenile(), 15_000);
    return () => clearInterval(z);
  }, []);
  return useSyncExternalStore(
    (f) => {
      dinleyen.add(f);
      return () => dinleyen.delete(f);
    },
    () => durum,
  );
}

const GB = 1024 ** 3;
export const gb = (bayt: number, dil: string) =>
  `${(bayt / GB).toLocaleString(dil, { maximumFractionDigits: 1 })} GB`;
