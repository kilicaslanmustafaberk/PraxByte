/** Gerçek Python ile kaydedilmiş adımlar (0.9.6). `iz.json`, tools/egitim/python-dogrula.mjs --yaz ile üretilir. */
export interface IzAdimi {
  /** Bu adımda çalışacak satır; program bittiyse null. */
  s: number | null;
  /** Etkin fonksiyonlar, dıştan içe. Ad boşsa programın kendisidir. */
  y: [ad: string, degiskenler: [ad: string, deger: string][]][];
  /** O ana kadar yazılan çıktının uzunluğu. */
  o: number;
  /** Fonksiyon bu adımda bu değeri döndürüyor. */
  d?: string;
}
export interface PyIzi {
  adimlar: IzAdimi[];
  cikti: string;
  hata?: string;
}

let yuklenen: Promise<Record<string, PyIzi>> | null = null;
export function izleriYukle(): Promise<Record<string, PyIzi>> {
  yuklenen ??= import("./iz.json").then(
    (m) => m.default as unknown as Record<string, PyIzi>,
  );
  yuklenen.catch(() => {
    yuklenen = null;
  });
  return yuklenen;
}
