import { basCommit, basDali, type Depo, gecmis } from "./depo.ts";

export interface CizgeNoktasi {
  kimlik: string;
  mesaj: string;
  x: number;
  y: number;
  ebeveyn: string[];
  /** Noktayı gösteren dallar; `uzak` olanlar origin/… adlarıdır. */
  etiketler: { ad: string; tur: "bas" | "dal" | "uzak" | "surum" }[];
}

/**
 * Commit çizgisi: eskiden yeniye soldan sağa. Ana dal en üst sıradadır; öteki dallar kendi sırasını alır.
 * Dalı silinmiş ama hâlâ erişilen commit'ler de çizilir.
 */
export function cizgeKur(d: Depo): { noktalar: CizgeNoktasi[]; sira: number } {
  const dallar = Object.keys(d.dallar).sort(
    (a, b) => Number(b === "main") - Number(a === "main") || (a < b ? -1 : 1),
  );
  const baslar = [
    ...dallar.map((a) => d.dallar[a] as string),
    ...Object.values(d.uzakDallar),
    ...Object.values(d.etiketler).map((e) => e.commit),
    basCommit(d),
  ].filter((k): k is string => !!k);
  const l = gecmis(d, baslar).reverse();
  const sira = new Map<string, number>();
  let n = 0;
  for (const bas of [...baslar, ...l.map((c) => c.kimlik).reverse()]) {
    let k: string | undefined = bas;
    let yeni = false;
    while (k && !sira.has(k)) {
      sira.set(k, n);
      yeni = true;
      k = d.commitler[k]?.ebeveyn[0];
    }
    if (yeni) n++;
  }
  const bu = basDali(d);
  const noktalar = l.map((c, x): CizgeNoktasi => {
    const et: CizgeNoktasi["etiketler"] = [];
    if (basCommit(d) === c.kimlik)
      et.push({ ad: bu ? `HEAD → ${bu}` : "HEAD", tur: "bas" });
    for (const a of dallar)
      if (d.dallar[a] === c.kimlik && a !== bu) et.push({ ad: a, tur: "dal" });
    for (const [a, k] of Object.entries(d.uzakDallar))
      if (k === c.kimlik) et.push({ ad: a, tur: "uzak" });
    for (const [a, e] of Object.entries(d.etiketler))
      if (e.commit === c.kimlik) et.push({ ad: a, tur: "surum" });
    return {
      kimlik: c.kimlik,
      mesaj: c.mesaj.split("\n")[0] ?? "",
      x,
      y: sira.get(c.kimlik) ?? 0,
      ebeveyn: c.ebeveyn,
      etiketler: et,
    };
  });
  return { noktalar, sira: n };
}
