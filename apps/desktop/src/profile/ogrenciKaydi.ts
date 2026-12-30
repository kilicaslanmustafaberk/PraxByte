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
 *
 * Yerel depo doluysa (0.9.9) kayıt bellekte tutulur ve doğrudan profil dosyasına yazılır. Profil dosyası
 * onaylayana kadar kayıt başarısız sayılır; ekran "Kaydedildi" demez, çıkış panelinde uyarı görünür.
 */
import { IN_TAURI } from "../app/platform.ts";
import { cev } from "../dil/index.ts";
import type { SessionKey } from "./api";
import {
  bekleyenleriYaz,
  bekleyenleriYazBekle,
  dosyaMetni,
  type Kaydedilemeyen,
  kayitTamam,
  yazilamayanlar,
} from "./sonYazim.ts";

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
  "kelime-kayit",
  "donanim-kayit",
  "ders-deneme",
  "studyo-kayit",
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
  tasan: (anahtar: string, govde: string) => void = () => undefined,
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
        // Yerel depo dolu: kayıt profil dosyasında durur, bu oturumda bellekten okunur.
        tasan(anahtar, u);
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

/** Yerel depoya sığmayan kayıtlar. `profilde`: profil dosyası bu metni yazdığını onayladı. */
const acil = new Map<string, { govde: string; profilde: boolean }>();

function acilOnayla(profil: string, k: OgrenciKaydi, anahtar: string) {
  const a = acil.get(anahtar);
  if (!a || a.govde !== k.body) return;
  // Sonraki açılışta profil dosyası geçerli olsun: yereldeki eski metin "eşitlenmiş" sayılır.
  const eski = localStorage.getItem(anahtar);
  const m = ozetleriOku(profil, localStorage);
  if (eski === null) m.delete(k.name);
  else m.set(k.name, ozet(eski));
  ozetleriYaz(profil, m, localStorage);
  const son = ozetleriOku(profil, localStorage).get(k.name);
  // Özet yazılamadıysa eski metin sonraki açılışta yenisini ezebilir; kayıt başarılı sayılmaz.
  if (son !== (eski === null ? undefined : ozet(eski))) return;
  a.profilde = true;
  kayitTamam(anahtar);
}
/** Yer açıldıysa bellekte bekleyen kayıtları yerel depoya geçirir. */
function acilDene() {
  for (const [k, a] of [...acil])
    try {
      localStorage.setItem(k, a.govde);
      acil.delete(k);
      kayitTamam(k);
      degisti(k);
    } catch {
      // Zamanlayıcı kurulmaz; kalıcı hata sürerken kendini yineleyen yazım olmasın.
      const ad = oturum && kayitAdi(k, oturum.profileId);
      if (!a.profilde && ad) bekleyen.add(ad);
    }
}

let oturum: SessionKey | null = null;
const bekleyen = new Set<string>();
let zaman = 0;
let yazim: Promise<void> = Promise.resolve();

const jsonMu = (s: string) => {
  try {
    JSON.parse(s);
    return true;
  } catch {
    return false;
  }
};
/** Profil dosyası JSON olmayan gövdeyi, onunla birlikte bütün grubu reddeder. Bozuk kayıt ötekileri durdurmasın. */
export const gonderilebilir = (l: readonly OgrenciKaydi[]) =>
  l.filter((k) => k.body === null || jsonMu(k.body));

async function gonder(s: SessionKey, hepsi: OgrenciKaydi[]) {
  const { invoke } = await import("@tauri-apps/api/core");
  const l = gonderilebilir(hepsi);
  if (l.length < hepsi.length)
    console.error(
      "JSON olmayan kayıt profile yazılamadı:",
      hepsi.filter((k) => !l.includes(k)).map((k) => k.name),
    );
  for (let i = 0; i < l.length; i += PARTI) {
    const p = l.slice(i, i + PARTI);
    await invoke("records_save", { session: s, records: p });
    onayla(
      s.profileId,
      p.filter((k) => !acil.has(yerelAnahtar(k.name, s.profileId) ?? "")),
      localStorage,
    );
    for (const k of p)
      acilOnayla(s.profileId, k, yerelAnahtar(k.name, s.profileId) ?? "");
  }
}

/** Bekleyen değişiklikleri hemen yazar. Yazılamazsa yerel kayıt durur ve sonraki açılışta yazılır. */
export function kayitlariYaz(): Promise<void> {
  bekleyenleriYaz();
  acilDene();
  window.clearTimeout(zaman);
  const s = oturum;
  if (s && bekleyen.size) {
    const adlar = [...bekleyen];
    bekleyen.clear();
    yazim = yazim.then(async () => {
      const l = adlar.map((name) => ({
        name,
        body: kayitDeposu.getItem(yerelAnahtar(name, s.profileId) ?? ""),
      }));
      await gonder(s, l).catch(() => {
        // Kayıt yerel depoda durur. Aynı oturum sürüyorsa sonraki yazım yeniden dener.
        if (oturum === s) for (const name of adlar) bekleyen.add(name);
      });
    });
  }
  return yazim;
}

/** Kurtarma dosyasında okunacak metin; yalnız sıra tutan kayıtlar için boş döner. */
function acilMetni(anahtar: string, govde: string): Kaydedilemeyen {
  const aile = AILELER.find((a) => anahtar.startsWith(`${a}-`)) ?? anahtar;
  try {
    const d = JSON.parse(govde);
    if (typeof d?.kod === "string" && typeof d.ad === "string")
      return { kimlik: anahtar, ad: d.ad, metin: dosyaMetni(d) };
  } catch {
    // JSON olmayan kayıt olduğu gibi verilir.
  }
  return { kimlik: anahtar, ad: aile, metin: govde };
}
/** Kalıcı kaydı henüz yapılamamış her şey: açık ekranlar, kapanmış ekranlar ve dolu depoda kalanlar. */
export function kaydedilemeyenler(): Kaydedilemeyen[] {
  const m = new Map<string, Kaydedilemeyen>();
  for (const [k, a] of acil) if (!a.profilde) m.set(k, acilMetni(k, a.govde));
  for (const k of yazilamayanlar()) m.set(k.kimlik, k);
  return [...m.values()];
}
const SURE = 8000;
/**
 * Çıkıştan ve profil değişiminden önce: her şeyi yazar, sonucu bekler ve yazılamayanları döndürür.
 * Yazım yanıt vermezse süre dolunca o anki durum döner; çıkış isteği sonsuza dek beklemez.
 */
export async function kaydiTamamla(): Promise<Kaydedilemeyen[]> {
  let sure: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([
    (async () => {
      await bekleyenleriYazBekle();
      await kayitlariYaz();
      // Dolu depoda kalan kayıt profile yazıldıysa ekranlar da bunu öğrenir.
      if (acil.size) bekleyenleriYaz();
    })(),
    new Promise<void>((r) => {
      sure = setTimeout(r, SURE);
    }),
  ]);
  clearTimeout(sure);
  return kaydedilemeyenler();
}

/**
 * Yedek ve geri yüklemeden önce: ekranların yazımı biter, son kayıtlar profil dosyasına geçer.
 * Geçemeyen kayıt varsa hata verir; eksik kopya "doğrulandı" diye gösterilmez.
 */
export async function yedekOncesi(): Promise<void> {
  if ((await kaydiTamamla()).length || bekleyen.size)
    throw new Error(
      cev(
        "Son çalışman profile yazılamadı. İşlem yapılmadı; önce kaydı tamamla.",
      ),
    );
}

/** Profil açılınca, ekranlar kayıtları okumadan önce çağrılır. */
export async function kayitlariEsitle(
  s: SessionKey | undefined | null,
  yonetim = false,
) {
  oturum = null;
  bekleyen.clear();
  acil.clear();
  if (!s || !IN_TAURI) return;
  try {
    const { invoke } = await import("@tauri-apps/api/core");
    const dosya = await invoke<OgrenciKaydi[]>("records_load", { session: s });
    const geri = `kayit-geri-${s.profileId}`;
    if (localStorage.getItem(geri) && !dosya.length)
      localStorage.removeItem(ozetAnahtari(s.profileId));
    localStorage.removeItem(geri);
    const l = birlestir(s.profileId, dosya, localStorage, (k, govde) =>
      acil.set(k, { govde, profilde: true }),
    );
    oturum = s;
    if (yonetim) {
      await yazim;
      if (l.length) await gonder(s, l);
      // Eski yerel ilerleme sonraki girişte sıfırlamayı geri almamalı.
      const son = ozetleriOku(s.profileId, localStorage);
      for (const [ad, v] of yerelKayitlar(s.profileId, localStorage))
        if (son.get(ad) !== ozet(v))
          throw new Error("Yerel kayıtlar doğrulanamadı.");
    } else if (l.length)
      yazim = yazim.then(() => gonder(s, l)).catch(() => undefined);
  } catch (e) {
    if (yonetim) throw e;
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

/**
 * Yerel depo gibi kullanılır; yazılan kayıt kısa süre sonra profil dosyasına da geçer. Depo doluysa kayıt
 * bellekte tutulur ve `setItem` hata verir; aynı metin profil dosyasına yazıldıktan sonra hata vermez.
 */
export const kayitDeposu: Depo = {
  get length() {
    return localStorage.length;
  },
  key: (i) => localStorage.key(i),
  getItem: (k) => acil.get(k)?.govde ?? localStorage.getItem(k),
  setItem(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch (e) {
      const a = acil.get(k);
      if (a?.govde === v && a.profilde) return;
      acil.set(k, { govde: v, profilde: false });
      degisti(k);
      throw e;
    }
    acil.delete(k);
    kayitTamam(k);
    degisti(k);
  },
  removeItem(k) {
    acil.delete(k);
    kayitTamam(k);
    localStorage.removeItem(k);
    degisti(k);
  },
};

export function profilOnbelleginiSil(id: string) {
  for (const ad of yerelKayitlar(id, localStorage).keys()) {
    const k = yerelAnahtar(ad, id);
    if (k) localStorage.removeItem(k);
  }
  for (const k of [
    ozetAnahtari(id),
    "kayit-geri-" + id,
    "lesson-" + id,
    "welcome-" + id,
    "cpp-son-" + id,
  ])
    localStorage.removeItem(k);
}
