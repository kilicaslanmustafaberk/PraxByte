import { hataMetni } from "../app/hataMetni.ts";
import { cev } from "../dil/index.ts";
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
  "Sınıflar ve türler",
  "Şablonlar ve modern C++",
  "Veri yapıları ve arama",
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
  "cikti-duzeni": {
    ad: "Çıktıyı düzenlemek",
    grup: "Başlangıç",
    aciklama: "Fiş gibi hizalanmış birkaç satır yazar. Girdi istemez.",
    hedef: "Tek cout satırında birden çok parça, \\n, \\t ve tırnak yazma.",
    ders: "cpp.c01-cout",
  },
  "calisma-sirasi": {
    ad: "Satırların sırası",
    grup: "Başlangıç",
    aciklama: "Bir sayıyı üç kez değiştirir ve her değişiklikten sonra yazar.",
    hedef:
      "Komutların yukarıdan aşağıya çalıştığını ve eski değerin kaybolduğunu görme.",
    ders: "cpp.c01-calisma-sirasi",
  },
  sabitler: {
    ad: "Sabitlerle ücret",
    grup: "Başlangıç",
    aciklama:
      "Taksi ücretini açılış ve kilometre ücretinden hesaplar. Ücretler programın başında sabittir.",
    hedef: "constexpr ile değişmeyecek değere ad verme.",
    ders: "cpp.c02-sabitler",
  },
  oncelik: {
    ad: "İşlem önceliği",
    grup: "Başlangıç",
    aciklama: "Üç notun ortalamasını parantezsiz ve parantezli hesaplar.",
    hedef: "Çarpma ve bölmenin toplamadan önce yapıldığını görme.",
    ders: "cpp.c03-oncelik",
  },
  "menu-secimi": {
    ad: "Menüden seçim",
    grup: "Koşullar",
    aciklama:
      "Seçilen ürünün fiyatını yazar. Çay ile kahve aynı indirimi paylaşır.",
    hedef: "switch, break, default ve iki case'i birleştirme.",
    ders: "cpp.c04-switch-case",
  },
  "asiri-yukleme": {
    ad: "Aynı ad, farklı parametre",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama: "alan adlı üç fonksiyondan hangisinin çağrıldığını gösterir.",
    hedef: "Derleyicinin fonksiyonu parametre sayısına ve türüne göre seçmesi.",
    ders: "cpp.c07-asiri-yukleme",
  },
  kapsam: {
    ad: "Kapsam ve kalıcı sayaç",
    grup: "Fonksiyonlar ve ileri konular",
    aciklama:
      "Her çağrıda yeniden başlayan değişkenle değerini koruyan static değişkeni karşılaştırır.",
    hedef: "Yerel değişkenin ömrü ve static yerel değişken.",
    ders: "cpp.c07-kapsam-yasam-suresi",
  },
  "ogrenci-kaydi": {
    ad: "struct ile öğrenci kaydı",
    grup: "Sınıflar ve türler",
    aciklama:
      "Üç öğrencinin adını ve iki notunu okur, ortalaması en yüksek olanı bulur.",
    hedef:
      "Birbirine ait bilgileri tek türde toplama ve const referansla fonksiyona verme.",
    ders: "cpp.c11-struct",
  },
  "trafik-isigi": {
    ad: "enum class ile trafik ışığı",
    grup: "Sınıflar ve türler",
    aciklama: "Işığın verilen adım sayısı boyunca nasıl değiştiğini yazar.",
    hedef: "Sınırlı sayıdaki duruma sayı yerine ad verme.",
    ders: "cpp.c11-enum",
  },
  "ayar-degeri": {
    ad: "variant ile ayar değeri",
    grup: "Sınıflar ve türler",
    aciklama: "Yazılan değer sayıysa sayı, değilse metin olarak saklanır.",
    hedef: "std::variant içinde hangi türün dolu olduğunu sorma.",
    ders: "cpp.c11-union-variant",
  },
  "nesne-sayaci": {
    ad: "static üye ile nesne sayısı",
    grup: "Sınıflar ve türler",
    aciklama: "Kaç nesnenin yaşadığını sınıfın kendisi sayar.",
    hedef: "Bütün nesnelerin paylaştığı static üye ve static fonksiyon.",
    ders: "cpp.c12-statik-uyeler",
  },
  "para-islecleri": {
    ad: "Para türü ve işleçler",
    grup: "Sınıflar ve türler",
    aciklama: "Kuruş olarak saklanan iki tutarı toplar ve karşılaştırır.",
    hedef: "+, == ve << işleçlerini kendi türün için tanımlama.",
    ders: "cpp.c14-operator-asiri-yukleme",
  },
  "surum-karsilastirma": {
    ad: "Sürüm numarası karşılaştırma",
    grup: "Sınıflar ve türler",
    aciklama: "İki sürüm numarasından hangisinin yeni olduğunu bulur.",
    hedef: "<=> işlecini varsayılan olarak ürettirme.",
    ders: "cpp.c14-karsilastirma-uzay-gemisi",
  },
  tasima: {
    ad: "Taşıma ne zaman olur?",
    grup: "Sınıflar ve türler",
    aciklama: "Kopyalanan ve taşınan metnin arkasında ne kaldığını gösterir.",
    hedef: "Kopya ile std::move arasındaki fark.",
    ders: "cpp.c19-tasima",
  },
  "en-buyuk-sablon": {
    ad: "Her tür için tek fonksiyon",
    grup: "Şablonlar ve modern C++",
    aciklama:
      "Aynı enBuyuk fonksiyonunu tam sayı, ondalıklı sayı ve metinle kullanır.",
    hedef: "template ile türü çağrıda belirlenen fonksiyon.",
    ders: "cpp.c18-fonksiyon-sablonu",
  },
  "yigin-sablonu": {
    ad: "Kendi yığın sınıfın",
    grup: "Şablonlar ve modern C++",
    aciklama:
      "Sınıf şablonuyla yazılmış küçük bir yığını sayılarla ve metinlerle kullanır.",
    hedef: "Öğe türü dışarıdan verilen sınıf.",
    ders: "cpp.c18-sinif-sablonu",
  },
  "sayi-kavrami": {
    ad: "Yalnız sayı kabul eden şablon",
    grup: "Şablonlar ve modern C++",
    aciklama: "Şablonun hangi türleri kabul ettiğini concept ile sınırlar.",
    hedef: "Şablon koşulunu adla yazma.",
    ders: "cpp.c18-concepts",
  },
  "derleme-zamani": {
    ad: "Derlenirken hesaplanan tablo",
    grup: "Şablonlar ve modern C++",
    aciklama:
      "Kareler tablosunu program çalışmadan, derleme sırasında doldurur.",
    hedef: "constexpr fonksiyon, static_assert ve derleme zamanı tablosu.",
    ders: "cpp.c20-constexpr-consteval",
  },
  "span-toplam": {
    ad: "span ile parça parça toplam",
    grup: "Şablonlar ve modern C++",
    aciklama:
      "Yedi günlük satışı kopyalamadan hafta içi ve hafta sonu diye ikiye ayırıp toplar.",
    hedef: "Dizinin bir bölümüne kopyasız bakmak.",
    ders: "cpp.c20-span-string-view",
  },
  "ranges-suzme": {
    ad: "ranges ile süz ve dönüştür",
    grup: "Şablonlar ve modern C++",
    aciklama: "Çift sayıları seçer, karelerini alır ve ilk üçünü yazar.",
    hedef: "Adımları | ile sırayla bağlama.",
    ders: "cpp.c17-ranges",
  },
  "bagli-liste": {
    ad: "Bağlı liste kurmak",
    grup: "Veri yapıları ve arama",
    aciklama: "Okunan sayıları listenin başına ekler, istenen değeri çıkarır.",
    hedef: "Düğümleri unique_ptr ile bağlama ve bağı değiştirerek silme.",
    ders: "cpp.c21-bagli-liste",
  },
  "parantez-dengesi": {
    ad: "Parantezler dengeli mi?",
    grup: "Veri yapıları ve arama",
    aciklama: "Bir satırdaki açılan ve kapanan ayraçları yığınla eşleştirir.",
    hedef: "Son açılanın ilk kapanması gereken işlerde yığın kullanma.",
    ders: "cpp.c21-yigin-kuyruk",
  },
  "sira-numarasi": {
    ad: "Sıra bekleyenler",
    grup: "Veri yapıları ve arama",
    aciklama:
      "Gelenleri sıraya alır, öncelikli geleni öne ekler ve sırayla çağırır.",
    hedef: "deque ile iki uçtan ekleme ve çıkarma.",
    ders: "cpp.c16-array-deque-list",
  },
  "arama-agaci": {
    ad: "İkili arama ağacı",
    grup: "Veri yapıları ve arama",
    aciklama:
      "Sayıları ağaca yerleştirir, sıralı yazar ve ağacın yüksekliğini bulur.",
    hedef: "Küçükleri sola, büyükleri sağa koyma ve özyinelemeli dolaşma.",
    ders: "cpp.c21-agac-temelleri",
  },
  "karma-tablo": {
    ad: "Karma tablo kovaları",
    grup: "Veri yapıları ve arama",
    aciklama:
      "Sayıları kalan işlemiyle beş kovaya dağıtır ve aranan sayı için kaç karşılaştırma yapıldığını yazar.",
    hedef: "Kova seçme ve çakışma.",
    ders: "cpp.c21-karma-tablo",
  },
  "ikili-arama": {
    ad: "İkili arama adımları",
    grup: "Veri yapıları ve arama",
    aciklama:
      "Sıralı 16 sayının içinde aranan değeri her adımda aralığı yarılayarak bulur.",
    hedef: "Aralığı daraltma ve bitiş koşulu.",
    ders: "cpp.c22-arama",
  },
  "tekrarsiz-liste": {
    ad: "Tekrarsız ve sıralı liste",
    grup: "Veri yapıları ve arama",
    aciklama:
      "Yazılan adları bir kez saklar, tekrarları söyler ve sıralı yazar.",
    hedef: "set ile tekrarı önleme ve insert'in sonucunu kullanma.",
    ders: "cpp.c16-set",
  },
  "istisna-yakalama": {
    ad: "İstisna atmak ve yakalamak",
    grup: "Güvenli programlama",
    aciklama:
      "Para çekme işlemini dener; kurala uymayan isteği istisnayla bildirir.",
    hedef: "throw, try, catch ve istisnadan sonra devam etme.",
    ders: "cpp.c15-istisnalar",
  },
  "kucuk-testler": {
    ad: "Kendi testlerini yazmak",
    grup: "Güvenli programlama",
    aciklama:
      "Artık yıl fonksiyonunu dört bilinen yılla sınar, sonra girilen yılı yazar.",
    hedef: "Fonksiyonu bilinen sonuçlarla ve uç durumlarla denetleme.",
    ders: "cpp.c08-assert-ve-test",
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
      return cev(
        "Derleyici paketi kurulu değil. Ayarlar → Bileşenler bölümünden kurabilirsin.",
      );
    case "wasiSurum":
      return cev(
        "Derleyici paketinin sürümü bu uygulamaya uygun değil. Ayarlar → Bileşenler bölümünde “Onar” düğmesine bas.",
      );
    case "wasiBozuk":
      return cev(
        "Derleyici paketi eksik ya da değiştirilmiş. Ayarlar → Bileşenler bölümünde “Onar” düğmesine bas.",
      );
    case "wasiKorumasiz":
      return "Kendi kodunu çalıştıran C++ paketi korunmuyor. PraxByte'ı yönetici olarak açtıysan kapatıp olağan biçimde aç.";
    case "wasiEksik":
      return cev(
        "Derleyicinin gerektirdiği Microsoft Visual C++ kitaplığı bulunamadı. Ayarlar → Bileşenler bölümünde “Onar” düğmesine bas.",
      );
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

/**
 * Kodun nerede çalıştığını öğrenciye anlatan kısa etiket ve açıklama (0.7.10B). İsteğe bağlı yerel
 * paket kurulu değilse hazır örnek de WebAssembly ortamında çalışır (0135).
 */
export function ortamBilgisi(
  ogrenci: boolean,
  yerelVar = true,
): { ad: string; not: string } {
  if (!ogrenci && !yerelVar)
    return {
      ad: cev("Güvenli ortam · hazır örnek"),
      not: cev(
        "Hazır örnek WebAssembly’ye çevrilir ve bilgisayarının dosyalarına, ağına ve programlarına erişemeyen kapalı bir ortamda çalışır.",
      ),
    };
  return ogrenci
    ? {
        ad: "Güvenli ortam · WebAssembly",
        not: "Kendi dosyan WebAssembly'ye çevrilir ve bilgisayarının dosyalarına, ağına ve programlarına erişemeyen kapalı bir ortamda çalışır. Dil ve standart kütüphane aynıdır; işletim sistemi özellikleri (windows.h, system, iş parçacıkları) yoktur.",
      }
    : {
        ad: cev("Yerel derleyici · hazır örnek"),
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
