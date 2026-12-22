/**
 * Güvenli çalışma ortamının (WebAssembly) programı durdurma nedenleri (0.7.10B). Nedeni Rust
 * bildirir; burada yalnız Türkçe açıklama vardır. Satır, durmanın gerçekleştiği yere en yakın
 * öğrenci satırıdır; hatanın asıl nedeni daha önceki bir satır olabilir.
 */
import type { Tuzak } from "./types.ts";

interface Aciklama {
  ad: string;
  oneri: string;
}

const NEDENLER: Record<string, Aciklama> = {
  sifiraBolme: {
    ad: "Sıfıra bölme",
    oneri:
      "Bölmeden ya da % işleminden önce bölenin sıfır olup olmadığını denetle.",
  },
  diziSiniri: {
    ad: "Dizi sınırının dışına çıkıldı",
    oneri:
      "Geçerli indisler 0 ile eleman sayısının bir eksiği arasındadır. Döngü koşulunu denetle; <= yerine < gerekiyor olabilir.",
  },
  tamsayiTasmasi: {
    ad: "Tam sayı taşması",
    oneri:
      "Sonuç bu türün sınırlarına sığmadı. Daha geniş bir tür (long long) kullan ya da işlemden önce sınırı denetle.",
  },
  gecersizKaydirma: {
    ad: "Geçersiz bit kaydırma",
    oneri:
      "Kaydırma miktarı negatif olamaz ve türün bit sayısından küçük olmalıdır.",
  },
  bosIsaretci: {
    ad: "Boş işaretçi kullanıldı",
    oneri:
      "İşaretçi nullptr iken * ya da -> ile kullanıldı. Kullanmadan önce boş olup olmadığını denetle.",
  },
  gecersizIsaretci: {
    ad: "Geçersiz bellek adresi",
    oneri:
      "Program kendisine ait olmayan bir adrese erişti. Başlatılmamış işaretçi ve dizi dışına çıkan işaretçi hesabı en sık nedenlerdir.",
  },
  eksikReturn: {
    ad: "Fonksiyon değer döndürmeden bitti",
    oneri:
      "Değer döndüren fonksiyonun her çıkış yolunda return olmalı. Hiçbir koşula uymayan durumu denetle.",
  },
  gecersizDonusum: {
    ad: "Sığmayan sayı dönüşümü",
    oneri:
      "Ondalıklı sayı, dönüştürüldüğü tam sayı türüne sığmıyor ya da geçerli bir sayı değil.",
  },
  gecersizDeger: {
    ad: "Türün alamayacağı bir değer okundu",
    oneri:
      "Başlatılmamış bir bool ya da enum okunmuş olabilir. Değişkenlere ilk değer ver.",
  },
  gecersizCagri: {
    ad: "Geçersiz fonksiyon çağrısı",
    oneri:
      "Fonksiyon işaretçisi boş ya da türü fonksiyonla uyuşmuyor olabilir.",
  },
  tanimsizDavranis: {
    ad: "Tanımsız davranış",
    oneri:
      "Program, C++ kurallarının sonucunu belirlemediği bir işlem yaptı. Gösterilen satırdaki işlemi denetle.",
  },
  yiginTasmasi: {
    ad: "Yığın taştı",
    oneri:
      "Kendini çağıran fonksiyon durma koşuluna ulaşmıyor ya da çok büyük bir yerel dizi var. Durma koşulunu denetle.",
  },
  bellekSiniri: {
    ad: "Bellek sınırı aşıldı",
    oneri:
      "Program izin verilenden fazla bellek istedi. Bitmeyen bir döngüde büyüyen vector ya da silinmeyen new olabilir.",
  },
  yakalanmayanIstisna: {
    ad: "Yakalanmayan istisna",
    oneri:
      "Program bir istisna fırlattı ve onu yakalayan catch yok. Hata iletisi varsa çıktının altındadır. Bu ortam std::thread desteklemez; iş parçacığı başlatmak da istisna oluşturur.",
  },
  durduruldu: {
    ad: "abort çağrıldı",
    oneri:
      "Program kendini durdurdu. Başarısız bir assert, abort çağrısı ya da aynı belleğin iki kez silinmesi olabilir.",
  },
};

const BILINMEYEN: Aciklama = {
  ad: "Program durduruldu",
  oneri:
    "Çalışma ortamı geçersiz bir işlem saptadı. Son değiştirdiğin satırları denetle.",
};

const KUTUPHANE_DENETIMI: Aciklama = {
  ad: "Standart kütüphane geçersiz bir işlem saptadı",
  oneri:
    "Boş bir kapta front(), back() ya da pop_back(), değer taşımayan optional ve geçersiz yineleyici en sık nedenlerdir. Kütüphanenin iletisi hata çıktısındadır.",
};

/**
 * `hataCiktisi`: standart kütüphane, durdurmadan önce nedenini hata çıktısına yazar. Yalnız
 * tanınan ileti daha açık bir ada çevrilir.
 */
export function tuzakAciklamasi(t: Tuzak, hataCiktisi = ""): Aciklama {
  const denetim =
    t.neden === "durduruldu" &&
    /libc\+\+ Hardening assertion .*$/m.exec(hataCiktisi)?.[0];
  if (denetim)
    return /out of bounds|out-of-bounds/.test(denetim)
      ? (NEDENLER.diziSiniri ?? KUTUPHANE_DENETIMI)
      : KUTUPHANE_DENETIMI;
  return NEDENLER[t.neden] ?? BILINMEYEN;
}

/** Tek satırlık özet: "Sıfıra bölme (5. satır)". */
export function tuzakBasligi(t: Tuzak, hataCiktisi = ""): string {
  const { ad } = tuzakAciklamasi(t, hataCiktisi);
  return t.satir === null ? ad : `${ad} (${t.satir}. satır)`;
}

export const TUZAK_NEDENLERI = Object.keys(NEDENLER);
