/**
 * Geri bildirim metni (0131). Uygulama hiçbir şeyi kendiliğinden göndermez: metin burada hazırlanır,
 * öğrenci son hâlini görür, düzeltir ve kendisi kopyalar, kaydeder ya da GitHub'da yapıştırır.
 * Profil adı, kod, sohbet, dosya yolu ve ekran görüntüsü bu dosyaya hiç gelmez.
 */
import { useSyncExternalStore } from "react";
import { cev } from "../dil/index.ts";

export type Kategori =
  | "hata"
  | "oneri"
  | "ders"
  | "soru"
  | "ceviri"
  | "performans"
  | "gorsel"
  | "erisilebilirlik"
  | "guvenlik"
  | "diger";

/** GitHub'daki bildirim şablonu; adresler Rust tarafında sabittir. */
export type Sablon = "hata" | "oneri" | "icerik";

export const KATEGORILER: Array<{
  id: Kategori;
  ad: string;
  /** Güvenlik sorununun herkese açık şablonu yoktur. */
  sablon: Sablon | null;
}> = [
  { id: "hata", ad: cev("Uygulama hatası"), sablon: "hata" },
  { id: "oneri", ad: cev("Özellik önerisi"), sablon: "oneri" },
  { id: "ders", ad: cev("Ders içeriği hatası"), sablon: "icerik" },
  { id: "soru", ad: cev("Yanlış soru veya cevap"), sablon: "icerik" },
  { id: "ceviri", ad: cev("Çeviri hatası"), sablon: "icerik" },
  { id: "performans", ad: cev("Performans sorunu"), sablon: "hata" },
  { id: "gorsel", ad: cev("Görsel veya arayüz sorunu"), sablon: "hata" },
  { id: "erisilebilirlik", ad: cev("Erişilebilirlik sorunu"), sablon: "hata" },
  { id: "guvenlik", ad: cev("Güvenlik sorunu"), sablon: null },
  { id: "diger", ad: cev("Diğer"), sablon: "oneri" },
];
export const kategoriBul = (id: Kategori) =>
  KATEGORILER.find((k) => k.id === id) as (typeof KATEGORILER)[number];

/** Hata adımları yalnız hata türündeki bildirimlerde sorulur. */
export const adimIster = (k: Kategori) => k !== "oneri" && k !== "diger";

/** Bildirimin geldiği yer. Kimlikler içeriğindir; öğrencinin yazdığı ya da adlandırdığı hiçbir şey yoktur. */
export interface BildirimYeri {
  ekran?: string | undefined;
  egitim?: string | undefined;
  ders?: string | undefined;
  /** Soru kimliği, üreteç sürümü ve kurgu sayısı: aynı soruyu yeniden üretmeye yeter. */
  soru?: { id: string; surum: number; kurgu: number } | undefined;
}
/** Ekranın bildirimdeki adı; belge ya da proje adı yazılmaz. */
const EKRANLAR: Record<string, string> = {
  home: cev("Ana sayfa"),
  profile: cev("Profil ekranı"),
  lessons: cev("Eğitimler"),
  map: cev("Öğrenme haritası"),
  notes: cev("Not defteri"),
  editor: cev("Kod editörü"),
  labs: cev("Laboratuvarlar"),
  lab: cev("Assembly laboratuvarı"),
  cpplab: cev("C++ laboratuvarı"),
  clab: cev("C laboratuvarı"),
  pylab: cev("Python laboratuvarı"),
  jslab: cev("JavaScript laboratuvarı"),
  weblab: cev("Web laboratuvarı"),
  sqllab: cev("SQL laboratuvarı"),
  sqlmotor: cev("Gerçek SQL motorları"),
  gitlab: cev("Git laboratuvarı"),
  devrelab: cev("Devre laboratuvarı"),
  donanimlab: cev("Bilgisayar donanımı laboratuvarı"),
};
export const ekranAdi = (ekran: string) => EKRANLAR[ekran] ?? ekran;

export interface Teknik {
  surum: string;
  pencere: string;
  olcek: string;
  editor: string;
  duzey: string;
  tema: string;
}
export interface Form {
  kategori: Kategori;
  baslik: string;
  aciklama: string;
  adimlar: string;
  beklenen: string;
  gerceklesen: string;
  yer: boolean;
  teknik: boolean;
}
export const BOS_FORM: Form = {
  kategori: "hata",
  baslik: "",
  aciklama: "",
  adimlar: "",
  beklenen: "",
  gerceklesen: "",
  yer: true,
  teknik: false,
};
export const BASLIK_SINIRI = 120;
export const ALAN_SINIRI = 4000;
/** Rust tarafındaki sınırla aynıdır. */
export const METIN_SINIRI = 60000;

const duz = (s: string) => s.replace(/\r\n?/g, "\n").trim();

export function yerSatirlari(y: BildirimYeri): string[] {
  return [
    y.ekran && cev("Ekran: {0}", y.ekran),
    y.egitim && cev("Eğitim: {0}", y.egitim),
    y.ders && cev("Ders: {0}", y.ders),
    y.soru &&
      cev(
        "Soru: {0} (sürüm {1}, kurgu {2})",
        y.soru.id,
        y.soru.surum,
        y.soru.kurgu,
      ),
  ].filter((s): s is string => !!s);
}

/** Formdan okunur Markdown metni kurar. Boş alanın başlığı yazılmaz. */
export function metinKur(
  f: Form,
  surum: string,
  yer: BildirimYeri,
  teknik: Teknik | null,
): string {
  const bolum = (ad: string, icerik: string) =>
    duz(icerik) ? `## ${ad}\n\n${duz(icerik)}` : "";
  const liste = (satirlar: string[]) =>
    satirlar.map((s) => `- ${s}`).join("\n");
  const adim = adimIster(f.kategori);
  return `${[
    `# ${duz(f.baslik).replace(/\s+/g, " ")}`,
    liste([
      cev("Tür: {0}", kategoriBul(f.kategori).ad),
      cev("PraxByte sürümü: {0}", surum),
    ]),
    bolum(cev("Açıklama"), f.aciklama),
    adim ? bolum(cev("Yeniden oluşturma adımları"), f.adimlar) : "",
    adim ? bolum(cev("Beklenen sonuç"), f.beklenen) : "",
    adim ? bolum(cev("Gerçekleşen sonuç"), f.gerceklesen) : "",
    f.yer ? bolum(cev("Nerede"), liste(yerSatirlari(yer))) : "",
    f.teknik && teknik
      ? bolum(
          cev("Teknik bilgiler"),
          liste([
            cev("Pencere: {0}", teknik.pencere),
            cev("Ekran ölçeği: {0}", teknik.olcek),
            cev("Editör: {0}", teknik.editor),
            cev("Çalışma düzeyi: {0}", teknik.duzey),
            cev("Tema: {0}", teknik.tema),
          ]),
        )
      : "",
  ]
    .filter(Boolean)
    .join("\n\n")}\n`;
}

export type Hassas = "yol" | "eposta" | "anahtar";
/**
 * Öğrencinin yazdığı metinde kişisel olabilecek parçaları bulur. Metin kendiliğinden değiştirilmez;
 * yalnız paylaşmadan önce uyarılır. Tanınmayan bir kalıp olabilir, bu yüzden "temiz" denmez.
 */
export function hassasBul(metin: string): Hassas[] {
  const bulunan: Hassas[] = [];
  if (/\b[A-Za-z]:[\\/]|\\\\[\w.-]+\\|\/(?:home|Users)\/\w/.test(metin))
    bulunan.push("yol");
  if (/[\w.+-]+@[\w-]+\.[\w.]{2,}/.test(metin)) bulunan.push("eposta");
  if (
    /\b(?:gh[pousr]_|github_pat_|sk-|AKIA|xox[abp]-)[\w-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY|(?:parola|şifre|password|token|secret|api[_ -]?key)\s*[:=]\s*\S{4,}/i.test(
      metin,
    )
  )
    bulunan.push("anahtar");
  return bulunan;
}

// ---- Açık pencere ve taslak ----
interface Istek {
  kategori?: Kategori;
  yer?: BildirimYeri;
}
let istek: Istek | null = null;
let taslak: { profil: string; form: Form } | null = null;
const dinleyen = new Set<() => void>();
const abone = (f: () => void) => {
  dinleyen.add(f);
  return () => dinleyen.delete(f);
};
/** `null` pencereyi kapatır. */
export function bildirimAc(yeni: Istek | null) {
  istek = yeni;
  for (const f of dinleyen) f();
}
export const useBildirimIstegi = () => useSyncExternalStore(abone, () => istek);

/** Pencere kapanınca yazılanlar yalnız bellekte durur; başka profile gösterilmez. */
export const taslakOku = (profil: string) =>
  taslak?.profil === profil ? taslak.form : null;
export const taslakYaz = (profil: string, form: Form | null) => {
  taslak = form && { profil, form };
};
