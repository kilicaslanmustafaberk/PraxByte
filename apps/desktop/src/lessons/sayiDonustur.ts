/** Sayı dönüştürücünün hesabı (0.9.4). Ekrandan bağımsızdır; sınır 16 bittir. */
export type Genislik = 8 | 16;
export interface Donusum {
  /** İşaretsiz değer; bit düzeninin kendisidir. */
  deger: number;
  isaretli: number;
  ikilik: string;
  onaltilik: string;
  /** Bellekteki sıra: düşük bayt önce (little-endian). */
  baytlar: string[];
  /** Onaltılık yazımı 8086 için geçerli kılan biçim: harfle başlıyorsa önüne 0 gelir. */
  nasm: string;
  /** İkinin tümleyeni: bütün bitlerin tersi ve 1 eklenmiş hâli (NEG ile aynı). */
  tumleyen: { ters: string; sonuc: string };
  /** Yazılabilir ASCII karakteri; yalnız 8 bitte. */
  karakter: string | null;
}

/** 25, -5, 1010b, 0b1010, 0FFh, 0xFF ve 'A' yazımlarını okur; tanımazsa null. */
export function sayiOku(yazi: string): number | null {
  const s = yazi.trim().replace(/[_ ]/g, "");
  const k = /^'([\x20-\x7e])'$/.exec(yazi.trim());
  if (k) return (k[1] as string).charCodeAt(0);
  if (/^-?\d+$/.test(s)) return Number(s);
  if (/^(?:0b[01]+|[01]+b)$/i.test(s))
    return Number.parseInt(s.replace(/^0b|b$/gi, ""), 2);
  if (/^0x[\da-f]+$/i.test(s)) return Number.parseInt(s.slice(2), 16);
  if (/^[\da-f]+h$/i.test(s)) return Number.parseInt(s.slice(0, -1), 16);
  return null;
}

/** Bit sayısına sığmayan değerde null döner; sessizce kırpılmaz. */
export function donustur(n: number, g: Genislik): Donusum | null {
  const ust = 2 ** g;
  if (!Number.isSafeInteger(n) || n < -ust / 2 || n >= ust) return null;
  const deger = n < 0 ? n + ust : n;
  const onaltilik = deger
    .toString(16)
    .toUpperCase()
    .padStart(g / 4, "0");
  return {
    deger,
    isaretli: deger >= ust / 2 ? deger - ust : deger,
    ikilik: deger.toString(2).padStart(g, "0"),
    onaltilik,
    baytlar:
      g === 8 ? [onaltilik] : [onaltilik.slice(2), onaltilik.slice(0, 2)],
    nasm: `${/^[A-F]/.test(onaltilik) ? "0" : ""}${onaltilik}h`,
    tumleyen: {
      ters: (ust - 1 - deger).toString(2).padStart(g, "0"),
      sonuc: ((ust - deger) % ust).toString(2).padStart(g, "0"),
    },
    karakter:
      g === 8 && deger >= 0x20 && deger < 0x7f
        ? String.fromCharCode(deger)
        : null,
  };
}
