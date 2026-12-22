/**
 * Ders ekranının panel hesapları (0.9.0). Ölçüler CSS pikselidir; Windows ölçeği ve uygulamanın
 * yazı boyutu büyüdükçe genişlik küçülür ve ekran kendiliğinden daha az panelle açılır.
 */
import type { DersPanelleri } from "../app/settings.ts";
import type { EgitimBolumu } from "../session.ts";
import type { LessonMeta } from "./catalog.ts";

export const DERS_OLCU = {
  sol: { enAz: 220, enCok: 420 },
  sag: { enAz: 340, enCok: 760 },
  /** Anlatım sütunu bundan dar olamaz. */
  orta: 480,
  ayirici: 6,
  genis: 1180,
  dar: 860,
};

export type DersGenisligi = "genis" | "orta" | "dar";

export interface DersDuzeni {
  tur: DersGenisligi;
  /** Yan yana duran panellerin genişliği; görünmüyorsa 0. */
  sol: number;
  sag: number;
  solEnCok: number;
  sagEnCok: number;
}

const arala = (v: number, a: number, b: number) =>
  Math.min(Math.max(v, a), Math.max(a, b));

/**
 * Geniş ekranda üç sütun; orta genişlikte ders listesi, dar ekranda çalışma paneli de sütun olmaktan
 * çıkar. Anlatım sütunu korunur; önce sağ, sonra sol panel daralır.
 */
export function dersDuzeni(
  genislik: number,
  p: DersPanelleri,
  sagVar: boolean,
  odak: boolean,
): DersDuzeni {
  const o = DERS_OLCU;
  const tur =
    genislik >= o.genis ? "genis" : genislik >= o.dar ? "orta" : "dar";
  const solAcik = tur === "genis" && p.solAcik && !odak;
  const sagAcik = tur !== "dar" && p.sagAcik && sagVar && !odak;
  const yer =
    genislik - o.orta - (solAcik ? o.ayirici : 0) - (sagAcik ? o.ayirici : 0);
  const solEnCok = Math.min(o.sol.enCok, yer - (sagAcik ? o.sag.enAz : 0));
  const sol = solAcik
    ? arala(p.sol || arala(genislik * 0.16, 240, 320), o.sol.enAz, solEnCok)
    : 0;
  const sagEnCok = Math.min(o.sag.enCok, yer - sol);
  const sag = sagAcik
    ? arala(p.sag || arala(genislik * 0.29, 380, 640), o.sag.enAz, sagEnCok)
    : 0;
  return {
    tur,
    sol: Math.round(sol),
    sag: Math.round(sag),
    solEnCok: Math.max(o.sol.enAz, solEnCok),
    sagEnCok: Math.max(o.sag.enAz, sagEnCok),
  };
}

export interface UstSayfa {
  egitim?: string;
  bolum: EgitimBolumu;
}

/**
 * Dersten bir üst düzeye çıkınca açılacak sayfa: ders bir bölümden (ör. Yanlışlarım) açıldıysa o
 * bölüm, yoksa dersin kendi eğitim merkezi.
 */
export function dersinUstu(
  ders: LessonMeta,
  acik: { egitim?: string; bolum?: EgitimBolumu },
): UstSayfa {
  const bolum = acik.bolum ?? "dersler";
  if (bolum !== "dersler" && (!acik.egitim || acik.egitim === ders.course.id))
    return acik.egitim ? { egitim: acik.egitim, bolum } : { bolum };
  return { egitim: ders.course.id, bolum: "dersler" };
}
