/**
 * Ders örneğinde yapılan denemenin kaydı (0128). Ayrı bir depo yoktur: deneme laboratuvar dosyası olarak saklanır, bu
 * yüzden profil yedeğine girer. Laboratuvarda sonradan değişmiş kaydın üzerine yazılmaz; yeni dosya açılır.
 */
import {
  type Aile,
  bosAd,
  dosyalar,
  type JsDosyasi,
  sakla,
  yeniKimlik,
} from "../jslab/kayit.ts";

type Depo = Parameters<typeof sakla>[2];
/** Aynı ders örneği hep aynı kimliği alır; örneğin kodu değişirse eski deneme yeni örneğe karışmaz. */
export function denemeKimligi(ad: string, kod: string): string {
  let [a, b] = [0x811c9dc5, 5381];
  for (const c of `${ad}\n${kod}`) {
    const n = c.codePointAt(0) ?? 0;
    a = Math.imul(a ^ n, 0x01000193) >>> 0;
    b = (Math.imul(b, 33) + n) >>> 0;
  }
  return `ders-${a.toString(36)}${b.toString(36)}`;
}

export function denemeSakla(
  o: {
    profil: string;
    aile: Aile;
    kimlik: string;
    ad: string;
    kod: string;
    girdi: string;
    /** Ekrana son yüklenen ya da saklanan metin. */
    taban: string | null;
  },
  depo?: Depo,
): JsDosyasi | null {
  if (!o.profil) return null;
  const liste = dosyalar(o.profil, depo, o.aile);
  const eski = liste.find((x) => x.id === o.kimlik);
  const ayni = eski && (eski.kod === o.taban || eski.kod === o.kod);
  const d: JsDosyasi =
    eski && ayni
      ? { ...eski, kod: o.kod, zaman: Date.now() }
      : {
          id: eski ? yeniKimlik() : o.kimlik,
          ad: bosAd(
            o.ad,
            liste.map((x) => x.ad),
          ),
          kod: o.kod,
          html: "",
          girdi: o.girdi,
          yerel: {},
          zaman: Date.now(),
        };
  return sakla(o.profil, d, depo, o.aile) ? d : null;
}
