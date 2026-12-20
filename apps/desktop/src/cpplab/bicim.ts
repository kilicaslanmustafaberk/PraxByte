import type { CalismaSonucu, CppHata, DerlemeSonucu } from "./types.ts";

/**
 * C++ laboratuvarı arayüzünün saf yardımcıları (0.7.3B): örnek adları, durum ve hata
 * metinleri. Sahte çıktı üretmez; yalnız Rust'tan gelen sonucu öğrencinin anlayacağı
 * Türkçe cümleye çevirir. Ham ileti her zaman ayrıca gösterilir.
 */

/** Rust'taki sabit örnek adına karşılık gelen Türkçe ad ve kısa açıklama. */
export const ORNEK_BILGI: Record<string, { ad: string; aciklama: string }> = {
  merhaba: {
    ad: "Merhaba, girdi oku",
    aciklama:
      "Program girdisinden bir satır okur ve ekrana selam yazar. Çalıştırmadan önce Konsol sekmesindeki girdi alanına adını yaz.",
  },
  "derleme-hatasi": {
    ad: "Derleme hatası",
    aciklama:
      "Bilerek yanlış yazılmış bir program. Derleyicinin hatayı nasıl bildirdiğini Sorunlar sekmesinde gör.",
  },
  "sonsuz-dongu": {
    ad: "Bitmeyen döngü",
    aciklama:
      "Hiç bitmeyen bir döngü. Durdur düğmesini ya da süre sınırını denemek içindir.",
  },
};

export function ornekAdi(ad: string): string {
  return ORNEK_BILGI[ad]?.ad ?? ad;
}

/** Ekranın aşaması. "bos": henüz çalıştırılmadı ya da örnek değişti. */
export type Asama =
  | "bos"
  | "derleniyor"
  | "calisiyor"
  | "basarili"
  | "derlemeHatasi"
  | "durduruldu"
  | "sinir"
  | "hata";

export interface DurumMetni {
  asama: Asama;
  metin: string;
}

const SINIR_METNI: Record<string, string> = {
  zamanAsimi: "Çalışma süresi aşıldı; program durduruldu.",
  cpuSiniri: "Çalışma süresi aşıldı; program durduruldu.",
  bellekSiniri: "Program bellek sınırını aştı; durduruldu.",
  ciktiSiniri: "Program çok fazla çıktı üretti; durduruldu.",
  diskSiniri: "Program disk sınırını aştı; durduruldu.",
};

/** Derleme sonucunu aşamaya çevirir. */
export function derlemeDurumu(d: DerlemeSonucu): DurumMetni {
  if (d.basarili) return { asama: "basarili", metin: "Derleme başarılı." };
  if (d.durum === "iptal")
    return { asama: "durduruldu", metin: "Derleme iptal edildi." };
  const sinir = SINIR_METNI[d.durum];
  if (sinir && d.durum !== "bitti")
    return {
      asama: "sinir",
      metin: `Derleme sınırı aşıldı: ${sinir.toLowerCase()}`,
    };
  return { asama: "derlemeHatasi", metin: "Derleme başarısız oldu." };
}

/**
 * Çalışma sonucunu aşamaya çevirir. Program iptalden önce kendiliğinden bittiyse sonuç
 * "bitti" gelir ve başarı sayılır; iptal hatası gösterilmez.
 */
export function calismaDurumu(c: CalismaSonucu): DurumMetni {
  if (c.durum === "bitti")
    return c.cikis === 0
      ? { asama: "basarili", metin: "Program başarıyla bitti." }
      : {
          asama: "hata",
          metin: `Program hata koduyla bitti (çıkış kodu ${c.cikis}).`,
        };
  if (c.durum === "iptal")
    return { asama: "durduruldu", metin: "Çalıştırma iptal edildi." };
  return {
    asama: "sinir",
    metin: SINIR_METNI[c.durum] ?? `Program durduruldu (${c.durum}).`,
  };
}

/** Rust hata türünü kısa Türkçe başlığa çevirir; ayrıntı ham iletide kalır. */
export function hataBasligi(h: CppHata): string {
  switch (h.tur) {
    case "paketYok":
      return "C++ dil paketi bulunamadı.";
    case "paketSurum":
    case "paketBozuk":
      return "Dil paketi doğrulanamadı.";
    case "kapali":
      return "Bu kod çalıştırılamaz: şimdilik yalnız hazır örnekler çalışır.";
    case "kullanilamaz":
      return "C++ laboratuvarı yalnız masaüstü uygulamasında kullanılabilir.";
    case "yalitim":
      return "Güvenli çalışma alanı hazırlanamadı.";
    case "profil":
      return "Profil oturumu doğrulanamadı. Bir profille yeniden giriş yapın.";
    case "eskiOturum":
      return "Laboratuvar oturumu kapandı. Ekranı yeniden açın.";
    case "derlemeYok":
      return "Önce kodun başarıyla derlenmesi gerekiyor.";
    default:
      return "İşlem tamamlanamadı.";
  }
}

/** Atılması gereken (eski istek/oturum) yanıt mı? Bunlar kullanıcıya hata olarak gösterilmez. */
export function eskiYanitMi(h: CppHata): boolean {
  return h.tur === "eskiIstek" || h.tur === "eskiSonuc";
}

export function hataya(e: unknown): CppHata {
  if (e && typeof e === "object" && "tur" in e && "mesaj" in e)
    return e as CppHata;
  return { tur: "sistem", mesaj: e instanceof Error ? e.message : String(e) };
}

export function sureMetni(ms: number): string {
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} sn`;
}
