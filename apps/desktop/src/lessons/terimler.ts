/**
 * Sözlük ekleri (0.8.8A). Terimlerin adı ve kısa açıklaması derslerden gelir (`dizin.json`); burada
 * yalnız örnek, ayrıntı, eş anlamlı ad ve karıştırılan terimler durur. Derslerde terim olarak
 * geçmeyen birkaç kavram `YENI` listesindedir.
 */
import type { Dizin, DizinTerimi } from "./dizin.ts";
import { ASM_TERIMLERI } from "./terimAsm.ts";
import { AYRINTILAR } from "./terimAyrintilari.ts";
import { C_TERIMLERI } from "./terimC.ts";
import { CPP_TERIMLERI } from "./terimCpp.ts";
import { DONANIM_TERIMLERI } from "./terimDonanim.ts";
import { TERIM_EKLERI } from "./terimEkleri.ts";
import { ELEKTRONIK_TERIMLERI } from "./terimElektronik.ts";
import { GIT_TERIMLERI } from "./terimGit.ts";
import { JS_TERIMLERI } from "./terimJs.ts";
import { PYTHON_TERIMLERI } from "./terimPython.ts";
import { SQL_TERIMLERI } from "./terimSql.ts";
import { TERIM_TAMAM } from "./terimTamam.ts";
import { TEKNIK } from "./terimTeknik.ts";
import { WEB_TERIMLERI } from "./terimWeb.ts";

export interface TerimEki {
  ornek?: string;
  ayrinti?: string;
  /** Neden kullanıldığı (0.8.9C). */
  neden?: string;
  /** Sık yapılan hata (0.8.9C). */
  hata?: string;
  /** Aramada kabul edilen diğer adlar. */
  es?: string[];
  /** [karıştırılan terimin anahtarı, aradaki fark] */
  karisan?: [string, string][];
}

export type Terim = DizinTerimi & TerimEki;

const YENI: DizinTerimi[] = [
  {
    anahtar: "asm8086|heap",
    dil: "asm8086",
    en: "Heap",
    tr: "Öbek",
    anlam:
      "Programın çalışırken isteyip geri verdiği bellek alanı. 8086'nın öbek için ayrı bir yazmacı ya da komutu yoktur.",
    dersler: ["asm8086.a14-yigin", "asm8086.a10-bellek-duzeni"],
  },
  {
    anahtar: "tsql|references",
    dil: "tsql",
    en: "REFERENCES",
    tr: "Başvuru",
    anlam:
      "Yabancı anahtarın hangi tablonun hangi sütununu gösterdiğini belirten sözcük.",
    dersler: ["tsql.t00-yabanci-anahtar", "tsql.t10-create-table"],
  },
  // 0.8.9C: derslerde anlatılan ama terim listelerinde ayrı satırı olmayan temel kavramlar.
  {
    anahtar: "asm8086|addressing mode",
    dil: "asm8086",
    en: "Addressing mode",
    tr: "Adresleme kipi",
    anlam: "İşlenenin yerinin komutta nasıl belirtildiği.",
    dersler: [
      "asm8086.a11-adresleme-modlari",
      "asm8086.a11-dizi-erisimi",
      "asm8086.birlesik-bellek-adresleme",
    ],
  },
  {
    anahtar: "cpp|identifier",
    dil: "cpp",
    en: "Identifier",
    tr: "Tanımlayıcı (ad)",
    anlam:
      "Değişken, fonksiyon ya da türe kodda verilen ad. Harf ya da alt çizgiyle başlar, boşluk içeremez.",
    dersler: ["cpp.c02-degiskenler"],
  },
  {
    anahtar: "cpp|runtime",
    dil: "cpp",
    en: "Runtime",
    tr: "Çalışma zamanı",
    anlam: "Programın derlendikten sonra çalıştığı süre.",
    dersler: ["cpp.c01-calisma-sirasi"],
  },
  {
    anahtar: "tsql|collation",
    dil: "tsql",
    en: "Collation",
    tr: "Karşılaştırma düzeni",
    anlam:
      "Metinlerin hangi kurala göre karşılaştırılıp sıralanacağını belirleyen ayar.",
    dersler: ["tsql.t02-where", "tsql.t03-order-by"],
  },
];

export const EKLER: Record<string, TerimEki> = {
  // Assembly 8086
  "asm8086|register": {
    ornek: "mov ax, 5 ; 5 değeri AX yazmacına yazılır",
    ayrinti:
      "Yazmaç bellekte değil, işlemcinin içindedir; bu yüzden adresi yoktur ve sayısı sınırlıdır.",
    es: ["kaydedici", "saklayıcı"],
    karisan: [["asm8086|variable", "Değişken bellektedir ve adresi vardır."]],
  },
  "asm8086|flag": {
    ornek: "cmp ax, bx ; AX ile BX eşitse ZF = 1 olur",
    ayrinti: "Bayraklar tek tek değil, FLAGS yazmacının bitleri olarak durur.",
    karisan: [
      [
        "cpp|flag",
        "C++'ta bayrak, programcının tanımladığı bool değişkendir; işlemcinin bitleri değildir.",
      ],
    ],
  },
  "asm8086|stack": {
    ornek: "push ax ; AX yığına konur\npop bx ; son konan değer BX'e alınır",
    ayrinti: "Yığın 8086'da adres azaldıkça büyür: PUSH, SP'yi 2 azaltır.",
    es: ["stek"],
    karisan: [
      [
        "asm8086|heap",
        "Öbekte sıra kuralı yoktur; yığında son konan ilk çıkar.",
      ],
      [
        "cpp|stack and queue",
        "Orada yığın, programcının kullandığı veri yapısıdır.",
      ],
    ],
  },
  "asm8086|heap": {
    ayrinti:
      "Öbek, işletim sisteminin ya da programın kurduğu bir düzendir. Bu eğitimdeki programlar veriyi sabit adreslerde ve yığında tutar; öbek kullanmaz.",
    karisan: [
      ["asm8086|stack", "Yığın SS ve SP ile işlemci tarafından desteklenir."],
      [
        "cpp|stack / heap",
        "C++'ta new ile ayrılan nesneler genellikle öbekte durur.",
      ],
    ],
  },
  "asm8086|interrupt": {
    ornek: "int 21h ; 21h tipli kesmenin yordamı çağrılır",
    karisan: [
      [
        "asm8086|procedure / subroutine",
        "CALL yalnız dönüş adresini saklar; kesme bayrakları da saklar ve IRET ile döner.",
      ],
      [
        "asm8086|breakpoint",
        "Kesme noktası, INT 3 ile yapılan özel bir kullanımdır.",
      ],
    ],
  },
  "asm8086|segment": {
    ornek: "Fiziksel adres = segment × 16 + ofset\n1234h:0010h → 12350h",
    es: ["kesim", "bölüt"],
    karisan: [
      [
        "asm8086|offset",
        "Segment bölgenin başlangıcını, ofset o bölgedeki uzaklığı verir.",
      ],
    ],
  },
  "asm8086|offset": {
    ornek: "mov al, [si+2] ; ofset SI + 2",
    es: ["ofset", "uzaklık"],
    karisan: [
      [
        "asm8086|displacement",
        "Yer değiştirme, ofset hesabına katılan sabit sayıdır.",
      ],
      [
        "tsql|offset",
        "SQL'de OFFSET bellekle ilgili değildir; atlanacak satır sayısıdır.",
      ],
    ],
  },
  "asm8086|opcode": {
    ornek: "B8 05 00 ; mov ax, 5 — B8 işlem kodudur",
    es: ["işlem kodu"],
    karisan: [
      [
        "asm8086|mnemonic",
        "Komut adı (MOV) insan içindir; işlem kodu makinenin okuduğu bitlerdir.",
      ],
      ["asm8086|operand", "İşlenen, komutun üzerinde çalıştığı değerdir."],
    ],
  },
  "asm8086|carry flag": {
    ornek: "mov al, 255\nadd al, 1 ; AL = 0, CF = 1",
    es: ["carry", "elde", "CF"],
    karisan: [
      [
        "asm8086|overflow flag",
        "CF işaretsiz, OF işaretli hesabın sığmadığını gösterir.",
      ],
    ],
  },
  "asm8086|overflow flag": {
    ornek: "mov al, 127\nadd al, 1 ; AL = 80h (işaretli −128), OF = 1, CF = 0",
    es: ["overflow", "taşma", "OF"],
    karisan: [["asm8086|carry flag", "Aynı işlemde biri 1, öteki 0 olabilir."]],
  },
  "asm8086|overflow / wrap-around": {
    karisan: [
      [
        "asm8086|overflow flag",
        "Taşma olaydır; OF yalnız işaretli taşmayı bildiren bittir.",
      ],
      [
        "asm8086|stack overflow",
        "Yığın taşması, yığının kendine ayrılan yerden çıkmasıdır.",
      ],
    ],
  },
  "asm8086|pointer": {
    ornek:
      "mov si, dizi ; SI dizinin ofsetini tutar\nmov al, [si] ; o adresteki bayt okunur",
    es: ["işaretçi", "gösterge"],
    karisan: [
      [
        "cpp|pointer",
        "C++'ta pointer'ın türü vardır; Assembly'de yalnız bir sayıdır, boyu komut belirler.",
      ],
    ],
  },
  "asm8086|label": {
    ornek: "tekrar:\n  dec cx\n  jnz tekrar",
    karisan: [
      [
        "asm8086|variable",
        "Etiket yalnız adresin adıdır; yanında veri tanımlanırsa değişken gibi kullanılır.",
      ],
    ],
  },
  "asm8086|array": {
    ornek: "notlar db 70, 85, 90\nmov al, [notlar+1] ; 85",
    karisan: [
      [
        "asm8086|string instruction",
        "“Dizi komutları” MOVS ve LODS gibi, art arda öğeleri işleyen komutlardır.",
      ],
    ],
  },
  "asm8086|mnemonic": {
    ornek: "add ax, bx ; ADD komut adıdır",
    karisan: [
      ["asm8086|opcode", "Çevirici, komut adını işlem koduna çevirir."],
    ],
  },
  "asm8086|directive": {
    ornek: "org 100h ; makine kodu üretmez, adres başlangıcını bildirir",
    karisan: [
      [
        "asm8086|instruction",
        "Komutu işlemci çalıştırır; yönergeyi çevirici okur.",
      ],
    ],
  },
  "asm8086|little-endian": {
    ornek: "1234h bellekte 34h 12h sırasıyla durur",
  },
  "asm8086|assembler": {
    ornek: "nasm -f bin program.asm",
    karisan: [
      [
        "asm8086|compiler",
        "Derleyici yüksek seviyeli dili çevirir; çeviricide bir komut genellikle bir makine komutudur.",
      ],
    ],
  },
  "asm8086|index": {
    karisan: [
      [
        "tsql|index",
        "SQL'de dizin (index), aramayı hızlandıran ayrı bir yapıdır.",
      ],
    ],
  },
  // C++
  "cpp|pointer": {
    ornek: "int x = 5;\nint* p = &x;\n*p = 7; // x artık 7",
    ayrinti:
      "Pointer boş (nullptr) olabilir ve sonradan başka bir nesneyi gösterebilir.",
    es: ["işaretçi", "gösterge"],
    karisan: [
      [
        "cpp|reference",
        "Referans boş olamaz ve bağlandığı nesne değiştirilemez.",
      ],
    ],
  },
  "cpp|reference": {
    ornek: "int x = 5;\nint& r = x;\nr = 7; // x artık 7",
    es: ["başvuru"],
    karisan: [
      [
        "cpp|pointer",
        "Pointer adres tutan ayrı bir değişkendir; değeri * ile okunur.",
      ],
      [
        "tsql|references",
        "SQL'deki REFERENCES, tablolar arası ilişkiyi tanımlar.",
      ],
    ],
  },
  "cpp|constructor": {
    ornek: "struct Sayac {\n  int n;\n  Sayac() : n(0) {}\n};",
    es: ["kurucu", "yapıcı", "yapıcı metot"],
    karisan: [
      ["cpp|destructor", "Kurucu nesne oluşurken, yıkıcı yok olurken çalışır."],
    ],
  },
  "cpp|destructor": {
    ornek: "~Dosya() { kapat(); }",
    es: ["yıkıcı", "yok edici"],
    karisan: [
      [
        "cpp|deallocation",
        "delete önce yıkıcıyı çağırır, sonra belleği geri verir.",
      ],
    ],
  },
  "cpp|compiler": {
    ornek: "clang++ -std=c++20 ornek.cpp -o ornek",
    karisan: [
      [
        "cpp|linker",
        "Derleyici her kaynak dosyayı ayrı çevirir; bağlayıcı sonuçları birleştirir.",
      ],
    ],
  },
  "cpp|linker": {
    ornek: "undefined symbol: topla() → bildirimi var, tanımı bulunamadı",
    karisan: [
      [
        "cpp|compiler",
        "Yazım ve tür hatalarını derleyici, bulunamayan tanımı bağlayıcı bildirir.",
      ],
    ],
  },
  "cpp|run time": {
    ornek:
      "Dizinin dışına erişmek derlenebilir; hata çalışma zamanında ortaya çıkar.",
    es: ["runtime", "çalışma zamanı"],
    karisan: [
      [
        "cpp|compile time",
        "Derleme zamanında program henüz çalışmaz; tür hataları o anda bulunur.",
      ],
    ],
  },
  "cpp|compile time": {
    ornek: "static_assert(sizeof(int) == 4); // derlenirken denetlenir",
    karisan: [
      [
        "cpp|run time",
        "Kullanıcının gireceği değer ancak çalışma zamanında bilinir.",
      ],
    ],
  },
  "cpp|template": {
    ornek: "template <typename T>\nT buyuk(T a, T b) { return a > b ? a : b; }",
    es: ["şablon"],
    karisan: [
      [
        "cpp|function overloading",
        "Aşırı yüklemede her tür için ayrı fonksiyon yazılır; şablonda derleyici üretir.",
      ],
    ],
  },
  "cpp|resource acquisition is initialization": {
    ornek:
      '{\n  std::ofstream d("not.txt");\n} // kapsam bitince dosya kendiliğinden kapanır',
    es: ["RAII", "kaynak yönetimi"],
  },
  "cpp|polymorphism": {
    ornek:
      "Sekil* s = &daire;\ns->alan(); // Daire'nin alan() fonksiyonu çalışır",
    es: ["çok biçimlilik", "polimorfizm"],
    karisan: [
      [
        "cpp|function overloading",
        "Aşırı yüklemede fonksiyon derlenirken, sanal çağrıda çalışırken seçilir.",
      ],
    ],
  },
  "cpp|encapsulation": {
    ornek:
      "class Hesap {\n  int bakiye = 0; // dışarıdan erişilemez\npublic:\n  void yatir(int t) { if (t > 0) bakiye += t; }\n};",
    es: ["kapsülleme", "sarmalama"],
    karisan: [
      [
        "cpp|abstract class",
        "Soyutlama yapılacak işi, kapsülleme veriye erişimi düzenler.",
      ],
    ],
  },
  "cpp|namespace": {
    ornek: "std::cout // std ad alanındaki cout",
    es: ["ad alanı", "isim uzayı"],
    karisan: [
      [
        "cpp|scope",
        "Kapsam, adın görülebildiği yerdir; ad alanı adları gruplayan, adı olan bir kapsamdır.",
      ],
      ["tsql|schema", "SQL'de benzer gruplamayı şema yapar."],
    ],
  },
  "cpp|array": {
    ornek: "int notlar[3] = {70, 85, 90};\nnotlar[0] // 70",
    karisan: [
      [
        "cpp|std::vector",
        "Vektör çalışırken büyüyebilir; dizinin boyu sabittir.",
      ],
    ],
  },
  "cpp|std::vector": {
    ornek: "std::vector<int> v{1, 2};\nv.push_back(3); // 3 eleman",
    es: ["vektör"],
    karisan: [["cpp|array", "Yerleşik dizi boyunu bilmez ve büyümez."]],
  },
  "cpp|stack / heap": {
    ornek:
      "int a = 5; // yığın\nauto p = std::make_unique<int>(5); // int öbekte",
    es: ["heap", "öbek", "stack"],
    karisan: [
      [
        "cpp|stack and queue",
        "Yığın veri yapısı, bellekteki yığın bölgesinden ayrı bir kavramdır.",
      ],
    ],
  },
  "cpp|parameter": {
    ornek: "int kare(int n) { return n * n; } // n parametredir",
    karisan: [["cpp|argument", "Parametre tanımda, argüman çağrıda yazılır."]],
  },
  "cpp|argument": {
    ornek: "kare(5) // 5 argümandır",
    karisan: [["cpp|parameter", "Argümanın değeri çağrıda parametreye geçer."]],
  },
  "cpp|scope": {
    ornek: "{ int x = 1; }\n// x burada görülmez",
    karisan: [
      [
        "cpp|lifetime / storage duration",
        "Kapsam adın görüldüğü yer, yaşam süresi nesnenin var olduğu zamandır.",
      ],
    ],
  },
  "cpp|class": {
    ornek: "class Ogrenci { /* ... */ };\nOgrenci ali; // ali bir nesnedir",
    karisan: [
      [
        "cpp|object / instance",
        "Sınıf kalıp, nesne o kalıptan oluşturulan değerdir.",
      ],
      [
        "cpp|struct",
        "Tek dil farkı varsayılan erişimdir: struct'ta public, class'ta private.",
      ],
    ],
  },
  "cpp|undefined behavior": {
    ornek: "int d[3];\nd[5] = 1; // derlenir, sonucu tanımsızdır",
    es: ["UB", "tanımsız davranış"],
    karisan: [
      [
        "cpp|unspecified behavior",
        "Belirtilmemiş davranışta sonuç, izin verilen seçeneklerden biridir.",
      ],
    ],
  },
  "cpp|overflow": {
    ornek: "unsigned char c = 255;\n++c; // 0 olur",
    karisan: [
      [
        "cpp|stack overflow",
        "Yığın taşması değerle değil, bellek alanıyla ilgilidir.",
      ],
    ],
  },
  "cpp|recursion": {
    ornek: "int f(int n) { return n <= 1 ? 1 : n * f(n - 1); }",
    es: ["rekürsif", "öz yineleme"],
    karisan: [
      [
        "cpp|loop",
        "Döngü aynı çağrı içinde tekrarlar; özyineleme her adımda yeni çağrı açar.",
      ],
    ],
  },
  "cpp|index": {
    karisan: [
      [
        "tsql|index",
        "SQL'de dizin (index), aramayı hızlandıran ayrı bir yapıdır.",
      ],
    ],
  },
  "cpp|view": {
    karisan: [
      ["tsql|view", "SQL'de görünüm, veritabanında saklanan bir sorgudur."],
    ],
  },
  // SQL ve T-SQL
  "tsql|primary key": {
    ornek: "OgrenciId int PRIMARY KEY",
    es: ["PK", "ana anahtar"],
    karisan: [
      [
        "tsql|foreign key",
        "Yabancı anahtar başka tablodaki anahtarı gösterir ve tekrarlanabilir.",
      ],
      [
        "tsql|unique",
        "UNIQUE da tekrarı önler; ama tabloda birden çok olabilir ve NULL'a izin verebilir.",
      ],
    ],
  },
  "tsql|foreign key": {
    ornek: "BolumId int REFERENCES Bolum(BolumId)",
    es: ["FK", "dış anahtar"],
    karisan: [
      [
        "tsql|primary key",
        "Birincil anahtar kendi tablosundaki satırı tanıtır.",
      ],
    ],
  },
  "tsql|references": {
    ornek:
      "CREATE TABLE Ogrenci (\n  OgrenciId int PRIMARY KEY,\n  BolumId int REFERENCES Bolum(BolumId)\n);",
    es: ["reference", "referans", "ilişki"],
    karisan: [
      ["cpp|reference", "C++'taki referans, bir nesnenin ikinci adıdır."],
      [
        "tsql|relationship",
        "İlişki kavramdır; REFERENCES onu tabloda tanımlayan sözcüktür.",
      ],
    ],
  },
  "tsql|relationship": {
    karisan: [
      [
        "tsql|join",
        "İlişki tabloların tanımındadır; JOIN sorguda satırları birleştirir.",
      ],
      [
        "tsql|references",
        "REFERENCES, ilişkiyi yabancı anahtar olarak tanımlar.",
      ],
    ],
  },
  "tsql|join": {
    ornek:
      "SELECT o.Ad, b.Ad\nFROM Ogrenci AS o\nJOIN Bolum AS b ON b.BolumId = o.BolumId;",
    es: ["inner join", "birleştirme"],
    karisan: [
      [
        "tsql|union",
        "JOIN tabloları yan yana, UNION sonuçları alt alta getirir.",
      ],
    ],
  },
  "tsql|union": {
    ornek: "SELECT Sehir FROM Musteri\nUNION\nSELECT Sehir FROM Tedarikci;",
    karisan: [
      ["tsql|join", "JOIN sütun ekler; UNION satır ekler."],
      ["cpp|union", "C++'ta union, üyeleri aynı belleği paylaşan türdür."],
    ],
  },
  "tsql|index": {
    ornek: "CREATE INDEX IX_Ogrenci_Soyad ON Ogrenci(Soyad);",
    es: ["indeks", "dizin"],
    ayrinti:
      "Aramayı hızlandırır; ekleme ve güncellemede ayrıca bakım maliyeti vardır.",
    karisan: [
      ["cpp|index", "C++'ta indis, elemanın dizideki sıra numarasıdır."],
      [
        "tsql|primary key",
        "Birincil anahtar bir kuraldır; SQL Server onu uygulamak için bir dizin kurar.",
      ],
    ],
  },
  "tsql|transaction": {
    ornek:
      "BEGIN TRANSACTION;\nUPDATE Hesap SET Bakiye -= 100 WHERE Id = 1;\nUPDATE Hesap SET Bakiye += 100 WHERE Id = 2;\nCOMMIT;",
    es: ["hareket", "transaction"],
    karisan: [
      [
        "tsql|batch",
        "Yığın, sunucuya birlikte gönderilen komutlardır; birlikte geri alınmaları gerekmez.",
      ],
    ],
  },
  "tsql|trigger": {
    ornek: "CREATE TRIGGER trg_Stok ON Satis AFTER INSERT AS ...",
    es: ["tetikleyici"],
    karisan: [
      [
        "tsql|stored procedure",
        "Saklı yordamı sen çağırırsın; tetikleyici tablo değişince kendiliğinden çalışır.",
      ],
    ],
  },
  "tsql|view": {
    ornek:
      "CREATE VIEW AktifOgrenci AS\nSELECT Ad, Soyad FROM Ogrenci WHERE Aktif = 1;",
    es: ["görünüm", "sanal tablo"],
    karisan: [
      [
        "tsql|temporary table",
        "Geçici tablo satırları saklar; sıradan görünüm yalnız sorgunun tanımını saklar.",
      ],
      ["cpp|view", "C++'ta view, bir aralığa kopyalamadan bakan nesnedir."],
    ],
  },
  "tsql|schema": {
    ornek: "dbo.Ogrenci -- dbo şeması, Ogrenci tablosu",
    es: ["şema"],
    karisan: [["tsql|database", "Bir veritabanında birden çok şema olabilir."]],
  },
  "tsql|constraint": {
    ornek: "CHECK (Puan BETWEEN 0 AND 100)",
    es: ["kısıt", "kısıtlama"],
    karisan: [
      [
        "cpp|constraint",
        "C++'ta kısıt, şablon parametresinin sağlaması gereken koşuldur.",
      ],
    ],
  },
  "tsql|query": {
    ornek: "SELECT Ad FROM Ogrenci WHERE Sinif = 2;",
    es: ["sorgu"],
  },
  "tsql|stored procedure": {
    ornek:
      "CREATE PROCEDURE OgrenciGetir @Id int AS\nSELECT Ad FROM Ogrenci WHERE OgrenciId = @Id;",
    es: ["saklı yordam", "stored proc", "SP"],
    karisan: [
      [
        "tsql|scalar function",
        "Fonksiyon sorgunun içinde kullanılır ve değer döndürür; yordam EXEC ile çağrılır.",
      ],
      ["tsql|trigger", "Tetikleyici doğrudan çağrılmaz."],
    ],
  },
  "tsql|null": {
    ornek: "WHERE Telefon IS NULL -- = NULL hiçbir satırı getirmez",
    es: ["boş değer"],
    karisan: [
      [
        "cpp|null pointer",
        "nullptr hiçbir nesneyi göstermeyen pointer'dır; SQL'deki bilinmeyen değer değildir.",
      ],
    ],
  },
  "tsql|where": {
    ornek: "WHERE Fiyat > 50",
    karisan: [
      [
        "tsql|having",
        "WHERE satırları gruplamadan önce, HAVING grupları sonra süzer.",
      ],
    ],
  },
  "tsql|having": {
    ornek: "GROUP BY BolumId\nHAVING COUNT(*) > 10",
    karisan: [
      ["tsql|where", "Özet değeri (COUNT gibi) WHERE içinde kullanılamaz."],
    ],
  },
  "tsql|group by": {
    ornek: "SELECT BolumId, COUNT(*)\nFROM Ogrenci\nGROUP BY BolumId;",
    karisan: [
      [
        "tsql|distinct",
        "DISTINCT yalnız yinelenen satırları atar; GROUP BY özet hesaplatır.",
      ],
    ],
  },
  "tsql|deadlock": {
    es: ["ölümcül kilitlenme"],
    karisan: [
      [
        "tsql|blocking",
        "Engellemede bekleme kilit bırakılınca biter; kilitlenmede bekleyenler birbirini bekler.",
      ],
    ],
  },
  "tsql|offset": {
    ornek: "ORDER BY Id\nOFFSET 10 ROWS FETCH NEXT 5 ROWS ONLY",
    karisan: [
      ["asm8086|offset", "Assembly'de ofset, segment başından uzaklıktır."],
    ],
  },
};

/** "Yazmaç (register)"; Türkçe ad İngilizcesini zaten içeriyorsa yinelenmez. */
export const terimAdi = (t: DizinTerimi) =>
  t.tr.toLowerCase().includes(t.en.toLowerCase()) ? t.tr : `${t.tr} (${t.en})`;

/** Derslerden gelen terimleri ek bilgilerle birleştirir. */
export const sozluk = (dizin: Dizin): Terim[] =>
  [...dizin.terimler, ...YENI].map((t) => ({
    ...t,
    ...TERIM_TAMAM[t.anahtar],
    ...ASM_TERIMLERI[t.anahtar],
    ...CPP_TERIMLERI[t.anahtar],
    ...JS_TERIMLERI[t.anahtar],
    ...SQL_TERIMLERI[t.anahtar],
    ...WEB_TERIMLERI[t.anahtar],
    ...GIT_TERIMLERI[t.anahtar],
    ...PYTHON_TERIMLERI[t.anahtar],
    ...C_TERIMLERI[t.anahtar],
    ...ELEKTRONIK_TERIMLERI[t.anahtar],
    ...DONANIM_TERIMLERI[t.anahtar],
    ...TERIM_EKLERI[t.anahtar],
    ...EKLER[t.anahtar],
    ...AYRINTILAR[t.anahtar],
    ...(TEKNIK[t.anahtar] ? { ayrinti: TEKNIK[t.anahtar] } : {}),
  }));
