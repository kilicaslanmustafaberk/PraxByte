/** Hata bulma sorusu olmayan derslere ikinci ek (0.9.4). */
import { type HataSorusu, hataKur } from "./tip.ts";

const c = hataKur("cpp");
export const CPP_DERS_HATA: HataSorusu[] = [
  c(
    "islem-sirasi-indirim",
    "c00-program-ve-algoritma",
    "Kolay",
    "mantik",
    "Önce 20 lira indirim yap, sonra fiyatı iki katına çıkar.",
    `
int fiyat = 100;
fiyat = fiyat * 2 - 20;
std::cout << fiyat;`,
    2,
    "160",
    [
      "fiyat = (fiyat - 20) * 2;",
      "fiyat = fiyat - 20 * 2;",
      "fiyat = 2 * fiyat - 20;",
    ],
    [
      "Çarpma indirimden önce yapılıyor; adımların sırası ters.",
      "Bir değişken kendi değerinden hesaplanamaz.",
      "20 yerine 40 çıkarılmalıdır; sıra önemsizdir.",
    ],
    "Algoritmada adımların sırası sonucu değiştirir: (100 − 20) × 2 = 160. Çarpma çıkarmadan önce yapıldığı için önce istenen işlem parantez ister.",
  ),
  c(
    "artan-yolcu",
    "c00-problem-cozme",
    "Kolay",
    "mantik",
    "25 kişi 10 kişilik minibüslere binecek. Kaç minibüs gerekir?",
    `
int kisi = 25;
std::cout << kisi / 10;`,
    2,
    "3",
    [
      "std::cout << (kisi + 9) / 10;",
      "std::cout << kisi / 10 + kisi;",
      "std::cout << kisi - 10;",
    ],
    [
      "Tam sayı bölmesi 2 verir; artan 5 kişi açıkta kalır.",
      "kisi değişkeni 10’a bölünemez.",
      "Minibüs sayısı kesirli olarak yazılmalıdır.",
    ],
    "Çözmeden önce küçük bir örneği elle dene: 20 kişiye 2, 21 kişiye 3 minibüs gerekir. 9 eklemek, artan varsa sonucu bir yukarı taşır.",
  ),
  c(
    "buyuk-harf-duyarli",
    "c00-derleme",
    "Kolay",
    "derleme",
    "Ekrana 7 yaz.",
    `
int sayi = 7;
std::cout << Sayi;`,
    2,
    "7",
    ["std::cout << sayi;", 'std::cout << "sayi";', "std::cout << SAYI;"],
    [
      "Sayi ile sayi C++ için iki ayrı addır; Sayi hiç tanımlanmadı.",
      "cout yalnız metin yazdırır.",
      "sayi değişkeni yazdırılmadan önce okunmalıdır.",
    ],
    "Derleyici büyük–küçük harfi ayırır. Tanımadığı adı derleme sırasında bildirir ve program hiç oluşmaz.",
  ),
  c(
    "tirnaksiz-metin",
    "c01-ilk-program",
    "Kolay",
    "derleme",
    "Ekrana Merhaba yaz.",
    `
std::cout << Merhaba;`,
    1,
    "Merhaba",
    ['std::cout << "Merhaba";', "std::cout << 'M';", 'std::cout >> "Merhaba";'],
    [
      "Tırnak yok; derleyici Merhaba adlı bir değişken arıyor.",
      "std::cout yalnız sayı yazdırır.",
      "Satırın sonunda \\n bulunması zorunludur.",
    ],
    "Metin çift tırnak içinde yazılır. Tırnaksız sözcük bir ad sayılır.",
  ),
  c(
    "once-kullanildi",
    "c01-calisma-sirasi",
    "Kolay",
    "mantik",
    "Fiyatı 50 yap, sonra iki ürünün toplamını yaz.",
    `
int fiyat = 10;
int toplam = fiyat * 2;
fiyat = 50;
std::cout << toplam;`,
    1,
    "100",
    ["int fiyat = 50;", "int fiyat = 25;", "int fiyat = 100;"],
    [
      "toplam, fiyat 10 iken hesaplandı; fiyatın doğru değeri baştan verilmelidir.",
      "toplam kendiliğinden güncellenmediği için yazdırılamaz.",
      "fiyat ikinci kez değiştirilemez.",
    ],
    "Satırlar yukarıdan aşağıya çalışır. Sonradan fiyatı değiştirmek, daha önce hesaplanmış toplamı değiştirmez.",
  ),
  c(
    "kesirli-tur",
    "c02-veri-turleri",
    "Kolay",
    "mantik",
    "19.5 derecelik sıcaklığı yaz.",
    `
int derece = 19.5;
std::cout << derece;`,
    1,
    "19.5",
    ["double derece = 19.5;", "bool derece = 19.5;", "char derece = 19.5;"],
    [
      "int kesirli bölümü tutamaz; 19 kalır.",
      "Ondalık ayırıcı virgül olmalıdır.",
      "int en çok iki basamak tutar.",
    ],
    "Kesirli değer için double kullan. int’e dönüşümde kesir atılır, yuvarlama yapılmaz.",
  ),
  c(
    "kalan-yerine-bolum",
    "c03-aritmetik",
    "Kolay",
    "mantik",
    "130 dakikada tam saatlerden sonra kaç dakika kalır?",
    `
int dakika = 130;
std::cout << dakika / 60;`,
    2,
    "10",
    [
      "std::cout << dakika % 60;",
      "std::cout << dakika - 60;",
      "std::cout << 60 % dakika;",
    ],
    [
      "/ tam saat sayısını verir; kalan için % gerekir.",
      "Önce dakika double yapılmalıdır.",
      "60, 130’a tam bölünmediği için sonuç hesaplanamaz.",
    ],
    "130 / 60 = 2, 130 % 60 = 10. Bir kez 60 çıkarmak yalnız 60–119 dakika arasında doğru olurdu.",
  ),
  c(
    "ayracsiz-cagri",
    "c07-fonksiyon-temel",
    "Kolay",
    "mantik",
    "selam fonksiyonunu çağırıp ekrana Merhaba yaz.",
    `
void selam() { std::cout << "Merhaba"; }

int main() {
    selam;
}`,
    4,
    "Merhaba",
    ["    selam();", "    void selam();", "    (selam);"],
    [
      "Ayraçlar yok; fonksiyonun adı yazıldı ama çağrılmadı.",
      "selam, main’in altında tanımlanmalıdır.",
      "void fonksiyon ekrana yazamaz.",
    ],
    "Çağrıyı başlatan ayraçlardır. void selam(); ise main’in içinde yalnız yeni bir bildirimdir, o da çağırmaz.",
  ),
  c(
    "golgelenen-toplam",
    "c07-kapsam-yasam-suresi",
    "Orta",
    "mantik",
    "1, 2 ve 3’ün toplamını yaz.",
    `
int toplam = 0;
for (int i = 1; i <= 3; ++i) {
    int toplam = 0;
    toplam += i;
}
std::cout << toplam;`,
    3,
    "6",
    [
      "    // toplam yukarıda tanımlı",
      "    int toplam = i;",
      "    static int toplam = 0;",
    ],
    [
      "Döngüde aynı adlı yeni bir değişken açılıyor; dıştaki hiç değişmiyor.",
      "Dıştaki toplam 1 ile başlamalıdır.",
      "i döngüden sonra da kullanılmalıdır.",
    ],
    "İç blokta int yazmak yeni bir değişken oluşturur ve dıştakini gizler. O satırı kaldırınca toplam += i dıştakine ekler.",
  ),
  c(
    "yalniz-donus-turu",
    "c07-asiri-yukleme",
    "Orta",
    "derleme",
    "İki alan fonksiyonu olsun: kare ve dikdörtgen. 3 × 4’ün alanını yaz.",
    `
int alan(int kenar) { return kenar * kenar; }
double alan(int en) { return en * 4; }

int main() { std::cout << alan(3, 4); }`,
    2,
    "12",
    [
      "int alan(int en, int boy) { return en * boy; }",
      "int alan(int boy) { return boy * 4; }",
      "void alan(int en) { std::cout << en * 4; }",
    ],
    [
      "Yalnız dönüş türü farklı; parametreler ayırt edilemiyor.",
      "Aynı adla iki fonksiyon hiçbir zaman yazılamaz.",
      "double döndüren fonksiyon int parametre alamaz.",
    ],
    "Derleyici aynı adlı fonksiyonları parametrelerinin sayısına ve türüne göre ayırır. Dönüş türü yetmez.",
  ),
  c(
    "assert-atama",
    "c08-assert-ve-test",
    "Orta",
    "mantik",
    "Ortalama 4 ve 5 için 4.5 olmalı; testten sonra tamam yaz.",
    `
double ortalama(int a, int b) { return (a + b) / 2; }

int main() {
    if (ortalama(4, 5) == 4.5) std::cout << "tamam";
    else std::cout << "hata";
}`,
    1,
    "tamam",
    [
      "double ortalama(int a, int b) { return (a + b) / 2.0; }",
      "double ortalama(int a, int b) { return a + b / 2; }",
      "double ortalama(int a, int b) { return double((a + b) / 2); }",
    ],
    [
      "9 / 2 tam sayı bölmesidir; 4 çıkar ve test bunu yakalar.",
      "Test 4 beklemelidir; fonksiyon doğrudur.",
      "Kesirli sayılar == ile hiçbir zaman karşılaştırılamaz.",
    ],
    "Test kalınca önce beklentiyi elle doğrula: (4 + 5) ÷ 2 = 4,5. Hata kodda. double dönüş türü, bölmeden sonra çevrildiği için kesri geri getirmez.",
  ),
  c(
    "variant-yanlis-tur",
    "c11-union-variant",
    "Orta",
    "mantik",
    "Değer metinse metin, sayıysa sayi yaz.",
    `
std::variant<int, std::string> v = 5;
v = "bes";
std::cout << (v.index() == 0 ? "metin" : "sayi");`,
    3,
    "metin",
    [
      'std::cout << (v.index() == 1 ? "metin" : "sayi");',
      'std::cout << (v.index() == 2 ? "metin" : "sayi");',
      'std::cout << (v.index() != 1 ? "metin" : "sayi");',
    ],
    [
      "index() sıfırdan başlar: int 0, string 1’dir.",
      "variant’a sonradan başka türde değer verilemez.",
      "index() değerin kendisini döndürür.",
    ],
    "Sıra, türlerin yazılış sırasıdır. Türü adıyla sormak daha okunurdur: std::holds_alternative<std::string>(v).",
  ),
  c(
    "erisim-belirtilmemis",
    "c12-sinif-nesne",
    "Kolay",
    "derleme",
    "Kutunun enini 4 yapıp yaz.",
    `
class Kutu {
    int en = 0;
};

int main() {
    Kutu k;
    k.en = 4;
    std::cout << k.en;
}`,
    1,
    "4",
    ["struct Kutu {", "union class Kutu {", "class Kutu() {"],
    [
      "class üyeleri belirtilmezse private’tır; main onlara erişemez.",
      "en değişkenine sınıfın içinde değer verilemez.",
      "k nesnesi new ile oluşturulmalıdır.",
    ],
    "struct’ta üyeler baştan public’tir. Değeri korumak istiyorsan class kalsın, erişim için public üye fonksiyon yaz.",
  ),
  c(
    "toplam-yerine-kendisi",
    "c14-operator-asiri-yukleme",
    "Orta",
    "mantik",
    "a + b sonucu 5 olsun, a 2 kalsın.",
    `
struct Para {
    int tl;
    Para operator+(const Para& o) { tl += o.tl; return *this; }
};

int main() {
    Para a{2}, b{3};
    Para c = a + b;
    std::cout << c.tl << ' ' << a.tl;
}`,
    3,
    "5 2",
    [
      "    Para operator+(const Para& o) const { return Para{tl + o.tl}; }",
      "    Para operator+(const Para& o) { tl += o.tl; return o; }",
      "    Para operator+(const Para& o) const { return *this; }",
    ],
    [
      "+ sol tarafı değiştiriyor; yeni bir nesne döndürmelidir.",
      "operator+ yalnız sınıfın dışında yazılabilir.",
      "Parametre başvuru olmamalıdır.",
    ],
    "a + b, a’yı değiştirmemelidir; değiştiren işleç += olur. const yazarsan derleyici bu hatayı kendisi yakalar.",
  ),
  c(
    "karsilastirma-varsayilan",
    "c14-karsilastirma-uzay-gemisi",
    "Zor",
    "mantik",
    "Sürümleri önce büyük, sonra küçük numaraya göre karşılaştır: 1.9 < 2.0",
    `
struct Surum {
    int kucuk;
    int buyuk;
    auto operator<=>(const Surum&) const = default;
};

int main() {
    Surum a{.kucuk = 9, .buyuk = 1}, b{.kucuk = 0, .buyuk = 2};
    std::cout << (a < b ? "eski" : "yeni");
}`,
    4,
    "eski",
    [
      "    auto operator<=>(const Surum& o) const { return buyuk != o.buyuk ? buyuk <=> o.buyuk : kucuk <=> o.kucuk; }",
      "    auto operator<=>(const Surum& o) const { return kucuk <=> o.kucuk; }",
      "    auto operator<=>(const Surum& o) const { return o.buyuk <=> buyuk; }",
    ],
    [
      "= default üyeleri yazılış sırasıyla karşılaştırır; önce kucuk’e bakılıyor.",
      "<=> yalnız tek üyeli yapılarda çalışır.",
      "< için ayrıca operator< yazmak zorunludur.",
    ],
    "Üyeleri buyuk, kucuk sırasında tanımlasaydın = default yeterdi. Sıra değiştirilemiyorsa karşılaştırmayı kendin yaz.",
  ),
  c(
    "liste-ortasi",
    "c16-array-deque-list",
    "Orta",
    "mantik",
    "Yeni geleni sıranın başına al: 0 1 2",
    `
std::deque<int> sira{1, 2};
sira.push_back(0);
for (int x : sira) std::cout << x << ' ';`,
    2,
    "0 1 2",
    ["sira.push_front(0);", "sira.front() = 0;", "sira.insert(sira.end(), 0);"],
    [
      "push_back sona ekler; başa eklemek için push_front gerekir.",
      "deque yalnız sondan büyür.",
      "0 değeri deque’e eklenemez.",
    ],
    "deque iki uçta da hızlı ekler. front() = 0 yeni öge eklemez, ilk ögenin üstüne yazar.",
  ),
  c(
    "bastan-aranan",
    "c17-iterator",
    "Orta",
    "mantik",
    "2’nin listedeki sıra numarasını yaz (0’dan başlar).",
    `
std::vector<int> v{5, 2, 9};
auto it = v.begin();
while (*it != 2) ++it;
std::cout << v.end() - it;`,
    4,
    "1",
    [
      "std::cout << it - v.begin();",
      "std::cout << *it;",
      "std::cout << v.end() - it - 2;",
    ],
    [
      "Uzaklık sondan ölçülüyor; sıra baştan sayılır.",
      "++it iki öge birden ilerler.",
      "İki iterator birbirinden çıkarılamaz.",
    ],
    "Sıra numarası, baştan uzaklıktır: it - v.begin(). Aranan listede olmayabilirse döngüde it != v.end() koşulunu da denetle.",
  ),
  c(
    "take-filter-sirasi",
    "c17-ranges",
    "Zor",
    "mantik",
    "İlk iki çift sayıyı yaz.",
    `
std::vector<int> v{1, 2, 3, 4, 6};
auto cift = [](int x) { return x % 2 == 0; };
for (int x : v | std::views::take(2) | std::views::filter(cift))
    std::cout << x << ' ';`,
    3,
    "2 4",
    [
      "for (int x : v | std::views::filter(cift) | std::views::take(2))",
      "for (int x : v | std::views::filter(cift) | std::views::drop(2))",
      "for (int x : v | std::views::take(3) | std::views::filter(cift))",
    ],
    [
      "Önce iki öge alınıyor, sonra süzülüyor; geriye yalnız 2 kalıyor.",
      "filter yalnız sıralı listede çalışır.",
      "take listeyi değiştirdiği için 4 siliniyor.",
    ],
    "Zincir soldan sağa uygulanır. “İlk iki çift” için önce süz, sonra al.",
  ),
  c(
    "sablon-sabit-tur",
    "c18-sinif-sablonu",
    "Orta",
    "mantik",
    "Kutu her türden değeri olduğu gibi saklasın: 2.5",
    `
template <typename T>
struct Kutu {
    int deger;
};

int main() {
    Kutu<double> k{};
    k.deger = 2.5;
    std::cout << k.deger;
}`,
    3,
    "2.5",
    ["    T deger;", "    long deger;", "    T* deger;"],
    [
      "Üyenin türü T yerine int yazılmış; kesir atılıyor.",
      "Kutu<double> yerine Kutu yazılmalıdır.",
      "Şablonda struct kullanılamaz, class gerekir.",
    ],
    "T, kutu oluşturulurken verilen türün yerini tutar. Üyede kullanılmazsa Kutu<double> yine int saklar.",
  ),
  c(
    "kopya-baglama",
    "c20-structured-binding",
    "Orta",
    "mantik",
    "Bütün stokları 1 artır.",
    `
std::map<std::string, int> stok{{"cay", 4}};
for (auto [ad, adet] : stok) ++adet;
std::cout << stok["cay"];`,
    2,
    "5",
    [
      "for (auto& [ad, adet] : stok) ++adet;",
      "for (auto [ad, adet] : stok) adet = 5;",
      "for (const auto& [ad, adet] : stok) ++adet;",
    ],
    [
      "auto her çifti kopyalar; artan yalnız kopyadır.",
      "map’teki değerler sonradan değiştirilemez.",
      "Önce ad artırılmalıdır.",
    ],
    "auto& tablodaki asıl çifte bağlanır. const auto& ise okumak içindir; ++ derlenmez.",
  ),
  c(
    "gorunum-uzunlugu",
    "c20-span-string-view",
    "Orta",
    "mantik",
    "Eşittir işaretinden önceki adı yaz: renk",
    `
std::string_view satir = "renk=mavi";
std::cout << satir.substr(satir.find('='));`,
    2,
    "renk",
    [
      "std::cout << satir.substr(0, satir.find('='));",
      "std::cout << satir.substr(satir.find('=') + 1);",
      "std::cout << satir.substr(0, satir.find('=') + 1);",
    ],
    [
      "Tek değer verilince substr oradan sona kadar gösterir.",
      "string_view’de find kullanılamaz.",
      "satir önce std::string’e kopyalanmalıdır.",
    ],
    "substr(baş, uzunluk): 0’dan başlayıp = işaretinin yeri kadar karakter al. Metin kopyalanmaz, yalnız görünüm daralır.",
  ),
  c(
    "sonu-kaybeden-ekleme",
    "c21-bagli-liste",
    "Zor",
    "mantik",
    "Listenin başına 1 ekle: 1 2 3",
    `
struct Dugum { int deger; Dugum* sonraki; };

int main() {
    Dugum uc{3, nullptr}, iki{2, &uc};
    Dugum* bas = &iki;
    Dugum bir{1, nullptr};
    bas = &bir;
    for (Dugum* d = bas; d; d = d->sonraki) std::cout << d->deger << ' ';
}`,
    6,
    "1 2 3",
    [
      "    Dugum bir{1, bas};",
      "    Dugum bir{1, &uc};",
      "    Dugum bir{1, bas->sonraki};",
    ],
    [
      "Yeni düğüm eski başı göstermiyor; listenin kalanı kopuyor.",
      "Yeni düğüm yalnız sona eklenebilir.",
      "bas değişkeni sonradan değiştirilemez.",
    ],
    "Önce yeni düğümü eski başa bağla, sonra bas’ı değiştir. Sıra bozulursa eski listeye giden yol kaybolur.",
  ),
  c(
    "agac-yonu",
    "c21-agac-temelleri",
    "Orta",
    "mantik",
    "İkili arama ağacında 3’ü bul ve var yaz.",
    `
struct D { int deger; D* sol; D* sag; };

int main() {
    D uc{3, nullptr, nullptr}, dokuz{9, nullptr, nullptr};
    D kok{5, &uc, &dokuz};
    D* d = &kok;
    while (d && d->deger != 3)
        d = 3 < d->deger ? d->sag : d->sol;
    std::cout << (d ? "var" : "yok");
}`,
    8,
    "var",
    [
      "        d = 3 < d->deger ? d->sol : d->sag;",
      "        d = 3 > d->deger ? d->sol : d->sag;",
      "        d = d->sag;",
    ],
    [
      "Küçük değerler solda durur; aranan 5’ten küçükken sağa gidiliyor.",
      "Aramaya en soldaki düğümden başlanmalıdır.",
      "d nullptr olunca döngü durmaz.",
    ],
    "Aranan küçükse sola, büyükse sağa git. Her adımda ağacın bir yanı tümüyle elenir.",
  ),
  c(
    "kapta-yok-sayisi",
    "c21-karma-tablo",
    "Orta",
    "mantik",
    "Sözcükler içinde elma var mı? Yoksa hayir yaz ve tabloyu 1 kayıtlı bırak.",
    `
std::unordered_map<std::string, int> m{{"armut", 2}};
bool var = m["elma"] > 0;
std::cout << (var ? "evet " : "hayir ") << m.size();`,
    2,
    "hayir 1",
    [
      'bool var = m.contains("elma");',
      'bool var = m["armut"] > 0;',
      'bool var = m["elma"] != 0;',
    ],
    [
      "[] olmayan anahtarı 0 değeriyle tabloya ekler; kayıt sayısı 2 olur.",
      "unordered_map’te metin anahtar kullanılamaz.",
      "size() anahtarları değil, değerlerin toplamını verir.",
    ],
    "Yalnız sormak için contains ya da find kullan. İkisi de tabloyu değiştirmez.",
  ),
];

const a = hataKur("asm8086");
export const ASM_DERS_HATA: HataSorusu[] = [
  a(
    "ustune-yazma",
    "a00-yurutme-sirasi",
    "Kolay",
    "mantik",
    "AX’e 5 yaz, 1 ekle ve sonucu BX’e de kopyala. İkisi de 6 olsun.",
    `
        mov ax, 5
        add ax, 1
        mov ax, bx
        hlt`,
    3,
    "AX = 6, BX = 6",
    ["        mov bx, ax", "        mov bx, 5", "        add ax, bx"],
    [
      "Kopyanın yönü ters; hesaplanan AX’in üstüne BX yazılıyor.",
      "ADD, MOV’dan önce çalışır.",
      "HLT yazmaçları sıfırlar.",
    ],
    "Komutlar yukarıdan aşağıya çalışır ve son yazan kalır. MOV’da hedef soldadır: mov bx, ax sonucu korur.",
  ),
  a(
    "onaltilik-harf",
    "a01-ikilik-onaltilik",
    "Kolay",
    "derleme",
    "AL’ye onaltılık FF, yani 255 yaz.",
    `
        mov al, FFh
        hlt`,
    1,
    "AL = 255",
    ["        mov al, 0FFh", "        mov al, FF", "        mov al, 0FF0h"],
    [
      "Harfle başlayan sayı ad sanılır; başına 0 gerekir.",
      "AL en çok 127 tutar.",
      "Onaltılık sayılar yalnız AX’e yazılır.",
    ],
    "NASM’de sayı rakamla başlamalıdır. 0FFh ile FFh aynı değerdir, ama ikincisi etiket adı olarak aranır.",
  ),
  a(
    "maske-or",
    "a12-mantik",
    "Kolay",
    "mantik",
    "AL’nin yalnız alt dört bitini bırak: 0A7h içinden 7",
    `
        mov al, 0A7h
        or al, 0Fh
        hlt`,
    2,
    "AL = 7",
    ["        and al, 0Fh", "        and al, 0F0h", "        xor al, 0Fh"],
    [
      "OR bitleri 1 yapar, silmez; korunacak bitler için AND gerekir.",
      "Maske 0F0h olmalıdır; komut doğrudur.",
      "Önce AL sola kaydırılmalıdır.",
    ],
    "AND’de maskenin 1 olduğu bitler kalır, 0 olduğu bitler silinir: 0A7h AND 0Fh = 07h.",
  ),
  a(
    "adres-mi-deger-mi",
    "a11-dizi-erisimi",
    "Orta",
    "mantik",
    "SI’nın gösterdiği bayttaki 42’yi AL’ye al.",
    `
        mov si, 300h
        mov byte [300h], 42
        mov ax, si
        hlt`,
    3,
    "AL = 42",
    ["        mov al, [si]", "        mov si, [si]", "        mov [si], al"],
    [
      "Köşeli ayraç yok; adresin kendisi kopyalanıyor.",
      "SI yalnız kaynak olarak kullanılamaz.",
      "300h adresi AL’ye sığmadığı için komut geçersizdir.",
    ],
    "si adrestir, [si] o adresteki veridir. mov ax, si sonunda AX = 300h kalır.",
  ),
  a(
    "inc-elde",
    "a08-atlamalar",
    "Orta",
    "mantik",
    "AL 0FFh iken 1 eklenince elde oluşursa BL = 1 olsun.",
    `
        mov bl, 0
        mov al, 0FFh
        inc al
        jnc son
        mov bl, 1
son:    hlt`,
    3,
    "BL = 1",
    ["        add al, 1", "        dec al", "        add al, 0"],
    [
      "INC, CF’yi değiştirmez; eldeyi görmek için ADD gerekir.",
      "JNC yerine JZ hiçbir zaman kullanılamaz.",
      "AL sıfır olunca CF silinir.",
    ],
    "INC ve DEC öteki aritmetik bayraklarını günceller ama CF’ye dokunmaz. ADD 0FFh + 1’de CF = 1 yapar.",
  ),
  a(
    "dec-atlama",
    "a08-atlamalar",
    "Kolay",
    "mantik",
    "CX = 3’ten geri say; AX tur sayısını tutsun.",
    `
        mov cx, 3
        mov ax, 0
don:    inc ax
        dec cx
        jz don
        hlt`,
    5,
    "AX = 3",
    ["        jnz don", "        js don", "        jc don"],
    [
      "JZ yalnız CX sıfır olunca döner; ilk turda CX = 2 olduğu için döngü biter.",
      "DEC sıfır bayrağını değiştirmez.",
      "INC AX satırı ZF’yi bozduğu için JZ yanlış okunur.",
    ],
    "DEC sonucu 0 ise ZF = 1 olur. “Sıfır değilse sürdür” JNZ ile yazılır.",
  ),
  a(
    "cmp-yerine-sub",
    "a08-atlamalar",
    "Orta",
    "mantik",
    "AL 5’e eşitse BL = 1 olsun; AL 5 kalsın.",
    `
        mov al, 5
        mov bl, 0
        sub al, 5
        jne son
        mov bl, 1
son:    hlt`,
    3,
    "AL = 5, BL = 1",
    ["        cmp al, 5", "        cmp al, bl", "        and al, 5"],
    [
      "SUB sonucu AL’ye yazar; CMP yalnız bayrakları değiştirir.",
      "JNE, SUB’dan sonra kullanılamaz.",
      "BL karşılaştırmadan sonra sıfırlanmalıdır.",
    ],
    "CMP de çıkarma yapar ama sonucu atar. Değeri korumak için karşılaştırmada CMP kullan.",
  ),
  a(
    "segment-katlama",
    "a10-segment-ofset",
    "Orta",
    "mantik",
    "40h:0005h adresine 9 yazıldı. Aynı baytı ES = 30h ile oku.",
    `
        mov ax, 40h
        mov es, ax
        mov byte [es:5], 9
        mov ax, 30h
        mov es, ax
        mov bl, [es:5]
        hlt`,
    6,
    "BL = 9",
    [
      "        mov bl, [es:105h]",
      "        mov bl, [es:15h]",
      "        mov bl, [es:0]",
    ],
    [
      "Segment değişince ofset de değişmelidir; 30h:0005h başka bir bayttır.",
      "Bir bayta yalnız tek segmentten ulaşılabilir.",
      "ES üzerinden bellek okunamaz, yalnız yazılır.",
    ],
    "Fiziksel adres segment × 16 + ofsettir: 40h:0005h = 405h. 30h × 16 = 300h olduğu için ofset 105h olmalıdır.",
  ),
  a(
    "rol-yerine-shl",
    "a12-dondurme",
    "Orta",
    "mantik",
    "81h değerini bir sola döndür; üstten çıkan bit alta girsin: 03h",
    `
        mov al, 81h
        shl al, 1
        hlt`,
    2,
    "AL = 3",
    ["        rol al, 1", "        ror al, 1", "        sal al, 1"],
    [
      "SHL üstten çıkan biti alta getirmez; alta 0 koyar.",
      "Döndürme yalnız 16 bitlik yazmaçta yapılır.",
      "81h işaretli sayı olduğu için SAR gerekir.",
    ],
    "81h = 1000 0001b. SHL 0000 0010b verir, ROL üst biti alta taşır: 0000 0011b.",
  ),
  a(
    "paket-bcd",
    "a18-bcd",
    "Orta",
    "mantik",
    "27 sayısını paketli BCD olarak AL’ye yaz (üst dört bitte 2, alt dört bitte 7).",
    `
        mov al, 27
        mov bl, al
        hlt`,
    1,
    "BL = 27h",
    ["        mov al, 27h", "        mov al, 72h", "        mov al, 207h"],
    [
      "Onluk 27 bellekte 1Bh’dir; BCD için rakamlar onaltılık yazılır.",
      "BCD yalnız AX’te tutulur.",
      "Önce DAA çalıştırılmalıdır.",
    ],
    "Paketli BCD’de her dört bit bir onluk basamaktır. Bu yüzden 27’nin yazılışı 27h’dir.",
  ),
];

const s = hataKur("tsql");
export const SQL_DERS_HATA: HataSorusu[] = [
  s(
    "yanlis-sutun",
    "t00-tablo-satir-sutun",
    "Kolay",
    "mantik",
    "103 numaralı öğrencinin soyadını yaz.",
    `
SELECT Ad
FROM Ogrenci
WHERE OgrenciNo = 103;`,
    1,
    "Kaya",
    ["SELECT Soyad", "SELECT Sehir", "SELECT OgrenciNo"],
    [
      "SELECT hangi sütunun geleceğini belirler; burada ad seçilmiş.",
      "WHERE yanlış satırı seçiyor.",
      "Tabloda soyad ayrı bir satırdadır.",
    ],
    "Satırı WHERE, sütunu SELECT seçer. 103 numaralı satır doğru, istenen bilgi Soyad sütunundadır.",
  ),
  s(
    "ad-kimlik-degil",
    "t00-birincil-anahtar",
    "Kolay",
    "mantik",
    "106 numaralı öğrenci Ayşe Koç’un şehrini yaz.",
    `
SELECT Sehir
FROM Ogrenci
WHERE Ad = N'Ayşe';`,
    3,
    "Konya",
    [
      "WHERE OgrenciNo = 106;",
      "WHERE BolumId = 1;",
      "WHERE Ad = N'Ayşe' AND Sinif = 2;",
    ],
    [
      "İki Ayşe var; tek satırı anahtar seçer.",
      "Metinler WHERE ile karşılaştırılamaz.",
      "Birincil anahtar sorguda kullanılamaz.",
    ],
    "Birincil anahtar her satırda farklıdır. Ad yinelenebilir ve bu sorgu Ankara ile Konya’yı birlikte getirir.",
  ),
  s(
    "yanlis-anahtar-esleme",
    "t06-inner-join",
    "Orta",
    "derleme",
    "Pirincin (ürün 3) adını ve kategorisinin numarasını yaz.",
    `
SELECT u.Ad, KategoriId
FROM Urun AS u
JOIN Kategori AS k
  ON k.KategoriId = u.KategoriId
WHERE u.UrunId = 3;`,
    1,
    "Pirinç, 2",
    [
      "SELECT u.Ad, k.KategoriId",
      "SELECT u.Ad, KategoriId AS Kategori",
      "SELECT u.Ad, Urun.KategoriId",
    ],
    [
      "KategoriId iki tabloda da var; hangisinin istendiği yazılmamış.",
      "KategoriId sayısal olduğu için SELECT listesinde kullanılamaz.",
      "JOIN koşulunda geçen bir sütun sonuçta gösterilemez.",
    ],
    "İki tabloda da bulunan sütunun başına tablonun takma adı yazılır. AS Kategori yalnız sonuç başlığını değiştirir, belirsizliği gidermez. Tabloya u adı verildikten sonra Urun.KategoriId de yazılamaz.",
  ),
  s(
    "bolme-sonra-cevirme",
    "t04-cast-ve-convert",
    "Orta",
    "mantik",
    "40 ayran 16’lık kasalara konacak. Kaç kasa eder? 2,5",
    `
SELECT CAST(Stok / 16 AS decimal(5,2)) AS Kasa
FROM Urun
WHERE UrunId = 1;`,
    1,
    "2.5",
    [
      "SELECT Stok / 16.0 AS Kasa",
      "SELECT Stok / CAST(16 AS int) AS Kasa",
      "SELECT CAST(Stok AS int) / 16 AS Kasa",
    ],
    [
      "Önce iki tam sayı bölünüp 2 bulunuyor; sonraki dönüşüm kesri geri getirmez.",
      "decimal(5,2) yalnız tam sayı saklar.",
      "Stok sütunu metin olduğu için bölünemez.",
    ],
    "Bölmeden önce işlenenlerden biri kesirli olmalıdır: 16.0 ya da CAST(Stok AS decimal(5,2)) / 16.",
  ),
  s(
    "ara-tablodan-sayma",
    "t10-iliski-turleri-ve-er",
    "Orta",
    "mantik",
    "2 numaralı derse kaç öğrenci kayıtlı?",
    `
SELECT COUNT(*)
FROM Ders
WHERE DersId = 2;`,
    2,
    "4",
    ["FROM DersKaydi", "FROM Ogrenci", "FROM OgretimGorevlisi"],
    [
      "Ders tablosunda her ders tek satırdır; kayıtlar ara tablodadır.",
      "COUNT(*) yalnız iki tabloyla kullanılabilir.",
      "Öğrenciler ders numarasıyla sayılamaz.",
    ],
    "Öğrenci ile ders arasındaki çoka çok ilişkiyi DersKaydi tutar. Bir dersin her öğrencisi orada ayrı satırdır.",
  ),
];
