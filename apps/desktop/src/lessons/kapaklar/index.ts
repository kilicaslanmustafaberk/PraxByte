/**
 * Eğitim kapaklarının kaydı (0.9.1). Bir kapağı değiştirmek için bu klasördeki iki dosyayı
 * (1600×900 ve 800×450 WebP) yenilemek yeterlidir; etiket yerleri 1600×900 ölçüsüne göredir.
 * Görseller projeye özel üretildi, uygulamayla gelir ve internet istemez.
 */
export interface KapakEtiketi {
  metin: string;
  /** Gösterilen nokta. */
  nokta: [number, number];
  /** Yazının bağlandığı yer. */
  yer: [number, number];
  /** Yazı, bağlandığı yerin soluna doğru uzar. */
  sola?: boolean;
}
export interface KapakBilgisi {
  buyuk: string;
  kucuk: string;
  /** Açıklamalı görselin ekran okuyucuya okunan karşılığı. */
  anlatim: string;
  etiketler: KapakEtiketi[];
  /** Ek vurgu çizgileri (SVG yolu). */
  cizgiler?: string[];
}

export const KAPAKLAR: Record<string, KapakBilgisi> = {
  asm8086: {
    buyuk: new URL("./asm8086.webp", import.meta.url).href,
    kucuk: new URL("./asm8086-800.webp", import.meta.url).href,
    anlatim:
      "Devre kartı üzerinde 8086 işlemcisi. Gövde komutları yürütür, bacaklar adres ve veri taşır.",
    etiketler: [
      {
        metin: "Komutları yürütür",
        nokta: [870, 330],
        yer: [1570, 80],
        sola: true,
      },
      {
        metin: "Adres ve veri bacakları",
        nokta: [850, 590],
        yer: [900, 810],
      },
    ],
  },
  cpp: {
    buyuk: new URL("./cpp.webp", import.meta.url).href,
    kucuk: new URL("./cpp-800.webp", import.meta.url).href,
    anlatim:
      "Ekranında C++ for döngüsü görünen bilgisayar. Çalışan satır işaretli, altında döngünün çıktısı var: Tur 1, Tur 2, Tur 3.",
    etiketler: [
      {
        metin: "Çalışan satır",
        nokta: [1090, 235],
        yer: [1560, 120],
        sola: true,
      },
      { metin: "Bu satırın çıktısı", nokta: [330, 548], yer: [620, 700] },
    ],
    cizgiler: ["M165 272L1105 205V262L165 312Z"],
  },
  tsql: {
    buyuk: new URL("./tsql.webp", import.meta.url).href,
    kucuk: new URL("./tsql-800.webp", import.meta.url).href,
    anlatim:
      "Öğrenci ve bölüm tabloları ortak bölüm numarasıyla birleşir. Ayşe'nin bölüm numarası 1, bölüm 1 Yazılım'dır; sonuç tablosunda ikisi yan yana gelir.",
    etiketler: [
      { metin: "Ayşe, bölüm 1", nokta: [420, 535], yer: [40, 260] },
      {
        metin: "Bölüm 1: Yazılım",
        nokta: [1290, 390],
        yer: [1570, 150],
        sola: true,
      },
      {
        metin: "Birleşen sonuç",
        nokta: [1180, 700],
        yer: [1560, 800],
        sola: true,
      },
    ],
    cizgiler: ["M500 540C760 640 1010 560 1180 410"],
  },
};
