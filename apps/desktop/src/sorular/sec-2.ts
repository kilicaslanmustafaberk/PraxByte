/** Doğru kodu seçme soruları, 0.9.7 ekleri. Her parça gerçekten çalıştırılıp yazılan sonuçla karşılaştırılır (sirala-dogrula.mjs). */
import type { SecVerisi } from "./sec.ts";

export const CPP_SEC: SecVerisi[] = [
  [
    "son-eleman",
    "c06-diziler",
    "Kolay",
    "Dört elemanlı dizinin son elemanını yaz.",
    [
      [
        "std::cout << d[3];",
        "8",
        "Sayma 0’dan başladığı için dördüncü eleman 3 numaradadır.",
      ],
      ["std::cout << d[2];", "6", "Sıra numarası 2, üçüncü elemandır."],
      [
        "std::cout << sizeof(d);",
        "16",
        "sizeof elemanı değil, dizinin bellekte kaç bayt tuttuğunu verir.",
      ],
    ],
    "n elemanlı dizide son sıra numarası n − 1’dir. d[4] yazılsaydı dizinin dışına çıkılırdı.",
    { bas: "int d[4]{2, 4, 6, 8};" },
  ],
  [
    "kisa-devre",
    "c04-if-else",
    "Orta",
    "Bölen sıfırken bölme yapmadan “atla” yaz.",
    [
      [
        'if (b != 0 && a / b > 1) std::cout << "bol";\nelse std::cout << "atla";',
        "atla",
        "İlk koşul yanlış çıkınca && ikinciye hiç bakmaz; bölme yapılmaz.",
      ],
      [
        'if (a / b > 1 && b != 0) std::cout << "bol";\nelse std::cout << "atla";',
        null,
        "Önce bölme yapılır; sıfıra bölme programı durdurur.",
      ],
      [
        'if (b != 0 || a > 1) std::cout << "bol";\nelse std::cout << "atla";',
        "bol",
        "|| için ikinci koşulun doğru olması yeter; sıfır bölen gözden kaçar.",
      ],
    ],
    "&& soldan sağa değerlendirilir ve ilk yanlışta durur. Koruyan koşul bu yüzden başa yazılır.",
    { bas: "int a = 6, b = 0;" },
  ],
  [
    "hepsini-sil",
    "c17-algoritmalar",
    "Zor",
    "Vektördeki bütün 0’ları sil ve kalan eleman sayısını yaz.",
    [
      [
        "std::erase(v, 0);",
        "2",
        "std::erase değere eşit bütün elemanları siler ve vektörü kısaltır.",
      ],
      ["v.pop_back();", "4", "Yalnız son elemanı siler; değerine bakmaz."],
      ["v.clear();", "0", "Bütün elemanları siler, 0 olmayanlar da gider."],
    ],
    "pop_back yerle, clear hepsiyle, std::erase değerle ilgilenir. C++20’den önce bu iş remove ile erase birlikte yazılarak yapılırdı.",
    {
      bas: "std::vector<int> v{0, 3, 0, 7, 0};",
      son: "std::cout << v.size();",
    },
  ],
  [
    "metin-karsilastir",
    "c06-string-temel",
    "Kolay",
    "Şifre “kod” ise “tamam” yaz.",
    [
      [
        'if (sifre == "kod") std::cout << "tamam";',
        "tamam",
        "std::string için == metinlerin içeriğini karşılaştırır.",
      ],
      [
        'if (sifre.size() == 4) std::cout << "tamam";',
        "",
        "Uzunluk 3’tür; ayrıca uzunluk eşitliği içerik eşitliği demek değildir.",
      ],
      [
        "if (sifre == 'kod') std::cout << \"tamam\";",
        null,
        "Tek tırnak tek karakter içindir; metin çift tırnakla yazılır.",
      ],
    ],
    "Çift tırnak metin, tek tırnak karakter verir. std::string kullanınca karşılaştırma için ayrı bir fonksiyon gerekmez.",
    { bas: 'std::string sifre = "kod";' },
  ],
  [
    "kopya-mi",
    "c17-lambda",
    "Orta",
    "Fonksiyon çağrılınca n’nin kendisi 5 olsun.",
    [
      [
        "auto ata = [](int& x) { x = 5; };",
        "5",
        "int& parametre, verilen değişkenin kendisidir.",
      ],
      [
        "auto ata = [](int x) { x = 5; };",
        "1",
        "x yalnız bir kopyadır; n değişmez.",
      ],
      [
        "auto ata = [](const int& x) { return x + 4; };",
        "1",
        "Yeni değer yalnız döndürülür; kimse onu n’ye yazmaz.",
      ],
    ],
    "Parametre kopya alırsa dışarıdaki değişken korunur. Değiştirmek istiyorsan referans alırsın ya da dönen değeri atarsın.",
    { bas: "int n = 1;", son: "ata(n);\nstd::cout << n;" },
  ],
  [
    "carpim-biriktir",
    "c05-dongu-kaliplari",
    "Zor",
    "4’ün faktöriyelini (24) veren tek satırı seç.",
    [
      ["sonuc *= i;", "24", "Her adımda önceki çarpım yeni sayıyla çarpılır."],
      ["sonuc = i;", "4", "Önceki çarpım silinir; yalnız son sayı kalır."],
      [
        "sonuc += i;",
        "11",
        "Çarpma yerine toplama yapılır: 1 + 1 + 2 + 3 + 4.",
      ],
    ],
    "Çarpım biriktirilirken başlangıç 1’dir ve birleştirme çarpmayla yapılır. Toplam biriktirilseydi başlangıç 0 olurdu.",
    {
      bas: "int sonuc = 1;\nfor (int i = 1; i <= 4; i++)",
      son: "std::cout << sonuc;",
    },
  ],
  [
    "adres-yaz",
    "c09-pointer-dizi",
    "Zor",
    "p dizinin başını gösterirken üçüncü elemanı yaz.",
    [
      [
        "std::cout << *(p + 2);",
        "30",
        "p + 2 iki eleman ileri gider, * o elemanı okur.",
      ],
      [
        "std::cout << *p + 2;",
        "12",
        "Önce ilk eleman okunur, sonra 2 eklenir.",
      ],
      [
        "std::cout << *(p + 3);",
        "40",
        "Üç eleman ileri gidilince dördüncü elemana varılır.",
      ],
    ],
    "* toplama işleminden önce uygulanır. Yer hesabı için ayraç gerekir; p[2] aynı işi daha okunur yapar.",
    { bas: "int d[4]{10, 20, 30, 40};\nint* p = d;" },
  ],
  [
    "varsayilan-ek",
    "c04-switch-case",
    "Orta",
    "Bilinmeyen kod için “?” yaz.",
    [
      [
        'default: std::cout << "?";',
        "?",
        "default, hiçbir case uymazsa çalışır.",
      ],
      ['case 0: std::cout << "?";', "", "Kod 7 olduğu için 0 case’i de uymaz."],
      [
        'case kod: std::cout << "?";',
        null,
        "case yanına yalnız derleme sırasında bilinen sabit yazılır.",
      ],
    ],
    "switch beklenmeyen değeri sessizce geçer. default yazmak bu durumu görünür yapar.",
    {
      bas: 'int kod = 7;\nswitch (kod) {\n    case 1: std::cout << "A"; break;',
      son: "}",
    },
  ],
  [
    "yuvarla",
    "c03-tur-donusumleri",
    "Orta",
    "7 / 2 işleminin kesirli sonucunu yaz.",
    [
      [
        "std::cout << static_cast<double>(a) / b;",
        "3.5",
        "Bölmeden önce a kesirli türe çevrildi.",
      ],
      [
        "std::cout << static_cast<double>(a / b);",
        "3",
        "Önce tam sayı bölmesi yapıldı; kesir çoktan kayboldu.",
      ],
      [
        "std::cout << a / b * 1.0;",
        "3",
        "a / b önce hesaplanır; 1.0 ile çarpmak kesri geri getirmez.",
      ],
    ],
    "Bölmenin türünü işlenen değerler belirler. Çevirme bölmeden önce yapılmalıdır.",
    { bas: "int a = 7, b = 2;" },
  ],
];

export const PYTHON_SEC: SecVerisi[] = [
  [
    "sayiya-cevir",
    "p01-girdi-ve-donusum",
    "Kolay",
    "Metin olarak gelen iki sayının toplamını yaz.",
    [
      [
        "print(int(a) + int(b))",
        "7",
        "İki metin de toplanmadan önce sayıya çevrildi.",
      ],
      ["print(a + b)", "34", "Metinlerde + yan yana ekler."],
      [
        "print(int(a) + b)",
        null,
        "Sayı ile metin toplanamaz; program TypeError verir.",
      ],
    ],
    "input her zaman metin verir. Hesap yapılacak her değer ayrı ayrı çevrilir.",
    { bas: 'a = "3"\nb = "4"' },
  ],
  [
    "son-uc",
    "p03-listeler",
    "Orta",
    "Listenin son iki elemanını yaz.",
    [
      ["print(l[-2:])", "[3, 4]", "-2’den başlayıp sona kadar alır."],
      [
        "print(l[:-2])",
        "[1, 2]",
        "Son iki elemanı alır değil, dışarıda bırakır.",
      ],
      ["print(l[2])", "3", "Dilim değil, tek eleman verir."],
    ],
    "Dilimin başlangıcı dahil, bitişi dahil değildir. Eksi sayılar sondan sayar.",
    { bas: "l = [1, 2, 3, 4]" },
  ],
  [
    "eksik-anahtar",
    "p03-sozlukler",
    "Orta",
    "Sözlükte olmayan ürün için 0 yaz.",
    [
      [
        'print(stok.get("silgi", 0))',
        "0",
        "get anahtarı bulamayınca verilen yedek değeri döndürür.",
      ],
      [
        'print(stok["silgi"])',
        null,
        "Köşeli ayraç olmayan anahtarda KeyError verir.",
      ],
      [
        'print(stok.get("silgi"))',
        "None",
        "Yedek değer yazılmazsa None gelir.",
      ],
    ],
    "Anahtarın olmaması beklenen bir durumsa get kullanılır. Olmaması hataysa köşeli ayraç daha doğrudur; hatayı saklamaz.",
    { bas: 'stok = {"kalem": 4}' },
  ],
  [
    "kopya-liste",
    "p03-listeler",
    "Zor",
    "b değişince a aynı kalsın.",
    [
      [
        "b = a.copy()",
        "[1, 2]",
        "Yeni bir liste kuruldu; ekleme yalnız ona yapıldı.",
      ],
      ["b = a", "[1, 2, 3]", "İki ad aynı listeyi gösterir."],
      ["b = tuple(a)", null, "Demete eleman eklenemez; append yoktur."],
    ],
    "Atama listeyi kopyalamaz, yalnız ikinci bir ad verir. Bağımsız kopya için copy ya da a[:] kullanılır.",
    { bas: "a = [1, 2]", son: "b.append(3)\nprint(a)" },
  ],
  [
    "varsayilan-parametre",
    "p04-parametreler",
    "Orta",
    "selam() adı verilmeden çağrılınca “Merhaba misafir” yazsın.",
    [
      [
        'def selam(ad="misafir"):',
        "Merhaba misafir",
        "Varsayılan değer, bağımsız değişken verilmeyince kullanılır.",
      ],
      [
        "def selam(ad):",
        null,
        "Zorunlu parametre verilmediği için TypeError oluşur.",
      ],
      [
        "def selam(ad=None):",
        "Merhaba None",
        "Varsayılan var ama yazılacak metin değil.",
      ],
    ],
    "Varsayılan değer parametreyi isteğe bağlı yapar. None genellikle “değer verilmedi” demek için kullanılır ve içeride ayrıca denetlenir.",
    { son: '    print("Merhaba", ad)\nselam()' },
  ],
  [
    "suz-kare",
    "p05-uretimle-topluluk",
    "Orta",
    "Yalnız çift sayıların karelerini listele.",
    [
      [
        "print([n * n for n in l if n % 2 == 0])",
        "[4, 16]",
        "Koşul önce süzer, ifade kalanlara uygulanır.",
      ],
      [
        "print([n for n in l if n % 2 == 0])",
        "[2, 4]",
        "Süzüldü ama kare alınmadı.",
      ],
      [
        "print([n * n for n in l])",
        "[1, 4, 9, 16]",
        "Bütün sayıların karesi alındı.",
      ],
    ],
    "Köşeli ayracın başındaki ifade ne üretileceğini, sondaki if hangi elemanların kalacağını söyler.",
    { bas: "l = [1, 2, 3, 4]" },
  ],
  [
    "dosya-ekle",
    "p07-dosya-okuma-yazma",
    "Orta",
    "Var olan satırı silmeden dosyaya ikinci satırı ekle.",
    [
      [
        'with open("not.txt", "a", encoding="utf-8") as f:',
        "bir\niki",
        "a kipi dosyanın sonuna ekler.",
      ],
      [
        'with open("not.txt", "w", encoding="utf-8") as f:',
        "iki",
        "w kipi önce dosyanın içini boşaltır.",
      ],
      [
        'with open("not.txt", "r", encoding="utf-8") as f:',
        null,
        "r kipi yalnız okur; yazma hata verir.",
      ],
    ],
    "w sıfırdan yazar, a sona ekler, r yalnız okur. Yanlış kip seçmek veriyi sessizce silebilir.",
    {
      bas: 'with open("not.txt", "w", encoding="utf-8") as f:\n    f.write("bir\\n")',
      son: '    f.write("iki\\n")\nprint(open("not.txt", encoding="utf-8").read())',
    },
  ],
  [
    "kendi-alani",
    "p08-sinif-ve-nesne",
    "Zor",
    "Her sepetin kendi ürün listesi olsun; ikinci sepet boş kalsın.",
    [
      [
        "    def __init__(self):\n        self.urun = []",
        "0",
        "Liste her nesne için ayrı kurulur.",
      ],
      [
        "    urun = []",
        "1",
        "Liste sınıfa aittir; bütün sepetler onu paylaşır.",
      ],
      [
        "    def __init__(self):\n        urun = []",
        null,
        "Yerel değişkendir; nesnede urun alanı oluşmaz.",
      ],
    ],
    "self ile yazılan alan nesneye, sınıf gövdesine yazılan alan sınıfa aittir. Değişebilen değerler sınıf gövdesine konursa paylaşılır.",
    {
      bas: "class Sepet:",
      son: 'a = Sepet()\nb = Sepet()\na.urun.append("elma")\nprint(len(b.urun))',
    },
  ],
];

export const C_SEC: SecVerisi[] = [
  [
    "belirtec",
    "k01-bicim-belirtecleri",
    "Kolay",
    "3.14159 sayısını iki basamakla yaz.",
    [
      ['printf("%.2f", x);', "3.14", ".2 virgülden sonra iki basamak ister."],
      [
        'printf("%f", x);',
        "3.141590",
        "%f varsayılan olarak altı basamak yazar.",
      ],
      [
        'printf("%2.0f", x);',
        " 3",
        "2 en az genişliktir; .0 kesri bütünüyle atar.",
      ],
    ],
    "Noktadan önceki sayı alan genişliği, sonraki sayı basamak sayısıdır.",
    { bas: "double x = 3.14159;" },
  ],
  [
    "metin-esit",
    "k05-string-h",
    "Orta",
    "İki metin aynıysa 1 yaz.",
    [
      [
        'printf("%d", strcmp(a, b) == 0);',
        "1",
        "strcmp metinler aynıysa 0 verir; 0 ile karşılaştırmak 1 üretir.",
      ],
      [
        'printf("%d", a == b);',
        "0",
        "Dizilerin içeriği değil, bellekteki adresleri karşılaştırılır.",
      ],
      [
        'printf("%d", strcmp(a, b));',
        "0",
        "Metinler aynı olduğu için 0 yazılır; bu “yanlış” demek değildir.",
      ],
    ],
    "C’de metin karşılaştırması strcmp ile yapılır ve eşitliğin işareti 0’dır.",
    { bas: 'char a[] = "kod";\nchar b[] = "kod";' },
  ],
  [
    "dizi-boyu",
    "k05-diziler",
    "Orta",
    "Dizinin eleman sayısını yaz.",
    [
      [
        'printf("%zu", sizeof d / sizeof d[0]);',
        "5",
        "Toplam bayt bir elemanın baytına bölünür.",
      ],
      [
        'printf("%zu", sizeof d);',
        "20",
        "Bu, eleman değil bayt sayısıdır; int 4 bayttır.",
      ],
      ['printf("%zu", sizeof d[0]);', "4", "Tek elemanın bayt sayısıdır."],
    ],
    "Bu hesap yalnız dizinin tanımlandığı yerde doğrudur. Fonksiyona geçen dizi işaretçiye dönüşür; boyutu ayrıca verilir.",
    { bas: "int d[5] = {1, 2, 3, 4, 5};" },
  ],
  [
    "adres-ver",
    "k06-adres-ve-isaretci",
    "Orta",
    "p üzerinden n’yi 10 yap.",
    [
      ["*p = 10;", "10", "* ile adresteki değişkene yazıldı."],
      ["int k = *p;\nk = 10;", "4", "k yalnız değerin kopyasıdır."],
      ["p = 10;", null, "10 bir adres değildir; derleyici bunu kabul etmez."],
    ],
    "p adresi, *p o adresteki değeri anlatır. Kopyaya yazmak n’yi değiştirmez.",
    { bas: "int n = 4;\nint *p = &n;", son: 'printf("%d", n);' },
  ],
  [
    "bit-sina",
    "k07-bitler",
    "Zor",
    "Üçüncü bitin (değeri 4) açık olup olmadığını 1 ya da 0 olarak yaz.",
    [
      [
        'printf("%d", (b & 4) != 0);',
        "1",
        "& yalnız istenen biti bırakır; sıfırdan farklıysa bit açıktır.",
      ],
      [
        'printf("%d", b == 4);',
        "0",
        "Başka bitler de açık; değer 6 olduğu için eşitlik tutmaz.",
      ],
      [
        'printf("%d", (b | 4) == 0);',
        "0",
        "| biti açar, sınamaz; sonuç hiçbir zaman 0 olmaz.",
      ],
    ],
    "& ile maskelemek yalnız ilgilenilen biti bırakır; öteki bitlerin ne olduğu sonucu etkilemez.",
    { bas: "unsigned b = 6;" },
  ],
  [
    "guvenli-kopya",
    "k05-string-h",
    "Zor",
    "Uzun metni 6 baytlık diziye taşırmadan kopyala.",
    [
      [
        'snprintf(h, sizeof h, "%s", k);',
        "bilgi",
        "snprintf sınırı bilir ve sona sıfır karakterini koyar.",
      ],
      [
        "strncpy(h, k, 3);\nh[3] = '\\0';",
        "bil",
        "Taşmaz ama sığacak iki harfi daha atar.",
      ],
      ["h = k;", null, "Diziye atama yapılamaz; kod derlenmez."],
    ],
    "Hedefin boyutunu bilen fonksiyon seçilir. Beş harf ve bitiş karakteri 6 baytı tam doldurur.",
    { bas: 'char k[] = "bilgisayar";\nchar h[6];', son: 'printf("%s", h);' },
  ],
  [
    "sona-kadar",
    "k03-while",
    "Kolay",
    "3’ten 1’e geri say.",
    [
      [
        'while (n > 0) printf("%d", n--);',
        "321",
        "Önce yazar, sonra azaltır; 0 olunca durur.",
      ],
      [
        'while (n > 0) printf("%d", --n);',
        "210",
        "Yazmadan önce azaltır; 3 atlanır, 0 yazılır.",
      ],
      [
        'while (n > 1) printf("%d", n--);',
        "32",
        "n 1 olunca koşul yanlış olur ve 1 yazılmaz.",
      ],
    ],
    "n-- eski değeri, --n yeni değeri verir. Yazma ile azaltma aynı satırdaysa bu fark sonucu değiştirir.",
    { bas: "int n = 3;" },
  ],
  [
    "bosluga-dikkat",
    "k04-kapsam-ve-static",
    "Orta",
    "Üç turun sonunda sayaç 3 olsun.",
    [
      [
        "    static int s = 0;",
        "3",
        "static değişken bir kez başlatılır ve değerini korur.",
      ],
      ["    int s = 0;", "1", "Değişken her turda yeniden sıfırdan başlar."],
      [
        "    int s = son + i;",
        "6",
        "Önceki sonuca bir de tur numarası ekleniyor.",
      ],
    ],
    "static ömrü uzatır, kapsamı genişletmez: değişken yine yalnız bu blokta görünür.",
    {
      bas: "int son = 0;\nfor (int i = 0; i < 3; i++) {",
      son: '    s++;\n    son = s;\n}\nprintf("%d", son);',
    },
  ],
];

const GENEL = "void setup() {\n  Serial.begin(9600);";
const SON = "}\n\nvoid loop() {\n}";
export const ELEKTRONIK_SEC: SecVerisi[] = [
  [
    "volt-hesabi",
    "e05-analog-giris",
    "Orta",
    "512 okumasını iki basamaklı volt olarak yaz.",
    [
      [
        "  Serial.println(okunan * 5.0 / 1023.0);",
        "2.50",
        "Kesirli sayıyla hesaplandığı için ara değer korunur.",
      ],
      [
        "  Serial.println(okunan * 5 / 1023);",
        "2",
        "Üç tam sayıyla yapılan işlemde kesir atılır.",
      ],
      [
        "  Serial.println(okunan / 5.0);",
        "102.40",
        "Üst sınır 1023 hesaba katılmadı; sonuç volt değil.",
      ],
    ],
    "0–1023 okuması 0–5 volta karşılık gelir. Oran kurulurken sayılardan en az biri kesirli yazılır.",
    { bas: `${GENEL}\n  int okunan = 512;`, son: SON },
  ],
  [
    "cekme-direnci",
    "e05-dijital-giris",
    "Orta",
    "Butona basılmazken okuma kararlı biçimde 1 olsun.",
    [
      [
        "  pinMode(4, INPUT_PULLUP);",
        "1",
        "İçteki direnç boştaki bacağı 5 V’a çeker.",
      ],
      [
        "  pinMode(4, OUTPUT);",
        "0",
        "Bacak çıkış oldu ve LOW düzeyinde başladı; buton okunamaz.",
      ],
      [
        "  pinMode(4, OUTPUT);\n  digitalWrite(4, LOW);",
        "0",
        "Program bacağı kendisi 0 V yapıyor.",
      ],
    ],
    "Butonu okuyan bacak giriş olmalıdır. INPUT_PULLUP ayrıca direnç takmadan kararlı bir değer verir.",
    { bas: GENEL, son: `  Serial.println(digitalRead(4));\n${SON}` },
  ],
  [
    "pwm-yarim",
    "e05-pwm",
    "Kolay",
    "Yüzde 50 parlaklık için yazılacak değeri bul.",
    [
      [
        "  int deger = 50 * 255 / 100;",
        "127",
        "Yüzde, 0–255 aralığına oranlandı.",
      ],
      ["  int deger = 50;", "50", "Bu yaklaşık yüzde 20 parlaklık verir."],
      [
        "  int deger = 50 * 1023 / 100;",
        "511",
        "0–1023 okuma aralığıdır; yazma aralığı 0–255’tir.",
      ],
    ],
    "analogWrite yüzde değil, 0–255 arasında bir sayı ister. 511 verilirse gerçek kartta yalnız alt 8 bit kullanılır ve sonuç beklenmez.",
    { bas: GENEL, son: `  Serial.println(deger);\n${SON}` },
  ],
  [
    "paralel-direnc",
    "e02-paralel-baglanti",
    "Orta",
    "100 Ω ile 100 Ω paralel bağlanınca toplam direnci hesapla.",
    [
      [
        "  float r = a * b / (a + b);",
        "50",
        "Çarpım toplama bölünür; iki eşit direnç yarıya iner.",
      ],
      ["  float r = a + b;", "200", "Bu, seri bağlantının formülüdür."],
      [
        "  float r = (a + b) / a;",
        "2",
        "Sonuç ohm değil, iki direncin oranıdır.",
      ],
    ],
    "Paralel kollar akıma ikinci bir yol açar; toplam direnç en küçük dirençten de küçük olur.",
    {
      bas: `${GENEL}\n  float a = 100, b = 100;`,
      son: `  Serial.println(r, 0);\n${SON}`,
    },
  ],
  [
    "beklemeden",
    "e06-millis",
    "Zor",
    "delay kullanmadan, 200 ms geçtiyse 1 yaz.",
    [
      [
        "  Serial.println(simdi - son >= 200);",
        "1",
        "Geçen süre iki anın farkıdır: 250 ms.",
      ],
      [
        "  Serial.println(simdi + son >= 5000);",
        "0",
        "Anların toplamı bir süre anlatmaz.",
      ],
      [
        "  Serial.println(son - simdi >= 200 && son > simdi);",
        "0",
        "Çıkarma ters yazıldı; son an daha küçüktür.",
      ],
    ],
    "Geçen süre = şimdi − son. Bu yazım, sayaç taşıp başa döndüğünde de doğru sonuç verir.",
    {
      bas: `${GENEL}\n  unsigned long simdi = 1250;\n  unsigned long son = 1000;`,
      son: SON,
    },
  ],
  [
    "kapi-secimi",
    "e04-mantik-kapilari",
    "Kolay",
    "İki sensörden en az biri tetiklenince alarm 1 olsun.",
    [
      [
        "  bool alarm = pencere || kapi;",
        "1",
        "VEYA için birinin doğru olması yeter.",
      ],
      [
        "  bool alarm = pencere && kapi;",
        "0",
        "VE ikisini birden ister; tek açık kapı gözden kaçar.",
      ],
      [
        "  bool alarm = !(pencere || kapi);",
        "0",
        "Sonuç ters çevrildi: her şey kapalıyken çalar.",
      ],
    ],
    "“En az biri” VEYA, “ikisi de” VE demektir. Cümleyi böyle okuyup kapıyı seç.",
    {
      bas: `${GENEL}\n  bool pencere = false;\n  bool kapi = true;`,
      son: `  Serial.println(alarm);\n${SON}`,
    },
  ],
  [
    "guc-secimi",
    "e01-guc",
    "Orta",
    "100 Ω dirençten 50 mA geçince harcanan gücü watt olarak yaz.",
    [
      ["  float p = i * i * r;", "0.25", "P = I² × R: 0,05 × 0,05 × 100."],
      [
        "  float p = i * r;",
        "5.00",
        "Bu güç değil, direncin uçlarındaki gerilimdir.",
      ],
      [
        "  float p = r / i;",
        "2000.00",
        "Bölme yanlış; sonucun watt anlamı yoktur.",
      ],
    ],
    "0,25 watt, küçük bir direncin üst sınırıdır. Gerçek devrede daha güçlü direnç seçilir.",
    {
      bas: `${GENEL}\n  float r = 100;\n  float i = 0.05;`,
      son: `  Serial.println(p);\n${SON}`,
    },
  ],
];

/** Komutlar gerçek Git'te boş bir klasörde çalışır; sonuç, son komutun yazdığıdır. */
const ILK = `git init -q
echo bir > not.txt
git add not.txt
git commit -q -m "İlk"`;
export const GIT_SEC: SecVerisi[] = [
  [
    "yalniz-bir-dosya",
    "g01-hazirla-ve-kaydet",
    "Kolay",
    "Sıradaki commit için yalnız not.txt dosyasını hazırla.",
    [
      [
        "git add not.txt",
        "A  not.txt\n?? plan.txt",
        "Adı yazılan dosya hazırlanır; plan.txt izlenmeyen dosya olarak kalır.",
      ],
      [
        "git add .",
        "A  not.txt\nA  plan.txt",
        "Nokta, klasördeki bütün dosyalar demektir; plan.txt de hazırlanır.",
      ],
      [
        'git commit -q -m "Not"',
        null,
        "Hazırlanmış dosya yokken commit oluşmaz; Git hata verir.",
      ],
    ],
    "Kısa durumda A hazırlanan yeni dosyayı, ?? ise Git’in henüz izlemediği dosyayı gösterir.",
    {
      bas: `git init -q
echo bir > not.txt
echo iki > plan.txt`,
      son: "git status --short",
    },
  ],
  [
    "farki-gor",
    "g01-gecmisi-oku",
    "Orta",
    "Commit’e girecek, yani hazırlanmış değişikliğin dosyasını göster.",
    [
      [
        "git diff --staged --name-only",
        "not.txt",
        "--staged hazırlık alanını son commit ile karşılaştırır.",
      ],
      [
        "git diff --name-only",
        "plan.txt",
        "Seçenek yazılmazsa yalnız henüz hazırlanmamış değişiklik görünür.",
      ],
      [
        "git status --short",
        "M  not.txt\n M plan.txt",
        "İki değişikliği birden gösterir; hangisinin hazır olduğunu harfin yeri anlatır.",
      ],
    ],
    "git diff çalışma klasörüne, git diff --staged ise commit’e girecek değişikliğe bakar.",
    {
      bas: `git init -q
echo bir > not.txt
echo bir > plan.txt
git add .
git commit -q -m "İlk"
echo iki >> not.txt
git add not.txt
echo iki >> plan.txt`,
    },
  ],
  [
    "log-yok-say",
    "g01-yok-sayma",
    "Kolay",
    "Git, adı .log ile biten dosyaları görmesin.",
    [
      [
        'echo "*.log" > .gitignore',
        "?? .gitignore\n?? not.txt",
        "Yıldız herhangi bir ad demektir; hata.log listede görünmez.",
      ],
      [
        'echo "log" > .gitignore',
        "?? .gitignore\n?? hata.log\n?? not.txt",
        "Yalnız adı tam olarak log olan dosya ya da klasör yok sayılır.",
      ],
      [
        'echo "*.log" > gitignore',
        "?? gitignore\n?? hata.log\n?? not.txt",
        "Dosya adının başındaki nokta eksik; Git bu dosyayı kural listesi saymaz.",
      ],
    ],
    "Kurallar .gitignore adlı dosyada durur. Dosya commit edilirse ekipteki herkes aynı kuralları kullanır.",
    {
      bas: `git init -q
echo bir > not.txt
echo bozuk > hata.log`,
      son: "git status --short",
    },
  ],
  [
    "hazirliktan-cikar",
    "g02-degisikligi-geri-al",
    "Orta",
    "not.txt hazırlık alanından çıksın, içindeki değişiklik dosyada kalsın.",
    [
      [
        "git restore --staged not.txt",
        " M not.txt",
        "Dosyanın içi değişmez; değişiklik yalnız hazırlıktan çıkar.",
      ],
      [
        "git restore not.txt",
        "M  not.txt",
        "Dosyayı hazırlanan hâline döndürür; hazırlık alanı aynı kalır.",
      ],
      [
        "git rm -q --cached not.txt",
        "D  not.txt\n?? not.txt",
        "Git dosyayı izlemeyi bırakır; sonraki commit onu depodan siler.",
      ],
    ],
    "Kısa durumda soldaki sütun hazırlık alanını, sağdaki sütun çalışma klasörünü anlatır. M sağa geçtiyse değişiklik artık hazır değildir.",
    {
      bas: `${ILK}
echo iki >> not.txt
git add not.txt`,
      son: "git status --short",
    },
  ],
  [
    "gecmisi-koru",
    "g02-commiti-geri-al",
    "Zor",
    "Son commit’in etkisini geri al. Dosyada yalnız “bir” kalsın ve bütün commit’ler geçmişte dursun.",
    [
      [
        "git revert --no-edit HEAD",
        "bir\n3",
        "revert, değişikliği tersine çeviren üçüncü bir commit ekler.",
      ],
      [
        "git reset --hard HEAD~1",
        "bir\n1",
        "Dosya düzelir ama son commit geçmişten çıkar.",
      ],
      [
        "git revert --no-edit HEAD~1",
        null,
        "Önceki commit’i geri almaya çalışır; aynı dosya sonradan değiştiği için çakışma çıkar.",
      ],
    ],
    "Paylaşılmış bir dalda geçmişi silmek ekipteki öteki kopyaları bozar. Bu yüzden orada reset yerine revert kullanılır.",
    {
      bas: `${ILK}
echo iki >> not.txt
git commit -q -a -m "İki"`,
      son: "cat not.txt\ngit rev-list --count HEAD",
    },
  ],
  [
    "dal-ac-ve-gec",
    "g03-dal-acma",
    "Kolay",
    "“deneme” adında yeni bir dal aç ve o dala geç.",
    [
      [
        "git switch -c deneme",
        "deneme",
        "-c yeni dalı oluşturur, switch de ona geçer.",
      ],
      ["git branch deneme", "main", "Dal oluşur ama sen eski dalda kalırsın."],
      [
        "git switch deneme",
        null,
        "Olmayan dala geçilemez; -c yazılmadığı için dal oluşturulmaz.",
      ],
    ],
    "git branch yalnız dalı oluşturur. Yanlış dalda commit yapmamak için dal açtıktan sonra nerede olduğuna bak.",
    { bas: ILK, son: "git branch --show-current" },
  ],
  [
    "birlestirme-yonu",
    "g03-birlestirme",
    "Orta",
    "Şu an deneme dalındasın. Buradaki işi main dalına al.",
    [
      [
        "git switch -q main\ngit merge -q deneme",
        "Plan\nİlk",
        "Önce işi alacak dala geçilir, sonra öteki dal birleştirilir.",
      ],
      [
        "git merge -q main",
        "İlk",
        "main’i deneme dalına alır; main’e hiçbir şey eklenmez.",
      ],
      [
        "git switch -q main\ngit branch -d deneme",
        null,
        "Dal birleştirilmeden silinmek istenir; Git işin kaybolmaması için durur.",
      ],
    ],
    "git merge her zaman bulunduğun dalı değiştirir. Birleştirmeden önce doğru dalda olduğunu denetle.",
    {
      bas: `${ILK}
git switch -q -c deneme
echo plan > plan.txt
git add plan.txt
git commit -q -m "Plan"`,
      son: "git log --format=%s main",
    },
  ],
];

/** Parçalar gerçek tarayıcıda çizilir; sonuç ekrandan ölçülür (tools/egitim/git-web-secim.mjs). */
const UC_KUTU = `</style>
<div class="satir">
  <p>A</p>
  <p>B</p>
  <p>C</p>
</div>`;
export const WEB_SEC: SecVerisi[] = [
  [
    "bos-gonderme",
    "w02-form-denetimi",
    "Kolay",
    "Ad yazılmadan form gönderilmesin.",
    [
      [
        '  <input name="ad" required>',
        "Boş form gönderilmez",
        "required, alan boşken tarayıcıya gönderimi durdurmasını söyler.",
      ],
      [
        '  <input name="ad" placeholder="Zorunlu">',
        "Boş form gönderilir",
        "placeholder yalnız soluk bir örnek yazıdır; denetim yapmaz.",
      ],
      [
        '  <input name="ad" title="Zorunlu">',
        "Boş form gönderilir",
        "title üzerine gelince açıklama gösterir; alanı zorunlu yapmaz.",
      ],
    ],
    "Bu denetim öğrenciye yardım içindir. Kötü niyetli biri tarayıcıyı atlayabileceği için sunucu da ayrıca denetler.",
    { bas: "<form>", son: "  <button>Gönder</button>\n</form>" },
  ],
  [
    "etiket-bagi",
    "w02-formlar",
    "Orta",
    "“Ad” yazısına tıklanınca kutu yazmaya hazır olsun.",
    [
      [
        '<label for="ad">Ad</label>\n<input id="ad">',
        "Kutu seçilir",
        "for değeri kutunun id değeriyle aynıdır; tarayıcı ikisini bağlar.",
      ],
      [
        '<label for="ad">Ad</label>\n<input name="ad">',
        "Kutu seçilmez",
        "name veriyi gönderirken kullanılır; etiket id arar.",
      ],
      [
        '<p>Ad</p>\n<input id="ad">',
        "Kutu seçilmez",
        "Paragraf yalnız yazıdır; kutuyla bağı yoktur.",
      ],
    ],
    "Bağlı etiket, ekran okuyucunun kutunun adını söylemesini de sağlar ve tıklanacak alanı büyütür.",
  ],
  [
    "ozgulluk",
    "w20-ozgulluk-hesabi",
    "Zor",
    "Paragraf yeşil yazılsın.",
    [
      [
        "  p.not { color: green; }",
        "Yeşil",
        "Öğe adı ile sınıf birlikte, tek sınıftan daha güçlüdür.",
      ],
      [
        "  p { color: green; }",
        "Kırmızı",
        "Kural sonra yazılsa da öğe seçicisi sınıftan zayıftır.",
      ],
      [
        "  * { color: green; }",
        "Kırmızı",
        "Yıldızın gücü sıfırdır; her seçici onu geçer.",
      ],
    ],
    "Önce seçicinin gücüne bakılır. Güçler eşitse sonra yazılan kural kazanır.",
    {
      bas: "<style>\n  .not { color: red; }",
      son: '</style>\n<p class="not">Merhaba</p>',
    },
  ],
  [
    "rem-ve-em",
    "w21-birimler",
    "Orta",
    "Başlık, sayfanın temel yazı boyutunun iki katı olsun.",
    [
      [
        "  h2 { font-size: 2rem; }",
        "32 piksel",
        "rem sayfanın temel boyutuna bakar: 2 × 16.",
      ],
      [
        "  h2 { font-size: 2em; }",
        "40 piksel",
        "em içinde bulunduğu kutunun boyutuna bakar: 2 × 20.",
      ],
      [
        "  h2 { font-size: 200%; }",
        "40 piksel",
        "Yazı boyutunda yüzde de em gibi üst öğeye göre hesaplanır.",
      ],
    ],
    "Üst öğenin boyutu değişince em kullanan yazı da değişir; rem kullanan yazı aynı kalır.",
    {
      bas: "<style>\n  html { font-size: 16px; }\n  div { font-size: 20px; }",
      son: "</style>\n<div><h2>Başlık</h2></div>",
    },
  ],
  [
    "toplam-genislik",
    "w04-kutu-modeli",
    "Orta",
    "İç boşluk eklenince kutu yine toplam 200 piksel genişlikte kalsın.",
    [
      [
        "  .kutu { width: 200px; padding: 20px; box-sizing: border-box; }",
        "200 piksel",
        "border-box ile width, iç boşluğu ve kenarlığı da kapsar.",
      ],
      [
        "  .kutu { width: 200px; padding: 20px; }",
        "240 piksel",
        "İç boşluk iki yandan 20’şer piksel ekler.",
      ],
      [
        "  .kutu { width: 200px; padding: 20px; border: 5px solid; }",
        "250 piksel",
        "İç boşluğa iki yandan 5’er piksel kenarlık da eklenir.",
      ],
    ],
    "Tarayıcının varsayılanında width yalnız içeriğin genişliğidir. Yan yana kutuların taşması çoğu zaman bundan olur.",
    { bas: "<style>", son: '</style>\n<div class="kutu">Merhaba</div>' },
  ],
  [
    "yerini-koru",
    "w22-gorunurluk",
    "Orta",
    "Uyarı görünmesin ama yeri boş kalsın; alttaki yazı yukarı kaymasın.",
    [
      [
        "  .uyari { visibility: hidden; }",
        "Görünmez, yeri durur",
        "visibility yalnız çizimi kapatır; kutu yerini korur.",
      ],
      [
        "  .uyari { display: none; }",
        "Görünmez, yeri kapanır",
        "display: none kutuyu yerleşimden çıkarır; alttaki yazı kayar.",
      ],
      [
        "  .uyari { opacity: 0.5; }",
        "Yarı saydam, yeri durur",
        "Yarım saydamlık uyarıyı soluklaştırır ama gizlemez.",
      ],
    ],
    "Yeri korumak, ileti belirip kaybolurken alttaki yazıların yukarı aşağı zıplamasını önler.",
    {
      bas: "<style>",
      son: '</style>\n<p class="uyari">Alan boş</p>\n<p>Devam</p>',
    },
  ],
  [
    "ayni-satir",
    "w05-flexbox",
    "Kolay",
    "Üç paragrafı aynı satıra diz.",
    [
      [
        "  .satir { display: flex; }",
        "1 satır",
        "Esnek kutunun çocukları varsayılan olarak yan yana dizilir.",
      ],
      [
        "  .satir { text-align: center; }",
        "3 satır",
        "Yazıyı ortalar; paragraflar yine alt alta durur.",
      ],
      [
        "  .satir { display: block; }",
        "3 satır",
        "div zaten blok kutudur; hiçbir şey değişmez.",
      ],
    ],
    "display: flex kuralı çocuklara değil, onları saran kutuya yazılır.",
    { bas: "<style>", son: UC_KUTU },
  ],
  [
    "kalan-yer",
    "w23-grid-sutunlari",
    "Orta",
    "300 piksellik ızgarada ilk sütun 100 piksel olsun, ikinci sütun kalan yeri alsın.",
    [
      [
        "  .izgara { grid-template-columns: 100px 1fr; }",
        "100 ve 200 piksel",
        "1fr, sabit sütundan artan yerin tamamıdır.",
      ],
      [
        "  .izgara { grid-template-columns: 1fr 1fr; }",
        "150 ve 150 piksel",
        "İki eşit pay, yeri ortadan böler.",
      ],
      [
        "  .izgara { grid-template-columns: 100px; }",
        "100 ve 100 piksel",
        "Tek sütun tanımlıdır; ikinci kutu alt satıra geçer.",
      ],
    ],
    "fr birimi sabit ölçüler ayrıldıktan sonra kalan yeri paylaştırır.",
    {
      bas: "<style>\n  .izgara { display: grid; width: 300px; }",
      son: '</style>\n<div class="izgara">\n  <div>Bir</div>\n  <div>İki</div>\n</div>',
    },
  ],
];
