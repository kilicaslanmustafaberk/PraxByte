import { cev } from "../dil/index.ts";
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
    ad: cev("Sıfıra bölme"),
    oneri: cev(
      "Bölmeden ya da % işleminden önce bölenin sıfır olup olmadığını denetle.",
    ),
  },
  diziSiniri: {
    ad: cev("Dizi sınırının dışına çıkıldı"),
    oneri: cev(
      "Geçerli indisler 0 ile eleman sayısının bir eksiği arasındadır. Döngü koşulunu denetle; <= yerine < gerekiyor olabilir.",
    ),
  },
  tamsayiTasmasi: {
    ad: cev("Tam sayı taşması"),
    oneri: cev(
      "Sonuç bu türün sınırlarına sığmadı. Daha geniş bir tür (long long) kullan ya da işlemden önce sınırı denetle.",
    ),
  },
  gecersizKaydirma: {
    ad: cev("Geçersiz bit kaydırma"),
    oneri: cev(
      "Kaydırma miktarı negatif olamaz ve türün bit sayısından küçük olmalıdır.",
    ),
  },
  bosIsaretci: {
    ad: cev("Boş işaretçi kullanıldı"),
    oneri: cev(
      "İşaretçi nullptr iken * ya da -> ile kullanıldı. Kullanmadan önce boş olup olmadığını denetle.",
    ),
  },
  gecersizIsaretci: {
    ad: cev("Geçersiz bellek adresi"),
    oneri: cev(
      "Program kendisine ait olmayan bir adrese erişti. Başlatılmamış işaretçi ve dizi dışına çıkan işaretçi hesabı en sık nedenlerdir.",
    ),
  },
  eksikReturn: {
    ad: cev("Fonksiyon değer döndürmeden bitti"),
    oneri: cev(
      "Değer döndüren fonksiyonun her çıkış yolunda return olmalı. Hiçbir koşula uymayan durumu denetle.",
    ),
  },
  gecersizDonusum: {
    ad: cev("Sığmayan sayı dönüşümü"),
    oneri: cev(
      "Ondalıklı sayı, dönüştürüldüğü tam sayı türüne sığmıyor ya da geçerli bir sayı değil.",
    ),
  },
  gecersizDeger: {
    ad: cev("Türün alamayacağı bir değer okundu"),
    oneri: cev(
      "Başlatılmamış bir bool ya da enum okunmuş olabilir. Değişkenlere ilk değer ver.",
    ),
  },
  gecersizCagri: {
    ad: cev("Geçersiz fonksiyon çağrısı"),
    oneri: cev(
      "Fonksiyon işaretçisi boş ya da türü fonksiyonla uyuşmuyor olabilir.",
    ),
  },
  tanimsizDavranis: {
    ad: cev("Tanımsız davranış"),
    oneri: cev(
      "Program, C++ kurallarının sonucunu belirlemediği bir işlem yaptı. Gösterilen satırdaki işlemi denetle.",
    ),
  },
  yiginTasmasi: {
    ad: cev("Yığın taştı"),
    oneri: cev(
      "Kendini çağıran fonksiyon durma koşuluna ulaşmıyor ya da çok büyük bir yerel dizi var. Durma koşulunu denetle.",
    ),
  },
  bellekSiniri: {
    ad: cev("Bellek sınırı aşıldı"),
    oneri: cev(
      "Program izin verilenden fazla bellek istedi. Bitmeyen bir döngüde büyüyen vector ya da silinmeyen new olabilir.",
    ),
  },
  yakalanmayanIstisna: {
    ad: cev("Yakalanmayan istisna"),
    oneri: cev(
      "Program bir istisna fırlattı ve onu yakalayan catch yok. Hata iletisi varsa çıktının altındadır. Bellek sınırı dolarsa new ve vector da böyle bir istisna (std::bad_alloc) fırlatır; büyüyen bir döngü varsa önce ona bak. Bu ortam std::thread desteklemez; iş parçacığı başlatmak da istisna oluşturur.",
    ),
  },
  durduruldu: {
    ad: cev("abort çağrıldı"),
    oneri: cev(
      "Program kendini durdurdu. Başarısız bir assert, abort çağrısı ya da aynı belleğin iki kez silinmesi olabilir.",
    ),
  },
};

const BILINMEYEN: Aciklama = {
  ad: cev("Program durduruldu"),
  oneri: cev(
    "Çalışma ortamı geçersiz bir işlem saptadı. Son değiştirdiğin satırları denetle.",
  ),
};

const KUTUPHANE_DENETIMI: Aciklama = {
  ad: cev("Standart kütüphane geçersiz bir işlem saptadı"),
  oneri: cev(
    "Boş bir kapta front(), back() ya da pop_back(), değer taşımayan optional ve geçersiz yineleyici en sık nedenlerdir. Kütüphanenin iletisi hata çıktısındadır.",
  ),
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
  return t.satir === null ? ad : cev("{0} ({1}. satır)", ad, t.satir);
}

export const TUZAK_NEDENLERI = Object.keys(NEDENLER);
