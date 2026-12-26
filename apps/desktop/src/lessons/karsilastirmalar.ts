/**
 * Diller arası karşılaştırmalar (0.8.10B). Yalnız ortak amaç, küçük örnek ve asıl fark anlatılır;
 * konunun kendisi bağlı derstedir. Bir dilde gerçek karşılığı yoksa `kod` yazılmaz ve nedeni söylenir.
 * C++ ve Assembly örnekleri `tests/unit/karsilastirma.test.mjs` ve `tools/egitim/karsilastirma-dogrula.mjs`
 * ile sınanır; T-SQL sonuçları gerçek SQL Server'da henüz denenmedi.
 */
import { EK_KARSILASTIRMALAR } from "./karsilastirmalar-ek.ts";
import { JS_YAKLASIMLARI } from "./karsilastirmalar-js.ts";
import {
  PYC_YAKLASIMLARI,
  YENI_KARSILASTIRMALAR,
} from "./karsilastirmalar-pyc.ts";

export type KarsilastirmaDili =
  "asm8086" | "cpp" | "tsql" | "javascript" | "python" | "c";

export interface Yaklasim {
  aciklama: string;
  kod?: string[];
  sonuc?: string;
  ders: string;
}

export interface Karsilastirma {
  id: string;
  baslik: string;
  amac: string;
  fark: string;
  yanilgi: string;
  /** Öteki dillerin yanı ayrı dosyalardan eklenir: karsilastirmalar-js.ts ve karsilastirmalar-pyc.ts. */
  diller: Record<"asm8086" | "cpp" | "tsql", Yaklasim> &
    Partial<Record<"javascript" | "python" | "c", Yaklasim>>;
}

const TEMEL: Karsilastirma[] = [
  {
    id: "degiskenler",
    baslik: "Değişkenler",
    amac: "Bir değeri saklayıp sonra kullanmak ve değiştirmek.",
    fark: "C++ ve T-SQL'de değişkenin adı ve türü vardır. Assembly'de yazmaç kullanırsın; değerin ne anlama geldiğini sen bilirsin.",
    yanilgi:
      "AX'i bir değişken adı sanmak. AX işlemcide tek bir yerdir; başka bir işte kullanınca eski değeri gider.",
    diller: {
      asm8086: {
        aciklama: "Değer yazmaçta ya da bellekte durur.",
        kod: ["MOV AX, 20", "ADD AX, 1"],
        sonuc: "AX = 21",
        ders: "asm8086.a02-genel-yazmaclar",
      },
      cpp: {
        aciklama: "Türü ve adıyla tanımlanır.",
        kod: ["int yas = 20;", "yas = yas + 1;", "std::cout << yas;"],
        sonuc: "21",
        ders: "cpp.c02-degiskenler",
      },
      tsql: {
        aciklama:
          "Adı @ ile başlar ve yalnız birlikte gönderilen komutlar boyunca yaşar.",
        kod: ["DECLARE @yas int = 20;", "SET @yas = @yas + 1;", "SELECT @yas;"],
        sonuc: "21",
        ders: "tsql.t12-degisken-ve-if",
      },
    },
  },
  {
    id: "veri-turleri",
    baslik: "Veri türleri ve sınırlar",
    amac: "Bir değer için ne kadar yer ayrılacağını ve hangi değerlerin sığacağını belirlemek.",
    fark: "Sığmayan değerde diller farklı davranır: Assembly bayrakla haber verir, C++'ta işaretsiz tür başa döner, SQL Server hata verir.",
    yanilgi:
      "C++'ta her taşmanın başa döneceğini sanmak. Bu yalnız işaretsiz türlerde kesindir; int taşması tanımsız davranıştır.",
    diller: {
      asm8086: {
        aciklama: "Tür yoktur; yalnız 8 ya da 16 bitlik boyut vardır.",
        kod: ["MOV AL, 255", "ADD AL, 1"],
        sonuc: "AL = 0, CF = 1",
        ders: "asm8086.a03-boyut",
      },
      cpp: {
        aciklama: "unsigned char yaygın sistemlerde 0–255 arasını tutar.",
        kod: [
          "unsigned char x = 255;",
          "x = x + 1;",
          "std::cout << static_cast<int>(x);",
        ],
        sonuc: "0",
        ders: "cpp.c02-veri-turleri",
      },
      tsql: {
        aciklama: "tinyint 0–255 arasını tutar; dışına çıkan değer yazılamaz.",
        kod: ["DECLARE @x tinyint = 255;", "SET @x = @x + 1;"],
        sonuc: "Hata 220: aritmetik taşma",
        ders: "tsql.t00-veri-turleri",
      },
    },
  },
  {
    id: "sabitler",
    baslik: "Sabitler",
    amac: "Değişmemesi gereken bir değere ad vermek.",
    fark: "Assembly ve C++'ta sabite ad verebilirsin. T-SQL'de adlandırılmış sabit yoktur.",
    yanilgi:
      "DECLARE ile tanımlanan T-SQL değişkenini sabit sanmak. SET ile her an değiştirilebilir.",
    diller: {
      asm8086: {
        aciklama:
          "EQU derleyiciye verilen bir addır; bellekte yer kaplamaz ve komuta sayı olarak yazılır.",
        kod: ["SINIR EQU 5", "MOV AX, SINIR"],
        sonuc: "AX = 5",
        ders: "asm8086.a17-yonerge",
      },
      cpp: {
        aciklama: "constexpr değer derlenirken bellidir, sonradan değişmez.",
        kod: ["constexpr int sinir = 5;", "std::cout << sinir;"],
        sonuc: "5",
        ders: "cpp.c02-sabitler",
      },
      tsql: {
        aciklama:
          "Karşılığı yoktur. Değer doğrudan yazılır ya da bir ayar tablosunda tutulur.",
        ders: "tsql.t12-degisken-ve-if",
      },
    },
  },
  {
    id: "sayilarin-bellekte-tutulmasi",
    baslik: "Eksi sayıların tutulması",
    amac: "Eksi sayıları bitlerle göstermek.",
    fark: "Assembly, C, C++ ve SQL Server ikiye tümleyen kullanır. Bitlere nasıl bakılacağını Assembly'de seçtiğin komut, diğerlerinde veri türü belirler.",
    yanilgi:
      "Bellekte ayrı bir eksi işareti aramak. −1'in bütün bitleri 1'dir; işaret yalnız yorumda ortaya çıkar.",
    diller: {
      asm8086: {
        aciklama: "Aynı bitler hem −1 hem 255 olarak okunabilir.",
        kod: ["MOV AL, -1"],
        sonuc: "AL = 0FFh",
        ders: "asm8086.a01-isaretli-isaretsiz",
      },
      cpp: {
        aciklama: "Türü değiştirince aynı bitler 255 olarak okunur.",
        kod: [
          "signed char a = -1;",
          "std::cout << static_cast<int>(static_cast<unsigned char>(a));",
        ],
        sonuc: "255",
        ders: "cpp.c02-veri-turleri",
      },
      tsql: {
        aciklama: "binary türü değerin baytlarını gösterir.",
        kod: ["SELECT CAST(CAST(-1 AS smallint) AS binary(2));"],
        sonuc: "0xFFFF",
        ders: "tsql.t04-cast-ve-convert",
      },
    },
  },
  {
    id: "karsilastirma",
    baslik: "Karşılaştırma",
    amac: "İki değerin eşit, büyük ya da küçük olduğunu bulmak.",
    fark: "Assembly'de sonuç bayraklarda, C++'ta bool değerindedir. SQL'de üçüncü bir sonuç daha vardır: bilinmiyor.",
    yanilgi:
      "SQL'de NULL = NULL karşılaştırmasının doğru çıkacağını sanmak. Sonuç bilinmiyordur; IS NULL kullanılır.",
    diller: {
      asm8086: {
        aciklama: "CMP sonucu yazmaz, yalnız bayrakları değiştirir.",
        kod: ["MOV AX, 5", "CMP AX, 5"],
        sonuc: "ZF = 1 (eşit)",
        ders: "asm8086.a08-cmp-test",
      },
      cpp: {
        aciklama: "== bir bool verir; ekrana 1 ya da 0 olarak yazılır.",
        kod: ["std::cout << (5 == 5);"],
        sonuc: "1",
        ders: "cpp.c04-karsilastirma-mantiksal",
      },
      tsql: {
        aciklama:
          "Eşitlik tek = ile yazılır. Karşılaştırma doğrudan seçilemez, CASE içinde kullanılır.",
        kod: ["SELECT CASE WHEN 5 = 5 THEN 'eşit' ELSE 'farklı' END;"],
        sonuc: "eşit",
        ders: "tsql.t02-where",
      },
    },
  },
  {
    id: "kosullar",
    baslik: "Koşullu işlemler",
    amac: "Bir işi yalnız koşul sağlanınca yapmak.",
    fark: "Assembly'de koşul sağlanmayınca komutların üstünden atlarsın. C++'ta blok, SQL'de çoğunlukla her satır için değer seçilir.",
    yanilgi:
      "CASE'i C++'taki if gibi komut çalıştıran bir yapı sanmak. CASE bir ifadedir; yalnız değer üretir.",
    diller: {
      asm8086: {
        aciklama: "Koşulun tersi yazılır: 5'ten büyük değilse atla.",
        kod: [
          "MOV AX, 7",
          "MOV BX, 0",
          "CMP AX, 5",
          "JLE son",
          "MOV BX, 1",
          "son:",
        ],
        sonuc: "BX = 1",
        ders: "asm8086.a08-karar-kaliplari",
      },
      cpp: {
        aciklama: "Koşul doğruysa blok çalışır.",
        kod: ["int a = 7;", "if (a > 5) {", '    std::cout << "büyük";', "}"],
        sonuc: "büyük",
        ders: "cpp.c04-if-else",
      },
      tsql: {
        aciklama: "CASE, sorgudaki her satır için ayrı değerlendirilir.",
        kod: ["SELECT CASE WHEN 7 > 5 THEN 'büyük' ELSE 'küçük' END;"],
        sonuc: "büyük",
        ders: "tsql.t04-coalesce-ve-case",
      },
    },
  },
  {
    id: "donguler",
    baslik: "Döngüler ve toplama",
    amac: "1'den 5'e kadar olan sayıları toplamak.",
    fark: "Assembly ve C++'ta adımları sen yazarsın. SQL'de ne istediğini söylersin; satırların nasıl gezileceğini SQL Server seçer.",
    yanilgi:
      "SQL'de her iş için WHILE yazmak. T-SQL'de WHILE vardır, ama satır toplamak için SUM daha kısa ve genellikle daha hızlıdır.",
    diller: {
      asm8086: {
        aciklama: "LOOP, CX'i bir azaltır ve sıfır değilse başa döner.",
        kod: ["MOV AX, 0", "MOV CX, 5", "tekrar:", "ADD AX, CX", "LOOP tekrar"],
        sonuc: "AX = 15",
        ders: "asm8086.a09-loop",
      },
      cpp: {
        aciklama: "Sayaç, koşul ve artış aynı satırdadır.",
        kod: [
          "int toplam = 0;",
          "for (int i = 1; i <= 5; ++i) {",
          "    toplam += i;",
          "}",
          "std::cout << toplam;",
        ],
        sonuc: "15",
        ders: "cpp.c05-for-dongusu",
      },
      tsql: {
        aciklama: "Döngü yazılmaz; bütün satırlar tek komutta toplanır.",
        kod: [
          "SELECT SUM(n)",
          "FROM (VALUES (1), (2), (3), (4), (5))",
          "     AS Sayi(n);",
        ],
        sonuc: "15",
        ders: "tsql.t05-count-sum-ve-avg",
      },
    },
  },
  {
    id: "fonksiyon-ve-yordam",
    baslik: "Fonksiyonlar ve yordamlar",
    amac: "Bir işe ad verip farklı değerlerle yeniden kullanmak.",
    fark: "C++ ve T-SQL'de parametre ve dönüş türü bildirilir. Assembly'de hangi yazmacın ne taşıyacağını sen kararlaştırırsın.",
    yanilgi:
      "T-SQL fonksiyonunu saklı yordamla aynı sanmak. Fonksiyon sorgunun içinde kullanılır; saklı yordam EXEC ile çalıştırılır.",
    diller: {
      asm8086: {
        aciklama: "CALL dönüş adresini yığına koyar, RET oraya döner.",
        kod: [
          "MOV AX, 3",
          "MOV BX, 4",
          "CALL topla",
          "JMP son",
          "topla:",
          "ADD AX, BX",
          "RET",
          "son:",
        ],
        sonuc: "AX = 7",
        ders: "asm8086.a14-call-ret",
      },
      cpp: {
        aciklama: "Parametreler ve dönüş türü derlenirken denetlenir.",
        kod: [
          "int topla(int a, int b) {",
          "    return a + b;",
          "}",
          "",
          "int main() {",
          "    std::cout << topla(3, 4);",
          "}",
        ],
        sonuc: "7",
        ders: "cpp.c07-fonksiyon-temel",
      },
      tsql: {
        aciklama:
          "Fonksiyon veritabanına kaydedilir. GO, komut grubunu ayırır.",
        kod: [
          "CREATE FUNCTION dbo.Topla(@a int, @b int)",
          "RETURNS int AS",
          "BEGIN",
          "    RETURN @a + @b;",
          "END;",
          "GO",
          "SELECT dbo.Topla(3, 4);",
        ],
        sonuc: "7",
        ders: "tsql.t12-kullanici-tanimli-fonksiyon",
      },
    },
  },
  {
    id: "deger-aktarma",
    baslik: "Değer aktarma",
    amac: "Çağrılan koda değer vermek ve değişikliği geri almak.",
    fark: "C++ ve T-SQL varsayılan olarak kopya verir; değişikliği geri almak için bunu açıkça yazarsın. Yazmaç ise ortaktır, değişiklik hemen görünür.",
    yanilgi:
      "C++ referansı ile OUTPUT'u aynı sanmak. Referans aynı nesneye bağlanır; OUTPUT değeri yordam bitince geri kopyalar.",
    diller: {
      asm8086: {
        aciklama: "Yordam AX'i değiştirir, çağıran da yeni değeri görür.",
        kod: [
          "MOV AX, 5",
          "CALL artir",
          "JMP son",
          "artir:",
          "INC AX",
          "RET",
          "son:",
        ],
        sonuc: "AX = 6",
        ders: "asm8086.a14-parametre",
      },
      cpp: {
        aciklama: "& olmasaydı kopya artar, x 5 kalırdı.",
        kod: [
          "void artir(int& n) { ++n; }",
          "",
          "int main() {",
          "    int x = 5;",
          "    artir(x);",
          "    std::cout << x;",
          "}",
        ],
        sonuc: "6",
        ders: "cpp.c09-referanslar",
      },
      tsql: {
        aciklama: "OUTPUT hem tanımda hem çağrıda yazılır.",
        kod: [
          "CREATE PROCEDURE dbo.Artir @n int OUTPUT AS",
          "SET @n = @n + 1;",
          "GO",
          "DECLARE @x int = 5;",
          "EXEC dbo.Artir @x OUTPUT;",
          "SELECT @x;",
        ],
        sonuc: "6",
        ders: "tsql.t12-sakli-yordam-stored-procedure",
      },
    },
  },
  {
    id: "bellek-yonetimi",
    baslik: "Bellek yönetimi",
    amac: "Verinin duracağı yeri ayırmak ve işi bitince bırakmak.",
    fark: "Assembly'de adresleri sen düzenlersin. C++'ta nesnenin ömrü biter ve yeri bırakılır. SQL'de bu iş sana bırakılmaz.",
    yanilgi:
      "SQL'de DELETE'i C++'taki delete ile eşleştirmek. SQL'deki DELETE belleği değil, tablodaki satırları siler.",
    diller: {
      asm8086: {
        aciklama: "sayi etiketi bellekte iki baytlık bir yeri gösterir.",
        kod: ["MOV AX, 7", "MOV [sayi], AX", "MOV BX, [sayi]", "sayi DW 0"],
        sonuc: "BX = 7",
        ders: "asm8086.a10-bellek-duzeni",
      },
      cpp: {
        aciklama: "vector yerini kendisi ayırır ve blok bitince bırakır.",
        kod: ["std::vector<int> v;", "v.push_back(7);", "std::cout << v[0];"],
        sonuc: "7",
        ders: "cpp.c10-dinamik-bellek",
      },
      tsql: {
        aciklama:
          "Karşılığı yoktur. Hangi sayfaların bellekte tutulacağına SQL Server karar verir.",
        ders: "tsql.t13-dizin-index",
      },
    },
  },
  {
    id: "tamsayi-bolmesi",
    baslik: "Tamsayı bölmesi",
    amac: "17'yi 5'e bölüp bölümü ve kalanı bulmak.",
    fark: "Assembly, C, C++ ve T-SQL kesri atar; Python ve JavaScript ondalıklı sonuç verir. Assembly bölümü ve kalanı tek komutla verir; diğerlerinde bölüm ve kalan için ayrı işleç kullanılır.",
    yanilgi:
      "Sıfıra bölmenin her yerde aynı hatayı vereceğini sanmak. 8086 kesme üretir, SQL Server varsayılan ayarlarda hata verir, C++'ta davranış tanımsızdır.",
    diller: {
      asm8086: {
        aciklama: "8 bitlik DIV, AX'i böler: bölüm AL'ye, kalan AH'ye gider.",
        kod: ["MOV AX, 17", "MOV BL, 5", "DIV BL"],
        sonuc: "AL = 3, AH = 2",
        ders: "asm8086.a13-bolme",
      },
      cpp: {
        aciklama: "İki tamsayıda / bölümü, % kalanı verir.",
        kod: ['std::cout << 17 / 5 << " " << 17 % 5;'],
        sonuc: "3 2",
        ders: "cpp.c03-aritmetik",
      },
      tsql: {
        aciklama: "int değerlerde aynıdır. Kesir için 17 / 5.0 yazılır.",
        kod: ["SELECT 17 / 5 AS Bolum, 17 % 5 AS Kalan;"],
        sonuc: "Bolum = 3, Kalan = 2",
        ders: "tsql.t01-hesap-ve-takma-ad",
      },
    },
  },
  {
    id: "metin-karsilastirma",
    baslik: "Metin karşılaştırma",
    amac: "kod ile KOD metinlerinin aynı olup olmadığını bulmak.",
    fark: "Assembly ve C++ harflerin kodlarını karşılaştırır. SQL Server, karşılaştırma düzenine (collation) bakar.",
    yanilgi:
      "SQL'deki sonucu her sunucuda aynı sanmak. Büyük-küçük harfi ayıran bir düzende bu iki metin farklıdır.",
    diller: {
      asm8086: {
        aciklama: "CMPSB baytları sırayla karşılaştırır, ilk farkta durur.",
        kod: [
          "CLD",
          "LEA SI, [a]",
          "LEA DI, [b]",
          "MOV CX, 3",
          "REPE CMPSB",
          "a DB 'kod'",
          "b DB 'KOD'",
        ],
        sonuc: "ZF = 0 (farklı)",
        ders: "asm8086.a15-cmps-scas",
      },
      cpp: {
        aciklama: "std::string için == bütün karakterlere bakar.",
        kod: [
          'std::string a = "kod";',
          'std::string b = "KOD";',
          "std::cout << (a == b);",
        ],
        sonuc: "0",
        ders: "cpp.c06-string-temel",
      },
      tsql: {
        aciklama: "CI, büyük-küçük harfin ayrılmadığı düzendir.",
        kod: [
          "SELECT CASE WHEN N'kod' = N'KOD' COLLATE Turkish_CI_AS",
          "            THEN 'aynı' ELSE 'farklı' END;",
        ],
        sonuc: "aynı",
        ders: "tsql.t02-where",
      },
    },
  },
  {
    id: "veri-saklama",
    baslik: "Birden çok veriyi saklama",
    amac: "10 ve 20 değerlerini saklayıp yeniden okumak.",
    fark: "Dizi ve vector program kapanınca kaybolur. Tablodaki satırlar, işlem onaylandıktan sonra diskte kalır.",
    yanilgi:
      "Tabloyu dizi gibi düşünmek. Tabloda “ikinci satır” yoktur; satır, anahtarıyla bulunur ve sıra ORDER BY ile istenir.",
    diller: {
      asm8086: {
        aciklama:
          "İki baytlık değerler art arda durur; ikincisi 2 bayt ilerdedir.",
        kod: ["MOV SI, 2", "MOV AX, [dizi+SI]", "dizi DW 10, 20"],
        sonuc: "AX = 20",
        ders: "asm8086.a11-dizi-erisimi",
      },
      cpp: {
        aciklama: "Elemana sıra numarasıyla ulaşılır; ilk numara 0'dır.",
        kod: ["std::vector<int> puan{10, 20};", "std::cout << puan[1];"],
        sonuc: "20",
        ders: "cpp.c16-vector",
      },
      tsql: {
        aciklama: "Satır, içindeki bir değerle aranır.",
        kod: [
          "CREATE TABLE Puan (OgrenciId int PRIMARY KEY, Deger int);",
          "INSERT INTO Puan VALUES (1, 10), (2, 20);",
          "SELECT Deger FROM Puan WHERE OgrenciId = 2;",
        ],
        sonuc: "20",
        ders: "tsql.t09-insert",
      },
    },
  },
  {
    id: "hata-yonetimi",
    baslik: "Hata yönetimi",
    amac: "Bir işin başarısız olduğunu fark edip uygun yolu seçmek.",
    fark: "Assembly'de bayrağa kendin bakarsın. C++ ve T-SQL'de hata, onu yakalayan bloğa kendiliğinden gider.",
    yanilgi:
      "try yazınca her hatanın yakalanacağını sanmak. C++'ta tamsayıyı sıfıra bölmek istisna değil, tanımsız davranıştır.",
    diller: {
      asm8086: {
        aciklama: "Toplam 8 bite sığmazsa CF 1 olur; JC bunu yakalar.",
        kod: [
          "MOV BX, 0",
          "MOV AL, 200",
          "ADD AL, 100",
          "JNC son",
          "MOV BX, 1",
          "son:",
        ],
        sonuc: "BX = 1 (taşma oldu)",
        ders: "asm8086.a04-bayraklar",
      },
      cpp: {
        aciklama: "stoi, sayı olmayan metinde istisna fırlatır.",
        kod: [
          "try {",
          '    std::stoi("abc");',
          "} catch (const std::invalid_argument&) {",
          '    std::cout << "Sayı değil";',
          "}",
        ],
        sonuc: "Sayı değil",
        ders: "cpp.c15-istisnalar",
      },
      tsql: {
        aciklama: "Hata olunca CATCH bloğuna geçilir.",
        kod: [
          "BEGIN TRY",
          "    SELECT 1 / 0;",
          "END TRY",
          "BEGIN CATCH",
          "    SELECT ERROR_NUMBER();",
          "END CATCH;",
        ],
        sonuc: "8134 (sıfıra bölme)",
        ders: "tsql.t14-try-ve-catch",
      },
    },
  },
  {
    id: "mantiksal-islemler",
    baslik: "Mantıksal işlemler",
    amac: "Koşulları ya da bitleri VE ile birleştirmek.",
    fark: "Assembly'deki AND bitler üzerinde çalışır. C++ ve T-SQL'de koşulları birleştiren işleç ile bit işleci ayrıdır.",
    yanilgi:
      "C++'ta && yerine & yazmak. & bitleri birleştirir ve sağ tarafı da her zaman hesaplar.",
    diller: {
      asm8086: {
        aciklama: "1100 ile 1010'un ortak biti 1000'dir.",
        kod: ["MOV AL, 12", "AND AL, 10"],
        sonuc: "AL = 8",
        ders: "asm8086.a12-mantik",
      },
      cpp: {
        aciklama: "&& koşulları, & bitleri birleştirir.",
        kod: ['std::cout << (12 > 5 && 10 > 5) << " " << (12 & 10);'],
        sonuc: "1 8",
        ders: "cpp.c04-karsilastirma-mantiksal",
      },
      tsql: {
        aciklama: "Koşullar AND, bitler & ile birleştirilir.",
        kod: [
          "SELECT CASE WHEN 12 > 5 AND 10 > 5 THEN 1 ELSE 0 END AS Kosul,",
          "       12 & 10 AS Bitler;",
        ],
        sonuc: "Kosul = 1, Bitler = 8",
        ders: "tsql.t02-and-or-not",
      },
    },
  },
  ...EK_KARSILASTIRMALAR,
];

export const KARSILASTIRMALAR: Karsilastirma[] = [
  ...TEMEL.map((k) => {
    const javascript = JS_YAKLASIMLARI[k.id];
    return {
      ...k,
      diller: {
        ...k.diller,
        ...(javascript && { javascript }),
        ...PYC_YAKLASIMLARI[k.id],
      },
    };
  }),
  ...YENI_KARSILASTIRMALAR,
];

/** Dersin bağlı olduğu karşılaştırmalar. */
export const dersKarsilastirmalari = (ders: string) =>
  KARSILASTIRMALAR.filter((k) =>
    Object.values(k.diller).some((y) => y.ders === ders),
  );
