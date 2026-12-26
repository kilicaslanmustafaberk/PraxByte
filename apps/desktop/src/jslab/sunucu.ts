import type { SunucuYaniti } from "./motor/motor.ts";

/** `fetch` derslerinin örnek sunucusu. Gerçek ağ yoktur; yanıtlar uygulamayla gelir. */
export const KOK = "https://ornek.praxbyte";
export const ORNEK_SUNUCU: Record<string, SunucuYaniti> = {
  [`${KOK}/urunler.json`]: {
    govde: [
      { id: 1, ad: "Defter", fiyat: 45, stok: 12 },
      { id: 2, ad: "Kalem", fiyat: 15, stok: 0 },
      { id: 3, ad: "Çanta", fiyat: 420, stok: 3 },
    ],
  },
  [`${KOK}/ogrenciler.json`]: {
    govde: [
      { no: 101, ad: "Ada", not: 85 },
      { no: 102, ad: "Berk", not: 42 },
      { no: 103, ad: "Ceyda", not: 70 },
    ],
  },
  [`${KOK}/hava.json`]: { govde: { sehir: "Ankara", derece: 7 }, sure: 500 },
  [`${KOK}/bozuk.json`]: { govde: "{ad: Ada}" },
  [`${KOK}/hata`]: { durum: 500, govde: { hata: "Sunucu hatası" } },
  [`POST ${KOK}/siparis`]: { durum: 201, yanki: true },
};
