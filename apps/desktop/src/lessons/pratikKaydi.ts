import { IN_TAURI } from "../app/platform";
import type { SessionKey } from "../profile/api";
import { readSession, writeSession } from "../session";
import { gecerliOturum, type PratikOturumu } from "./pratikPlani";

/**
 * Pratik oturumunun kaydı (0.8.9D). Oturum profilde durur; uygulama kapansa da sürer. Yalnız soru
 * kimlikleri ve sonuçlar yazılır, öğrencinin yanıtı yazılmaz (K35).
 */
export interface PratikKaydi {
  oturum: PratikOturumu;
  /** Son güncelleme (ISO). */
  updatedAt: string;
}

/** Bu açılışta pratik ekranındaydı: bölümler arasında gezip dönünce soru doğrudan açılır. */
const ACIK = "praxbyte.pratik-acik";
/** Profil yoksa (tarayıcı önizlemesi) kayıt yalnız sayfa açıkken durur. */
const ONIZLEME = "praxbyte.pratik";

export const pratikAcikMi = () => readSession<boolean>(ACIK) === true;
export const pratikAcik = (acik: boolean) => writeSession(ACIK, acik);

async function cagir<T>(ad: string, girdi: Record<string, unknown>) {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(ad, girdi);
}

/** Kayıtlar verildikleri sırayla yazılır; geç kalan eski kayıt yenisinin üzerine geçemez. */
let kuyruk: Promise<unknown> = Promise.resolve();
export function sirayla<T>(is: () => Promise<T>): Promise<T> {
  const p = kuyruk.then(is, is);
  kuyruk = p.catch(() => {});
  return p;
}

export async function pratikOku(
  session: SessionKey | null,
): Promise<PratikKaydi | null> {
  const k =
    IN_TAURI && session
      ? await sirayla(() =>
          cagir<PratikKaydi | null>("practice_load", { session }),
        )
      : readSession<PratikKaydi>(ONIZLEME);
  return k && gecerliOturum(k.oturum) ? k : null;
}

/** `null` kaydı siler. */
export async function pratikYaz(
  session: SessionKey | null,
  oturum: PratikOturumu | null,
): Promise<void> {
  if (IN_TAURI && session)
    await sirayla(() => cagir("practice_save", { session, practice: oturum }));
  else
    writeSession(
      ONIZLEME,
      oturum && { oturum, updatedAt: new Date().toISOString() },
    );
}
