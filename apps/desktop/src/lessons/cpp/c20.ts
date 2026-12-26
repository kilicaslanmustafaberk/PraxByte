import { ref } from "./common.ts";
import { practice } from "./practice.ts";

const lessons = [
  practice(
    "cpp.C20.auto",
    "Uzun bir tür adını yinelemeden yerel değişken kur. Çıkarılan türü ve kopya maliyetini önce tahmin et.",
    "Bir haritadaki arama sonucunun iterator türü uzundur. auto it = tablo.find(k) yazımı burada niyeti açık tutar.",
    [
      "Tür çıkarımı",
      "type deduction",
      "auto başlangıç ifadesinden statik bir tür çıkarır. Değişken sonraki atamalarda tür değiştirmez.",
    ],
    "Düz auto üst düzey const ve referansı taşımaz. auto& asıl nesneye bağlanır, const auto& bu yoldan değişikliği engeller. decltype(x) yalın değişkenin bildirilen türünü verirken decltype((x)) bir lvalue için referans verir. Dönüş türü belirsiz bir fonksiyonda birimi ve beklenen türü açık yazmak okumayı kolaylaştırabilir.",
    [],
    [],
    [
      [
        "Kopya",
        ["auto a = x;", "++a;", "return a + x;"],
        (x) => 2 * x + 1,
        "a ayrı bir tam sayıdır. Yalnız a artar.",
        "auto her zaman referans çıkarır.",
      ],
      [
        "Takma ad",
        ["auto& a = x;", "++a;", "return a + x;"],
        (x) => 2 * x + 2,
        "Referans üzerinden artış x değerini de değiştirir.",
        "auto& kendi bağımsız kopyasını saklar.",
      ],
      [
        "Parantez",
        ["decltype((x)) a = x;", "a += 3;", "return x;"],
        (x) => x + 3,
        "Çift parantezli ifadeden int& çıkar.",
        "decltype((x)) her koşulda int verir.",
      ],
    ],
    [ref("language/auto", "auto ve tür çıkarımı")],
    [
      "İki ad aynı sayıyı mı gösteriyor?",
      "İlk fonksiyonda x değerini ve a kopyasını iki ayrı kutuya yaz. Başlangıçta ikisi de 6. Artırımdan sonra a 7, x 6 olur ve toplam 13 çıkar. İkinci fonksiyonda 13 ile başlayan tek kutuya hem x hem a adını ver. Artırınca ikisi de 14 okur ve toplam 28 olur.",
      "Bir fiyat listesini dolaşırken her fiyatı güncellemek için auto& kullanırsın. Yalnız indirimli etiketi hesaplayıp özgün fiyatı korumak istediğinde sayı kopyası işe yarar. Örneğin giriş 2 olursa ilk toplam 5, ikinci toplam 12 olur.",
    ],
  ),
  practice(
    "cpp.C20.structured-binding",
    "Bir işlem birden fazla sonuç döndürüyorsa first ve second yerine anlamlı yerel adlar seç.",
    "Envanterde for (const auto& [urun, adet] : stok) her kayıt için anahtar ve değeri okunur hale getirir.",
    [
      "Yapısal bağlama",
      "structured binding",
      "auto [a, b] bir çiftin bileşenlerine sırayla ad verir. Adlar arka planda oluşturulan nesnenin öğelerine bağlıdır.",
    ],
    "auto [a,b] = p bir kopya üzerinden çalışır. auto& [a,b] = p kaynağa bağlanır. map öğesinin anahtarı const olduğu için ikinci biçimde bile anahtar değiştirilemez. Bir sınıfın erişilebilir veri üyelerini ayırırken bildirim sırasına ve bağlanan ad sayısına dikkat et.",
    ["map", "utility"],
    ["struct Konum { int satir, sutun; };"],
    [
      [
        "Çift",
        [
          "std::pair p{x, 3};",
          "auto [a,b] = p;",
          "a += b;",
          "return p.first + a;",
        ],
        (x) => 2 * x + 3,
        "Çift kopyalanır. Toplamda ilk sayı iki kez, ikinci bir kez yer alır.",
        "Düz auto ile ayrılan ad her zaman asıl çifti değiştirir.",
      ],
      [
        "Koordinat",
        ["Konum p{x, 2};", "auto& [a,b] = p;", "a += b;", "return p.satir;"],
        (x) => x + 2,
        "a ilk üyeye bağlanır. b kadar artış doğrudan satıra yazılır.",
        "Bağlama sırasını yerel adların alfabetik sırası belirler.",
      ],
      [
        "Envanter",
        [
          "std::map<int,int> m{{1,x}};",
          "auto& [k,v] = *m.begin();",
          "v += k;",
          "return m.at(1);",
        ],
        (x) => x + 1,
        "Anahtar sabit kalırken değer anahtar kadar artar.",
        "map öğesinde değer de daima salt okunurdur.",
      ],
    ],
    [
      ref(
        "language/structured_binding",
        "Yapısal bağlama (structured bindings)",
      ),
    ],
    [
      "Alanların sırası ve kopyanın etkisi",
      "İlk çiftin alanları 6 ve 3. Ayrıştırılmış bağlama (structured binding) kopya üzerinde yapılınca a değeri 9 olurken p.first 6 kalır. Toplam 15 olur. Sonraki adımda a doğrudan satir alanına bağlıdır. Sütun değeri 2 eklenince satır 17 olur.",
      "Tabloda imleci bir satır aşağı taşırken yalnız satır alanını değiştirmek istersin. Bağlamadaki adları değiştirmen alan sırasını değiştirmez. İkinci örnekte & işaretini kaldırırsan kopya değişir ve fonksiyon özgün satırı, yani 15 değerini döndürür.",
    ],
  ),
  practice(
    "cpp.C20.constexpr-consteval",
    "Bir tablo boyutunun derleme sırasında doğrulanmasını sağla. Aynı hesabın çalışma anında da gerekip gerekmediğini ayır.",
    "Sabit paket başlığı uzunluğunu static_assert ile sınayabilir, hatalı yapılandırmayı uygulama açılmadan yakalayabilirsin.",
    [
      "Sabit ifade",
      "constant expression",
      "constexpr fonksiyon uygun girdilerle derleme zamanında kullanılabilir. consteval sıradan bir çağrı yerinde sabit değerlendirme gerektirir.",
    ],
    "C++20 constinit statik ya da iş parçacığı ömürlü bir değişkenin statik başlatılmasını zorunlu kılar, yazmayı engellemez. const yalnız değişikliği kısıtlar. Bir fonksiyonun normal int parametresi, çağıran sabit vermiş olsa bile gövdede kendiliğinden sabit ifade olmaz.",
    [],
    [
      "constexpr int iki(int n) { return n * 2; }",
      "consteval int paket(int n) { return n + 4; }",
    ],
    [
      [
        "Çalışma anı",
        ["return iki(x);"],
        (x) => 2 * x,
        "constexpr fonksiyonu sıradan bir parametre ile çağrılabilir.",
        "constexpr çağrılarının tamamı zorunlu olarak derleme sırasında yapılır.",
      ],
      [
        "Sabit başlık",
        ["constexpr int boy = paket(2);", "return x + boy;"],
        (x) => x + 6,
        "consteval çağrısı sabit ikiye dört ekler. Son toplam normal bir ifade olabilir.",
        "consteval sonucuyla yapılan bütün sonraki işlemler sabit olmak zorundadır.",
      ],
      [
        "Denetim",
        ["static_assert(iki(3) == 6);", "return iki(x + 1);"],
        (x) => 2 * x + 2,
        "static_assert derlemede koşulu denetler. Çıktıyı dönüş ifadesi belirler.",
        "static_assert her çalıştırmada ekrana koşulun sonucunu basar.",
      ],
    ],
    [
      ref("language/constexpr", "constexpr ve consteval fonksiyonlar"),
      ref("language/consteval", "constexpr ve consteval fonksiyonlar"),
    ],
    [
      "Boyut ne zaman biliniyor?",
      "İlk fonksiyon x değerini ikiyle çarpar. 6 için sonuç 12 olur. İkinci fonksiyonda paket(2) derleme sırasında 6 üretir. Son toplam 12 + 6 olur. Bu toplamın çalışma sırasında yapılmasına izin vardır.",
      "Sensörden gelen sayıyı iki katına çıkarmak için iki kullanılabilir. Paketin değişmez başlık boyutunu hesaplayan paket ise burada sabit girdi ister. paket(x) yazsaydın sıradan fonksiyon parametresi x sabit ifade olmadığı için derleyici çağrıyı reddederdi. Ekranda 6 görmen bu kuralı değiştirmez.",
    ],
  ),
  practice(
    "cpp.C20.span-string-view",
    "Dizi ya da metnin yalnız bir bölümünü kopyalamadan işle. Veriyi kimin sakladığını ayrıca takip et.",
    "Bir ağ paketinin başlığını okurken alıcıya yalnız o bayt aralığını göster.",
    [
      "Görünüm",
      "view",
      "std::span bitişik öğelere, std::string_view karakterlere sahip olmadan erişir. Görünümün kopyası veriyi kopyalamaz.",
    ],
    "Yerel string için oluşturduğun görünümü fonksiyondan döndürürsen kaynak yıkılınca görünüm sallanır. vector yeniden bellek ayırırsa eski span da geçersiz kalır. C++20'de indis sınırını sen denetle. string_view.data() ile başlayan aralık sonunda sıfır karakteri bulunmak zorunda değildir.",
    ["span", "string_view"],
    [],
    [
      [
        "Dizi",
        [
          "int a[]{x, 2};",
          "std::span<int> s{a};",
          "s[0] += s[1];",
          "return a[0];",
        ],
        (x) => x + 2,
        "Yazılabilir span içinden atama kaynak diziyi değiştirir.",
        "span kurulduğunda elemanların bağımsız kopyası alınır.",
      ],
      [
        "Alt aralık",
        [
          "int a[]{1,x,3};",
          "std::span<const int> s{a};",
          "return s.subspan(1).front();",
        ],
        (x) => x,
        "Alt görünüm sıfırdan sayılan birinci indisten başlar.",
        "subspan(1) her zaman ilk elemanı gösterir.",
      ],
      [
        "Metin",
        [
          'std::string_view s = "kod:veri";',
          "s.remove_prefix(4);",
          "return x + static_cast<int>(s.size());",
        ],
        (x) => x + 4,
        "Önek kaldırılınca görünümde dört karakter kalır. Metin sabiti değişmez.",
        "remove_prefix kaynak karakterleri bellekten siler.",
      ],
    ],
    [
      ref("string/basic_string_view", "std::span ve std::string_view"),
      ref("container/span", "std::span ve std::string_view"),
    ],
    [
      "Görünüm ne kadar yaşar?",
      "İlk dizide 6 ve 2 var. span aynı belleğe baktığı için s[0] üzerindeki toplama dizinin ilk elemanını 8 yapar. İkinci dizi 1, 8 ve 3 içerir. subspan(1) ilk elemanı dışarıda bırakır. Kalan görünümün ilk değeri 8 olur.",
      "Bir günlük satırından tarih bölümünü string_view ile ayırabilirsin. Satırın saklandığı bellek bırakılırsa görünüm geçersiz olur. Tarihi daha sonra da kullanacaksan kendi string kopyanı oluştur. Benzer biçimde yerel diziye bakan span değerini fonksiyondan döndürme.",
    ],
  ),
  practice(
    "cpp.C20.cpp23",
    "Bir örneğin hangi standart kitaplığı istediğini tanı. Buradaki çalışan karşılıklar C++20 kullanır.",
    "Hem eski hem yeni araç zincirini destekleyen bir günlükleme uygulaması çıktı yöntemini derleme sırasında seçebilir.",
    [
      "Özellik sınama makrosu",
      "feature-test macro",
      "C++23 std::print biçimli çıktı, std::expected<T,E> ise değer veya hata taşımak içindir. C++20 bu iki aracı sağlamaz.",
    ],
    'C++23 modunda <print> ile std::print("{}", n) ve <expected> ile std::expected<int, Hata> kullanılabilir. <version> içindeki __cpp_lib_print ve __cpp_lib_expected değerlerini gereken sürümle karşılaştır. Dil modu tek başına kitaplık desteğini kanıtlamaz. C++20 karşılıklarında cout kullan. Metni ekrana yazmadan biriktirmek için <sstream> içindeki std::ostringstream vardır; << ile yazılır, str() ile okunur. Hata ayrıntısı gerekiyorsa ayrı türleri variant ile ayır.',
    ["optional", "variant", "sstream"],
    ["struct Hata { int kod; };"],
    [
      [
        "Biçim",
        [
          "std::ostringstream s;",
          "s << x;",
          "return static_cast<int>(s.str().size());",
        ],
        (x) => String(x).length,
        "Akışa yazılan pozitif sayının basamakları sayılır. Bu işlem için print gerekmez.",
        "std::print C++20 standardının parçasıdır.",
      ],
      [
        "Boş sonuç",
        [
          "std::optional<int> a;",
          "if (x % 2 == 0) a = x;",
          "return a.value_or(1);",
        ],
        (x) => (x % 2 === 0 ? x : 1),
        "Çift sayı saklanır. Boş optional yalnız yedek değeri seçer.",
        "optional boşken kendi içinde ayrıntılı hata nesnesi taşır.",
      ],
      [
        "Hata türü",
        [
          "std::variant<int,Hata> a = Hata{x};",
          "return std::get<Hata>(a).kod + 1;",
        ],
        (x) => x + 1,
        "Etkin seçenek Hata olduğu için kod okunabilir. variant alternatifleri ayırır.",
        "C++20 içinde hata ve değeri ayırmak için mutlaka expected gerekir.",
      ],
    ],
    [
      ref("io/print", "C++23 ile gelen faydalı özellikler"),
      ref("utility/expected", "C++23 ile gelen faydalı özellikler"),
    ],
    [
      "Boş sonuç ve hata bilgisi",
      "Bu izleme C++20 ile çalışır. 6 metne çevrilince tek karakter eder. Sonraki fonksiyon 1 alır. Tek sayı olduğu için optional boş kalır ve value_or(1) yedek değeri verir. Giriş 42 olsaydı iki karakter elde edilir, çift olan 2 saklanır ve sonuç 2 olurdu.",
      "Dosyadan ayar okurken değerin bulunmadığını bilmek bazen yeterlidir. Eksik dosya ile bozuk sayı için farklı ileti göstereceksen hata nedenini de taşı. C++23 içindeki expected bunun için değer veya hata saklar. Buradaki yedek değer tek başına hangi durumun oluştuğunu açıklamaz.",
    ],
  ),
];
export const LESSONS = Object.fromEntries(lessons.map((l) => [l.id, l]));
