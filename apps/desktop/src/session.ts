import type { EditorKind } from "./editor/types";

/**
 * Oturum içi durum (sessionStorage). Uygulama kapanınca silinir; kalıcı profil 0.6C'de.
 * Ekran ve editör değişimleri sayfayı yeniden yükler (bkz. app/navigation.ts): yüklenen editör
 * kodu ancak böyle bellekten çıkar.
 */

export type View =
  | { screen: "start" }
  | { screen: "notes" }
  /** lesson: açılacak ders; returnTo: dersten dönülecek proje (0.6C.11). */
  | {
      screen: "lessons";
      lesson?: string;
      returnTo?: string;
      bolum?: EgitimBolumu;
      /** Açık eğitimin kimliği (0.9.0); yoksa bütün eğitimlerin ana sayfası. */
      egitim?: string;
      /** Eğitim merkezinin açık sekmesi. */
      sekme?: MerkezSekmesi;
      /** Uygulamalar sekmesinde açılacak çalışma (0.9.5). */
      uygulama?: string;
      /** Ders, son kalınan bölümden açılır. */
      devam?: boolean;
    }
  | { screen: "editor"; editor: EditorKind }
  /** 0137 Kod Stüdyosu (deneysel). */
  | { screen: "studyo" }
  | { screen: "project"; projectId: string; editor: EditorKind }
  /** 0.6C.14H hibrit 8086 laboratuvarı (gerçek NASM ve MartyPC). */
  | { screen: "lab"; editor: EditorKind }
  /** 0.7.3B C++ laboratuvarı (yalnız sabit örnekler). */
  | { screen: "cpplab"; editor: EditorKind }
  /** 0.8.4 görsel SQL ortamı (hazır örnekler). */
  | { screen: "sqllab" }
  /** 0.9.5 JavaScript laboratuvarı. */
  | { screen: "jslab" }
  /** `proje`: meslek görevinden gelindiyse açılacak web projesi (0.9.6). */
  | { screen: "weblab"; proje?: string }
  /** 0.9.6 Git laboratuvarı (sanal depo). */
  | { screen: "gitlab" }
  /** 0.9.7 Python ve C laboratuvarları. */
  | { screen: "pylab" }
  | { screen: "clab" }
  | { screen: "devrelab" }
  | { screen: "donanimlab" }
  /** 0.9.7 gerçek MySQL ve SQL Server. */
  | { screen: "sqlmotor" }
  /** 0.9.7 bütün eğitimlerin öğrenme haritası. */
  | { screen: "harita" }
  /** 0.9.1 laboratuvar merkezi. */
  | { screen: "labs" };

const BOLUMLER = [
  "dersler",
  "pratik",
  "yanlislar",
  "ilerleme",
  "sozluk",
  "karsilastirma",
  "sorular",
  "sinav",
  "hatalar",
  "sayilar",
  "algoritmalar",
  "sekiller",
  "adresler",
  "web-araclari",
  "elektronik",
  "meslekler",
] as const;
/** Eğitimler ekranının bölümü (0.8.7). */
export type EgitimBolumu = (typeof BOLUMLER)[number];

const SEKMELER = [
  "genel",
  "dersler",
  "harita",
  "uygulamalar",
  "projeler",
  "tekrar",
] as const;
/** Bir eğitimin merkezindeki sekmeler (0.9.0). */
export type MerkezSekmesi = (typeof SEKMELER)[number];

const VIEW_KEY = "praxbyte.gorunum";
const OPENS_KEY = "praxbyte.acilislar";

function read<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Oturum deposu kullanılamıyorsa durum yalnız bellekte kalır.
  }
}

export function removeSession(key: string) {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Oturum deposu yoksa silinecek bir şey de yok.
  }
}

export function readSession<T>(key: string): T | null {
  return read<T>(key);
}

export function readView(): View {
  const v = read<View>(VIEW_KEY);
  if (
    v &&
    v.screen === "editor" &&
    (v.editor === "monaco" || v.editor === "codemirror")
  ) {
    return v;
  }
  if (
    v?.screen === "notes" ||
    v?.screen === "sqllab" ||
    v?.screen === "jslab" ||
    v?.screen === "weblab" ||
    v?.screen === "gitlab" ||
    v?.screen === "studyo" ||
    v?.screen === "harita" ||
    v?.screen === "pylab" ||
    v?.screen === "clab" ||
    v?.screen === "devrelab" ||
    v?.screen === "donanimlab" ||
    v?.screen === "sqlmotor" ||
    v?.screen === "labs"
  )
    return v;
  if (
    (v?.screen === "lab" || v?.screen === "cpplab") &&
    (v.editor === "monaco" || v.editor === "codemirror")
  )
    return v;
  if (v?.screen === "lessons")
    return {
      screen: "lessons",
      ...(typeof v.lesson === "string" ? { lesson: v.lesson } : {}),
      ...(typeof v.returnTo === "string" ? { returnTo: v.returnTo } : {}),
      ...(v.bolum && BOLUMLER.includes(v.bolum) ? { bolum: v.bolum } : {}),
      ...(typeof v.egitim === "string" ? { egitim: v.egitim } : {}),
      ...(v.sekme && SEKMELER.includes(v.sekme) ? { sekme: v.sekme } : {}),
      ...(typeof v.uygulama === "string" ? { uygulama: v.uygulama } : {}),
      ...(v.devam === true ? { devam: true } : {}),
    };
  if (
    v?.screen === "project" &&
    typeof v.projectId === "string" &&
    (v.editor === "monaco" || v.editor === "codemirror")
  )
    return v;
  return { screen: "start" };
}

export function writeView(view: View) {
  writeSession(VIEW_KEY, view);
}

const UNSAVED_KEY = "praxbyte.kaydedilmemis";

/** Değiştirilmiş ama kalıcı olarak kaydedilmemiş dosya adları (çıkış uyarısı için). */
export function writeUnsaved(fileNames: string[]) {
  writeSession(UNSAVED_KEY, fileNames);
}

export function readUnsaved(): string[] {
  const v = read<unknown>(UNSAVED_KEY);
  return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
}

export interface OpenRecord {
  editor: EditorKind;
  /** Tıklamadan editörün ilk karesine kadar geçen süre (ms). */
  ms: number;
  /** Bu oturumda o editörün ilk açılışı mı? */
  first: boolean;
}

const OPEN_START_KEY = "praxbyte.acilis-baslangic";
/** Belgeler arası da geçerli mutlak zaman (ms). */
const now = () => performance.timeOrigin + performance.now();

export function markOpenStarted() {
  writeSession(OPEN_START_KEY, now());
}

/**
 * Açılış süresini kaydeder: tıklamadan editörün ilk karesine kadar. Monaco ayrı belgede
 * açıldığı için süreye sayfa geçişi de dahildir. Başlangıç işareti yoksa süre yoktur.
 */
export function recordOpen(editor: EditorKind): OpenRecord | null {
  const start = read<number>(OPEN_START_KEY);
  if (typeof start !== "number") return null;
  try {
    sessionStorage.removeItem(OPEN_START_KEY);
  } catch {
    // Oturum deposu yoksa işaret zaten tutulmamıştır.
  }
  const opens = read<OpenRecord[]>(OPENS_KEY) ?? [];
  const record: OpenRecord = {
    editor,
    ms: Math.round(now() - start),
    first: !opens.some((o) => o.editor === editor),
  };
  writeSession(OPENS_KEY, [...opens, record]);
  return record;
}

export function readOpens(): OpenRecord[] {
  return read<OpenRecord[]>(OPENS_KEY) ?? [];
}

/** Profil değişiminde kalacak anahtarlar; diğer oturum içerikleri (kod, açık belgeler) silinir. */
const KEEP_ON_PROFILE_CHANGE = new Set([
  "praxbyte.ayarlar-oturum",
  "praxbyte.profil-onizleme",
  "praxbyte.profil-cikis",
]);

/** Eski profilin düzenlenmiş kodu, açık belgeleri ve geçici içeriği yeni profile taşınmaz. */
export function clearWorkspace() {
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith("praxbyte.") && !KEEP_ON_PROFILE_CHANGE.has(key))
        sessionStorage.removeItem(key);
    }
  } catch {
    // Oturum deposu yoksa temizlenecek bir şey de yok.
  }
}
