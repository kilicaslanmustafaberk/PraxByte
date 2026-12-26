/**
 * Karşılaştırmaların Python ve C yanı ile iki yeni konu (0.9.8). `sonuc`, kodun gerçek çıktısıdır;
 * tools/egitim/karsilastirma-dogrula.mjs Python yorumlayıcısı ve C derleyicisiyle denetler. C parçaları
 * `main` içermiyorsa bir `main` gövdesine konur. Gerçek karşılığı olmayan yerde kod yazılmaz.
 */
import type { Karsilastirma, Yaklasim } from "./karsilastirmalar.ts";

type Yan = [ders: string, aciklama: string, kod?: string, sonuc?: string];
const y = (onek: string, [ders, aciklama, kod, sonuc]: Yan): Yaklasim => ({
  aciklama,
  ders: `${onek}.${ders}`,
  ...(kod ? { kod: kod.split("\n"), sonuc } : {}),
});
const cift = (python: Yan, c: Yan) => ({
  python: y("python", python),
  c: y("c", c),
});

export const PYC_YAKLASIMLARI: Record<
  string,
  { python: Yaklasim; c: Yaklasim }
> = {
  degiskenler: cift(
    [
      "p01-degiskenler",
      "Ad, değere bağlanır; tür yazılmaz ve ad sonradan başka türden bir değere bağlanabilir.",
      "yas = 20\nyas = yas + 1\nprint(yas)",
      "21",
    ],
    [
      "k02-degiskenler",
      "Türü ve adıyla tanımlanır; türü sonradan değişmez.",
      'int yas = 20;\nyas = yas + 1;\nprintf("%d", yas);',
      "21",
    ],
  ),
  "veri-turleri": cift(
    [
      "p01-sayilar",
      "Tam sayının üst sınırı yoktur; bellek yettikçe büyür. Bu yüzden burada taşma olmaz.",
      "x = 255\nx = x + 1\nprint(x)",
      "256",
    ],
    [
      "k02-tamsayi-turleri",
      "İşaretsiz türde değer başa döner. İşaretli türde taşma ise tanımsız davranıştır.",
      'unsigned char x = 255;\nx = x + 1;\nprintf("%d", x);',
      "0",
    ],
  ),
  sabitler: cift(
    [
      "p01-degiskenler",
      "Dil sabiti korumaz. Büyük harfli ad, yalnız “bunu değiştirme” anlamına gelen bir anlaşmadır.",
      "SINIR = 5\nprint(SINIR)",
      "5",
    ],
    [
      "k09-onislemci",
      "#define derlemeden önce metni değiştirir; const ise değiştirilemeyen bir değişken tanımlar.",
      'const int sinir = 5;\nprintf("%d", sinir);',
      "5",
    ],
  ),
  "sayilarin-bellekte-tutulmasi": cift(
    [
      "p01-sayilar",
      "Tam sayının sabit bir bit sayısı yoktur. Alt 8 biti görmek için & ile kendin ayırırsın.",
      "a = -1\nprint(a & 0xFF)",
      "255",
    ],
    [
      "k02-tamsayi-turleri",
      "Aynı bitlere işaretli ya da işaretsiz bakmak değeri değiştirir.",
      'signed char a = -1;\nprintf("%d", (unsigned char)a);',
      "255",
    ],
  ),
  karsilastirma: cift(
    [
      "p02-if-elif-else",
      "Sonuç True ya da False değeridir.",
      "print(5 == 5)",
      "True",
    ],
    [
      "k03-if",
      "Sonuç int türündedir: doğruysa 1, yanlışsa 0.",
      'printf("%d", 5 == 5);',
      "1",
    ],
  ),
  kosullar: cift(
    [
      "p02-if-elif-else",
      "Blok, süslü parantezle değil girintiyle belirlenir.",
      'a = 7\nif a > 5:\n    print("büyük")',
      "büyük",
    ],
    [
      "k03-if",
      "Koşul parantez içindedir; sıfır olmayan her sayı doğru sayılır.",
      'int a = 7;\nif (a > 5) {\n    printf("büyük");\n}',
      "büyük",
    ],
  ),
  donguler: cift(
    [
      "p02-for-ve-range",
      "for, bir topluluğun elemanlarını gezer. range(1, 6) 1’den 5’e kadar sayılar üretir; 6 dahil değildir.",
      "toplam = 0\nfor i in range(1, 6):\n    toplam += i\nprint(toplam)",
      "15",
    ],
    [
      "k03-for",
      "Başlangıç, koşul ve artış tek satırda yazılır.",
      'int toplam = 0;\nfor (int i = 1; i <= 5; i++) {\n    toplam += i;\n}\nprintf("%d", toplam);',
      "15",
    ],
  ),
  "fonksiyon-ve-yordam": cift(
    [
      "p04-def-ve-return",
      "def ile tanımlanır; tür yazılması gerekmez.",
      "def topla(a, b):\n    return a + b\n\nprint(topla(3, 4))",
      "7",
    ],
    [
      "k04-fonksiyonlar",
      "Parametre ve dönüş türü yazılır. Kullanılmadan önce derleyicinin onu görmüş olması gerekir.",
      'int topla(int a, int b) {\n    return a + b;\n}\n\nint main(void) {\n    printf("%d", topla(3, 4));\n}',
      "7",
    ],
  ),
  "deger-aktarma": cift(
    [
      "p04-parametreler",
      "Parametre aynı nesneye bağlanan yeni bir addır. Listenin içini değiştirmek dışarıda görünür; parametreye yeni değer atamak görünmez.",
      "def artir(l):\n    l[0] += 1\n\nx = [5]\nartir(x)\nprint(x[0])",
      "6",
    ],
    [
      "k06-isaretci-parametre",
      "Her değer kopyalanır; C’de referans yoktur. Değişkeni değiştirmek için adresi verilir.",
      'void artir(int *n) {\n    *n += 1;\n}\n\nint main(void) {\n    int x = 5;\n    artir(&x);\n    printf("%d", x);\n}',
      "6",
    ],
  ),
  "bellek-yonetimi": cift(
    [
      "p03-listeler",
      "Yer kendiliğinden ayrılır. Hiçbir adın ulaşamadığı nesnenin yeri de kendiliğinden bırakılır.",
      "v = []\nv.append(7)\nprint(v[0])",
      "7",
    ],
    [
      "k08-malloc-ve-free",
      "Yeri sen istersin, sen geri verirsin. free unutulursa bellek sızar, iki kez yazılırsa davranış tanımsızdır.",
      'int *v = malloc(sizeof *v);\nif (v == NULL) return 1;\nv[0] = 7;\nprintf("%d", v[0]);\nfree(v);',
      "7",
    ],
  ),
  "tamsayi-bolmesi": cift(
    [
      "p01-sayilar",
      "/ her zaman ondalıklı sonuç verir. Kesri atmak için // kullanılır; eksi sayılarda sıfıra değil aşağıya yuvarlar.",
      "print(17 // 5, 17 % 5, 17 / 5)",
      "3 2 3.4",
    ],
    [
      "k02-aritmetik",
      "İki yanı da tam sayıysa / kesri atar.",
      'printf("%d %d", 17 / 5, 17 % 5);',
      "3 2",
    ],
  ),
  "metin-karsilastirma": cift(
    [
      "p01-metinler",
      "== iki metnin harflerini karşılaştırır; büyük ve küçük harf farklıdır.",
      'a = "kod"\nb = "KOD"\nprint(a == b)',
      "False",
    ],
    [
      "k05-string-h",
      "== yalnız adresleri karşılaştırır. Harfler için strcmp kullanılır; 0 eşit demektir.",
      'char a[] = "kod";\nchar b[] = "KOD";\nprintf("%d", strcmp(a, b) == 0);',
      "0",
    ],
  ),
  "veri-saklama": cift(
    [
      "p03-listeler",
      "Liste farklı türden değerleri bir arada tutabilir ve büyüyebilir.",
      "puan = [10, 20]\nprint(puan[1])",
      "20",
    ],
    [
      "k05-diziler",
      "Dizinin boyu sabittir ve sınırı çalışırken denetlenmez.",
      'int puan[] = {10, 20};\nprintf("%d", puan[1]);',
      "20",
    ],
  ),
  "hata-yonetimi": cift(
    [
      "p04-hata-yakalama",
      "Hata, onu yakalayan except bloğuna kendiliğinden gider.",
      'try:\n    int("abc")\nexcept ValueError:\n    print("Sayı değil")',
      "Sayı değil",
    ],
    [
      "k10-hata-yonetimi",
      "Yakalama bloğu yoktur. Fonksiyonun dönüş değerine her çağrıdan sonra kendin bakarsın.",
      'int n;\nif (sscanf("abc", "%d", &n) != 1) {\n    printf("Sayı değil");\n}',
      "Sayı değil",
    ],
  ),
  "mantiksal-islemler": cift(
    [
      "p02-if-elif-else",
      "Koşullar and ile, bitler & ile birleştirilir.",
      "print(12 > 5 and 10 > 5, 12 & 10)",
      "True 8",
    ],
    [
      "k07-bitler",
      "&& koşulları, & bitleri birleştirir.",
      'printf("%d %d", 12 > 5 && 10 > 5, 12 & 10);',
      "1 8",
    ],
  ),
  "en-buyuk": cift(
    [
      "p03-listeler",
      "max hazırdır; listeyi kendisi gezer. Boş listede hata verir.",
      "d = [4, 9, 7]\nprint(max(d))",
      "9",
    ],
    [
      "k05-diziler",
      "Hazır fonksiyon yoktur; diziyi sen gezersin.",
      'int d[] = {4, 9, 7};\nint en = d[0];\nfor (int i = 1; i < 3; i++)\n    if (d[i] > en) en = d[i];\nprintf("%d", en);',
      "9",
    ],
  ),
  "kosullu-sayma": cift(
    [
      "p05-uretimle-topluluk",
      "Koşula uyan her eleman için 1 üretilip toplanır.",
      "d = [4, 9, 7]\nprint(sum(1 for x in d if x > 5))",
      "2",
    ],
    [
      "k05-diziler",
      "Sayaç yalnız koşul doğruyken artar.",
      'int d[] = {4, 9, 7}, n = 0;\nfor (int i = 0; i < 3; i++)\n    if (d[i] > 5) n++;\nprintf("%d", n);',
      "2",
    ],
  ),
  "yer-degistirme": cift(
    [
      "p03-demet-ve-kume",
      "Sağ taraf önce demet olarak hesaplanır; geçici değişken gerekmez.",
      "a, b = 1, 2\na, b = b, a\nprint(a, b)",
      "2 1",
    ],
    [
      "k02-degiskenler",
      "Hazır fonksiyon yoktur; geçici bir değişken kullanılır.",
      'int a = 1, b = 2;\nint gecici = a;\na = b;\nb = gecici;\nprintf("%d %d", a, b);',
      "2 1",
    ],
  ),
  "tek-cift": cift(
    [
      "p01-sayilar",
      "Kalan, bölenin işaretini taşır; -7 % 2 sonucu 1’dir.",
      'x = 7\nprint("tek" if x % 2 != 0 else "çift")',
      "tek",
    ],
    [
      "k02-aritmetik",
      "Kalan, bölünenin işaretini taşır; -7 % 2 sonucu -1’dir. Bu yüzden == 1 yerine != 0 yazılır.",
      'int x = 7;\nprintf("%s", x % 2 != 0 ? "tek" : "çift");',
      "tek",
    ],
  ),
  "cok-secenek": cift(
    [
      "p02-if-elif-else",
      "elif zinciri yazılır. Python 3.10’dan beri match de vardır; o ayrıca verinin biçimine bakabilir.",
      'gun = 2\nif gun == 1:\n    print("Pazartesi")\nelif gun == 2:\n    print("Salı")\nelse:\n    print("?")',
      "Salı",
    ],
    [
      "k03-switch",
      "break yazılmazsa sıradaki seçeneğe de girilir.",
      'switch (2) {\n    case 1: printf("Pazartesi"); break;\n    case 2: printf("Salı"); break;\n    default: printf("?");\n}',
      "Salı",
    ],
  ),
  "erken-cikis": cift(
    [
      "p02-while",
      "break döngüyü bitirir. enumerate hem yeri hem değeri verir.",
      "yer = -1\nfor i, x in enumerate([4, 9, 7]):\n    if x == 9:\n        yer = i\n        break\nprint(yer)",
      "1",
    ],
    [
      "k03-for",
      "break yalnız içinde bulunduğu döngüyü bitirir.",
      'int d[] = {4, 9, 7}, yer = -1;\nfor (int i = 0; i < 3; i++)\n    if (d[i] == 9) { yer = i; break; }\nprintf("%d", yer);',
      "1",
    ],
  ),
  "metin-uzunlugu": cift(
    [
      "p01-metinler",
      "len harfleri sayar, baytları değil.",
      'print(len("çay"))',
      "3",
    ],
    [
      "k05-string-h",
      "strlen sondaki 0 baytına kadar baytları sayar. UTF-8’de ç iki bayttır; üç harfli çay 4 verir.",
      'printf("%zu", strlen("çay"));',
      "4",
    ],
  ),
  "metin-birlestirme": cift(
    [
      "p01-metinler",
      "+ yeni bir metin üretir; metinler değiştirilemez.",
      'ad = "Ada"\nprint(ad + " " + "Kaya")',
      "Ada Kaya",
    ],
    [
      "k10-guvenli-metin",
      "+ ile birleştirilemez. Yeri sen ayırırsın; snprintf sınırı aşmadan yazar.",
      'char tam[16];\nsnprintf(tam, sizeof tam, "%s %s", "Ada", "Kaya");\nprintf("%s", tam);',
      "Ada Kaya",
    ],
  ),
  "buyuk-harf": cift(
    [
      "p05-metin-yontemleri",
      "upper bütün metni çevirir; Türkçeye özgü i → İ kuralını uygulamaz.",
      'print("a".upper())',
      "A",
    ],
    [
      "k05-string-h",
      "toupper tek bir harfi çevirir ve ç, ş gibi harflerde işe yaramaz.",
      "printf(\"%c\", toupper('a'));",
      "A",
    ],
  ),
  kopyalama: cift(
    [
      "p03-listeler",
      "b = a kopya üretmez; iki ad aynı listeyi gösterir. Kopya için copy gerekir.",
      "a = [7, 8]\nb = a.copy()\nb[0] = 1\nprint(a[0], b[0])",
      "7 1",
    ],
    [
      "k05-diziler",
      "Diziler = ile kopyalanamaz; memcpy ya da döngü kullanılır.",
      'int a[] = {7, 8}, b[2];\nmemcpy(b, a, sizeof b);\nb[0] = 1;\nprintf("%d %d", a[0], b[0]);',
      "7 1",
    ],
  ),
  "sona-ekleme": cift(
    [
      "p03-listeler",
      "append listeyi büyütür.",
      "v = [4, 7]\nv.append(9)\nprint(len(v))",
      "3",
    ],
    [
      "k08-buyuyen-dizi",
      "Dizi büyümez. Büyüyen bir dizi için realloc ile daha geniş yer istenir.",
      'int *v = malloc(2 * sizeof *v);\nif (!v) return 1;\nv[0] = 4; v[1] = 7;\nint *y = realloc(v, 3 * sizeof *v);\nif (!y) { free(v); return 1; }\ny[2] = 9;\nprintf("%d", y[2]);\nfree(y);',
      "9",
    ],
  ),
  "bos-deger": cift(
    [
      "p03-sozlukler",
      "None tek başına bir değerdir ve is ile sorulur; 0 ve boş metinden farklıdır.",
      "puan = None\nprint(-1 if puan is None else puan)",
      "-1",
    ],
    [
      "k06-adres-ve-isaretci",
      "Yalnız işaretçide NULL vardır. int için “değer yok” demek istersen ayrı bir işaret tutarsın.",
      'int *puan = NULL;\nprintf("%d", puan ? *puan : -1);',
      "-1",
    ],
  ),
  ortalama: cift(
    [
      "p01-sayilar",
      "/ iki tam sayıda da ondalıklı sonuç verir; ayrıca bir şey yapmak gerekmez.",
      "toplam = 3 + 4\nprint(toplam / 2)",
      "3.5",
    ],
    [
      "k02-aritmetik",
      "İşlenenlerden biri ondalıklı değilse kesir atılır.",
      'int toplam = 3 + 4;\nprintf("%.1f", toplam / 2.0);',
      "3.5",
    ],
  ),
  "bit-isaretleri": cift(
    [
      "p01-sayilar",
      "Aynı bit işleçleri vardır; ancak günlük kodda küme ya da ayrı değişken daha okunaklıdır.",
      "b = 1\nb |= 4\nprint(b, b & 4 != 0)",
      "5 True",
    ],
    [
      "k07-bitler",
      "Donanım yazmaçlarında en çok kullanılan yazımdır. != daha önce işlendiği için & parantez içindedir.",
      'unsigned b = 1;\nb |= 4;\nprintf("%u %d", b, (b & 4) != 0);',
      "5 1",
    ],
  ),
  ozyineleme: cift(
    [
      "p11-ozyineleme",
      "Derinlik sınırlıdır; yaklaşık 1000 iç içe çağrıdan sonra RecursionError verir.",
      "def topla(n):\n    return 0 if n == 0 else n + topla(n - 1)\n\nprint(topla(3))",
      "6",
    ],
    [
      "k04-ozyineleme",
      "Sınırı yığının boyu belirler; aşılırsa anlaşılır bir hata gelmesi güvenceli değildir.",
      'int topla(int n) {\n    return n == 0 ? 0 : n + topla(n - 1);\n}\n\nint main(void) {\n    printf("%d", topla(3));\n}',
      "6",
    ],
  ),
  "tekrarlari-atma": cift(
    [
      "p03-demet-ve-kume",
      "set tekrarları atar ama sırayı korumaz.",
      "print(len(set([4, 7, 4])))",
      "2",
    ],
    [
      "k05-diziler",
      "Karşılığı yoktur. Standart kitaplıkta küme bulunmaz; diziyi sıralayıp yan yana duran eşleri sen elersin.",
    ],
  ),
  "gruplayip-toplama": cift(
    [
      "p03-sozlukler",
      "Sözlük her grubun toplamını tutar; get yeni grup için 0 verir.",
      't = {}\nfor g, n in [("a", 2), ("b", 4), ("a", 3)]:\n    t[g] = t.get(g, 0) + n\nprint(t["a"], t["b"])',
      "5 4",
    ],
    [
      "k05-diziler",
      "Hazır sözlük yoktur. Grup sayısı belliyse numarası dizinin yeri olur.",
      "int t[26] = {0};\nt['a' - 'a'] += 2;\nt['b' - 'a'] += 4;\nt['a' - 'a'] += 3;\nprintf(\"%d %d\", t[0], t[1]);",
      "5 4",
    ],
  ),
  siralama: cift(
    [
      "p05-siralama-ve-lambda",
      "sorted yeni liste verir, sort listenin kendisini sıralar ve None döndürür.",
      "v = [9, 4, 7]\nprint(sorted(v), v)",
      "[4, 7, 9] [9, 4, 7]",
    ],
    [
      "k06-isaretci-parametre",
      "qsort’a karşılaştırma fonksiyonunu sen verirsin.",
      'int sira(const void *a, const void *b) {\n    int x = *(const int *)a, y = *(const int *)b;\n    return (x > y) - (x < y);\n}\n\nint main(void) {\n    int v[] = {9, 4, 7};\n    qsort(v, 3, sizeof v[0], sira);\n    printf("%d%d%d", v[0], v[1], v[2]);\n}',
      "479",
    ],
  ),
};

/** Yalnız 0.9.8 ile gelen konular. */
export const YENI_KARSILASTIRMALAR: Karsilastirma[] = [
  {
    id: "nesneler",
    baslik: "Nesneler: veri ve davranış",
    amac: "Birbirine ait değerleri tek ad altında toplamak ve üzerlerinde çalışan işi yanlarında tutmak.",
    fark: "C++, Python ve JavaScript’te sınıfın yöntemleri vardır. C’de struct yalnız veri tutar; iş, struct’ı parametre alan ayrı bir fonksiyondur. C++’ta private alanı derleyici korur; Python’da alt çizgi yalnız bir anlaşmadır.",
    yanilgi:
      "Atamanın her dilde aynı olduğunu sanmak. C ve C++ nesneyi kopyalar, Python ve JavaScript aynı nesneye ikinci bir ad verir.",
    diller: {
      asm8086: {
        aciklama:
          "Karşılığı yoktur. Alanlar art arda bayt olarak yerleştirilir; hangisinin nerede durduğunu sen bilirsin.",
        ders: "asm8086.a10-bellek-duzeni",
      },
      cpp: {
        aciklama: "Veri ve yöntemler aynı sınıftadır; private alan korunur.",
        kod: [
          "class Hesap {",
          "    int bakiye = 0;",
          "public:",
          "    void yatir(int t) { bakiye += t; }",
          "    int kac() const { return bakiye; }",
          "};",
          "",
          "int main() {",
          "    Hesap h;",
          "    h.yatir(50);",
          "    std::cout << h.kac();",
          "}",
        ],
        sonuc: "50",
        ders: "cpp.c12-kapsulleme",
      },
      tsql: {
        aciklama:
          "Karşılığı yoktur. Tablodaki satır yalnız veridir; üzerindeki iş saklı yordamda durur.",
        ders: "tsql.t10-create-table",
      },
      javascript: {
        aciklama:
          "class yazımı vardır; # ile başlayan alan dışarıdan okunamaz.",
        kod: [
          "class Hesap {",
          "  #bakiye = 0;",
          "  yatir(t) { this.#bakiye += t; }",
          "  kac() { return this.#bakiye; }",
          "}",
          "const h = new Hesap();",
          "h.yatir(50);",
          "console.log(h.kac());",
        ],
        sonuc: "50",
        ders: "javascript.j10-siniflar",
      },
      python: {
        aciklama:
          "Yöntemin ilk parametresi nesnenin kendisidir ve adı self yazılır.",
        kod: [
          "class Hesap:",
          "    def __init__(self):",
          "        self._bakiye = 0",
          "    def yatir(self, t):",
          "        self._bakiye += t",
          "    def kac(self):",
          "        return self._bakiye",
          "",
          "h = Hesap()",
          "h.yatir(50)",
          "print(h.kac())",
        ],
        sonuc: "50",
        ders: "python.p08-sinif-ve-nesne",
      },
      c: {
        aciklama:
          "struct yalnız veri tutar; fonksiyon hangi hesapla çalışacağını adresinden öğrenir.",
        kod: [
          "struct Hesap { int bakiye; };",
          "",
          "void yatir(struct Hesap *h, int t) {",
          "    h->bakiye += t;",
          "}",
          "",
          "int main(void) {",
          "    struct Hesap h = {0};",
          "    yatir(&h, 50);",
          '    printf("%d", h.bakiye);',
          "}",
        ],
        sonuc: "50",
        ders: "c.k07-struct",
      },
    },
  },
  {
    id: "dosya-islemleri",
    baslik: "Dosyaya yazma ve okuma",
    amac: "Bir satırı dosyaya yazıp geri okumak.",
    fark: "C’de dosyayı sen kapatırsın ve her adımda sonucu denetlersin. C++’ta nesnenin ömrü bitince, Python’da with bloğu bitince dosya kapanır. Tarayıcıdaki JavaScript bilgisayardaki dosyalara kendiliğinden erişemez.",
    yanilgi:
      "Yazılanın hemen diskte olduğunu sanmak. Veri önce tamponda birikir; dosya kapanmadan okunursa eksik görünebilir.",
    diller: {
      asm8086: {
        aciklama:
          "Karşılığı yoktur. Dosya, işlemcinin değil işletim sisteminin işidir; eğitim modelinde dosya sistemi bulunmaz.",
        ders: "asm8086.a00-program-ve-islemci",
      },
      cpp: {
        aciklama: "Akış nesnesi ömrü bitince dosyayı kapatır.",
        kod: [
          '{ std::ofstream y("not.txt"); y << "merhaba"; }',
          'std::ifstream o("not.txt");',
          "std::string s;",
          "std::getline(o, s);",
          "std::cout << s;",
        ],
        sonuc: "merhaba",
        ders: "cpp.c15-dosya-islemleri",
      },
      tsql: {
        aciklama:
          "Karşılığı yoktur. Sorgu dosyayla değil tabloyla çalışır; dosya aktarımı ayrı bir yönetim işidir.",
        ders: "tsql.t10-create-table",
      },
      javascript: {
        aciklama:
          "Karşılığı yoktur. Sayfadaki kod yalnız kullanıcının seçtiği dosyayı okuyabilir; saklanacak veri çoğunlukla JSON metni olarak sunucuya gönderilir.",
        ders: "javascript.j07-json",
      },
      python: {
        aciklama: "with bloğu bitince dosya kapanır; hata olsa bile.",
        kod: [
          'with open("not.txt", "w", encoding="utf-8") as d:',
          '    d.write("merhaba")',
          'with open("not.txt", encoding="utf-8") as d:',
          "    print(d.read())",
        ],
        sonuc: "merhaba",
        ders: "python.p07-dosya-okuma-yazma",
      },
      c: {
        aciklama:
          "fopen NULL verebilir; her açılan dosya fclose ile kapatılır.",
        kod: [
          "char s[16];",
          'FILE *d = fopen("not.txt", "w");',
          "if (!d) return 1;",
          'fputs("merhaba", d);',
          "fclose(d);",
          'd = fopen("not.txt", "r");',
          "if (!d) return 1;",
          'if (fgets(s, sizeof s, d)) printf("%s", s);',
          "fclose(d);",
        ],
        sonuc: "merhaba",
        ders: "c.k09-dosya",
      },
    },
  },
];
