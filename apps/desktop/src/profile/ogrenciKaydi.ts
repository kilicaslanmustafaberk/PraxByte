/**
 * Öğrenci kayıtlarının profil dosyasıyla eşitlenmesi (0.9.5).
 *
 * Soru bankası, sınav, uygulamalı çalışma, hedef ve benzeri kayıtlar ekranlarda eşzamanlı okunduğu
 * için yerel depoda durur. Bu katman her değişikliği profil dosyasına da yazar; böylece kayıtlar
 * profille birlikte yedeklenir ve geri yüklenir. Profil açılırken iki taraf karşılaştırılır:
 *
 * - Yerel kayıt son eşitlemeden beri değiştiyse (yarım kalan yazma ya da eski sürümle çalışma) yerel
 *   olan profile yazılır.
 * - Değişmediyse profil dosyasındaki geçerlidir; geri yüklenen yedek böyle ekrana gelir.
 */
import { IN_TAURI } from "../app/platform.ts";
import type { SessionKey } from "./api";
import { bekleyenleriYaz } from "./sonYazim.ts";

export interface OgrenciKaydi {
  name: string;
  body: string | null;
}
type Depo = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem" | "key" | "length"
>;

/** Eşitlenen kayıt aileleri. Yerel anahtar `<aile>-<profil>` ya da `<aile>-<profil>/<ayrıntı>` biçimindedir. */
export const AILELER = [
  "soru-kayit",
  "uygulama-kayit",
  "hedef",
  "hata-sayac",
  "cpp-girdi",
  "sql-kayit",
  "js-kayit",
  "web-kayit",
  "py-kayit",
  "c-kayit",
  "devre-kayit",
  "git-kayit",
  "plan-kayit",
  "lab-duzen",
  "meslek-kayit",
  "yardimci-kayit",
] as const;
const PARTI = 400;
const GECIKME = 400;

/** Yerel anahtarın profil dosyasındaki adı; başka profilin ya da başka işin anahtarıysa null. */
export function kayitAdi(anahtar: string, profil: string): string | null {
  for (const a of AILELER) {
    const bas = `${a}-${profil}`;
    if (anahtar === bas) return a;
    if (anahtar.startsWith(`${bas}/`)) return a + anahtar.slice(bas.length);
  }
  return null;
}
export function yerelAnahtar(ad: string, profil: string): string | null {
  const i = ad.indexOf("/");
  const aile = i < 0 ? ad : ad.slice(0, i);
  if (!(AILELER as readonly string[]).includes(aile)) return null;
  return `${aile}-${profil}${i < 0 ? "" : ad.slice(i)}`;
}

/** Kısa içerik özeti (FNV-1a). Yalnız "son eşitlemeden beri değişti mi" sorusu içindir. */
export function ozet(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++)
    h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return `${s.length.toString(36)}.${(h >>> 0).toString(36)}`;
}

const ozetAnahtari = (profil: string) => `kayit-esitleme-${profil}`;
function ozetleriOku(profil: string, depo: Depo): Map<string, string> {
  try {
    const v = JSON.parse(depo.getItem(ozetAnahtari(profil)) ?? "{}");
    return new Map(
      Object.entries(v ?? {}).filter(
        (x): x is [string, string] => typeof x[1] === "string",
      ),
    );
  } catch {
    return new Map();
  }
}
function ozetleriYaz(profil: string, m: Map<string, string>, depo: Depo) {
  try {
    depo.setItem(ozetAnahtari(profil), JSON.stringify(Object.fromEntries(m)));
  } catch {
    // Depo doluysa sonraki açılışta kayıtlar yeniden karşılaştırılır.
  }
}

function yerelKayitlar(profil: string, depo: Depo): Map<string, string> {
  const m = new Map<string, string>();
  for (let i = 0; i < depo.length; i++) {
    const k = depo.key(i);
    const ad = k && kayitAdi(k, profil);
    const v = ad ? depo.getItem(k) : null;
    if (ad && v !== null) m.set(ad, v);
  }
  return m;
}

/**
 * Profil dosyasındaki kayıtlarla yerel depoyu birleştirir; profile yazılması gerekenleri döndürür.
 * Yerel depo yalnız bu profile ait anahtarlarda değişir.
 */
export function birlestir(
  profil: string,
  dosya: readonly OgrenciKaydi[],
  depo: Depo,
): OgrenciKaydi[] {
  const son = ozetleriOku(profil, depo);
  const yerel = yerelKayitlar(profil, depo);
  const uzak = new Map(
    dosya.flatMap((k) => (k.body === null ? [] : [[k.name, k.body] as const])),
  );
  const gonder: OgrenciKaydi[] = [];
  for (const ad of new Set([...yerel.keys(), ...uzak.keys(), ...son.keys()])) {
    const y = yerel.get(ad);
    const u = uzak.get(ad);
    const degisti = (y === undefined ? undefined : ozet(y)) !== son.get(ad);
    if (degisti && !(y === undefined && !son.has(ad))) {
      if (y !== u) gonder.push({ name: ad, body: y ?? null });
      else if (y !== undefined) son.set(ad, ozet(y));
      continue;
    }
    const anahtar = yerelAnahtar(ad, profil);
    if (!anahtar || y === u) continue;
    if (u === undefined) {
      depo.removeItem(anahtar);
      son.delete(ad);
    } else
      try {
        depo.setItem(anahtar, u);
        son.set(ad, ozet(u));
      } catch {
        // Yerel depo dolu: kayıt profil dosyasında durur, bu oturumda gösterilemez.
      }
  }
  ozetleriYaz(profil, son, depo);
  return gonder;
}

/** Profile yazılan kayıtları eşitlenmiş sayar. */
export function onayla(
  profil: string,
  l: readonly OgrenciKaydi[],
  depo: Depo,
): void {
  const m = ozetleriOku(profil, depo);
  for (const k of l)
    if (k.body === null) m.delete(k.name);
    else m.set(k.name, ozet(k.body));
  ozetleriYaz(profil, m, depo);
}

/**
 * Yedek geri yüklendikten sonra: yerel kopyalar "eşitlenmiş" sayılır, böylece profil açılırken
 * yedekteki kayıtlar geçerli olur. Yedekte hiç kayıt yoksa (0.9.4 ve öncesi) yerel kayıtlar kalır.
 */
export function geriYuklendi(profil: string, depo: Depo): void {
  const m = new Map(
    [...yerelKayitlar(profil, depo)].map(([ad, v]) => [ad, ozet(v)]),
  );
  ozetleriYaz(profil, m, depo);
  depo.setItem(`kayit-geri-${profil}`, "1");
}

let oturum: SessionKey | null = null;
const bekleyen = new Set<string>();
let zaman = 0;
let yazim: Promise<void> = Promise.resolve();

async function gonder(s: SessionKey, l: OgrenciKaydi[]) {
  const { invoke } = await import("@tauri-apps/api/core");
  for (let i = 0; i < l.length; i += PARTI) {
    const p = l.slice(i, i + PARTI);
    await invoke("records_save", { session: s, records: p });
    onayla(s.profileId, p, localStorage);
  }
}

/** Bekleyen değişiklikleri hemen yazar. Yazılamazsa yerel kayıt durur ve sonraki açılışta yazılır. */
export function kayitlariYaz(): Promise<void> {
  bekleyenleriYaz();
  window.clearTimeout(zaman);
  const s = oturum;
  if (s && bekleyen.size) {
    const adlar = [...bekleyen];
    bekleyen.clear();
    yazim = yazim.then(async () => {
      const l = adlar.map((name) => ({
        name,
        body: localStorage.getItem(yerelAnahtar(name, s.profileId) ?? ""),
      }));
      await gonder(s, l).catch(() => undefined);
    });
  }
  return yazim;
}

/** Profil açılınca, ekranlar kayıtları okumadan önce çağrılır. */
export async function kayitlariEsitle(s: SessionKey | undefined | null) {
  oturum = null;
  bekleyen.clear();
  if (!s || !IN_TAURI) return;
  try {
    const { invoke } = await import("@tauri-apps/api/core");
    const dosya = await invoke<OgrenciKaydi[]>("records_load", { session: s });
    const geri = `kayit-geri-${s.profileId}`;
    if (localStorage.getItem(geri) && !dosya.length)
      localStorage.removeItem(ozetAnahtari(s.profileId));
    localStorage.removeItem(geri);
    const l = birlestir(s.profileId, dosya, localStorage);
    oturum = s;
    if (l.length) yazim = yazim.then(() => gonder(s, l)).catch(() => undefined);
  } catch {
    // Profil kayıtları okunamadı: yerel kayıtlarla sürülür, sonraki açılışta yeniden denenir.
    oturum = s;
  }
}

function degisti(anahtar: string) {
  const ad = oturum && kayitAdi(anahtar, oturum.profileId);
  if (!ad) return;
  bekleyen.add(ad);
  window.clearTimeout(zaman);
  zaman = window.setTimeout(() => void kayitlariYaz(), GECIKME);
}

/** Yerel depo gibi kullanılır; yazılan kayıt kısa süre sonra profil dosyasına da geçer. */
export const kayitDeposu: Depo = {
  get length() {
    return localStorage.length;
  },
  key: (i) => localStorage.key(i),
  getItem: (k) => localStorage.getItem(k),
  setItem(k, v) {
    localStorage.setItem(k, v);
    degisti(k);
  },
  removeItem(k) {
    localStorage.removeItem(k);
    degisti(k);
  },
};
