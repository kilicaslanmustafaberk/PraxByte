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
  javascript: {
    buyuk: new URL("./javascript.webp", import.meta.url).href,
    kucuk: new URL("./javascript-800.webp", import.meta.url).href,
    anlatim:
      "1'den 5'e kadar sayıları toplayan JavaScript kodu ve sonucu gösteren sayfa. Döngü sayıları teker teker toplama ekler; sayfada 15 yazar.",
    etiketler: [
      { metin: "Her turda bir sayı", nokta: [560, 385], yer: [600, 90] },
      {
        metin: "Sayfada görünen sonuç",
        nokta: [1010, 430],
        yer: [1560, 120],
        sola: true,
      },
    ],
  },
  web: {
    buyuk: new URL("./web.webp", import.meta.url).href,
    kucuk: new URL("./web-800.webp", import.meta.url).href,
    anlatim:
      "Solda bir kartın HTML ve CSS kodu, sağda tarayıcıdaki görünüşü. Kartın çevresinde dış boşluk, yeşil kenarlık ve iç boşluk katmanları seçiliyor.",
    etiketler: [
      { metin: "Dış boşluk (margin)", nokta: [930, 690], yer: [560, 840] },
      {
        metin: "Kenarlık (border)",
        nokta: [1350, 430],
        yer: [1570, 60],
        sola: true,
      },
      {
        metin: "İç boşluk (padding)",
        nokta: [1310, 640],
        yer: [1570, 850],
        sola: true,
      },
    ],
  },
  git: {
    buyuk: new URL("./git.webp", import.meta.url).href,
    kucuk: new URL("./git-800.webp", import.meta.url).href,
    anlatim:
      "Solda Git komutları, sağda commit çizgisi. tatli dalı main'den ayrılıyor, iki commit sonra yeniden main'e birleşiyor.",
    etiketler: [
      { metin: "Ayrı dalda çalışma", nokta: [1130, 330], yer: [860, 130] },
      {
        metin: "Birleştirme",
        nokta: [1420, 620],
        yer: [1540, 800],
        sola: true,
      },
    ],
  },
  python: {
    buyuk: new URL("./python.webp", import.meta.url).href,
    kucuk: new URL("./python-800.webp", import.meta.url).href,
    anlatim:
      "Solda “nane” sözcüğünün harflerini sayan Python kodu, sağda sözlüğün son hâli: n 2, a 1, e 1. Çalışan satır işaretli.",
    etiketler: [
      { metin: "Çalışan satır", nokta: [740, 455], yer: [330, 150] },
      {
        metin: "Her harf için bir kayıt",
        nokta: [1330, 330],
        yer: [1560, 110],
        sola: true,
      },
    ],
  },
  c: {
    buyuk: new URL("./c.webp", import.meta.url).href,
    kucuk: new URL("./c-800.webp", import.meta.url).href,
    anlatim:
      "Solda d dizisinin ikinci elemanını p işaretçisiyle değiştiren C kodu, sağda dizinin bellekteki hâli: 10, 25, 30.",
    etiketler: [
      {
        metin: "Adresteki değeri değiştir",
        nokta: [760, 410],
        yer: [330, 130],
      },
      {
        metin: "Adresi tutan işaretçi",
        nokta: [1300, 610],
        yer: [1560, 800],
        sola: true,
      },
    ],
  },
  elektronik: {
    buyuk: new URL("./elektronik.webp", import.meta.url).href,
    kucuk: new URL("./elektronik-800.webp", import.meta.url).href,
    anlatim:
      "5 voltluk pil, 150 ohmluk direnç ve LED’den oluşan devre. Ortada hesap: (5 − 2) / 150 = 20 mA.",
    etiketler: [
      {
        metin: "Akımı sınırlayan direnç",
        nokta: [888, 230],
        yer: [1180, 120],
      },
      {
        metin: "Akımın geri dönüş yolu",
        nokta: [900, 816],
        yer: [560, 960],
      },
    ],
  },
  donanim: {
    buyuk: new URL("./donanim.webp", import.meta.url).href,
    kucuk: new URL("./donanim-800.webp", import.meta.url).href,
    anlatim:
      "Anakart çizimi. Ortada soketinde işlemci, sağında dört bellek yuvası, altında SSD ve ekran kartı yuvası.",
    etiketler: [
      {
        metin: "Komutları yürütür",
        nokta: [640, 452],
        yer: [90, 120],
      },
      {
        metin: "Çalışan verileri tutar",
        nokta: [1090, 300],
        yer: [1540, 120],
        sola: true,
      },
      {
        metin: "Kapanınca da saklar",
        nokta: [640, 616],
        yer: [90, 820],
      },
    ],
  },
};
