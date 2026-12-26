/** 8086 adres hesabı (0.9.4): fiziksel adres = segment × 16 + ofset, 20 bit. */
export interface Adres {
  toplam: number;
  /** 20 bite sığan adres. 8086 taşan biti atar ve belleğin başına döner. */
  fiziksel: number;
  tasti: boolean;
  /** Aynı baytı gösteren, ofseti en küçük olan yazım. */
  sade: [number, number];
  /** Bu fiziksel adresi veren segment:ofset çifti sayısı. */
  ciftSayisi: number;
}
const MB = 0x100000;
export const onalti = (n: number, b = 4) =>
  `${n.toString(16).toUpperCase().padStart(b, "0")}h`;

export function adresHesapla(segment: number, ofset: number): Adres | null {
  const uygun = (n: number) => Number.isInteger(n) && n >= 0 && n <= 0xffff;
  if (!uygun(segment) || !uygun(ofset)) return null;
  const toplam = segment * 16 + ofset;
  const fiziksel = toplam % MB;
  // Çiftler ofsetin son dört biti aynı kalmak üzere 16'şar aralıkla dizilir: her adres için hep 4096 tane.
  let ciftSayisi = 0;
  for (let o = fiziksel % 16; o <= 0xffff; o += 16) ciftSayisi++;
  return {
    toplam,
    fiziksel,
    tasti: toplam >= MB,
    sade: [Math.floor(fiziksel / 16), fiziksel % 16],
    ciftSayisi,
  };
}
/** Sözcük (16 bit) yazılınca bellekte oluşan iki bayt; ofset segment içinde başa döner. */
export const sozcukBaytlari = (segment: number, ofset: number, deger: number) =>
  [deger & 0xff, deger >> 8].map((bayt, i) => {
    const o = (ofset + i) & 0xffff;
    return { ofset: o, fiziksel: (segment * 16 + o) % MB, bayt };
  });
