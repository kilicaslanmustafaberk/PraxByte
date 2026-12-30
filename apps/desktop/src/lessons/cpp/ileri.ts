import { fprog } from "./common.ts";

/*
 * C19–C23 alıştırmalarının derse özel soruları (0.8.9A). Ders metni ve çalışan örnekler c19–c23.ts
 * dosyalarındadır; burada kavram, eksik kod, hata bulma ve çözüm seçme soruları ile sık yanlış
 * hesapların açıklamaları bulunur. Üreteç practice.ts içindedir.
 */

/** Seçmeli soru: `w` her yanlış seçeneğin hangi karışıklıktan geldiğini açıklar. */
export interface Soru {
  ad: string;
  p: string;
  kod?: string[];
  a: string;
  w: Record<string, string>;
  /** Doğru cevabın gerekçesi. */
  neden: string;
  /** Kod bilerek hatalı: derlenmez ya da çalıştırılmaması gereken bir davranış içerir. */
  hatali?: "derleme" | "davranis";
}
export interface Tamamla {
  ad: string;
  p: string;
  kod: (n: number) => string[];
  kabul: string[][];
  cikti: (n: number) => string[];
  tuzak: { blank: number; values: string[]; message: string }[];
  neden: string;
}
/** Sık yanlış hesap: öğrencinin bulacağı değer ve nedeni. */
export type Yanlis = [deger: (x: number) => number, aciklama: string];
export interface Ileri {
  kolay: [Soru, Soru, Soru];
  yanlis: [Yanlis[], Yanlis[], Yanlis[]];
  tamamla: Tamamla;
  zor: [Soru, Soru];
}

export const p = (defs: string[], body: string[], ...inc: string[]) =>
  fprog(
    defs,
    body,
    ["iostream", ...inc].map((h) => `#include <${h}>`),
  );

const YER = [
  "struct Yer {",
  "    int& bos;",
  "    explicit Yer(int& n) : bos(n) { --bos; }",
  "    Yer(const Yer&) = delete;",
  "    ~Yer() { ++bos; }",
  "};",
];

export const ILERI: Record<string, Ileri> = {
  "cpp.C19.raii": {
    kolay: [
      {
        ad: "Yıkılma sırası",
        p: "Aynı blokta önce a, sonra b, en son c nesnesi kuruldu. Blok bitince hangi sırayla yıkılırlar?",
        a: "c, b, a",
        w: {
          "a, b, c":
            "Bu kuruluş sırasıdır. Yıkılma bunun tersidir; çünkü sonra kurulan nesne öncekine dayanıyor olabilir.",
          "Sıra derleyiciye bırakılmıştır":
            "Yerel nesnelerde sıra dilin kuralıdır, derleyicinin seçimi değildir.",
          "Yalnız c yıkılır":
            "Bloktan çıkınca yalnız son nesnenin değil, o blokta kurulan bütün yerel nesnelerin ömrü biter.",
        },
        neden:
          "Yerel nesneler kuruluş sırasının tersine yıkılır. Son kurulan ilk yıkılır.",
      },
      {
        ad: "Yarım kalan kuruluş",
        p: "Bir nesnenin constructor'ı (kurucusu), bir üyesi kurulduktan sonra istisna attı. Ne olur?",
        a: "Kurulmuş üye yıkılır, nesnenin kendi yıkıcısı çalışmaz",
        w: {
          "Nesnenin yıkıcısı her durumda çalışır":
            "Yıkıcı yalnız kuruluşu tamamlanmış nesne için çalışır. Yarım kalan nesne hiç yaşamaya başlamamıştır.",
          "Hiçbir şey temizlenmez":
            "Kuruluşu biten üyeler tam nesnelerdir; dil onları yıkar.",
          "Nesne boş hâlde kullanılmaya devam eder":
            "İstisna, nesnenin oluşmadığını bildirir. Ortada kullanılacak bir nesne yoktur.",
        },
        neden:
          "Bu yüzden her kaynağı ayrı bir RAII üyesine vermek güvenlidir: yarıda kalan kuruluş bile kurulmuş üyeleri temizler.",
      },
      {
        ad: "Elle kapatmanın açığı",
        p: "Bir fonksiyon dosyayı açıyor, veri hatalıysa return ile çıkıyor, en sonda kapat() çağırıyor. Sorun nedir?",
        a: "Hatalı veride kapat() satırına hiç ulaşılmaz",
        w: {
          "return yazılınca kapat() kendiliğinden çağrılır":
            "Kendiliğinden çalışan şey yıkıcıdır. kapat() sıradan bir çağrıdır; satırına gelinmezse çalışmaz.",
          "Dosya iki kez kapanır":
            "Erken çıkışta kapatma sayısı artmaz, tersine hiç kapatma yapılmaz.",
          "Sorun yoktur, program bitince her şey temizlenir":
            "Uzun çalışan bir programda her hatalı veri bir dosyayı daha açık bırakır; program bitene kadar birikir.",
        },
        neden:
          "Kapatma işi bir yıkıcıya verilirse her çıkış yolunda kendiliğinden yapılır.",
      },
    ],
    yanlis: [
      [
        [
          (x) => x - 1,
          "İç bloğun kapanışını atladın. Kapanan süslü ayraçta a yıkılır ve yuva geri verilir.",
        ],
        [
          (x) => x + 1,
          "Yıkıcı yalnız alınan yuvayı geri verir; başlangıçtan fazla yuva oluşmaz.",
        ],
      ],
      [
        [
          (x) => x,
          "Dönüş değeri, a yıkılmadan önce kopyalanır. Yıkıcının artırması bu kopyayı değiştirmez.",
        ],
      ],
      [
        [
          (x) => x,
          "Yakalayıcıya girmeden önce a yıkılır ve yuva geri gelir. catch içindeki + 1 bundan sonra eklenir.",
        ],
        [(x) => x - 1, "throw da kapsamdan çıkıştır; a'nın yıkıcısı atlanmaz."],
      ],
    ],
    tamamla: {
      ad: "Kopyayı kapat",
      p: "Aynı yuvanın iki kez geri verilmemesi için kopya kurucusunu kapat.",
      kod: (n) =>
        p(
          YER.map((l) => l.replace("= delete", "= ___")),
          [
            `int bos = ${n};`,
            "{",
            "    Yer a(bos);",
            '    std::cout << bos << "\\n";',
            "}",
            'std::cout << bos << "\\n";',
          ],
        ),
      kabul: [["delete"]],
      cikti: (n) => [String(n - 1), String(n)],
      tuzak: [
        {
          blank: 0,
          values: ["default"],
          message:
            "default hazır kopyalamayı açar. İki nesne aynı sayaca bağlanır ve ikisinin yıkıcısı da yuvayı geri verir.",
        },
        {
          blank: 0,
          values: ["0", "nullptr"],
          message:
            "= 0 sanal fonksiyonları soyut yapmak içindir. Kopyalamayı yasaklayan sözcük delete'tir.",
        },
      ],
      neden:
        "= delete yazılınca kopyalama denemesi derlenmez; hata program çalışmadan yakalanır.",
    },
    zor: [
      {
        ad: "Derleme hatasını bul",
        p: "Bu program neden derlenmez?",
        kod: p(YER, [
          "int bos = 3;",
          "Yer a(bos);",
          "Yer b = a;",
          'std::cout << bos << "\\n";',
        ]),
        hatali: "derleme",
        a: "b, a'dan kopyalanmak isteniyor ama kopya kurucusu silinmiş",
        w: {
          "bos değişkeni const olmadığı için Yer'e verilemez":
            "Kurucu int& ister; değiştirilebilir bir değişken tam da buna uyar.",
          "explicit yazıldığı için Yer a(bos) çağrılamaz":
            "explicit yalnız örtük dönüşümü engeller. Parantezle doğrudan kurmak serbesttir.",
          "Yıkıcı elle çağrılmamış":
            "Yıkıcı kapsam sonunda kendiliğinden çalışır, elle çağrılması gerekmez.",
        },
        neden:
          "Yer b = a; bir kopya kuruluşudur. Kopya silindiği için iki kez geri verme hatası derlemede engellenir.",
      },
      {
        ad: "Kilit nasıl tutulmalı",
        p: "Üç ayrı return satırı ve istisna atabilen bir çağrısı olan fonksiyonda kilit tutman gerekiyor. Hangisi en güvenlisi?",
        a: "Fonksiyonun başında std::lock_guard nesnesi kurmak",
        w: {
          "Her return satırından önce unlock() yazmak":
            "İstisna atılırsa hiçbir return satırına gelinmez ve kilit açık kalmaz, kilitli kalır. Yeni bir return eklendiğinde de unutulabilir.",
          "unlock() çağrısını yalnız en sona yazmak":
            "Erken dönüşlerin hiçbiri son satıra ulaşmaz.",
          "Kilidi new ile kurup işaretçisini saklamak":
            "Ham işaretçi kapsamdan çıkınca gösterdiği nesneyi yıkmaz; kilit bırakılmaz.",
        },
        neden:
          "lock_guard kilidi kurucusunda alır, yıkıcısında bırakır. Çıkış yolu ne olursa olsun yıkıcı çalışır.",
      },
    ],
  },
  "cpp.C19.akilli-pointerlar": {
    kolay: [
      {
        ad: "Sahip türünü seç",
        p: "Bir pencere nesnesinin tek bir sahibi var. Başkaları onu yalnız kısa süre kullanıyor. Sahip hangi türü tutmalı?",
        a: "std::unique_ptr",
        w: {
          "std::shared_ptr":
            "Ortak sahiplik burada gerekmiyor. shared_ptr çalışır ama sayaç maliyeti getirir ve nesneyi kimin yaşattığını belirsizleştirir.",
          "std::weak_ptr":
            "weak_ptr sahip değildir; nesneyi yaşatamaz ve bir shared_ptr olmadan kullanılamaz.",
          "Ham işaretçi (Pencere*)":
            "Ham işaretçi kimin sileceğini söylemez. Ödünç kullananlar için uygundur, sahip için değil.",
        },
        neden:
          "Tek sorumlu varsa unique_ptr bunu türle anlatır. Ödünç kullananlar referans ya da get() ile alınan adresi kullanabilir.",
      },
      {
        ad: "Döngüyü kır",
        p: "Ebeveyn çocuğu, çocuk da ebeveyni shared_ptr ile tutuyor. Dışarıdaki bütün işaretçiler bırakıldı. Ne olur?",
        a: "İkisi de silinmez, bellek sızar",
        w: {
          "İkisi de hemen silinir":
            "Her birinin sayacı en az 1'dir, çünkü öteki onu tutuyor. Sayaç sıfırlanmadan silme olmaz.",
          "Yalnız ebeveyn silinir":
            "Ebeveynin sayacını çocuk ayakta tutar. Ebeveyn silinmediği için çocuğu da bırakmaz.",
          "Program derlenmez":
            "Derleyici çalışma sırasında oluşacak sahiplik döngüsünü göremez.",
        },
        neden:
          "Geri bağlantıyı weak_ptr yapmak döngüyü kırar: çocuk ebeveyne bakar ama onu yaşatmaz.",
      },
      {
        ad: "get() ne verir",
        p: "unique_ptr üzerinde get() çağırdın. Dönen adresle ne yapabilirsin?",
        a: "Nesneyi kullanabilirsin ama silmemelisin",
        w: {
          "İşin bitince delete ile silmelisin":
            "Sahip hâlâ unique_ptr'dır ve o da silecektir. Aynı nesne iki kez silinir.",
          "Artık sahibi sensin, unique_ptr boşalmıştır":
            "Bunu yapan release() fonksiyonudur. get() sahipliği değiştirmez.",
          "Nesnenin bir kopyasını kullanırsın":
            "Dönen, kopya değil aynı nesnenin adresidir. Yaptığın değişiklik asıl nesnede görünür.",
        },
        neden:
          "get() yalnız ödünç adres verir. Adres, sahip yaşadığı sürece geçerlidir.",
      },
    ],
    yanlis: [
      [
        [
          (x) => x,
          "++*p, p'nin gösterdiği sayıyı artırır. İşaretçinin kendisi değil, sayı değişir.",
        ],
      ],
      [
        [
          () => 0,
          "p.reset() yalnız p'nin ortaklığını bırakır. q hâlâ sahip olduğu için nesne yaşar.",
        ],
        [
          (x) => x,
          "q ayrı bir kopya değil, aynı sayının ikinci sahibidir. += 2 o sayıyı değiştirir.",
        ],
      ],
      [
        [
          (x) => x,
          "weak_ptr nesneyi yaşatmaz. p bırakınca son sahip gitti; lock() boş döndü ve 0 seçildi.",
        ],
      ],
    ],
    tamamla: {
      ad: "Ömrü uzatmadan izle",
      p: "Önbellek dokuyu yalnız izlesin, yaşatmasın. Boşluğa uygun türü yaz.",
      kod: (n) =>
        p(
          [],
          [
            `auto doku = std::make_shared<int>(${n});`,
            "std::___<int> iz = doku;",
            'std::cout << doku.use_count() << "\\n";',
            "doku.reset();",
            'std::cout << (iz.lock() ? "var" : "yok") << "\\n";',
          ],
          "memory",
        ),
      kabul: [["weak_ptr"]],
      cikti: () => ["1", "yok"],
      tuzak: [
        {
          blank: 0,
          values: ["shared_ptr"],
          message:
            "shared_ptr ikinci bir sahip olur: sayaç 2'ye çıkar ve doku bırakılınca bile nesne yaşar. Üstelik lock() onda yoktur.",
        },
        {
          blank: 0,
          values: ["unique_ptr"],
          message:
            "unique_ptr ortak sahipli bir nesneyi devralamaz; shared_ptr'dan kurulamaz.",
        },
      ],
      neden:
        "weak_ptr sahip sayısını artırmaz. lock() nesne yaşıyorsa geçici bir shared_ptr, yaşamıyorsa boş işaretçi verir.",
    },
    zor: [
      {
        ad: "Sahipliği bul",
        p: "Bu program neden derlenmez?",
        kod: p(
          [],
          [
            "auto a = std::make_unique<int>(5);",
            "std::unique_ptr<int> b = a;",
            'std::cout << *b << "\\n";',
          ],
          "memory",
        ),
        hatali: "derleme",
        a: "unique_ptr kopyalanamaz; sahiplik std::move(a) ile devredilmeli",
        w: {
          "make_unique ile kurulan değer yıldızla okunamaz":
            "*b, unique_ptr'da da gösterilen nesneye ulaşır. Sorun daha önceki satırdadır.",
          "auto, unique_ptr türünü çıkaramaz":
            "auto başlangıç ifadesinin türünü alır; make_unique'in dönüş türü bellidir.",
          "Program sonunda delete a yazılmamış":
            "unique_ptr nesneyi kendisi siler. Elle silmek çift silmeye yol açardı.",
        },
        neden:
          "Kopya, iki tek sahip demek olurdu. Bu çelişkiyi önlemek için unique_ptr'ın kopya kurucusu silinmiştir.",
      },
      {
        ad: "Hangi parametre",
        p: "yaz fonksiyonu bir raporu yalnız okuyup ekrana basacak. Rapor çağıranda unique_ptr<Rapor> olarak duruyor. En uygun parametre hangisi?",
        a: "const Rapor&",
        w: {
          "std::unique_ptr<Rapor> (değer olarak)":
            "Bu, sahipliği fonksiyona devretmek demektir. Fonksiyon bitince rapor silinir; çağıran bir daha kullanamaz.",
          "std::shared_ptr<Rapor>":
            "Fonksiyon raporu yaşatmayacak, yalnız okuyacak. Ortak sahiplik istemek çağıranı gereksiz yere bağlar.",
          "Rapor (değer olarak)":
            "Bütün rapor kopyalanır. Okumak için kopya gerekmez.",
        },
        neden:
          "Fonksiyon sahiplikle ilgilenmiyorsa imzası da sahiplikten söz etmemeli. Çağıran yaz(*rapor) der.",
      },
    ],
  },
  "cpp.C19.tasima": {
    kolay: [
      {
        ad: "move ne yapar",
        p: "std::move(a) ifadesi tek başına ne yapar?",
        a: "a'yı taşınabilir bir ifade olarak sunar, veri aktarmaz",
        w: {
          "a'nın içeriğini hemen boşaltır":
            "Boşaltma, sonucu alan taşıma kurucusu ya da ataması çalışırsa olur. Adı yanıltıcıdır: move bir tür dönüşümüdür.",
          "a'nın belleğini serbest bırakır":
            "Belleği bırakan, nesnenin yıkıcısıdır. move hiçbir nesneyi yıkmaz.",
          "a'nın bir kopyasını üretir":
            "Yeni nesne oluşmaz. Aynı nesneye başka gözle bakan bir ifade elde edilir.",
        },
        neden:
          "Aktarımı yapan, bu ifadeyi alan taşıma kurucusu ya da taşıma atamasıdır.",
      },
      {
        ad: "Taşıma sonrası",
        p: "std::vector<int> b = std::move(a); satırından sonra a için hangisi güvenlidir?",
        a: "a'ya yeni bir değer atamak",
        w: {
          "a[0] okumak":
            "Elemanlar artık b'nindir. a[0] diye bir eleman kalmadığı için okumak sınır dışı erişimdir.",
          "a'nın eski elemanlarını koruduğuna güvenmek":
            "Elemanlar b'ye geçti; a artık onları tutmaz.",
          "a'ya hiç dokunmamak zorunludur, yıkılması bile hatadır":
            "a geçerli bir nesnedir. Yıkılabilir ve yeniden değer alabilir; yalnız eski elemanları artık yoktur.",
        },
        neden:
          "Taşınmış nesne geçerlidir ve yeniden değer alabilir. vector'ün taşıma kurucusu kaynağı boş bırakır; başka türlerde (örneğin string) kaynakta ne kaldığına güvenilmez.",
      },
      {
        ad: "const kaynak",
        p: "const std::vector<int> a; varken auto b = std::move(a); yazıldı. Ne olur?",
        a: "Kopyalanır, çünkü const nesneden içerik devralınamaz",
        w: {
          "Taşınır, a boşalır":
            "Boşaltmak a'yı değiştirmek demektir. const buna izin vermez.",
          "Derleme hatası olur":
            "Kopya kurucusu const T& alır ve bu ifadeyi kabul eder. Hata çıkmadığı için yavaşlık gözden kaçabilir.",
          "a ile b aynı elemanları paylaşır":
            "vector ortak sahiplik kurmaz; her vector kendi elemanlarını tutar.",
        },
        neden:
          "Taşıma kurucusu değiştirilebilir bir kaynak ister. const kaynakta uygun kalan tek seçenek kopyadır.",
      },
    ],
    yanlis: [
      [
        [
          (x) => x + 1,
          "b ayrı bir vector'dür. b[0] artınca a[0] değişmez; burada taşıma yok, kopya var.",
        ],
      ],
      [
        [
          () => 0,
          "Taşınan unique_ptr boşalır. a boş olduğu için koşul yanlıştır ve ikinci dal seçilir.",
        ],
        [(x) => x, "Doğru dalı buldun ama + 2 eklemesini unuttun."],
      ],
      [
        [
          (x) => x,
          "bak yeni bir sahip değil, a'nın takma adıdır. Artış a'nın gösterdiği sayıya uygulanır.",
        ],
        [
          () => 0,
          "Burada yeni unique_ptr kurulmadı, yalnız referans bağlandı. Bu yüzden a boşalmaz.",
        ],
      ],
    ],
    tamamla: {
      ad: "Sahipliği devret",
      p: "kutu içindeki sahipliği yeni'ye devret.",
      kod: (n) =>
        p(
          [],
          [
            `auto kutu = std::make_unique<int>(${n});`,
            "auto yeni = std::___(kutu);",
            'std::cout << *yeni << " " << (kutu ? "dolu" : "bos") << "\\n";',
          ],
          "memory",
          "utility",
        ),
      kabul: [["move"]],
      cikti: (n) => [`${n} bos`],
      tuzak: [
        {
          blank: 0,
          values: ["copy"],
          message:
            "std::copy bir aralığın elemanlarını kopyalar. unique_ptr zaten kopyalanamaz.",
        },
        {
          blank: 0,
          values: ["swap"],
          message:
            "swap iki nesnenin değerini değiştirir ve iki argüman ister. Burada yeni henüz yok.",
        },
      ],
      neden:
        "std::move(kutu) taşıma kurucusunu seçtirir. unique_ptr için kaynak sonunda kesin olarak boştur.",
    },
    zor: [
      {
        ad: "Taşınanı kullanma",
        p: "Bu programı çalıştırmadan incele. Hata nedir?",
        kod: p(
          [],
          [
            "auto a = std::make_unique<int>(7);",
            "auto b = std::move(a);",
            'std::cout << *a + *b << "\\n";',
          ],
          "memory",
          "utility",
        ),
        hatali: "davranis",
        a: "a boşaldı; *a boş işaretçiyi okumaya çalışır",
        w: {
          "Hata yok, 14 yazar":
            "14 bulmak için a ile b'nin aynı sayıyı paylaşması gerekir. Taşımadan sonra a hiçbir şeyi göstermez.",
          "Hata yok, 7 yazar; boş işaretçi 0 sayılır":
            "Boş işaretçinin gösterdiği bir sayı yoktur. Okumak 0 vermez, tanımsız davranıştır.",
          "b kurulurken derleme hatası oluşur":
            "unique_ptr taşınabilir. Program derlenir; sorun çalışma sırasındadır, bu yüzden daha tehlikelidir.",
        },
        neden:
          "Taşıma sonrası yalnız b kullanılmalı. a gerekiyorsa önce yeniden değer verilir ya da if (a) ile denetlenir.",
      },
      {
        ad: "Yerel değişkeni döndür",
        p: "std::vector<int> uret() içinde yerel sonuc vector'ünü döndüreceksin. En iyi yazım hangisi?",
        a: "return sonuc;",
        w: {
          "return std::move(sonuc);":
            "Çalışır ama derleyicinin nesneyi doğrudan yerine kurmasını (kopya atlama) engeller. Yerel değişken zaten kendiliğinden taşınır.",
          "return &sonuc; (dönüş türünü işaretçi yaparak)":
            "sonuc fonksiyon bitince yıkılır. Çağıran, ömrü bitmiş bir nesnenin adresini alır.",
          "return new std::vector<int>(sonuc);":
            "Gereksiz bir kopya yapar ve silme işini çağırana yükler; unutulursa bellek sızar.",
        },
        neden:
          "Yerel değişken döndürülürken derleyici önce kopyayı atlamayı, olmazsa taşımayı dener.",
      },
    ],
  },
  "cpp.C19.sifir-uc-bes": {
    kolay: [
      {
        ad: "Hangi kural",
        p: "Sınıfının bütün üyeleri std::string ve std::vector. Hangi özel fonksiyonları yazmalısın?",
        a: "Hiçbirini (sıfır kuralı)",
        w: {
          "Yalnız yıkıcıyı":
            "Üyeler kendi belleklerini bırakır. Üstelik yıkıcı bildirmek, taşımanın kendiliğinden üretilmesini engeller.",
          "Yıkıcı, kopya kurucusu ve kopya atamasını (üç kuralı)":
            "Üç kuralı, kaynağı ham biçimde kendisi tutan sınıf içindir. Burada kaynağı üyeler tutuyor.",
          "Beş fonksiyonun hepsini":
            "Hazır üretilenler zaten doğru çalışır. Elle yazmak yalnız hata yapma yerini artırır.",
        },
        neden:
          "Kaynağı hazır sahip türler tuttuğunda derleyicinin ürettiği işlemler doğrudur.",
      },
      {
        ad: "Yüzeysel kopya",
        p: "Sınıf new ile aldığı adresi int* üyede tutuyor ve yıkıcısında siliyor. Kopya kurucusu yazılmamış. Nesne kopyalanırsa ne olur?",
        a: "İki nesne aynı adresi tutar ve ikisi de silmeye çalışır",
        w: {
          "Gösterilen sayı da kopyalanır, sorun çıkmaz":
            "Hazır kopya üyeyi kopyalar; üye bir adrestir. Kopyalanan adres aynı yeri gösterir.",
          "Kopya boş işaretçiyle başlar":
            "Hazır kopya üyeyi sıfırlamaz, değerini aynen aktarır.",
          "Derleyici kopyalamayı kendiliğinden yasaklar":
            "Yıkıcı bildirmek kopyayı yasaklamaz. Derleyici kopyayı hâlâ üretir; hata bu yüzden sessizdir.",
        },
        neden:
          "Çift silme tanımsız davranıştır. Üç kuralı, yıkıcı yazan sınıfın kopyayı da ele almasını bu yüzden ister.",
      },
      {
        ad: "Kuruluş mu atama mı",
        p: "Belge b = a; satırı hangi fonksiyonu çalıştırır? (b bu satırda ilk kez yazılıyor.)",
        a: "Kopya kurucusunu",
        w: {
          "Kopya atamasını":
            "Atama, zaten yaşayan bir nesneye değer verir. Burada b yeni kuruluyor; = işareti yalnız yazım biçimidir.",
          "Önce varsayılan kurucuyu, sonra kopya atamasını":
            "b iki aşamada oluşmaz; doğrudan a'dan kurulur.",
          "Taşıma kurucusunu":
            "a adı olan bir değişkendir ve std::move ile sunulmamıştır. İçeriği elinden alınmaz.",
        },
        neden: "Nesne yeni doğuyorsa kurucu, zaten varsa atama çalışır.",
      },
    ],
    yanlis: [
      [
        [
          (x) => x + 1,
          "b ayrı bir kopyadır; içindeki vector de ayrıdır. b'deki artış a'ya yansımaz.",
        ],
      ],
      [
        [
          () => 2,
          "Atamadan sonra b'nin eski noktası kalmaz; yerine a'nınki gelir.",
        ],
        [(x) => x, "Değer doğru geldi ama dönüş satırındaki + 1 unutuldu."],
      ],
      [
        [
          () => 3,
          "b, a'nın eski noktasını devraldı. Toplamda b'nin değeri de var.",
        ],
        [
          (x) => x,
          "a'ya taşımadan sonra yeni değer atandı ve bu geçerlidir. Toplama 3 de girer.",
        ],
      ],
    ],
    tamamla: {
      ad: "Hazır taşımayı geri iste",
      p: "Yıkıcı bildirildiği için taşıma kendiliğinden üretilmiyor. Hazır taşıma kurucusunu geri iste.",
      kod: (n) =>
        p(
          [
            "struct Belge {",
            "    std::unique_ptr<int> no;",
            "    explicit Belge(int n) : no(std::make_unique<int>(n)) {}",
            '    ~Belge() { std::cout << (no ? "dolu" : "bos") << "\\n"; }',
            "    Belge(Belge&&) = ___;",
            "};",
          ],
          [
            `Belge a(${n});`,
            "Belge b = std::move(a);",
            'std::cout << *b.no << "\\n";',
          ],
          "memory",
          "utility",
        ),
      kabul: [["default"]],
      cikti: (n) => [String(n), "dolu", "bos"],
      tuzak: [
        {
          blank: 0,
          values: ["delete"],
          message:
            "delete taşımayı yasaklar. O zaman Belge b = std::move(a); derlenmez.",
        },
        {
          blank: 0,
          values: ["move"],
          message:
            "move bir fonksiyon adıdır. Hazır üretimi isteyen sözcük default'tur.",
        },
      ],
      neden:
        "= default derleyiciden üye üye taşımayı ister. Sonda önce b (dolu), sonra a (boş) yıkılır.",
    },
    zor: [
      {
        ad: "Eksik işlemi bul",
        p: "Bu program derlenir ama çalıştırılmamalı. Hata nerede?",
        kod: p(
          [
            "struct Sayi {",
            "    int* p;",
            "    explicit Sayi(int n) : p(new int(n)) {}",
            "    ~Sayi() { delete p; }",
            "};",
          ],
          ["Sayi a(4);", "Sayi b = a;", 'std::cout << *b.p << "\\n";'],
        ),
        hatali: "davranis",
        a: "Kopya yalnız adresi aldı; main bitince aynı bellek iki kez silinir",
        w: {
          "b.p boş kaldığı için *b.p okunamaz":
            "Hazır kopya adresi aktarır. *b.p o anda 4 okur; asıl sorun yıkılma sırasında çıkar.",
          "a yıkıldığında b'nin de sayısı kopyalanır, hata yoktur":
            "Yıkıcı kopyalama yapmaz. İkinci delete, zaten silinmiş adrese uygulanır.",
          "new kullanıldığı için bellek sızar":
            "Sorun silmemek değil, fazla silmektir: iki yıkıcı da delete p çalıştırır.",
        },
        neden:
          "Yıkıcı yazıldığında kopya kurucusu ve kopya ataması da düşünülmelidir.",
      },
      {
        ad: "En iyi düzeltme",
        p: "int* üyesi yüzünden çift silinen Sayi sınıfının kopyalanması gerekmiyor. En az kodla doğru düzeltme hangisi?",
        a: "Üyeyi std::unique_ptr<int> yapıp yıkıcıyı kaldırmak",
        w: {
          "Yıkıcıyı silip int* üyeyi bırakmak":
            "Çift silme biter ama artık hiç silinmez; her nesne bellek sızdırır.",
          "Beş özel fonksiyonu elle yazmak":
            "Doğru yazılırsa çalışır ama en az kod değildir. unique_ptr aynı işi hazır verir.",
          "delete p satırından sonra p = nullptr yazmak":
            "Bu yalnız o nesnenin üyesini değiştirir. Kopyadaki p hâlâ eski adresi tutar.",
        },
        neden:
          "unique_ptr üyesi kopyayı kendiliğinden yasaklar, taşımayı ve silmeyi doğru yapar: sıfır kuralı.",
      },
    ],
  },
  "cpp.C20.auto": {
    kolay: [
      {
        ad: "Çıkarılan tür",
        p: "const int sinir = 10; auto a = sinir; Buna göre a'nın türü nedir?",
        a: "int",
        w: {
          "const int":
            "Düz auto en dıştaki const'ı taşımaz. a ayrı bir kopyadır; sabit kalması gerekmez.",
          "const int&": "Referans yalnız auto& ya da auto&& yazılırsa oluşur.",
          "Türü çalışma sırasında belli olur":
            "auto derleme sırasında tek bir türe dönüşür. Değişkenin türü sonradan değişmez.",
        },
        neden: "Sabit kalmasını istiyorsan const auto a = sinir; yazarsın.",
      },
      {
        ad: "Döngüde değiştirme",
        p: "std::vector<int> fiyatlar içindeki her fiyatı 1 artıracaksın. Döngü başlığı hangisi olmalı?",
        a: "for (auto& f : fiyatlar)",
        w: {
          "for (auto f : fiyatlar)":
            "f her turda bir kopyadır. Kopya artar, vector değişmez; hata da görünmez.",
          "for (const auto& f : fiyatlar)":
            "Kopya yapmaz ama const olduğu için ++f derlenmez.",
        },
        neden:
          "auto& elemanın kendisine bağlanır. Yalnız okuyacaksan const auto& uygundur.",
      },
      {
        ad: "Tür değişir mi",
        p: "auto x = 5; satırından sonra x = 2.9; yazıldı. Ne olur?",
        a: "x int kalır, 2 olur",
        w: {
          "x double olur, 2.9 tutar":
            "auto türü bir kez, ilk değerden çıkarır. Sonraki atama türü değiştirmez.",
          "x 3 olur": "double'dan int'e dönüşüm yuvarlamaz, kesri atar.",
          "Derleme hatası olur":
            "Bu atama bilgi kaybettirir ama izinlidir; derleyici yalnız uyarabilir.",
        },
        neden:
          "auto, Python'daki gibi değişken türlü bir ad değildir. Tür derlemede sabitlenir.",
      },
    ],
    yanlis: [
      [
        [
          (x) => 2 * x + 2,
          "Düz auto kopya verir. ++a yalnız kopyayı artırır, x aynı kalır.",
        ],
        [(x) => 2 * x, "++a satırındaki artışı hesaba katmadın."],
      ],
      [
        [
          (x) => 2 * x + 1,
          "auto& kopya değil takma addır. ++a, x'i de artırır; toplamda artış iki kez görünür.",
        ],
      ],
      [
        [
          (x) => x,
          "Çift parantezli decltype((x)) referans verir. a, x'in takma adıdır ve x de 3 artar.",
        ],
      ],
    ],
    tamamla: {
      ad: "Asıl elemana bağlan",
      p: "Döngü vector'deki sayıları gerçekten artırsın. Boşluğa tür bildirimini yaz.",
      kod: (n) =>
        p(
          [],
          [
            `std::vector<int> v{${n}, ${n + 3}};`,
            "for (___ s : v) ++s;",
            'std::cout << v[0] << " " << v[1] << "\\n";',
          ],
          "vector",
        ),
      kabul: [["auto&", "int&", "auto&&"]],
      cikti: (n) => [`${n + 1} ${n + 4}`],
      tuzak: [
        {
          blank: 0,
          values: ["auto", "int"],
          message:
            "Böyle yazınca s her turda bir kopya olur. Kopya artar, vector'deki sayı aynı kalır.",
        },
        {
          blank: 0,
          values: ["const auto&", "const int&"],
          message: "const, ++s ile değiştirmeyi engeller; kod derlenmez.",
        },
      ],
      neden: "Referans bildirimi s'yi vector elemanının ikinci adı yapar.",
    },
    zor: [
      {
        ad: "Derlenmeyen artış",
        p: "Bu program neden derlenmez?",
        kod: p(
          [],
          [
            "const int taban = 4;",
            "auto& a = taban;",
            "++a;",
            'std::cout << a << "\\n";',
          ],
        ),
        hatali: "derleme",
        a: "a'nın türü const int& olur, bu yüzden artırılamaz",
        w: {
          "auto& bir const değişkene bağlanamaz":
            "Bağlanabilir: auto, const'ı da türe katar. Hata bağlama satırında değil, ++a satırındadır.",
          "auto const'ı attığı için a int& olur ve türler uyuşmaz":
            "const'ı atan düz auto'dur. auto& const'ı korur; yoksa sabit bir değişken değiştirilebilirdi.",
          "a'ya ilk değer verilmemiş": "a, taban'a bağlanarak kurulmuştur.",
        },
        neden:
          "Referans çıkarımında const korunur. auto a = taban; yazılsaydı a ayrı bir int olurdu ve artırılabilirdi.",
      },
      {
        ad: "auto nerede uygun",
        p: "Hangi satırda auto kullanmak okumayı zorlaştırır?",
        a: "auto sonuc = hesapla();",
        w: {
          "auto it = stoklar.find(kod);":
            "find'ın yineleyici döndürdüğü bilinir; uzun tür adını yazmak bilgi eklemez.",
          "auto kutu = std::make_unique<Belge>();":
            "Tür satırda zaten yazılı: Belge için unique_ptr.",
          "auto oran = static_cast<double>(dolu) / toplam;":
            "Dönüşüm, sonucun double olduğunu satırda gösterir.",
        },
        neden:
          "hesapla() adı ne türü ne birimi söyler. Okuyan, fonksiyonun bildirimini aramak zorunda kalır.",
      },
    ],
  },
  "cpp.C20.structured-binding": {
    kolay: [
      {
        ad: "Bağlama sırası",
        p: "struct Konum { int satir, sutun; }; için auto [a, b] = konum; yazıldı. b neyi gösterir?",
        a: "sutun değerini",
        w: {
          "satir değerini":
            "Adlar, üyelerin bildirim sırasıyla eşleşir. İlk ad ilk üyeyi alır.",
          "Bütün konum nesnesini":
            "Köşeli ayraç nesneyi parçalara ayırır; her ad tek bir üyeye karşılık gelir.",
        },
        neden:
          "Eşleşme ada göre değil sıraya göredir. Üyelerin sırası değişirse anlam sessizce değişir.",
      },
      {
        ad: "Ad sayısı",
        p: "Üç üyeli bir yapı için auto [a, b] = yapi; yazıldı. Ne olur?",
        a: "Derlenmez, ad sayısı üye sayısına eşit olmalı",
        w: {
          "Üçüncü üye yok sayılır":
            "Python'daki _ gibi bir atlama yoktur. Kullanmayacağın üye için de bir ad yazarsın.",
          "b, son iki üyeyi birlikte tutar":
            "Bir ad tek bir öğeye bağlanır; geri kalanları toplayan bir yazım C++20'de yoktur.",
          "a ve b boş değerle başlar":
            "Bağlama yeni boş değişken kurmaz; var olan öğelere ad verir.",
        },
        neden:
          "Bu sıkılık yararlıdır: yapıya üye eklenince eski bağlamalar derlemede bulunur.",
      },
      {
        ad: "Haritada anahtar",
        p: "for (auto& [kod, adet] : stok) döngüsünde (stok bir std::map) hangisi değiştirilebilir?",
        a: "Yalnız adet",
        w: {
          "Yalnız kod":
            "Anahtar değişseydi haritanın sırası bozulurdu. Bu yüzden anahtar const'tır.",
          "İkisi de":
            "auto& değiştirme izni verir ama map öğesinin anahtarı zaten const bildirilmiştir.",
          Hiçbiri:
            "auto& kopya değil, öğenin kendisidir. Değer tarafı yazılabilir.",
        },
        neden: "map öğesinin türü pair<const Anahtar, Deger> biçimindedir.",
      },
    ],
    yanlis: [
      [
        [
          (x) => 2 * x + 6,
          "Düz auto çifti kopyalar. a += b yalnız kopyayı değiştirir, p.first aynı kalır.",
        ],
        [(x) => 2 * x, "a, a += b ile 3 arttı; bunu toplama katmadın."],
      ],
      [
        [
          (x) => x,
          "auto& kopya yapmaz. a, p.satir'ın kendisidir; artış yapıya yazılır.",
        ],
        [() => 2, "a ilk üyeye, yani satir'a bağlanır; sutun'a değil."],
      ],
      [
        [
          (x) => x,
          "v haritadaki değerin kendisidir. Anahtar 1 olduğu için değer 1 artar.",
        ],
      ],
    ],
    tamamla: {
      ad: "Stoğu yerinde artır",
      p: "Döngü haritadaki adetleri artırsın. Boşluğa tür bildirimini yaz.",
      kod: (n) =>
        p(
          [],
          [
            `std::map<int, int> stok{{1, ${n}}, {2, ${n + 4}}};`,
            "for (___ [kod, adet] : stok) adet += kod;",
            'std::cout << stok.at(1) << " " << stok.at(2) << "\\n";',
          ],
          "map",
        ),
      kabul: [["auto&", "auto&&"]],
      cikti: (n) => [`${n + 1} ${n + 6}`],
      tuzak: [
        {
          blank: 0,
          values: ["auto"],
          message:
            "Düz auto her öğeyi kopyalar. Kopyadaki adet artar, haritadaki aynı kalır.",
        },
        {
          blank: 0,
          values: ["const auto&"],
          message: "const adet'i de salt okunur yapar; += derlenmez.",
        },
        {
          blank: 0,
          values: ["int&", "int"],
          message:
            "Yapısal bağlama belirli bir türle yazılamaz; auto ile başlamalıdır.",
        },
      ],
      neden: "auto& öğenin kendisine bağlanır; adet haritadaki değerdir.",
    },
    zor: [
      {
        ad: "Anahtara yazma",
        p: "Bu program neden derlenmez?",
        kod: p(
          [],
          [
            "std::map<int, int> stok{{1, 5}};",
            "for (auto& [kod, adet] : stok) {",
            "    ++kod;",
            "    ++adet;",
            "}",
            'std::cout << stok.size() << "\\n";',
          ],
          "map",
        ),
        hatali: "derleme",
        a: "kod haritanın anahtarıdır ve const'tır, artırılamaz",
        w: {
          "adet de const olduğu için iki artış da hatalıdır":
            "map yalnız anahtarı sabitler. ++adet geçerlidir.",
          "auto& yerine auto yazılsa anahtar değişir ve derlenir":
            "Kopyada da anahtar türü const int kalır; üstelik harita hiç değişmezdi.",
          "Döngüde haritanın boyutu değiştiği için hata verir":
            "Kod öğe eklemiyor ya da silmiyor; derleyici de boyut değişimini denetlemez.",
        },
        neden:
          "Anahtarı değiştirmek gerekiyorsa eski öğe çıkarılıp yeni anahtarla eklenir.",
      },
      {
        ad: "Ne zaman yapı döndür",
        p: "Bir fonksiyon en düşük ve en yüksek sıcaklığı döndürecek. Hangi dönüş türü çağıran için en açık olanı?",
        a: "struct Aralik { int enDusuk, enYuksek; };",
        w: {
          "std::pair<int, int>":
            "Çalışır ama first ve second hangisinin düşük olduğunu söylemez; sıra karışırsa derleyici uyarmaz.",
          "std::vector<int>":
            "Uzunluğu değişebilen bir liste vaat eder. Çağıran kaç eleman geleceğini türden anlayamaz.",
          "int& parametrelerle iki çıktı":
            "Çağıran önce boş değişkenler hazırlamak zorunda kalır; hangisinin girdi, hangisinin çıktı olduğu belli olmaz.",
        },
        neden:
          "Adlı üyeler anlamı taşır; çağıran yine auto [dusuk, yuksek] = olc(); yazabilir.",
      },
    ],
  },
  "cpp.C20.constexpr-consteval": {
    kolay: [
      {
        ad: "constexpr fonksiyon",
        p: "constexpr int iki(int n) fonksiyonu, klavyeden okunan bir sayıyla çağrılabilir mi?",
        a: "Evet, o zaman çalışma sırasında hesaplanır",
        w: {
          "Hayır, yalnız sabitlerle çağrılabilir":
            "Bu consteval'in kuralıdır. constexpr “sabit olabilir” der, “sabit olmak zorunda” demez.",
          "Evet, klavye girişi de derlemede okunur":
            "Derleme sırasında program çalışmaz; kullanıcının gireceği sayı bilinemez.",
        },
        neden:
          "Aynı fonksiyon, sabit gereken yerde derlemede, sıradan yerde çalışma sırasında kullanılabilir.",
      },
      {
        ad: "const ile farkı",
        p: "int n; std::cin >> n; const int a = n; Bu a için hangisi doğru?",
        a: "Sonradan değişmez ama derleme zamanı sabiti değildir",
        w: {
          "Derleme zamanı sabitidir":
            "Değeri kullanıcıdan gelir. const yalnız “bundan sonra değiştirme” demektir.",
          "const kullanıcı girdisiyle başlatılamaz":
            "Başlatılabilir. Yasak olan, sonradan yeni değer atamaktır.",
        },
        neden:
          "Değerin derlemede bilinmesini istiyorsan constexpr yazarsın; o zaman girdi kullanılamaz.",
      },
      {
        ad: "static_assert",
        p: "static_assert(boyut == 8); koşulu sağlanmıyorsa ne olur?",
        a: "Program derlenmez",
        w: {
          "Program açılınca hata iletisi yazıp kapanır":
            "Çalışırken denetleyen assert'tür. static_assert program oluşmadan önce karar verir.",
          "Yalnız uyarı verilir, derleme sürer":
            "Uyarı değil hatadır; çalıştırılabilir dosya üretilmez.",
          "Koşul false değerini ekrana yazar":
            "static_assert çalışma sırasında hiçbir iş yapmaz.",
        },
        neden:
          "Hatalı yapılandırma kullanıcıya ulaşmadan, derlemede yakalanır.",
      },
    ],
    yanlis: [
      [[(x) => x + 2, "iki fonksiyonu 2 eklemez, 2 ile çarpar: n * 2."]],
      [
        [(x) => x + 2, "paket(2) 2 değil, 2 + 4 = 6 verir."],
        [
          (x) => x + 4,
          "paket n + 4 döndürür; n burada 2 olduğu için boy 6'dır.",
        ],
      ],
      [
        [
          (x) => 2 * x + 1,
          "Önce parantez içi: x + 1 bulunur, sonra 2 ile çarpılır.",
        ],
        [
          () => 6,
          "6 yalnız static_assert içindeki denetimdir. Dönen değer iki(x + 1)'dir.",
        ],
      ],
    ],
    tamamla: {
      ad: "Yalnız derlemede",
      p: "kare fonksiyonu yalnız derleme sırasında çağrılabilsin; çalışma anında çağrılması hata olsun.",
      kod: (n) =>
        p(
          ["___ int kare(int n) { return n * n; }"],
          [`constexpr int alan = kare(${n});`, 'std::cout << alan << "\\n";'],
        ),
      kabul: [["consteval"]],
      cikti: (n) => [String(n * n)],
      tuzak: [
        {
          blank: 0,
          values: ["constexpr"],
          message:
            "Program derlenir ama istenen tam bu değil: constexpr fonksiyon çalışma sırasında da çağrılabilir.",
        },
        {
          blank: 0,
          values: ["const", "constinit", "static", "inline"],
          message:
            "Bu sözcük fonksiyonun derleme sırasında hesaplanmasını sağlamaz.",
        },
      ],
      neden: "consteval her çağrının derleme zamanında sonuçlanmasını ister.",
    },
    zor: [
      {
        ad: "Sabit olmayan argüman",
        p: "Bu program neden derlenmez?",
        kod: p(
          ["consteval int paket(int n) { return n + 4; }"],
          ["int n = 2;", "std::cin >> n;", 'std::cout << paket(n) << "\\n";'],
        ),
        hatali: "derleme",
        a: "consteval fonksiyon, değeri derlemede bilinmeyen n ile çağrılmış",
        w: {
          "consteval fonksiyon int döndüremez":
            "Dönüş türü sorun değildir. paket(2) gibi bir çağrı geçerlidir.",
          "n'nin ilk değeri 2 olduğu için sonuç 6'dır, hata yoktur":
            "n sıradan bir değişkendir; ilk değeri sabit olsa da değişebilir ve girişte değişiyor.",
          "consteval fonksiyon cout ile yazdırılamaz":
            "Sonuç sıradan bir int'tir ve yazdırılabilir. Sorun argümandadır.",
        },
        neden:
          "Hem sabitle hem girdiyle çağrılacaksa fonksiyon constexpr yapılır.",
      },
      {
        ad: "Doğru sözcüğü seç",
        p: "Bir tampon boyutu (1024) hem dizi boyutu olacak hem de hiç değişmeyecek. En uygun bildirim hangisi?",
        a: "constexpr int boyut = 1024;",
        w: {
          "int boyut = 1024;":
            "Sıradan değişken dizi boyutu olamaz; yanlışlıkla değiştirilebilir de.",
          "constinit int boyut = 1024;":
            "constinit yalnız statik başlatmayı güvenceye alır. Değişken sonradan değişebilir ve sabit ifade sayılmaz.",
          "#define boyut 1024":
            "Çalışır ama tür ve kapsam tanımaz; aynı adı taşıyan her yeri değiştirir.",
        },
        neden:
          "constexpr değişken hem const'tır hem de sabit ifadede kullanılabilir.",
      },
    ],
  },
  "cpp.C20.span-string-view": {
    kolay: [
      {
        ad: "Kim sahip",
        p: "std::span<int> s, bir vector'den kuruldu. s kopyalanırsa ne kopyalanır?",
        a: "Yalnız adres ve uzunluk",
        w: {
          "Bütün elemanlar":
            "Elemanları kopyalayan vector'dür. span elemanların sahibi değildir, yalnız yerlerini bilir.",
          "Hiçbir şey, span kopyalanamaz":
            "span küçük bir değer türüdür; fonksiyonlara genellikle kopyalanarak verilir.",
          "İlk eleman":
            "span tek bir elemanı değil, bir aralığın başlangıcını ve uzunluğunu tutar.",
        },
        neden:
          "Görünümü kopyalamak ucuzdur; ama iki görünüm de aynı veriye bağlıdır.",
      },
      {
        ad: "Kaynak büyürse",
        p: "v üzerinde bir span kurdun, sonra v.push_back(9) çağırdın. span için ne söylenebilir?",
        a: "v belleğini yeniden ayırdıysa span geçersizdir",
        w: {
          "span yeni elemanı da görür":
            "span uzunluğunu kurulurken alır. Kaynak büyüse de uzunluğu değişmez.",
          "span her zaman geçerli kalır":
            "vector büyürken elemanlarını yeni bir yere taşıyabilir. span eski adreste kalır.",
          "span kendiliğinden boşalır":
            "Görünümün kaynakta olanlardan haberi olmaz; bu yüzden hata sessizdir.",
        },
        neden:
          "Görünümü, kaynağı değiştirebilecek işlemlerden sonra yeniden kur.",
      },
      {
        ad: "Parametre seçimi",
        p: 'Bir fonksiyon metni yalnız okuyacak; hem std::string hem "sabit metin" alabilmeli, kopya istemiyorsun. Parametre ne olsun?',
        a: "std::string_view",
        w: {
          "std::string":
            "Çalışır ama her çağrıda metni kopyalar ya da yeni bir string kurar.",
          "std::string&":
            "Sabit metin değiştirilebilir bir string'e bağlanamaz; ayrıca fonksiyon metni değiştirecekmiş gibi görünür.",
          "std::span<int>":
            "span<int> tam sayı dizisini gösterir, metni değil.",
        },
        neden:
          "string_view iki kaynağı da kopyalamadan gösterir. Fonksiyon bittikten sonra saklanmamalıdır.",
      },
    ],
    yanlis: [
      [
        [
          (x) => x,
          "span dizinin kopyası değildir. s[0] üzerinden yapılan toplama a[0]'a yazılır.",
        ],
      ],
      [
        [
          () => 1,
          "subspan(1) ilk elemanı atlar. Yeni görünümün başı 1 indisli elemandır.",
        ],
        [() => 3, "subspan(1) sondan değil baştan atlar; ön sırada x kalır."],
      ],
      [
        [
          (x) => x + 8,
          "remove_prefix(4) baştaki kod: bölümünü görünümden çıkardı. Uzunluk 8 değil 4'tür.",
        ],
      ],
    ],
    tamamla: {
      ad: "Alt aralık al",
      p: "İlk iki elemanı atlayan görünümü al.",
      kod: (n) =>
        p(
          [],
          [
            `int a[]{1, 2, ${n}, ${n + 1}};`,
            "std::span<const int> s{a};",
            "auto govde = s.___(2);",
            'std::cout << govde.front() << " " << govde.size() << "\\n";',
          ],
          "span",
        ),
      kabul: [["subspan"]],
      cikti: (n) => [`${n} 2`],
      tuzak: [
        {
          blank: 0,
          values: ["first"],
          message:
            "first(2) ilk iki elemanı verir; sen onları atlamak istiyorsun.",
        },
        {
          blank: 0,
          values: ["substr"],
          message:
            "substr metinlerin fonksiyonudur. span'da karşılığı subspan'dır.",
        },
        {
          blank: 0,
          values: ["remove_prefix"],
          message:
            "remove_prefix string_view'dadır ve görünümün kendisini kısaltır; yeni görünüm döndürmez.",
        },
      ],
      neden:
        "subspan(2) ikinci indisten sona kadar olan bölümü kopyalamadan gösterir.",
    },
    zor: [
      {
        ad: "Sallanan görünüm",
        p: "Bu programı çalıştırmadan incele. Hata nedir?",
        kod: p(
          [
            "std::string_view baslik() {",
            '    std::string s = "Rapor 2026";',
            "    return s;",
            "}",
          ],
          ['std::cout << baslik() << "\\n";'],
          "string",
          "string_view",
        ),
        hatali: "davranis",
        a: "s fonksiyon bitince yıkılır, dönen görünüm silinmiş metni gösterir",
        w: {
          "string, string_view'a dönüştürülemez":
            "Dönüşüm vardır ve kod derlenir. Bu yüzden hata gözden kolay kaçar.",
          "Görünüm metni kopyaladığı için yavaştır ama doğrudur":
            "string_view kopyalamaz. Kopyalasaydı bu örnek güvenli olurdu.",
          "string_view cout ile yazdırılamaz":
            "Yazdırılabilir; sorun yazdırma değil, gösterilen metnin artık yaşamamasıdır.",
        },
        neden:
          "Fonksiyon kendi ürettiği metni döndürecekse dönüş türü std::string olmalıdır.",
      },
      {
        ad: "Nerede görünüm olmaz",
        p: "Hangi kullanımda string_view yerine std::string seçmelisin?",
        a: "Nesnenin uzun süre saklayacağı ad üyesinde",
        w: {
          "Metindeki boşlukları sayan fonksiyonun parametresinde":
            "Fonksiyon metni yalnız çağrı boyunca okur; kaynak bu sürede yaşar. Görünüm uygundur.",
          "Sabit metinle karşılaştırma yaparken":
            "Sabit metin program boyunca yaşar, görünümü güvenlidir.",
          "Bir satırın ilk sözcüğünü yerinde incelerken":
            "Satır yaşadığı sürece görünüm kopyasız çalışır.",
        },
        neden:
          "Saklanan görünüm, kaynağından uzun yaşayabilir. Sahip olman gereken metni string ile tut.",
      },
    ],
  },
  "cpp.C20.cpp23": {
    kolay: [
      {
        ad: "optional mı expected mı",
        p: "Fonksiyon başarısız olunca çağıran nedenini de öğrenmeli. C++23'te hangi tür buna uygundur?",
        a: "std::expected<int, Hata>",
        w: {
          "std::optional<int>":
            "optional yalnız “değer yok” der; neden olmadığını taşımaz.",
          "Hata için −1 döndüren int":
            "−1 geçerli bir sonuç da olabilir ve çağıran denetlemeyi unutabilir.",
          "std::print":
            "print ekrana yazar; çağırana denetleyebileceği bir sonuç vermez.",
        },
        neden:
          "expected ya değeri ya da hata nesnesini taşır. C++20'de benzeri variant ile kurulabilir.",
      },
      {
        ad: "Destek denetimi",
        p: "Derleyiciyi C++23 kipinde açtın. <print> kullanılabilir mi, nasıl anlarsın?",
        a: "Kitaplığın __cpp_lib_print değerine bakarak",
        w: {
          "Kip C++23 olduğuna göre kesin vardır":
            "Kip dili açar. Kitaplığın o bölümü henüz yazılmamış olabilir.",
          "Programı bir kez çalıştırıp hata bekleyerek":
            "<print> yoksa program zaten derlenmez; çalıştırılacak bir şey oluşmaz.",
          "Derleyicinin adına bakarak":
            "Aynı derleyicinin farklı sürümleri ve farklı kitaplıkları vardır; ad tek başına yetmez.",
        },
        neden:
          "Özellik sınama makrosu, kitaplığın o aracı gerçekten sunup sunmadığını bildirir.",
      },
      {
        ad: "value_or",
        p: "std::optional<int> a; (boş) iken a.value_or(1) ne verir?",
        a: "1",
        w: {
          "0": "Boş optional sıfır tutmaz, hiç değer tutmaz. Yerine senin verdiğin yedek kullanılır.",
          "Bir istisna atar":
            "İstisna atan value() fonksiyonudur. value_or tam da bunu önlemek içindir.",
          "a artık 1 tutar": "value_or yalnız sonuç verir; a boş kalır.",
        },
        neden: "Değer varsa o, yoksa yedek döner. Nesne değişmez.",
      },
    ],
    yanlis: [
      [
        [
          (x) => x,
          "Dönen sayının kendisi değil, metninin uzunluğudur: kaç basamak yazıldığı.",
        ],
      ],
      [
        [
          (x) => (x % 2 ? x : 1),
          "Koşulu ters okudun. Sayı çiftse saklanır; tekse optional boş kalır.",
        ],
        [
          (x) => (x % 2 ? 0 : x),
          "Boş optional 0 vermez; value_or içindeki yedek değer 1 seçilir.",
        ],
      ],
      [[(x) => x, "Kod doğru okundu ama dönüş satırındaki + 1 unutuldu."]],
    ],
    tamamla: {
      ad: "Yedek değer",
      p: "Değer yoksa 0 kullanılsın. Boşluğa optional'ın uygun fonksiyonunu yaz.",
      kod: (n) =>
        p(
          [],
          [
            "std::optional<int> yok;",
            `std::optional<int> var = ${n};`,
            'std::cout << yok.___(0) + *var << "\\n";',
          ],
          "optional",
        ),
      kabul: [["value_or"]],
      cikti: (n) => [String(n)],
      tuzak: [
        {
          blank: 0,
          values: ["value"],
          message: "value() yedek almaz ve boş optional'da istisna atar.",
        },
        {
          blank: 0,
          values: ["has_value"],
          message: "has_value() yalnız dolu mu boş mu olduğunu söyler.",
        },
      ],
      neden: "value_or(0) boş optional için 0 verir, dolu olanı değiştirmez.",
    },
    zor: [
      {
        ad: "Boş optional",
        p: "Bu programı çalıştırmadan incele. Hata nedir?",
        kod: p(
          [
            "std::optional<int> bul(int no) {",
            "    if (no == 1) return 40;",
            "    return std::nullopt;",
            "}",
          ],
          ['std::cout << *bul(2) << "\\n";'],
          "optional",
        ),
        hatali: "davranis",
        a: "Boş optional * ile okunuyor; önce dolu mu diye bakılmalı",
        w: {
          "Hata yok, 0 yazar":
            "Boş optional'ın içinde okunacak bir int yoktur; * denetim yapmaz ve davranış tanımsızdır.",
          "return 40 derlenmez, dönüş türü int değil":
            "40 kendiliğinden dolu bir optional'a dönüşür.",
          "nullopt yerine nullptr yazılmalı":
            "nullptr işaretçiler içindir. optional'ın boş hâli nullopt'tur.",
        },
        neden:
          "if (auto r = bul(2)) ile denetle, value_or ile yedek ver ya da value() ile istisna al.",
      },
      {
        ad: "C++20 karşılığı",
        p: "Proje C++20'de kalacak. Sonuç ya int ya da ayrıntılı Hata olmalı. Hangisi bunu türle ifade eder?",
        a: "std::variant<int, Hata>",
        w: {
          "std::optional<int>":
            "Hatanın ayrıntısını taşımaz; yalnız değerin olmadığını söyler.",
          "std::pair<int, Hata>":
            "İkisini her zaman birlikte taşır. Hangisinin geçerli olduğu türden anlaşılmaz.",
          "std::expected<int, Hata>":
            "Amaca tam uyar ama C++23 kitaplığındadır; C++20 projesinde yoktur.",
        },
        neden:
          "variant aynı anda tek seçeneği tutar ve hangisinin etkin olduğu sorulabilir.",
      },
    ],
  },
};
