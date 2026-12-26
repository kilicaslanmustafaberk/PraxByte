/** Öğrencinin Assembly kodunu 8086 eğitim modelinde çalıştırıp çalışmanın beklentileriyle karşılaştırır. */
import { check, read, run } from "../lessons/sim8086.ts";
import type { Denetim } from "./tip.ts";

export interface DenetimSonucu {
  hata?: { satir: number; ileti: string };
  sonuclar: { ad: string; gecti: boolean; beklenen: string; gelen: string }[];
}

const h = (v: number) => `${v.toString(16).toUpperCase().padStart(2, "0")}h`;
/** Çok uzun çıktı ekranı doldurmasın. */
const liste = (l: number[]) =>
  l.length
    ? l.slice(0, 20).map(h).join(", ") +
      (l.length > 20 ? `… (${l.length} değer)` : "")
    : "hiç değer gönderilmedi";

export function denetle(kod: string, denetimler: Denetim[]): DenetimSonucu {
  const satirlar = kod.split(/\r\n|\r|\n/);
  const yazim = check(satirlar);
  if (yazim)
    return {
      hata: { satir: yazim.line + 1, ileti: yazim.message },
      sonuclar: [],
    };
  const sonuclar: DenetimSonucu["sonuclar"] = [];
  for (const d of denetimler) {
    let program = satirlar;
    if (d.veri) {
      const { etiket, satir } = d.veri;
      const i = satirlar.findIndex((s) =>
        new RegExp(`^\\s*${etiket}:?\\s+(d[bw]|mov)\\b`, "i").test(s),
      );
      if (i < 0) {
        sonuclar.push({
          ad: d.ad,
          gecti: false,
          beklenen: `${etiket} adlı satır`,
          gelen: "Bu satır bulunamadı; adını değiştirme.",
        });
        continue;
      }
      program = satirlar.map((s, j) => (j === i ? satir : s));
    }
    const { no = 0, degerler: okunan = [] } = d.giris ?? {};
    const ilk = Object.fromEntries(
      okunan.map((v, i) => [`p:${no}#${i}`, v] as const),
    );
    const r = run(program, ilk, { stepLimit: 20_000, trace: false });
    if (r.error)
      return {
        hata: { satir: r.error.line + 1, ileti: r.error.message },
        sonuclar,
      };
    if (d.port) {
      const gelen = [...(r.state.io.out.get(d.port.no) ?? [])];
      sonuclar.push({
        ad: d.ad,
        gecti: gelen.join() === d.port.degerler.join(),
        beklenen: liste(d.port.degerler),
        gelen: liste(gelen),
      });
    }
    if (d.bellek) {
      const { etiket, degerler } = d.bellek;
      const yer = Object.entries(r.labels).find(
        ([k]) => k.toLowerCase() === etiket,
      )?.[1];
      const gelen =
        yer === undefined
          ? null
          : degerler.map((_, i) => read(r.state, `b:${yer + i}`) ?? 0);
      sonuclar.push({
        ad: d.ad,
        gecti: gelen?.join() === degerler.join(),
        beklenen: `${etiket}: ${liste(degerler)}`,
        gelen: gelen
          ? `${etiket}: ${liste(gelen)}`
          : `${etiket} etiketi bulunamadı; adını değiştirme.`,
      });
    }
    if (d.yazmac) {
      const l = Object.entries(d.yazmac);
      sonuclar.push({
        ad: d.ad,
        gecti: l.every(([k, v]) => read(r.state, k) === v),
        beklenen: l.map(([k, v]) => `${k} = ${v}`).join(", "),
        gelen: l
          .map(([k]) => `${k} = ${read(r.state, k) ?? "belirsiz"}`)
          .join(", "),
      });
    }
  }
  return { sonuclar };
}
