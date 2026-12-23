import { hataMetni } from "../app/hataMetni.ts";
import { tuzakBasligi } from "./tuzak.ts";
import type { CalismaSonucu, CppHata, DerlemeSonucu } from "./types.ts";

/**
 * C++ laboratuvarı arayüzünün saf yardımcıları (0.7.3B): örnek adları, durum ve hata
 * metinleri. Sahte çıktı üretmez; yalnız Rust'tan gelen sonucu öğrencinin anlayacağı
 * Türkçe cümleye çevirir. Ham ileti her zaman ayrıca gösterilir.
 */

/** Sol paneldeki konu başlıkları; sıra ekrandaki sıradır. */
export const ORNEK_GRUPLARI = [
  "Başlangıç",
  "Koşullar",
  "Döngüler",
  "Diziler",
  "Güvenli programlama",
  "Küçük uygulamalar",
  "Fonksiyonlar ve ileri konular",
  "Laboratuvar denemeleri",
  // Bitirme projesi örnek çözümleri yalnız projeden açılınca listede görünür.
  "Proje çözümleri",
] as const;
export type OrnekGrubu = (typeof ORNEK_GRUPLARI)[number];

export interface OrnekBilgisi {
  ad: string;
  aciklama: string;
  grup: OrnekGrubu;
  /** Öğrencinin bu örnekte göreceği kavram. */
  hedef?: string;
  /** İlgili dersin değişmez kimliği (lessons/cpp). */
  ders?: string;
}

/**
 * Rust'taki sabit örnek adına karşılık gelen Türkçe bilgiler. Kaynak, örnek girdi ve beklenen
 * çıktı Rust'taki güvenilir listededir (crates/cpplab/src/sabit.rs); burada yalnız metin vardır.
 */
export const ORNEK_BILGI: Record<string, OrnekBilgisi> = {
  "merhaba-dunya": {
    ad: "Merhaba Dünya",
    grup: "Başlangıç",
    aciklama: "Ekrana iki satır yazan en kısa program.",
    hedef: "main fonksiyonu, std::cout ve satır sonu (\\n).",
    ders: "cpp.c01-ilk-program",
  },
  "toplam-temel": {
    ad: "Toplama: ilk adım",
    grup: "Başlangıç",
    aciklama:
      "Girdiden iki sayı okur, toplar ve yazar. Girdi denetimi bilerek sonraki örneğe bırakılmıştır.",
    hedef: "Değişken, std::cin ile okuma ve toplama.",
    ders: "cpp.c02-cin",
  },
  "iki-sayi-toplam": {
    ad: "İki sayının toplamı: girdi denetimiyle",
    grup: "Başlangıç",
    aciklama:
      "Girdiden iki tam sayı okur ve toplar. Çok büyük sayılar taşma olmasın diye reddedilir.",
    hedef: "std::cin ile okuma ve okumanın başarılı olup olmadığını denetleme.",
    ders: "cpp.c02-cin",
  },
  "yas-sor": {
    ad: "Soru sor ve yanıtı oku",
    grup: "Başlangıç",
    aciklama:
      "Ekrana bir soru yazar, yanındaki yanıtı okur ve ekrana geri yazar. Konsolu tanımak için iyi bir başlangıçtır.",
    hedef: "std::cout ile soru yazma ve std::cin ile sayı okuma.",
    ders: "cpp.c02-cin",
  },
  "isim-al": {
    ad: "Kullanıcıdan isim alma",
    grup: "Başlangıç",
    aciklama:
      "Önce soru yazar, sonra girdiden bir satır okuyup selam verir. Boşluklu adlar da okunur.",
    hedef: "std::getline ile satır okuma ve boş girdi kontrolü.",
    ders: "cpp.c06-getline",
  },
  "dort-islem": {
    ad: "Dört işlem",
    grup: "Başlangıç",
    aciklama:
      "İki sayıyla toplama, çıkarma, çarpma ve tam sayı bölmesi yapar; sıfıra bölmeyi engeller.",
    hedef: "Aritmetik işleçler, tam sayı bölmesi ve kalan (%).",
    ders: "cpp.c03-aritmetik",
  },
  sicaklik: {
    ad: "Sıcaklık dönüşümü",
    grup: "Başlangıç",
    aciklama:
      "Celsius değerini Fahrenheit'a çevirir ve bir ondalık basamakla yazar.",
    hedef: "double türü, ondalık hesap ve std::setprecision.",
    ders: "cpp.c03-tur-donusumleri",
  },
  "harf-notu": {
    ad: "Harf notu hesaplama",
    grup: "Koşullar",
    aciklama:
      "0–100 arası puanı harf notuna çevirir. Aralık dışındaki puan reddedilir.",
    hedef: "if / else if zinciri ve aralık denetimi.",
    ders: "cpp.c04-if-else",
  },
  "sinif-gecme": {
    ad: "Sınıf geçme",
    grup: "Koşullar",
    aciklama:
      "Vize %40, final %60 ağırlıkla ortalama hesaplar. Geçmek için ortalama ve final en az 50 olmalı.",
    hedef: "Mantıksal VE (&&) ile iki koşulu birlikte denetleme.",
    ders: "cpp.c04-karsilastirma-mantiksal",
  },
  "en-buyuk-sayi": {
    ad: "En büyük sayıyı bulma",
    grup: "Koşullar",
    aciklama: "Üç sayıdan en büyüğünü adım adım karşılaştırarak bulur.",
    hedef: "Karşılaştırma işleçleri ve ara değişken kullanımı.",
    ders: "cpp.c04-kosul-ifadesi",
  },
  "market-indirimi": {
    ad: "Market indirimi",
    grup: "Koşullar",
    aciklama:
      "200 TL ve üzerine %10, 500 TL ve üzerine %15 indirim uygular. Para kuruş olarak hesaplanır.",
    hedef: "Kademeli koşullar ve parada ondalık yerine tam sayı kullanma.",
    ders: "cpp.c04-if-else",
  },
  "otopark-ucreti": {
    ad: "Otopark ücreti",
    grup: "Koşullar",
    aciklama:
      "İlk saat 40 TL, başlayan her ek saat 25 TL, günlük en çok 300 TL.",
    hedef: "Yukarı yuvarlayan tam sayı bölmesi ve üst sınır koşulu.",
    ders: "cpp.c04-if-else",
  },
  "carpim-tablosu": {
    ad: "Çarpım tablosu",
    grup: "Döngüler",
    aciklama: "Girilen sayının 1'den 10'a kadar katlarını yazar.",
    hedef: "for döngüsü ve sayaç değişkeni.",
    ders: "cpp.c05-for-dongusu",
  },
  faktoriyel: {
    ad: "Faktöriyel",
    grup: "Döngüler",
    aciklama:
      "n! değerini hesaplar. 21! 64 bitlik sayıya sığmadığı için en çok 20 kabul edilir.",
    hedef: "Biriktiren döngü ve taşma sınırı.",
    ders: "cpp.c05-dongu-kaliplari",
  },
  "asal-sayi": {
    ad: "Asal sayı kontrolü",
    grup: "Döngüler",
    aciklama: "Böleni karekökü geçmeden arar; bölen bulununca döngüden çıkar.",
    hedef: "break ile erken çıkış ve verimli döngü sınırı.",
    ders: "cpp.c05-break-continue",
  },
  fibonacci: {
    ad: "Fibonacci",
    grup: "Döngüler",
    aciklama: "İlk n Fibonacci terimini yazar (en çok 50).",
    hedef: "Önceki iki değeri güncelleyerek ilerleyen döngü.",
    ders: "cpp.c05-while-dowhile",
  },
  "yildiz-ucgen": {
    ad: "Yıldızlarla üçgen",
    grup: "Döngüler",
    aciklama: "Girilen yükseklikte, ortalanmış bir yıldız üçgeni çizer.",
    hedef: "İç içe döngüler: satır ve sütun sayacı.",
    ders: "cpp.c05-ic-ice-donguler",
  },
  "yildiz-sekilleri": {
    ad: "Yıldızlarla kare ve üçgenler",
    grup: "Döngüler",
    aciklama:
      "Aynı satır fonksiyonuyla kare, sola ve sağa dayalı üçgen ile ters üçgen çizer.",
    hedef: "Şekli “kaç boşluk, kaç yıldız” sorusuna indirgemek.",
    ders: "cpp.c05-ic-ice-donguler",
  },
  "cin-ve-getline": {
    ad: "cin ile getline farkı",
    grup: "Başlangıç",
    aciklama:
      "Sayıdan sonra getline kullanınca neden boş satır geldiğini ve >> ile getline farkını gösterir.",
    hedef: ">> boşlukta durur, getline satırın tamamını okur.",
    ders: "cpp.c06-getline",
  },
  "tamsayi-bolme": {
    ad: "Tamsayı bölmesi ve kalan",
    grup: "Başlangıç",
    aciklama:
      "17 elma 5 kişiye bölününce tam payı, artanı ve küsuratlı sonucu yazar.",
    hedef: "int / int küsuratı atar; dönüşüm bölmeden önce yapılmalıdır.",
    ders: "cpp.c03-aritmetik",
  },
  "pointer-temel": {
    ad: "Pointer ile değer değiştirme",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "Pointer üzerinden değer okur ve değiştirir; bulunamayan değer için nullptr döndürür.",
    hedef: "Adres, * ile erişim ve nullptr denetimi.",
    ders: "cpp.c09-pointer-mantigi",
  },
  "dinamik-bellek": {
    ad: "new, vector ve unique_ptr",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "Belleği elle almayı, vector’ü ve unique_ptr’ı aynı programda karşılaştırır.",
    hedef: "Alınan belleği kimin, ne zaman geri verdiğini görmek.",
    ders: "cpp.c10-dinamik-bellek",
  },
  "kalitim-sekiller": {
    ad: "Kalıtım ve çok biçimlilik",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "Farklı şekilleri tek listede tutar; her şekil kendi alanını hesaplar.",
    hedef: "virtual, override ve taban sınıf üzerinden kullanım.",
    ders: "cpp.c13-cok-bicimlilik",
  },
  ozyineleme: {
    ad: "Özyineleme: çağrıları izle",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "Faktöriyeli kendini çağıran fonksiyonla hesaplar; her çağrıyı içeriden yazar.",
    hedef: "Durma koşulu ve çağrıların ters sırayla dönmesi.",
    ders: "cpp.c07-ozyineleme",
  },
  "kelime-sayaci": {
    ad: "map ile kelime sayacı",
    grup: "Küçük uygulamalar",
    aciklama:
      "Girilen kelimelerin kaç kez geçtiğini sayar ve en çok geçeni yazar.",
    hedef: "std::map ile anahtar–değer eşlemesi.",
    ders: "cpp.c16-map",
  },
  "not-ortalamasi": {
    ad: "Not ortalaması",
    grup: "Diziler",
    aciklama:
      "Önce not sayısını, sonra notları okur ve ortalamayı iki basamakla yazar.",
    hedef: "Diziye okuma, toplam ve ortalama.",
    ders: "cpp.c06-diziler",
  },
  "en-buyuk-en-kucuk": {
    ad: "En büyük ve en küçük değer",
    grup: "Diziler",
    aciklama: "Dizideki en büyük ve en küçük değeri tek geçişte bulur.",
    hedef: "İlk elemanla başlayıp diziyi tarama.",
    ders: "cpp.c06-diziler",
  },
  "ortalama-ustu": {
    ad: "Ortalamanın üstündekiler",
    grup: "Diziler",
    aciklama: "Ortalamayı hesaplar, sonra ortalamadan yüksek notları yazar.",
    hedef: "Diziyi iki kez gezme: önce hesap, sonra seçim.",
    ders: "cpp.c06-diziler",
  },
  "basit-siralama": {
    ad: "Basit sıralama",
    grup: "Diziler",
    aciklama: "Kabarcık sıralamasıyla sayıları küçükten büyüğe dizer.",
    hedef: "Komşu elemanları karşılaştırıp yer değiştirme.",
    ders: "cpp.c22-siralama",
  },
  "matris-islemleri": {
    ad: "Matris işlemleri",
    grup: "Diziler",
    aciklama:
      "İki 2×2 matrisin toplamını ve çarpımını hesaplar. Girdi satır satır 8 sayıdır.",
    hedef: "İki boyutlu dizi ve üç katlı döngü.",
    ders: "cpp.c06-cok-boyutlu-diziler",
  },
  "fonksiyon-cagrisi": {
    ad: "Fonksiyon çağrısı",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "kare ve kup fonksiyonlarıyla hesap yapar; kup, kare fonksiyonunu çağırır.",
    hedef: "Fonksiyon tanımı, parametre ve dönüş değeri.",
    ders: "cpp.c07-fonksiyon-temel",
  },
  "referans-degistirme": {
    ad: "Referansla değer değiştirme",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "İki değişkenin değerini referans parametre alan bir fonksiyonla takas eder.",
    hedef: "Referans parametre (int&) ile çağıranın değişkenini değiştirme.",
    ders: "cpp.c09-referanslar",
  },
  "sinif-nesne": {
    ad: "Sınıf ve nesne",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "Banka hesabı sınıfı para yatırır, çeker; geçersiz tutarı ve yetersiz bakiyeyi reddeder.",
    hedef: "Sınıf, kurucu, üye fonksiyon ve private veri.",
    ders: "cpp.c12-sinif-nesne",
  },
  "vector-kullanimi": {
    ad: "Vector kullanımı",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "Girdi bitene kadar sayı okur (en çok 1000); adet, toplam ve son elemanı yazar. Sayı olmayan girdide durduğunu bildirir.",
    hedef: "std::vector, push_back, size ve back.",
    ders: "cpp.c16-vector",
  },
  "stl-siralama": {
    ad: "STL ile sıralama",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "Adları bayt değerine göre sıralar (Türkçe alfabe sırası değildir), sonra kararlı sıralamayla en kısa adı bulur.",
    hedef: "std::sort, std::stable_sort ve karşılaştırma lambdası.",
    ders: "cpp.c17-algoritmalar",
  },
  lambda: {
    ad: "Lambda",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "count_if ile çift sayıları sayar, transform ile yakalanan çarpanı uygular.",
    hedef: "Lambda ifadesi ve değişken yakalama ([carpan]).",
    ders: "cpp.c17-lambda",
  },
  raii: {
    ad: "RAII",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "Kaynak nesneleri kapsam bitince ters sırayla kendiliğinden kapanır.",
    hedef: "Kurucu ve yıkıcıyla kaynak yönetimi.",
    ders: "cpp.c19-raii",
  },
  "guvenli-okuma": {
    ad: "Yanlış girişte yeniden sorma",
    grup: "Güvenli programlama",
    aciklama:
      "Geçerli bir yaş yazılana kadar yeniden sorar. “Çalışırken yaz” kipinde denemek daha anlaşılırdır.",
    hedef: "std::cin hata durumu, clear ve ignore.",
    ders: "cpp.c15-hata-stratejileri",
  },
  "tasma-denetimi": {
    ad: "Taşmayı önceden yakalama",
    grup: "Güvenli programlama",
    aciklama:
      "İki int toplanmadan önce sonucun int türüne sığıp sığmadığına bakar.",
    hedef: "numeric_limits, taşma denetimi ve long long.",
    ders: "cpp.c02-veri-turleri",
  },
  "dizi-siniri": {
    ad: "Dizi sınırını denetleme",
    grup: "Güvenli programlama",
    aciklama:
      "Kullanıcının verdiği sıra numarasını diziye erişmeden önce denetler.",
    hedef: "Dizi indisi, sınır denetimi ve tanımsız davranış.",
    ders: "cpp.c06-diziler",
  },
  "para-bicimi": {
    ad: "Kuruşla para hesabı",
    grup: "Küçük uygulamalar",
    aciklama:
      "Kuruş olarak tutulan tutarı TL biçiminde yazar ve yüzdesini yuvarlayarak hesaplar.",
    hedef: "Bölme, kalan ve tamsayıyla yuvarlama.",
    ders: "cpp.c07-parametre-donus",
  },
  "fiyat-okuma": {
    ad: "Fiyat metnini kuruşa çevirme",
    grup: "Küçük uygulamalar",
    aciklama: "“12.50” metnini karakter karakter okuyup 1250 kuruşa çevirir.",
    hedef: "string gezme, find ve rakam karakterinden sayı elde etme.",
    ders: "cpp.c06-string-temel",
  },
  "sepet-toplami": {
    ad: "Sepet toplamı",
    grup: "Küçük uygulamalar",
    aciklama:
      "Adet ve fiyat satırlarını okur, geçersiz satırı atlar ve toplamı yazar.",
    hedef: "Döngüde biriktirme, continue ve break.",
    ders: "cpp.c05-dongu-kaliplari",
  },
  "atm-simulasyonu": {
    ad: "ATM simülasyonu",
    grup: "Küçük uygulamalar",
    aciklama:
      "Bakiye gösterme, para çekme ve yatırma seçeneklerini uygulayan küçük bir menü.",
    hedef: "Menü döngüsü ve değişiklikten önce denetim.",
    ders: "cpp.c05-while-dowhile",
  },
  "gider-takibi": {
    ad: "Kişisel gider özeti",
    grup: "Küçük uygulamalar",
    aciklama: "Harcamaları türlerine göre toplar, en çok harcanan türü bulur.",
    hedef: "Paralel diziler, arama ve özet çıkarma.",
    ders: "cpp.c06-diziler",
  },
  "proje-market-fisi": {
    ad: "Proje çözümü: Market fişi",
    grup: "Proje çözümleri",
    aciklama:
      "Kuruş cinsinden tamsayı hesapla ara toplam, indirim ve KDV'li toplam.",
    hedef: "Yuvarlama hatası olmadan para hesabı ve girdi doğrulama.",
  },
  "proje-ogrenci-notlari": {
    ad: "Proje çözümü: Öğrenci not sistemi",
    grup: "Proje çözümleri",
    aciklama:
      "struct ve vector ile not kayıtları; kaydetme, geri okuma ve bozuk kayıt denetimi.",
    hedef: "Veri kaybetmeden kayıt yazma ve okuma.",
  },
  "proje-envanter": {
    ad: "Proje çözümü: Envanter yönetimi",
    grup: "Proje çözümleri",
    aciklama:
      "Sınıf, map, istisna ve unique_ptr ile stok ekleme, çıkarma, arama ve rapor.",
    hedef: "Stok eksiye düşmeden hata yönetimi ve kaynak sahipliği.",
  },
  merhaba: {
    ad: "Merhaba, girdi oku",
    grup: "Laboratuvar denemeleri",
    aciklama:
      "Program girdisinden bir satır okur ve ekrana selam yazar. Çalıştırınca Konsol sekmesine adını yazıp Enter'a bas.",
  },
  "derleme-hatasi": {
    ad: "Derleme hatası",
    grup: "Laboratuvar denemeleri",
    aciklama:
      "Bilerek yanlış yazılmış bir program. Derleyicinin hatayı nasıl bildirdiğini Sorunlar sekmesinde gör.",
  },
  "sonsuz-dongu": {
    ad: "Bitmeyen döngü",
    grup: "Laboratuvar denemeleri",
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
/** Windows'un süreci durdurduğu hata kodları (0xC…). `return -1` bunlardan değildir. */
export function coktu(cikis: number): boolean {
  return Math.floor(cikis / 0x10000000) === 0xc;
}

/** Çıkış kodu programda yazıldığı gibi: 4294967295 yerine -1; çökme kodları onaltılık. */
export function cikisKodu(cikis: number): string {
  return coktu(cikis)
    ? `0x${cikis.toString(16).toUpperCase()}`
    : String(cikis | 0);
}

export function calismaDurumu(c: CalismaSonucu): DurumMetni {
  if (c.tuzak)
    return {
      asama: c.tuzak.neden === "bellekSiniri" ? "sinir" : "hata",
      metin: `Program durduruldu: ${tuzakBasligi(c.tuzak, c.stderr)}.`,
    };
  if (c.durum === "bitti") {
    if (c.cikis === 0)
      return { asama: "basarili", metin: "Program başarıyla bitti." };
    return {
      asama: "hata",
      metin: coktu(c.cikis)
        ? "Program çalışırken çöktü."
        : "Program hata koduyla bitti.",
    };
  }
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
      return "Profil oturumu doğrulanamadı. Bir profille yeniden giriş yap.";
    case "eskiOturum":
      return "Laboratuvar oturumu kapandı. Ekranı yeniden aç.";
    case "derlemeYok":
      return "Önce kodun başarıyla derlenmesi gerekiyor.";
    case "eskiSurum":
      return "Kod bu sırada değişti. Yeniden derle.";
    case "kayit":
      return "Dosya kaydedilemedi; kod derlenmedi. Yazdıkların editörde duruyor.";
    case "wasiYok":
      return "Kendi kodunu çalıştıran C++ paketi bulunamadı.";
    case "wasiSurum":
      return "Kendi kodunu çalıştıran C++ paketinin sürümü bu uygulamaya uygun değil.";
    case "wasiBozuk":
      return "Kendi kodunu çalıştıran C++ paketi eksik ya da değiştirilmiş. Paketi yeniden kur.";
    case "wasiEksik":
      return "Kendi kodunu derlemek için gereken Microsoft Visual C++ kitaplığı bulunamadı.";
    case "guvenilmeyen":
      return "Bu kod yerel derleyiciyle çalıştırılamaz.";
    case "kaynakBuyuk":
      return "Dosya çok büyük; en çok 256 KiB derlenebilir.";
    case "diskDolu":
      return "Derleme için yeterli disk alanı yok.";
    case "dosyaYok":
      return "Çalışma dosyası bulunamadı.";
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
  return { tur: "sistem", mesaj: hataMetni(e) };
}

/** Kodun nerede çalıştığını öğrenciye anlatan kısa etiket ve açıklama (0.7.10B). */
export function ortamBilgisi(ogrenci: boolean): { ad: string; not: string } {
  return ogrenci
    ? {
        ad: "Güvenli ortam · WebAssembly",
        not: "Kendi dosyan WebAssembly'ye çevrilir ve bilgisayarının dosyalarına, ağına ve programlarına erişemeyen kapalı bir ortamda çalışır. Dil ve standart kütüphane aynıdır; işletim sistemi özellikleri (windows.h, system, iş parçacıkları) yoktur.",
      }
    : {
        ad: "Yerel derleyici · hazır örnek",
        not: "Hazır örnek LLVM-MinGW ile Windows programına çevrilir ve yalıtılmış bir süreçte çalışır.",
      };
}

export function sureMetni(ms: number): string {
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} sn`;
}

/**
 * Canlı akışta ekrana ulaşmayan son çıktı parçası. Gelen metin tam çıktının başlangıcı değilse
 * (ör. çıktı sınırında kesilmişse) hiçbir şey eklenmez; ekranda yineleme olmaz.
 */
export function eksikKuyruk(gelen: string, tam: string): string {
  return tam.startsWith(gelen) ? tam.slice(gelen.length) : "";
}
