import { kod } from "../ekAnlatim/tip.ts";
import type { Section } from "../types.ts";

/**
 * C19–C23 derslerinin ana örnekleri (0.9.5). Her biri küçük ama gerçek bir işi baştan sona yapan tam programdır;
 * dersin kısa denemelerinden önce gösterilir. Kodları `cpp-dogrula.mjs` gerçek derleyicide çalıştırır.
 */
const ornek = (
  heading: string,
  paragraphs: string[],
  metin: string,
  output: string[],
): Section => ({ heading, paragraphs, code: kod(metin), output });

export const ANA: Record<string, Section> = {
  "c19-raii": ornek(
    "Asıl örnek: kapısı açık kalmayan depo",
    [
      "Bir depoda kapıyı açan görevli işi bitince kapatmayı unutabilir. Erken çıkılan her yol yeni bir unutma fırsatıdır. Programda da durum aynıdır: açılan dosya, alınan kilit ya da ayrılan bellek her çıkış yolunda geri verilmelidir.",
      "KapiNobetcisi nesnesi kurulurken kapıyı açar, yıkılırken kapatır. teslimAl fonksiyonunun üç çıkışı vardır, ama hiçbirinde “kapıyı kapat” satırı yoktur. Nesne kapsamdan çıkınca yıkıcı kendiliğinden çalışır.",
      "Çıktıda her teslimatın “açıldı” ile başlayıp “kapandı” ile bittiğine bak. Sonuç yazısı kapanmadan sonra gelir: return değeri hesaplanır, yerel nesneler yıkılır, ancak ondan sonra çağıran yere dönülür.",
    ],
    String.raw`
      #include <iostream>
      #include <string>

      class KapiNobetcisi {
      public:
          explicit KapiNobetcisi(const std::string& ad) : ad_(ad) {
              std::cout << ad_ << " açıldı\n";
          }
          ~KapiNobetcisi() { std::cout << ad_ << " kapandı\n"; }
          KapiNobetcisi(const KapiNobetcisi&) = delete;
          KapiNobetcisi& operator=(const KapiNobetcisi&) = delete;

      private:
          std::string ad_;
      };

      std::string teslimAl(int kutu, int bosYer) {
          KapiNobetcisi kapi("Depo");
          if (kutu <= 0) return "Boş teslimat";
          if (kutu > bosYer) return "Yer yok";
          return std::to_string(kutu) + " kutu alındı";
      }

      int main() {
          std::cout << teslimAl(4, 10) << "\n";
          std::cout << teslimAl(20, 10) << "\n";
          return 0;
      }`,
    [
      "Depo açıldı",
      "Depo kapandı",
      "4 kutu alındı",
      "Depo açıldı",
      "Depo kapandı",
      "Yer yok",
    ],
  ),
  "c19-akilli-pointerlar": ornek(
    "Asıl örnek: ekip ve proje",
    [
      "Bir şirkette projenin sahibi ekiptir; ekip dağılınca proje de biter. Projede çalışan kişi ise ekibi tanır ama ekibin var olmasını sağlamaz. İki yön de sahiplik sayılırsa ikisi birbirini sonsuza kadar bellekte tutar.",
      "Ekip, üyelerini shared_ptr ile tutar. Üye ekibine weak_ptr ile bakar: weak_ptr sayacı artırmaz, yani nesneyi yaşatmaz. Ekibe ulaşmak için lock() çağrılır. Ekip duruyorsa kullanılabilir bir shared_ptr, dağılmışsa boş değer gelir.",
      "Ekip sıfırlandıktan sonra üye hâlâ yaşıyor, çünkü ada adında ayrı bir sahibi var. use_count bu yüzden 2’den 1’e iner. Üye içindeki weak_ptr yerine shared_ptr yazılsaydı ekip dağılmaz, bellek de geri verilmezdi.",
    ],
    String.raw`
      #include <iostream>
      #include <memory>
      #include <string>
      #include <vector>

      struct Ekip;

      struct Uye {
          std::string ad;
          std::weak_ptr<Ekip> ekip;
      };

      struct Ekip {
          std::string ad;
          std::vector<std::shared_ptr<Uye>> uyeler;
      };

      void yaz(const Uye& u) {
          if (auto e = u.ekip.lock())
              std::cout << u.ad << ": " << e->ad << "\n";
          else
              std::cout << u.ad << ": ekibi yok\n";
      }

      int main() {
          auto ada = std::make_shared<Uye>();
          ada->ad = "Ada";
          auto ekip = std::make_shared<Ekip>();
          ekip->ad = "Harita";
          ekip->uyeler.push_back(ada);
          ada->ekip = ekip;
          yaz(*ada);
          std::cout << "Ada'nın sahibi: " << ada.use_count() << "\n";
          ekip.reset();
          yaz(*ada);
          std::cout << "Ada'nın sahibi: " << ada.use_count() << "\n";
          return 0;
      }`,
    ["Ada: Harita", "Ada'nın sahibi: 2", "Ada: ekibi yok", "Ada'nın sahibi: 1"],
  ),
  "c19-tasima": ornek(
    "Asıl örnek: fotoğraf albümü",
    [
      "Taşınırken bütün eşyanın aynısını satın alıp eskisini çöpe atmazsın; eşyayı yeni eve götürürsün. Kopyalama birincisi, taşıma ikincisidir.",
      "Album sınıfı kaç kez kopyalandığını sayar. İlk push_back’e albümün kendisi verilir; asıl nesne sonra da kullanılacağı için kopya çıkar. İkincisinde std::move ile “bunun içini alabilirsin” denir: vektörün tuttuğu bellek el değiştirir, fotoğraflar tek tek kopyalanmaz.",
      "Taşınan nesne hâlâ geçerlidir ve ona yeni değer atanabilir, ama içinde ne kaldığına güvenilmez. Programda bu yüzden tasinan yeniden okunmaz. reserve satırı da bilerek yazıldı: yer yetmeyip vektör büyüseydi eski elemanlar da yeni yere aktarılacaktı.",
    ],
    String.raw`
      #include <iostream>
      #include <string>
      #include <utility>
      #include <vector>

      struct Album {
          std::vector<std::string> fotograflar;
          static inline int kopya = 0;

          explicit Album(int adet) : fotograflar(adet, "manzara") {}
          Album(const Album& o) : fotograflar(o.fotograflar) { ++kopya; }
          Album(Album&& o) noexcept : fotograflar(std::move(o.fotograflar)) {}
      };

      int main() {
          std::vector<Album> raf;
          raf.reserve(2);

          Album kalan(300);
          raf.push_back(kalan);
          std::cout << "Kopya sayısı: " << Album::kopya << "\n";

          Album tasinan(500);
          raf.push_back(std::move(tasinan));
          std::cout << "Kopya sayısı: " << Album::kopya << "\n";

          std::cout << raf[0].fotograflar.size() << " + "
                    << raf[1].fotograflar.size() << " fotoğraf\n";
          return 0;
      }`,
    ["Kopya sayısı: 1", "Kopya sayısı: 1", "300 + 500 fotoğraf"],
  ),
  "c19-sifir-uc-bes": ornek(
    "Asıl örnek: hiç özel üye yazmadan doğru sınıf",
    [
      "Üç ve beş kuralı, kaynağı elle yöneten sınıflar içindir. Çoğu sınıfın buna ihtiyacı yoktur: üyeler kendi kaynağını yönetiyorsa derleyicinin ürettiği kopyalama ve yok etme zaten doğrudur. Sıfır kuralı bunu söyler.",
      "Tarif sınıfında new, delete, yıkıcı ya da kopyalama kurucusu yok. string ve vector kendi belleğini yönettiği için tarifin kopyası gerçekten bağımsızdır: kopyaya eklenen malzeme aslını değiştirmez.",
      "Aynı sınıfta vector yerine new ile alınmış bir dizi olsaydı varsayılan kopya yalnız adresi kopyalardı. İki tarif aynı diziyi değiştirir, sonunda da aynı bellek iki kez bırakılırdı. Kurala uymanın en kolay yolu, kaynağı bir kitaplık türüne emanet etmektir.",
    ],
    String.raw`
      #include <iostream>
      #include <string>
      #include <vector>

      struct Tarif {
          std::string ad;
          std::vector<std::string> malzemeler;

          void yaz() const {
              std::cout << ad << ":";
              for (const auto& m : malzemeler) std::cout << " " << m;
              std::cout << "\n";
          }
      };

      int main() {
          Tarif klasik{"Kek", {"un", "yumurta", "şeker"}};
          Tarif kakaolu = klasik;
          kakaolu.ad = "Kakaolu kek";
          kakaolu.malzemeler.push_back("kakao");
          klasik.yaz();
          kakaolu.yaz();
          return 0;
      }`,
    ["Kek: un yumurta şeker", "Kakaolu kek: un yumurta şeker kakao"],
  ),
  "c20-auto": ornek(
    "Asıl örnek: indirim neden uygulanmadı?",
    [
      "Aşağıdaki iki döngü neredeyse aynıdır; aralarında tek bir & işareti var. Birincisi fiyatları değiştirmez, ikincisi değiştirir. Bu fark gerçek programlarda saatler süren hata aramalarına yol açar.",
      "auto, değerin türünü bulur ama referansı bırakır. auto f yazınca f her turda sepetteki fiyatın kopyasıdır; indirim kopyaya uygulanır ve tur bitince kaybolur. auto& f ise sepetteki fiyatın kendisidir.",
      "Yalnız okuyacaksan const auto& kullan: kopya çıkmaz, yanlışlıkla değişiklik de yapılamaz. Son satırda türün açıkça yazılması bilinçli bir seçimdir: 0 yazılsaydı auto int türünü seçer ve kuruşlar kaybolurdu.",
    ],
    String.raw`
      #include <iostream>
      #include <vector>

      double topla(const std::vector<double>& sepet) {
          double toplam = 0;
          for (const auto& f : sepet) toplam += f;
          return toplam;
      }

      int main() {
          std::vector<double> sepet{100.0, 40.0, 60.0};

          for (auto f : sepet) f *= 0.9;
          std::cout << "auto:  " << topla(sepet) << "\n";

          for (auto& f : sepet) f *= 0.9;
          std::cout << "auto&: " << topla(sepet) << "\n";
          return 0;
      }`,
    ["auto:  200", "auto&: 180"],
  ),
  "c20-structured-binding": ornek(
    "Asıl örnek: en kalabalık durak",
    [
      "Bir fonksiyon bazen iki bilgiyi birlikte döndürmelidir: en kalabalık durak ve orada bekleyen kişi sayısı. std::pair döndürüp .first ve .second yazmak çalışır, ama kodu okuyan hangisinin ne olduğunu her seferinde düşünmek zorunda kalır.",
      "Yapısal bağlama bu parçalara tek satırda ad verir. Döngüde [durak, kisi] haritadaki anahtar ve değerdir. main içindeki [ad, bekleyen] ise döndürülen yapının iki alanıdır. Adlar sıraya göre eşleşir; yer değiştirirsen derleyici türler uyduğu sürece uyarmaz.",
      "const auto& kopya çıkmasını önler. Haritayı dolaşırken değeri değiştirmek isteseydin auto& yazardın; anahtar yine değiştirilemezdi, çünkü haritanın sırası ona bağlıdır.",
    ],
    String.raw`
      #include <iostream>
      #include <map>
      #include <string>

      struct Yogunluk {
          std::string durak;
          int kisi;
      };

      Yogunluk enKalabalik(const std::map<std::string, int>& duraklar) {
          Yogunluk sonuc{"yok", 0};
          for (const auto& [durak, kisi] : duraklar)
              if (kisi > sonuc.kisi) sonuc = {durak, kisi};
          return sonuc;
      }

      int main() {
          std::map<std::string, int> duraklar{
              {"Çarşı", 12}, {"Kampüs", 31}, {"Liman", 8}};
          const auto [ad, bekleyen] = enKalabalik(duraklar);
          std::cout << ad << " durağında " << bekleyen << " kişi bekliyor\n";
          return 0;
      }`,
    ["Kampüs durağında 31 kişi bekliyor"],
  ),
  "c20-constexpr-consteval": ornek(
    "Asıl örnek: derlenirken hazırlanan tablo",
    [
      "Bir sensör programı her ölçümde karekök gibi pahalı bir hesap yapıyorsa sonuçları önceden tabloya yazmak hızlandırır. Tabloyu elle doldurmak ise hata çağırır. constexpr ile tabloyu derleyici hesaplar, program açıldığında tablo hazırdır.",
      "kareler fonksiyonu sıradan bir C++ fonksiyonudur; döngüsü, yerel değişkeni vardır. Sonucu constexpr bir değişkene atandığı için derleme sırasında çalıştırılır. static_assert de bunun kanıtıdır: koşul yanlış olsaydı program hiç oluşmazdı.",
      "constexpr fonksiyon çalışma anında da çağrılabilir. consteval ise buna izin vermez; dakika fonksiyonu yalnız derlenirken bilinen değerlerle kullanılabilir. dakika(kullaniciGirdisi) yazarsan derleyici reddeder.",
    ],
    String.raw`
      #include <array>
      #include <iostream>

      constexpr std::array<int, 6> kareler() {
          std::array<int, 6> t{};
          for (int i = 0; i < 6; ++i) t[i] = i * i;
          return t;
      }

      consteval int dakika(int saat) { return saat * 60; }

      constexpr auto TABLO = kareler();
      static_assert(TABLO[5] == 25, "Tablo yanlış hesaplandı");

      int main() {
          int olcum = 4;
          std::cout << olcum << " karesi: " << TABLO[olcum] << "\n";
          std::cout << "Vardiya: " << dakika(8) << " dakika\n";
          return 0;
      }`,
    ["4 karesi: 16", "Vardiya: 480 dakika"],
  ),
  "c20-span-string-view": ornek(
    "Asıl örnek: günlük satırını kopyalamadan bölmek",
    [
      "Bir sunucu günde milyonlarca günlük satırı yazar. Her satırın düzeyini ayırmak için yeni bir string oluşturmak her seferinde bellek ayırmak demektir. string_view ise yalnız “şu harften başla, şu kadar oku” bilgisini taşır.",
      "duzey fonksiyonu satırın ilk boşluğa kadarki parçasını döndürür; hiçbir harf kopyalanmaz. enYuksek de aynı düşünceyi sayılara uygular: span hem vector’ü hem sıradan diziyi kabul eder ve boyunu kendi taşır.",
      "Görünüm, baktığı veri yaşadığı sürece geçerlidir. duzey sonucunu, satir yok olduktan sonra kullanmak tanımsız davranıştır. Sonucu saklayacaksan std::string’e çevir.",
    ],
    String.raw`
      #include <iostream>
      #include <span>
      #include <string>
      #include <string_view>
      #include <vector>

      std::string_view duzey(std::string_view satir) {
          return satir.substr(0, satir.find(' '));
      }

      int enYuksek(std::span<const int> olcumler) {
          int e = olcumler.front();
          for (int o : olcumler)
              if (o > e) e = o;
          return e;
      }

      int main() {
          std::string satir = "HATA disk dolu";
          std::cout << duzey(satir) << "\n";

          std::vector<int> sunucu{41, 67, 52};
          int yedek[] = {38, 35};
          std::cout << enYuksek(sunucu) << " " << enYuksek(yedek) << "\n";
          std::cout << enYuksek(std::span(sunucu).last(1)) << "\n";
          return 0;
      }`,
    ["HATA", "67 38", "52"],
  ),
  "c20-cpp23": ornek(
    "Asıl örnek: hata bilgisini kaybetmeden ayar okumak",
    [
      "Bir ayar okunamadığında 0 döndürmek yanıltır: 0 geçerli bir ayar da olabilir. optional “değer yok” der ama nedenini söylemez. C++23’teki std::expected ikisini birden taşır: ya değer ya da neden olmadığı.",
      "Programın başındaki #if satırı, kitaplıkta expected varsa onu, yoksa aynı işi gören küçük bir yapıyı seçer. Uygulamanın derleyicisi C++20 ile çalıştığı için burada ikinci yol kullanılır. sesOku ve main hangi yolun seçildiğini bilmez; yeni sürüme geçince değişmeleri gerekmez.",
      "Çağıran taraf önce if (ses) ile sonucu denetler, sonra değere *ses, hataya ses.error() ile ulaşır. Denetlemeden *ses okumak, boş optional’daki gibi tanımsız davranıştır.",
    ],
    String.raw`
      #include <iostream>
      #include <string>
      #include <variant>
      #include <version>

      #if defined(__cpp_lib_expected)
      #include <expected>
      using Sonuc = std::expected<int, std::string>;
      Sonuc hata(std::string neden) { return std::unexpected(neden); }
      #else
      class Sonuc {
      public:
          Sonuc(int deger) : icerik_(deger) {}
          Sonuc(std::string neden) : icerik_(neden) {}
          explicit operator bool() const { return icerik_.index() == 0; }
          int operator*() const { return std::get<0>(icerik_); }
          const std::string& error() const { return std::get<1>(icerik_); }

      private:
          std::variant<int, std::string> icerik_;
      };
      Sonuc hata(std::string neden) { return Sonuc(neden); }
      #endif

      Sonuc sesOku(const std::string& metin) {
          int sayi = 0;
          for (char c : metin) {
              if (c < '0' || c > '9') return hata("sayı değil: " + metin);
              sayi = sayi * 10 + (c - '0');
              if (sayi > 100) return hata("100'den büyük");
          }
          return sayi;
      }

      int main() {
          for (std::string metin : {"70", "yüksek", "250"}) {
              Sonuc ses = sesOku(metin);
              if (ses)
                  std::cout << "Ses: " << *ses << "\n";
              else
                  std::cout << "Hata: " << ses.error() << "\n";
          }
          return 0;
      }`,
    ["Ses: 70", "Hata: sayı değil: yüksek", "Hata: 100'den büyük"],
  ),
  "c21-bagli-liste": ornek(
    "Asıl örnek: kendi çalma listen",
    [
      "Çalma listesinde bir şarkının hemen arkasına yenisini eklemek istiyorsun. Şarkılar dizide dursaydı arkadakilerin hepsi bir sıra kayardı. Bağlı listede yalnız iki bağ değişir.",
      "arkasinaEkle içindeki iki satırın sırası önemlidir. Önce yeni düğüm, eski devamın sahibi olur; sonra seçili düğüm yeni düğüme bağlanır. Sırayı ters çevirirsen listenin geri kalanı sahipsiz kalıp silinir.",
      "Bağlar unique_ptr olduğu için delete yazılmaz: baş silinince zincir sonuna kadar silinir. Gezerken kullanılan p ise yalnız bakan sıradan bir işaretçidir, hiçbir düğümün sahibi değildir.",
    ],
    String.raw`
      #include <iostream>
      #include <memory>
      #include <string>
      #include <utility>

      struct Sarki {
          std::string ad;
          std::unique_ptr<Sarki> sonraki;
      };

      void arkasinaEkle(Sarki& secili, const std::string& ad) {
          auto yeni = std::make_unique<Sarki>();
          yeni->ad = ad;
          yeni->sonraki = std::move(secili.sonraki);
          secili.sonraki = std::move(yeni);
      }

      int main() {
          Sarki bas{"Giriş", nullptr};
          arkasinaEkle(bas, "Kapanış");
          arkasinaEkle(bas, "Yağmur");
          arkasinaEkle(*bas.sonraki, "Rüzgâr");
          for (const Sarki* p = &bas; p; p = p->sonraki.get())
              std::cout << p->ad << "\n";
          return 0;
      }`,
    ["Giriş", "Yağmur", "Rüzgâr", "Kapanış"],
  ),
  "c21-yigin-kuyruk": ornek(
    "Asıl örnek: parantezler eşleşiyor mu?",
    [
      "Kod editörün, kapatılmamış bir parantezi anında gösterir. Bunu yığınla yapar: en son açılan parantez ilk kapanmalıdır. Son giren ilk çıkar kuralı burada kendiliğinden doğar.",
      "Açılış gelince beklenen kapanış yığına konur. Kapanış gelince yığının tepesindekiyle karşılaştırılır. Üç hata ayrı ayrı yakalanır: yığın boşken kapanış gelmesi, tepedekiyle uyuşmaması ve metin bitince yığında parantez kalması.",
      "empty() denetimi top() çağrısından önce gelir. Boş yığında top() çağırmak tanımsız davranıştır; program çökebilir ya da yanlış bir sonuçla sürebilir. Kuyruk kullansaydın ([)] metni doğru sayılırdı, çünkü ilk açılan ilk kapanırdı.",
    ],
    String.raw`
      #include <iostream>
      #include <stack>
      #include <string>

      bool dengeli(const std::string& metin) {
          std::stack<char> beklenen;
          for (char c : metin) {
              if (c == '(') beklenen.push(')');
              else if (c == '[') beklenen.push(']');
              else if (c == '{') beklenen.push('}');
              else if (c == ')' || c == ']' || c == '}') {
                  if (beklenen.empty() || beklenen.top() != c) return false;
                  beklenen.pop();
              }
          }
          return beklenen.empty();
      }

      int main() {
          for (std::string m : {"a[(i+1)]", "([)]", "{x", "bitti)"})
              std::cout << m << " -> " << (dengeli(m) ? "dengeli" : "hatalı") << "\n";
          return 0;
      }`,
    [
      "a[(i+1)] -> dengeli",
      "([)] -> hatalı",
      "{x -> hatalı",
      "bitti) -> hatalı",
    ],
  ),
  "c21-agac-temelleri": ornek(
    "Asıl örnek: klasör boyutunu hesaplamak",
    [
      "Bilgisayarındaki klasörler bir ağaçtır: her klasörün içinde dosyalar ve başka klasörler bulunur. Bir klasörün boyutunu öğrenmek için içindeki klasörlerin boyutunu da bilmek gerekir. Tanım kendisini kullandığı için özyineleme doğal çözümdür.",
      "boyut fonksiyonu önce klasörün kendi dosyalarını alır, sonra her alt klasör için kendisini çağırır. Alt klasörü olmayan düğüm yapraktır; orada döngü hiç dönmez ve çağrı zinciri geri dönmeye başlar.",
      "yaz fonksiyonunun derinlik değişkeni kökten uzaklığı tutar ve girintiyi belirler. Kök 0 derinliktedir. İkili arama ağacı bunun özel bir hâlidir: her düğümün en çok iki çocuğu vardır ve küçükler solda, büyükler sağda durur.",
    ],
    String.raw`
      #include <iostream>
      #include <string>
      #include <vector>

      struct Klasor {
          std::string ad;
          int dosyaMb;
          std::vector<Klasor> altlar;
      };

      int boyut(const Klasor& k) {
          int toplam = k.dosyaMb;
          for (const Klasor& a : k.altlar) toplam += boyut(a);
          return toplam;
      }

      void yaz(const Klasor& k, int derinlik = 0) {
          std::cout << std::string(derinlik * 2, ' ') << k.ad << " " << boyut(k) << " MB\n";
          for (const Klasor& a : k.altlar) yaz(a, derinlik + 1);
      }

      int main() {
          Klasor kok{"Okul", 1, {
              {"Ödevler", 4, {{"Eski", 10, {}}}},
              {"Fotoğraflar", 80, {}},
          }};
          yaz(kok);
          return 0;
      }`,
    ["Okul 95 MB", "  Ödevler 14 MB", "    Eski 10 MB", "  Fotoğraflar 80 MB"],
  ),
  "c21-karma-tablo": ornek(
    "Asıl örnek: küçük bir karma tablo yazmak",
    [
      "unordered_map’in hızlı olmasının nedeni, anahtarın yerini aramak yerine hesaplamasıdır. Küçük bir tane yazınca bu sihir olmaktan çıkar.",
      "Beş kovamız var. Öğrenci numarasının 5’e bölümünden kalan, kaydın kovasını söyler: 102 ve 107 aynı kovaya, 2’ye düşer. Buna çakışma denir ve bir hata değildir. Aynı kovadaki kayıtlar arasında gerçek anahtara bakılarak doğru olan bulunur.",
      "bul fonksiyonu yalnız bir kovaya bakar; öteki dört kova hiç okunmaz. Bütün numaralar aynı kovaya düşseydi hız avantajı kaybolur, arama düz listeye dönerdi. Gerçek tablolar bu yüzden dolunca kova sayısını artırır.",
    ],
    String.raw`
      #include <iostream>
      #include <string>
      #include <utility>
      #include <vector>

      class OgrenciTablosu {
      public:
          void ekle(int no, const std::string& ad) { kovalar_[no % 5].push_back({no, ad}); }

          std::string bul(int no) const {
              for (const auto& [anahtar, ad] : kovalar_[no % 5])
                  if (anahtar == no) return ad;
              return "yok";
          }

          void doluluk() const {
              for (std::size_t i = 0; i < kovalar_.size(); ++i)
                  std::cout << i << ":" << kovalar_[i].size() << " ";
              std::cout << "\n";
          }

      private:
          std::vector<std::vector<std::pair<int, std::string>>> kovalar_{5};
      };

      int main() {
          OgrenciTablosu t;
          t.ekle(102, "Ada");
          t.ekle(107, "Can");
          t.ekle(110, "Ece");
          t.doluluk();
          std::cout << t.bul(107) << " " << t.bul(112) << "\n";
          return 0;
      }`,
    ["0:1 1:0 2:2 3:0 4:0 ", "Can yok"],
  ),
  "c22-arama": ornek(
    "Asıl örnek: ikili aramayı izlemek",
    [
      "Sözlükte bir sözcüğü ararken baştan okumazsın; ortalarda bir yer açar, sözcüğün önde mi arkada mı kaldığına bakarsın. İkili arama aynı şeyi yapar ve her bakışta kalan bölümü yarıya indirir.",
      "sol ve sag, aranan numaranın bulunabileceği aralığın iki ucudur. Ortadaki değer küçükse sol ortanın bir sağına, büyükse sag bir soluna geçer. Bu “bir” unutulursa aralık küçülmez ve döngü hiç bitmeyebilir.",
      "Aralık boşalınca, yani sol sag’ı geçince numara listede yoktur. İkili arama yalnız sıralı veride çalışır. Sırasız listede hata iletisi almazsın; sessizce yanlış sonuç alırsın.",
    ],
    String.raw`
      #include <iostream>
      #include <vector>

      int bul(const std::vector<int>& sirali, int aranan) {
          int sol = 0;
          int sag = static_cast<int>(sirali.size()) - 1;
          while (sol <= sag) {
              int orta = sol + (sag - sol) / 2;
              std::cout << "  bakılan: " << sirali[orta] << "\n";
              if (sirali[orta] == aranan) return orta;
              if (sirali[orta] < aranan) sol = orta + 1;
              else sag = orta - 1;
          }
          return -1;
      }

      int main() {
          std::vector<int> biletler{11, 18, 25, 32, 47, 53, 60};
          for (int no : {47, 20}) {
              std::cout << no << " aranıyor\n";
              int yer = bul(biletler, no);
              if (yer >= 0) std::cout << "  yeri: " << yer << "\n";
              else std::cout << "  listede yok\n";
          }
          return 0;
      }`,
    [
      "47 aranıyor",
      "  bakılan: 32",
      "  bakılan: 53",
      "  bakılan: 47",
      "  yeri: 4",
      "20 aranıyor",
      "  bakılan: 32",
      "  bakılan: 18",
      "  bakılan: 25",
      "  listede yok",
    ],
  ),
  "c22-siralama": ornek(
    "Asıl örnek: kabarcık sıralamayı tur tur görmek",
    [
      "Boy sırasına giren bir sınıf düşün: yan yana duran iki kişi yanlış sıradaysa yer değiştirir. Baştan sona bir kez geçince en uzun kişi sona ulaşmıştır. Kabarcık sıralama tam olarak budur.",
      "Her turdan sonra dizi yazdırılır; sondaki kesinleşmiş bölümün bir büyüdüğünü görebilirsin. Dış döngü bu yüzden her turda bir eksik elemana bakar.",
      "degisti bayrağı erken durmayı sağlar. Bir tur hiç değişiklik yapmadıysa dizi sıralıdır; kalan turlar boşa gider. Zaten sıralı bir dizide böylece tek tur yeter. Gerçek programda std::sort kullan; bu örnek nasıl çalıştığını anlaman içindir.",
    ],
    String.raw`
      #include <iostream>
      #include <utility>
      #include <vector>

      void yaz(const std::vector<int>& v) {
          for (int x : v) std::cout << x << " ";
          std::cout << "\n";
      }

      int main() {
          std::vector<int> boylar{172, 165, 180, 158};
          for (std::size_t son = boylar.size() - 1; son > 0; --son) {
              bool degisti = false;
              for (std::size_t i = 0; i < son; ++i) {
                  if (boylar[i] > boylar[i + 1]) {
                      std::swap(boylar[i], boylar[i + 1]);
                      degisti = true;
                  }
              }
              if (!degisti) break;
              yaz(boylar);
          }
          return 0;
      }`,
    ["165 172 158 180 ", "165 158 172 180 ", "158 165 172 180 "],
  ),
  "c22-karmasiklik": ornek(
    "Asıl örnek: adımları saymak",
    [
      "Bir listede yinelenen numara var mı? İki çözüm yazalım ve süre yerine adım sayalım. Süre bilgisayara göre değişir; adım sayısının nasıl büyüdüğü değişmez.",
      "ciftler her numarayı kendinden sonrakilerin hepsiyle karşılaştırır. Liste iki katına çıkınca iş yaklaşık dört katına çıkar: bu O(n²) demektir. kume ise her numaraya bir kez bakar; liste iki katına çıkınca iş de iki katına çıkar: O(n).",
      "Küçük listede fark önemsizdir ve sade olan seçilebilir. Bin elemanda 499.500’e karşı 1.000, bir milyon elemanda yaklaşık 500 milyara karşı bir milyon adım gerekir. Kümenin bedeli de vardır: ek bellek kullanır.",
    ],
    String.raw`
      #include <iostream>
      #include <numeric>
      #include <unordered_set>
      #include <vector>

      long long ciftler(const std::vector<int>& v) {
          long long adim = 0;
          for (std::size_t i = 0; i < v.size(); ++i)
              for (std::size_t j = i + 1; j < v.size(); ++j) {
                  ++adim;
                  if (v[i] == v[j]) return adim;
              }
          return adim;
      }

      long long kume(const std::vector<int>& v) {
          std::unordered_set<int> gorulen;
          long long adim = 0;
          for (int x : v) {
              ++adim;
              if (!gorulen.insert(x).second) return adim;
          }
          return adim;
      }

      int main() {
          for (int n : {10, 100, 1000}) {
              std::vector<int> v(n);
              std::iota(v.begin(), v.end(), 1);
              std::cout << n << ": " << ciftler(v) << " / " << kume(v) << "\n";
          }
          return 0;
      }`,
    ["10: 45 / 10", "100: 4950 / 100", "1000: 499500 / 1000"],
  ),
  "c23-coklu-dosya": ornek(
    "Asıl örnek: üç dosyaya bölünmüş program",
    [
      "Program büyüyünce bildirimler başlık dosyasına (.h), gövdeler kaynak dosyasına (.cpp) ayrılır. Aşağıdaki kod tek dosyada görünür, ama açıklama satırları hangi bölümün hangi dosyaya gideceğini söyler.",
      "main.cpp yalnız başlıktaki bildirimi görür: fonksiyonun adını, parametrelerini ve dönüş türünü. Bu, çağrıyı derlemek için yeterlidir. Gövdeyi başka bir dosyada bulan ise bağlayıcıdır (linker). Gövde hiç yazılmamışsa derleme geçer, bağlama hata vererek durur. İletinin metni araca göre değişir: GNU araçlarında “undefined reference”, MSVC'de “unresolved external symbol”.",
      "#pragma once başlığın aynı derleme biriminde iki kez okunmasını önler. inline ise başlıkta gövdesi bulunan fonksiyon içindir: iki .cpp aynı başlığı aldığında bağlayıcı “birden çok tanım” hatası vermez.",
    ],
    String.raw`
      // ---- kargo.h ----
      // #pragma once
      double kargoUcreti(double kg);
      inline double kdvli(double tutar) { return tutar * 1.20; }

      // ---- main.cpp ----
      // #include "kargo.h"
      #include <iostream>

      int main() {
          std::cout << kargoUcreti(2) << "\n";
          std::cout << kdvli(kargoUcreti(7)) << "\n";
          return 0;
      }

      // ---- kargo.cpp ----
      // #include "kargo.h"
      double kargoUcreti(double kg) {
          return kg <= 5 ? 50 : 50 + (kg - 5) * 10;
      }`,
    ["50", "84"],
  ),
  "c23-tanimsiz-davranis": ornek(
    "Asıl örnek: güvenli sepet toplamı",
    [
      "Tanımsız davranışta derleyici hiçbir söz vermez: program çökebilir, yanlış sonuç verebilir ya da senin bilgisayarında doğru çalışıp müşterinin bilgisayarında bozulabilir. Bu yüzden “bende çalışıyor” kanıt sayılmaz.",
      "Aşağıda üç yaygın kaynak kapatılmıştır. Fiyat dizisine yalnız indis geçerliyse bakılır. Çarpma taşabilecekse işlem yapılmadan önce denetlenir; taşma olduktan sonra denetlemek işe yaramaz, çünkü tanımsız davranış çoktan gerçekleşmiştir. toplam değişkeninin de bir başlangıç değeri vardır.",
      "Taşma denetimi bölmeyle yapılır: adet > EN_COK / fiyat ise çarpım sığmaz. adet * fiyat > EN_COK yazmak yanlıştır; çarpma zaten taşmıştır.",
    ],
    String.raw`
      #include <iostream>
      #include <limits>
      #include <vector>

      constexpr int EN_COK = std::numeric_limits<int>::max();

      bool ekle(int& toplam, const std::vector<int>& fiyatlar, int urun, int adet) {
          if (urun < 0 || urun >= static_cast<int>(fiyatlar.size())) return false;
          int fiyat = fiyatlar[urun];
          if (adet < 0 || (fiyat > 0 && adet > EN_COK / fiyat)) return false;
          int tutar = fiyat * adet;
          if (toplam > EN_COK - tutar) return false;
          toplam += tutar;
          return true;
      }

      int main() {
          std::vector<int> fiyatlar{250, 40};
          int toplam = 0;
          std::cout << ekle(toplam, fiyatlar, 0, 3);
          std::cout << ekle(toplam, fiyatlar, 2, 1);
          std::cout << ekle(toplam, fiyatlar, 1, 100'000'000) << "\n";
          std::cout << toplam << "\n";
          return 0;
      }`,
    ["100", "750"],
  ),
  "c23-kod-duzeni": ornek(
    "Asıl örnek: aynı program, okunur hâli",
    [
      "Şu satır doğru çalışır: double h(double a, int b) { return b > 3 ? a * b * 0.9 : a * b; } Ama a neyin sayısı, 3 ve 0.9 nereden geldi? Altı ay sonra kendin de hatırlamazsın.",
      "Aşağıdaki program aynı hesabı yapar. Sayılar adlandırılmış sabitlere taşındı, fonksiyon ne döndürdüğünü adıyla söylüyor, birimler (gün, TL) adlarda görünüyor. Kural değişince değiştirilecek tek yer bellidir.",
      "Değiştirilmeyecek değişkenlere const yazmak, okuyana “bunu izlemene gerek yok” der. İki ayrı işi, hesaplamayı ve yazdırmayı ayırmak da hesabı ekrana bakmadan sınamayı sağlar.",
    ],
    String.raw`
      #include <iostream>

      constexpr int INDIRIM_ESIGI_GUN = 3;
      constexpr double UZUN_KONAKLAMA_CARPANI = 0.9;

      double konaklamaUcretiTl(double gecelikTl, int gun) {
          const double tutar = gecelikTl * gun;
          const bool uzunKonaklama = gun > INDIRIM_ESIGI_GUN;
          return uzunKonaklama ? tutar * UZUN_KONAKLAMA_CARPANI : tutar;
      }

      void fisYaz(double gecelikTl, int gun) {
          std::cout << gun << " gece: " << konaklamaUcretiTl(gecelikTl, gun) << " TL\n";
      }

      int main() {
          fisYaz(1000, 3);
          fisYaz(1000, 4);
          return 0;
      }`,
    ["3 gece: 3000 TL", "4 gece: 3600 TL"],
  ),
};
