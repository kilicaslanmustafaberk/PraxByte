import type { Trace } from "../types.ts";
import { core, ref, st } from "./common.ts";
import { practice } from "./practice.ts";

const RAII_IZI: Trace = {
  code: [
    "#include <iostream>",
    "",
    "struct Yer {",
    "    int& bos;",
    "    explicit Yer(int& n) : bos(n) { --bos; }",
    "    Yer(const Yer&) = delete;",
    "    Yer& operator=(const Yer&) = delete;",
    "    ~Yer() { ++bos; }",
    "};",
    "",
    "int main() {",
    "    int bos = 2;",
    "    for (int istek = 1; istek <= 2; ++istek) {",
    "        Yer y(bos);",
    "        if (istek == 1) {",
    "            continue;",
    "        }",
    '        std::cout << "Istek " << istek << ", bos yer " << bos << "\\n";',
    "    }",
    '    std::cout << "Sonunda bos yer " << bos << "\\n";',
    "    return 0;",
    "}",
  ],
  vars: ["bos", "istek"],
  steps: [
    st(
      null,
      {},
      [],
      "Otoparkta 2 boş yer var. Yer nesnesi oluşurken bir yer ayırır, yok olurken geri verir.",
    ),
    st(11, { bos: "2" }, [], "bos = 2."),
    st(12, { bos: "2", istek: "1" }, [], "Birinci istek başlar."),
    st(
      13,
      { bos: "1", istek: "1" },
      [],
      "y oluşur: constructor bir yer ayırır, bos 1 olur.",
    ),
    st(14, { bos: "1", istek: "1" }, [], "Birinci istek yarıda bırakılacak."),
    st(
      15,
      { bos: "1", istek: "1" },
      [],
      "continue gövdenin kalanını atlar. Geri verme satırı yazmadık; bunu y'nin destructor'ı yapacak.",
    ),
    st(
      12,
      { bos: "2", istek: "2" },
      [],
      "Gövdeden çıkarken y yok oldu ve yer geri verildi: bos yeniden 2. Şimdi ikinci istek başlar.",
    ),
    st(
      13,
      { bos: "1", istek: "2" },
      [],
      "Yeni bir y oluşur, yine bir yer ayrılır.",
    ),
    st(
      14,
      { bos: "1", istek: "2" },
      [],
      "istek 1 olmadığı için bu bloğa girilmez.",
    ),
    st(
      17,
      { bos: "1", istek: "2" },
      ["Istek 2, bos yer 1"],
      "İş yapılırken 1 yer boştur.",
    ),
    st(
      12,
      { bos: "2", istek: "3" },
      ["Istek 2, bos yer 1"],
      "Bu kez gövde normal bitti; y yine yok oldu, yer geri geldi. Döngü sona erer.",
    ),
    st(
      19,
      { bos: "2" },
      ["Istek 2, bos yer 1", "Sonunda bos yer 2"],
      "İki çıkış yolunda da ayrılan yer unutulmadı. RAII'nin yararı budur.",
    ),
  ],
};

const ORTAK_SAHIP_IZI: Trace = {
  code: [
    "#include <iostream>",
    "#include <memory>",
    "",
    "int main() {",
    "    auto a = std::make_shared<int>(5);",
    '    std::cout << "sahip " << a.use_count() << "\\n";',
    "    {",
    "        auto b = a;",
    "        *b = 8;",
    '        std::cout << "sahip " << a.use_count() << "\\n";',
    "    }",
    '    std::cout << "deger " << *a << ", sahip " << a.use_count() << "\\n";',
    "    return 0;",
    "}",
  ],
  vars: ["*a", "a.use_count()"],
  steps: [
    st(
      null,
      {},
      [],
      "Bir tamsayının sahibi önce tek, sonra iki pointer olacak.",
    ),
    st(
      4,
      { "*a": "5", "a.use_count()": "1" },
      [],
      "make_shared 5 değerini ayırır. Tek sahip a'dır.",
    ),
    st(
      5,
      { "*a": "5", "a.use_count()": "1" },
      ["sahip 1"],
      "Sahip sayısı yazılır.",
    ),
    st(
      7,
      { "*a": "5", "a.use_count()": "2" },
      ["sahip 1"],
      "b aynı nesneyi gösterir. Değer kopyalanmaz, yalnız sahip sayısı artar.",
    ),
    st(
      8,
      { "*a": "8", "a.use_count()": "2" },
      ["sahip 1"],
      "b üzerinden yazılan değer a üzerinden de görünür; çünkü nesne tektir.",
    ),
    st(
      9,
      { "*a": "8", "a.use_count()": "2" },
      ["sahip 1", "sahip 2"],
      "İki sahip var.",
    ),
    st(
      11,
      { "*a": "8", "a.use_count()": "1" },
      ["sahip 1", "sahip 2", "deger 8, sahip 1"],
      "Blok bitince b yok oldu ama nesne silinmedi; a hâlâ sahibi. main bitince son sahip de gider ve nesne kendiliğinden silinir.",
    ),
  ],
};

/** Üretilen kısa izleme yerine, konuyu adım adım gösteren ayrı program. */
const IZLER: Record<string, Trace> = {
  "cpp.c19-raii": RAII_IZI,
  "cpp.c19-akilli-pointerlar": ORTAK_SAHIP_IZI,
};

const lessons = [
  practice(
    "cpp.C19.raii",
    "Dosya kapatma ya da kilit bırakma işini her çıkışa elle yazarsan erken dönüşte bir yolu unutabilirsin. Temizliği nesnenin ömrüne bağla.",
    "Bir bağlantı havuzunda ödünç alınan her yuva, işlem başarısız olsa bile geri dönmelidir. Burada x boş yuva sayısıdır.",
    [
      "Kaynak edinimi",
      "Resource Acquisition Is Initialization",
      "RAII ile kurucu (constructor) kaynağı edinir. Otomatik nesnenin kapsamı sona erince yıkıcı (destructor) kaynağı bırakır.",
    ],
    "Yer yalnız pozitif sayaçla kurulur ve sayaca referansla bağlanır. Sayaç bütün Yer nesnelerinden uzun yaşamalıdır. Kopyalamayı kapatıyoruz çünkü ikinci bir yıkıcı aynı yuvayı tekrar iade ederdi. Bir istisna yakalayıcıya giderken tamamlanmış yerel nesneler ters sırayla yıkılır. Kurucu başarısız olursa nesnenin kendi yıkıcısı çağrılmaz, kurulmuş üyeleri temizlenir. Yıkıcıdan istisna kaçırma.",
    [],
    [
      "struct Yer {",
      "    int& bos;",
      "    explicit Yer(int& n) : bos(n) { --bos; }",
      "    Yer(const Yer&) = delete;",
      "    Yer& operator=(const Yer&) = delete;",
      "    ~Yer() { ++bos; }",
      "};",
    ],
    [
      [
        "Kapsam",
        ["{ Yer a(x); }", "return x;"],
        (x) => x,
        "İç blokta sayaç bir azalır. Kapanışta a yıkılır ve yuva geri gelir.",
        "İç blok bitse de a ana fonksiyon bitene dek yaşar.",
      ],
      [
        "Erken dönüş",
        ["Yer a(x);", "return x;"],
        (x) => x - 1,
        "Dönüş için x değeri önce kopyalanır. Yıkıcı sayacı sonra artırır, kopya aynı kalır.",
        "Yerel nesneler her zaman dönüş ifadesi hesaplanmadan önce yıkılır.",
      ],
      [
        "İstisna",
        [
          "try {",
          "    Yer a(x);",
          "    throw 1;",
          "} catch (int) { return x + 1; }",
        ],
        (x) => x + 1,
        "Yığın çözülürken a yıkılır. Yakalayıcı geri gelen yuvayı da sayar ve sonuca bir ekler.",
        "throw otomatik nesnelerin yıkıcılarını hep atlar.",
      ],
    ],
    [
      ref("language/raii", "RAII"),
      core("R.1", "Kaynakları RAII ile otomatik yönet"),
    ],
  ),
  practice(
    "cpp.C19.akilli-pointerlar",
    "Bir nesneyi kimin yok edeceğini türle göster. Tek sorumlu yeterliyse unique_ptr seç.",
    "Bir sahnede çizim nesnesi dokuyu paylaşabilir. Önbellek yalnız izliyorsa dokunun ömrünü uzatmamalı.",
    [
      "Zayıf işaretçi",
      "weak pointer",
      "std::weak_ptr paylaşılan nesneyi yaşatmaz. lock() ile geçici bir shared_ptr al ve erişmeden önce dolu olduğunu denetle.",
    ],
    "make_unique tek sahip oluşturur. unique_ptr kopyalanamaz, çünkü kopya ikinci bir sahip demektir; sahiplik std::move(p) ile devredilir ve p boş kalır (ayrıntısı sonraki derste). get() ile alınan ham işaretçi ödünçtür, delete çağırma. make_shared ortak sahiplik başlatır. Son güçlü sahip ayrılınca nesne yıkılır. A ve B birbirini shared_ptr ile tutarsa dış bağlantılar kopsa bile sayaçlar sıfırlanmaz. Geri bağlantıyı weak_ptr yap. use_count anlık bilgi verir, eşzamanlı erişim için kilit sağlamaz.",
    ["memory"],
    [],
    [
      [
        "Tek sahip",
        ["auto p = std::make_unique<int>(x);", "++*p;", "return *p;"],
        (x) => x + 1,
        "Yıldız ile saklanan sayıya erişilir. Artış nesneye uygulanır.",
        "unique_ptr kopyalanarak iki bağımsız sahip oluşturur.",
      ],
      [
        "Ortak doku",
        [
          "auto p = std::make_shared<int>(x);",
          "auto q = p;",
          "*q += 2;",
          "p.reset();",
          "return *q;",
        ],
        (x) => x + 2,
        "q aynı nesneyi paylaşır. p bıraksa da q nesneyi yaşatır.",
        "reset tüm ortakları aynı anda boşaltır.",
      ],
      [
        "Önbellek",
        [
          "auto p = std::make_shared<int>(x);",
          "std::weak_ptr<int> iz = p;",
          "p.reset();",
          "auto q = iz.lock();",
          "return q ? *q : 0;",
        ],
        () => 0,
        "Son güçlü sahip ayrıldığı için lock boş döner ve yedek değer seçilir.",
        "weak_ptr tek başına nesneyi yaşatır.",
      ],
    ],
    [
      ref("memory/unique_ptr", "Akıllı pointer'lar"),
      ref("memory/shared_ptr", "Akıllı pointer'lar"),
      core("R.20", "Sahipliği akıllı pointer'la göster"),
    ],
  ),
  practice(
    "cpp.C19.tasima",
    "Büyük bir tamponu başka bir nesneye verirken ikinci bir depoya ihtiyacın olup olmadığını belirle.",
    "Bir ileti kuyruğuna paket aktarırken veriyi yeniden ayırmak yerine sahipliği devredebilirsin.",
    [
      "Taşıma",
      "move semantics",
      "Kopya kurucusu genellikle const T& alır. Taşıma kurucusu T&& alarak kaynağın içindeki varlıkları devralabilir.",
    ],
    "Adlı değişken ifadesi bir lvalue, yani kimliği olan bir ifadeyken std::move onu xvalue olarak sunar. Bu dönüşüm tek başına aktarım yapmaz. Uygun aşırı yüklemeyi çağrı seçer. const kaynaktan normal T&& bağlanamadığı için kopya seçilebilir. Taşınmış standart kütüphane nesnesi aksi belirtilmedikçe geçerli ama değeri belirtilmemiş durumdadır. Örneğin taşınmış bir string’in boş kaldığı varsayılamaz. Taşıma kurucusuyla başka bir vector’e aktarılan vector ile taşınan unique_ptr için boşluk garantisi vardır.",
    ["utility", "vector", "memory"],
    [],
    [
      [
        "Kopya",
        ["std::vector<int> a{x};", "auto b = a;", "++b[0];", "return a[0];"],
        (x) => x,
        "Vektör kopyası ayrı eleman tutar. b değişirken a korunur.",
        "Vektör kopyaları ilk elemanı zorunlu olarak paylaşır.",
      ],
      [
        "Devir",
        [
          "auto a = std::make_unique<int>(x);",
          "auto b = std::move(a);",
          "return a ? 0 : *b + 2;",
        ],
        (x) => x + 2,
        "b kurulurken sahiplik geçer. Boş a nedeniyle ikinci dal seçilir.",
        "Taşınan unique_ptr aynı nesnenin sahibi kalır.",
      ],
      [
        "Dönüşüm",
        [
          "auto a = std::make_unique<int>(x);",
          "auto&& bak = std::move(a);",
          "++*bak;",
          "return *a;",
        ],
        (x) => x + 1,
        "Referans bağlamak yeni sahip kurmaz. bak ve a aynı işaretçi nesnesini adlandırır.",
        "std::move tek başına belleği serbest bırakır.",
      ],
    ],
    [
      ref("language/move_constructor", "Kopyalama ve taşıma (move semantics)"),
      ref("utility/move", "Kopyalama ve taşıma (move semantics)"),
    ],
    [
      "Hangi nesne kaynağın sahibi?",
      "İlk çağrıda a vektöründeki 6, b içine kopyalanır. b içindeki sayı 7 olunca a hâlâ 6 tutar. İkinci çağrıda ise 6 değerini taşıyan nesneye bir unique_ptr sahip olur. b kurulurken sahiplik aktarılır ve a boş kalır. Bu yüzden koşul *b + 2 dalını seçer ve sonuç 8 olur.",
      "Bir resim düzenleyicisinde geri alma için özgün pikseller gerekiyorsa bağımsız kopya al. Bitmiş resmi yalnız kaydetme işine bırakacaksan sahipliği aktarabilirsin. Giriş 9 olsaydı ilk çağrı 9, ikinci çağrı 11 verirdi. Taşınan unique_ptr için bildiğin boşluk garantisini bütün türlere genelleme.",
    ],
  ),
  practice(
    "cpp.C19.sifir-uc-bes",
    "Bir sınıfa özel yıkıcı eklemeden önce kopya ve taşımanın kaynağa ne yapacağını kararlaştır.",
    "Bir çizim belgesinde noktaları vector üyesinde tutarsan kopyalama ve temizleme işlemlerini kapsayıcı üstlenir.",
    [
      "Sıfır kuralı",
      "Rule of Zero",
      "Kaynağı hazır bir sahip türüne bırak. Dış sınıf çoğu zaman özel kopya, taşıma ya da yıkım kodu gerektirmez.",
    ],
    "Üç kuralında yıkıcı, kopya kurucusu ve kopya ataması birlikte değerlendirilir. Sahip ham adresi yüzeysel kopyalamak çift silmeye yol açabilir. Beş kuralı taşıma kurucusu ve taşıma atamasını da ekler. Kullanıcı tarafından bildirilen yıkıcı otomatik taşıma üretimini engeller. Uygun işlemleri = default ile iste, yasak olanları = delete ile kapat. Bunlar tasarım ilkeleridir.",
    ["vector", "utility"],
    ["struct Belge { std::vector<int> noktalar; };"],
    [
      [
        "Kuruluş",
        [
          "Belge a{{x}};",
          "Belge b = a;",
          "b.noktalar[0]++;",
          "return a.noktalar[0];",
        ],
        (x) => x,
        "Yeni b kopya kurucusunu kullanır. Vektörler bağımsızdır.",
        "Eşittir işareti bulunan her bildirim kopya atamasıdır.",
      ],
      [
        "Atama",
        [
          "Belge a{{x}};",
          "Belge b{{1}};",
          "b = a;",
          "return b.noktalar[0] + 1;",
        ],
        (x) => x + 1,
        "b zaten yaşadığı için üye bazında atama yapılır. Eski nokta değiştirilir.",
        "Kopya ataması hedef vektörün sonuna ekler.",
      ],
      [
        "Aktarım",
        [
          "Belge a{{x}};",
          "Belge b = std::move(a);",
          "a.noktalar = {3};",
          "return b.noktalar[0] + a.noktalar[0];",
        ],
        (x) => x + 3,
        "Otomatik taşıma vektörü devreder. Kaynağa yeniden değer atanabilir.",
        "Taşınmış bir vektöre yeniden değer atanamaz.",
      ],
    ],
    [
      ref("language/rule_of_three", "Sıfır, üç ve beş kuralı"),
      core("C.20", "Varsayılan işlemleri tanımlamaktan kaçınabiliyorsan kaçın"),
    ],
    [
      "Belgenin bir kopyasını düzenlemek",
      "Altı nokta ile tek noktayı karıştırma. Belge a{{6}} tek elemanlı bir vektör kurar. Yeni b belgesinin ilk noktası 7 olduğunda özgün nokta 6 kalır. İkinci fonksiyonda b zaten vardır. Atama 1 değerini 6 ile değiştirir ve dönüş ifadesi buna 1 ekler.",
      "Noktalar yerine bir dosya tanıtıcısı sakladığını düşün. Aynı tanıtıcıyı iki kez kapatmak hatadır. Önce kaynağı bir sahip sınıfına bırakmayı dene. Kopya anlamlı değilse kopya kurucusunu ve kopya atamasını kapat. Taşımaya izin verirsen eski sahibin yıkıcısı da güvenle çalışabilmeli.",
    ],
  ),
];
export const LESSONS = Object.fromEntries(
  lessons.map((l) => [l.id, { ...l, trace: IZLER[l.id] ?? l.trace }]),
);
