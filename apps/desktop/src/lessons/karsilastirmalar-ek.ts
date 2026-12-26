/** Diller arası karşılaştırmaların ikinci bölümü (0.9.4). Kurallar `karsilastirmalar.ts` içindekilerle aynıdır. */
import type { Karsilastirma, Yaklasim } from "./karsilastirmalar.ts";

type Dil = [aciklama: string, ders: string, sonuc?: string, kod?: string];
const y = (onek: string, [aciklama, ders, sonuc, kod]: Dil): Yaklasim => ({
  aciklama,
  ders: `${onek}.${ders}`,
  ...(kod ? { kod: kod.replace(/^\n|\n$/g, "").split("\n"), sonuc } : {}),
});
const k = (
  id: string,
  baslik: string,
  amac: string,
  fark: string,
  yanilgi: string,
  asm: Dil,
  cpp: Dil,
  sql: Dil,
): Karsilastirma => ({
  id,
  baslik,
  amac,
  fark,
  yanilgi,
  diller: {
    asm8086: y("asm8086", asm),
    cpp: y("cpp", cpp),
    tsql: y("tsql", sql),
  },
});

export const EK_KARSILASTIRMALAR: Karsilastirma[] = [
  k(
    "en-buyuk",
    "En büyük değeri bulma",
    "Bir listedeki en büyük sayıyı bulmak.",
    "Assembly ve C++'ta listeyi gezip o ana kadarki en büyüğü saklarsın. SQL'de yalnız ne istediğini yazarsın; nasıl gezileceğine sunucu karar verir.",
    "Başlangıç değerine 0 yazmak. Bütün sayılar eksiyse sonuç yanlış olur; ilk elemanla başla.",
    [
      "İlk bayt AL'ye alınır, sonrakiler onunla karşılaştırılır.",
      "a11-dizi-erisimi",
      "AL = 9",
      `
      MOV SI, d
      MOV CX, 2
      MOV AL, [SI]
tur:  INC SI
      CMP AL, [SI]
      JAE gec
      MOV AL, [SI]
gec:  LOOP tur
      HLT
d:    DB 4, 9, 7`,
    ],
    [
      "Aynı gezinti for ile yazılır.",
      "c05-dongu-kaliplari",
      "9",
      `
int d[] = {4, 9, 7};
int en = d[0];
for (int x : d)
    if (x > en) en = x;
std::cout << en;`,
    ],
    [
      "MAX, NULL değerleri atlar.",
      "t05-count-sum-ve-avg",
      "9",
      `
SELECT MAX(x)
FROM (VALUES (4), (9), (7)) AS t(x);`,
    ],
  ),
  k(
    "kosullu-sayma",
    "Koşula uyanları sayma",
    "Listede kaç değerin bir koşula uyduğunu bulmak.",
    "Assembly ve C++'ta sayaç yalnız koşul doğruyken artar. SQL'de WHERE uymayan satırları eler, COUNT kalanları sayar.",
    "SQL'de COUNT(x > 5) yazılabileceğini sanmak. T-SQL bunu kabul etmez; koşul WHERE'e ya da CASE'e yazılır.",
    [
      "BL sayaçtır; koşul tutmazsa INC atlanır.",
      "a09-dongu-kaliplari",
      "BL = 2",
      `
      MOV SI, d
      MOV CX, 3
      MOV BL, 0
tur:  CMP BYTE [SI], 5
      JBE gec
      INC BL
gec:  INC SI
      LOOP tur
      HLT
d:    DB 4, 9, 7`,
    ],
    [
      "std::count_if aynı işi hazır yapar.",
      "c05-dongu-kaliplari",
      "2",
      `
int n = 0;
for (int x : {4, 9, 7})
    if (x > 5) ++n;
std::cout << n;`,
    ],
    [
      "WHERE önce, COUNT sonra çalışır.",
      "t05-count-sum-ve-avg",
      "2",
      `
SELECT COUNT(*)
FROM (VALUES (4), (9), (7)) AS t(x)
WHERE x > 5;`,
    ],
  ),
  k(
    "yer-degistirme",
    "İki değeri yer değiştirme",
    "İki değeri kaybetmeden birbirinin yerine koymak.",
    "Assembly'de tek komut, C++'ta hazır fonksiyon vardır. SQL'de UPDATE'in sağ tarafı hep satırın eski değerini okur; geçici değişken gerekmez.",
    "Sırayla a = b; b = a; yazmak. İlk satır a'nın eski değerini siler ve ikisi de aynı olur.",
    [
      "XCHG iki yazmacı tek adımda değiştirir.",
      "a11-xchg",
      "AX = 2, BX = 1",
      "MOV AX, 1\nMOV BX, 2\nXCHG AX, BX",
    ],
    [
      "std::swap geçici değişkeni kendisi kullanır.",
      "c22-siralama",
      "2 1",
      `
int a = 1, b = 2;
std::swap(a, b);
std::cout << a << " " << b;`,
    ],
    [
      "Sütunlar aynı UPDATE içinde yer değiştirir.",
      "t09-update",
      "2, 1",
      `
DECLARE @t TABLE (A int, B int);
INSERT INTO @t VALUES (1, 2);
UPDATE @t SET A = B, B = A;
SELECT A, B FROM @t;`,
    ],
  ),
  k(
    "tek-cift",
    "Tek mi, çift mi?",
    "Bir sayının ikiye bölünüp bölünmediğini anlamak.",
    "Assembly'de en alt bite bakmak yeterlidir. C++ ve T-SQL'de % kalanı verir.",
    "x % 2 == 1 ile tek sayı aramak. −3 % 2, C++'ta da T-SQL'de de −1'dir; x % 2 != 0 yaz.",
    [
      "AND yalnız bit 0'ı bırakır; 1 ise sayı tektir.",
      "a12-mantik",
      "AL = 1",
      "MOV AL, 7\nAND AL, 1",
    ],
    [
      "Kalan 0 değilse sayı tektir.",
      "c03-aritmetik",
      "tek",
      `
int x = 7;
std::cout << (x % 2 != 0 ? "tek" : "çift");`,
    ],
    [
      "<> işareti “eşit değil” demektir.",
      "t04-sayi-fonksiyonlari",
      "tek",
      `
SELECT CASE WHEN 7 % 2 <> 0 THEN N'tek'
            ELSE N'çift' END;`,
    ],
  ),
  k(
    "cok-secenek",
    "Çok seçenekli karar",
    "Bir değere göre birkaç yoldan birini seçmek.",
    "Assembly'de her seçenek için karşılaştırma ve atlama yazılır. C++'ta switch, T-SQL'de CASE vardır; CASE bir ifadedir, değer üretir.",
    "CASE'in switch gibi alttaki kola düşeceğini sanmak. CASE ilk uyan kolda biter; break yoktur.",
    [
      "Eşleşen seçenek kendi satırına atlar.",
      "a08-karar-kaliplari",
      "BL = 20",
      `
      MOV AL, 2
      MOV BL, 0
      CMP AL, 1
      JE bir
      CMP AL, 2
      JE iki
      JMP son
bir:  MOV BL, 10
      JMP son
iki:  MOV BL, 20
son:  HLT`,
    ],
    [
      "break yazılmazsa sonraki case de çalışır.",
      "c04-switch-case",
      "Salı",
      `
switch (2) {
    case 1: std::cout << "Pazartesi"; break;
    case 2: std::cout << "Salı"; break;
    default: std::cout << "?";
}`,
    ],
    [
      "ELSE yazılmazsa uymayan değer NULL olur.",
      "t04-coalesce-ve-case",
      "Salı",
      `
SELECT CASE 2 WHEN 1 THEN N'Pazartesi'
              WHEN 2 THEN N'Salı'
              ELSE N'?' END;`,
    ],
  ),
  k(
    "erken-cikis",
    "Aramayı erken bitirme",
    "Aranan bulununca kalan elemanlara bakmamak.",
    "Assembly ve C++'ta döngüden sen çıkarsın. SQL'de EXISTS yalnız “var mı?” diye sorar; sunucu ilk eşleşmede durabilir.",
    "Yalnız varlığı öğrenmek için COUNT(*) > 0 yazmak. Bütün eşleşmeleri saymak gereksizdir.",
    [
      "REPNE SCASB eşitlik bulununca durur; kalan tur CX'tedir.",
      "a15-cmps-scas",
      "CX = 1",
      `
      CLD
      MOV DI, d
      MOV CX, 3
      MOV AL, 9
      REPNE SCASB
      HLT
d:    DB 4, 9, 7`,
    ],
    [
      "break döngüyü o anda bitirir.",
      "c05-break-continue",
      "1",
      `
int d[] = {4, 9, 7};
int yer = -1;
for (int i = 0; i < 3; i++)
    if (d[i] == 9) { yer = i; break; }
std::cout << yer;`,
    ],
    [
      "Alt sorguda ne seçildiğinin önemi yoktur; satır olması yeter.",
      "t07-exists-ve-not-exists",
      "var",
      `
SELECT CASE WHEN EXISTS (
  SELECT 1 FROM (VALUES (4), (9)) AS t(x)
  WHERE x = 9) THEN N'var' ELSE N'yok' END;`,
    ],
  ),
  k(
    "metin-uzunlugu",
    "Metnin uzunluğu",
    "Bir metinde kaç karakter olduğunu bulmak.",
    "Assembly'de sonu işaretleyen baytı sen ararsın. C++ metni uzunluğunu bilir. T-SQL'de LEN sondaki boşlukları saymaz.",
    "size() sonucunu harf sayısı sanmak. UTF-8'de ş ve ğ ikişer bayttır; size() baytları sayar.",
    [
      "0 değerli bayta kadar sayılır.",
      "a11-dizi-erisimi",
      "CX = 5",
      `
      MOV SI, m
      MOV CX, 0
tur:  CMP BYTE [SI], 0
      JE son
      INC CX
      INC SI
      JMP tur
son:  HLT
m:    DB 'kalem', 0`,
    ],
    [
      "size() bayt sayısını verir.",
      "c06-string-temel",
      "5",
      `
std::string s = "kalem";
std::cout << s.size();`,
    ],
    [
      "Sondaki boşluk da gerekiyorsa DATALENGTH kullanılır.",
      "t04-metin-fonksiyonlari",
      "5",
      "SELECT LEN(N'kalem');",
    ],
  ),
  k(
    "metin-birlestirme",
    "Metinleri birleştirme",
    "İki metni arka arkaya getirmek.",
    "Assembly'de baytları hedefe sırayla kopyalarsın. C++'ta + yeni metin üretir. T-SQL'de + kullanılırsa tek bir NULL sonucu NULL yapar.",
    "T-SQL'de + ile CONCAT'i aynı sanmak. CONCAT, NULL'u boş metin sayar.",
    [
      "DI durduğu yerden sürer; ikinci parça birincinin arkasına gelir.",
      "a15-movs-lods-stos",
      "DL = 66",
      `
      CLD
      MOV DI, h
      MOV AL, 'A'
      STOSB
      MOV AL, 'B'
      STOSB
      MOV DL, [h+1]
      HLT
h:    DB 0, 0`,
    ],
    [
      "En az bir taraf std::string olmalıdır.",
      "c06-string-temel",
      "Ada Kaya",
      `
std::string ad = "Ada";
std::cout << ad + " " + "Kaya";`,
    ],
    [
      "CONCAT sayıları da metne çevirir.",
      "t04-metin-fonksiyonlari",
      "Ada Kaya",
      "SELECT CONCAT(N'Ada', N' ', N'Kaya');",
    ],
  ),
  k(
    "buyuk-harf",
    "Büyük harfe çevirme",
    "Küçük harfi büyük harf yapmak.",
    "İngilizce harflerin kodları arasında 32 fark vardır; Assembly'de bu bit elle kapatılır. C++ ve SQL'de hazır fonksiyon vardır.",
    "Aynı yöntemin Türkçe harflerde çalışacağını sanmak. ı, i, ş ve ğ bu kurala uymaz.",
    [
      "Bit 5 kapanınca 'a' (97), 'A' (65) olur.",
      "a12-mantik",
      "AL = 65",
      "MOV AL, 'a'\nAND AL, 0DFh",
    ],
    [
      "toupper sayı döndürür; harf olarak yazmak için char'a çevrilir.",
      "c06-karakterler",
      "A",
      `
char c = 'a';
std::cout << static_cast<char>(std::toupper(c));`,
    ],
    [
      "Türkçe i harfinin sonucu karşılaştırma düzenine bağlıdır.",
      "t04-metin-fonksiyonlari",
      "A",
      "SELECT UPPER(N'a');",
    ],
  ),
  k(
    "kopyalama",
    "Veriyi kopyalama",
    "Bir listenin bağımsız kopyasını çıkarmak.",
    "Assembly'de baytlar tek tek taşınır. C++'ta vector ataması bütün elemanları kopyalar. SQL'de satırlar INSERT … SELECT ile kopyalanır.",
    "C++'ta pointer kopyalamanın veriyi kopyaladığını sanmak. İki pointer aynı veriyi gösterir.",
    [
      "REP MOVSB, CX kadar bayt taşır.",
      "a15-movs-lods-stos",
      "DL = 8",
      `
      CLD
      MOV SI, a
      MOV DI, b
      MOV CX, 2
      REP MOVSB
      MOV DL, [b+1]
      HLT
a:    DB 7, 8
b:    DB 0, 0`,
    ],
    [
      "Kopya değişince asıl liste değişmez.",
      "c16-vector",
      "7 1",
      `
std::vector<int> a{7, 8};
std::vector<int> b = a;
b[0] = 1;
std::cout << a[0] << " " << b[0];`,
    ],
    [
      "Sütunlar sırayla eşleşir.",
      "t09-insert",
      "2",
      `
DECLARE @a TABLE (x int);
DECLARE @b TABLE (x int);
INSERT INTO @a VALUES (7), (8);
INSERT INTO @b SELECT x FROM @a;
SELECT COUNT(*) FROM @b;`,
    ],
  ),
  k(
    "sona-ekleme",
    "Yeni eleman ekleme",
    "Var olan verilere bir değer daha katmak.",
    "Assembly'de yer önceden ayrılmış olmalıdır. C++ vector gerektiğinde büyür. SQL tablosunda satırların bir sırası yoktur; “sona” eklenmez, yalnız eklenir.",
    "SQL'de son eklenen satırın en altta geleceğini sanmak. ORDER BY yoksa sıra garanti değildir.",
    [
      "Uzunluk elle artırılır; ayrılan yerin aşılmaması senin işindir.",
      "a10-veri-tanimi",
      "BX = 3, DL = 9",
      `
      MOV BX, 2
      MOV BYTE [d+BX], 9
      INC BX
      MOV DL, [d+2]
      HLT
d:    DB 4, 7, 0, 0`,
    ],
    [
      "push_back sona ekler.",
      "c16-vector",
      "3",
      `
std::vector<int> v{4, 7};
v.push_back(9);
std::cout << v.size();`,
    ],
    [
      "Sütun adlarını yazmak yanlış sıraya karşı korur.",
      "t09-insert",
      "3",
      `
DECLARE @t TABLE (x int);
INSERT INTO @t (x) VALUES (4), (7);
INSERT INTO @t (x) VALUES (9);
SELECT COUNT(*) FROM @t;`,
    ],
  ),
  k(
    "bos-deger",
    "Değer yok demek",
    "“Henüz bilinmiyor” durumunu sıfırdan ayırmak.",
    "Assembly'de böyle bir kavram yoktur; anlamı sen verirsin. C++'ta std::optional, SQL'de NULL vardır. NULL karşılaştırmaları doğru ya da yanlış değil, bilinmiyor olur.",
    "NULL = NULL sonucunu doğru sanmak. SQL'de IS NULL ile sorulur.",
    [
      "Kullanılmayan bir değer “yok” sayılır; burada FFh seçildi.",
      "a01-isaretli-isaretsiz",
      "BL = 1",
      `
      MOV AL, 0FFh
      MOV BL, 0
      CMP AL, 0FFh
      JNE var
      MOV BL, 1
var:  HLT`,
    ],
    [
      "value_or, değer yoksa yedeği verir.",
      "c15-hata-stratejileri",
      "-1",
      `
std::optional<int> puan;
std::cout << puan.value_or(-1);`,
    ],
    [
      "COALESCE ilk NULL olmayan değeri verir.",
      "t04-coalesce-ve-case",
      "-1",
      "SELECT COALESCE(CAST(NULL AS int), -1);",
    ],
  ),
  k(
    "ortalama",
    "Ortalama hesaplama",
    "Toplamı adede bölüp ortalamayı bulmak.",
    "Assembly, C, C++ ve T-SQL’de tam sayıların bölümü kesri atar; Python ve JavaScript atmaz. Assembly'de kalan ayrı bir yazmaçtadır; C++ ve T-SQL'de işlenenlerden birini ondalıklı yaparsın.",
    "AVG'nin her zaman kesirli sonuç verdiğini sanmak. T-SQL'de int sütunun AVG sonucu da int'tir.",
    [
      "Bölüm AL'de, kalan AH'dedir: 7 / 2.",
      "a13-bolme",
      "AL = 3, AH = 1",
      "MOV AX, 7\nMOV BL, 2\nDIV BL",
    ],
    [
      "2.0 yazınca bölme ondalıklı yapılır.",
      "c03-tur-donusumleri",
      "3.5",
      "int toplam = 3 + 4;\nstd::cout << toplam / 2.0;",
    ],
    [
      "1.0 ile çarpım sayıyı ondalıklı yapar. SQL Server 3.500000 yazar.",
      "t05-count-sum-ve-avg",
      "3.500000",
      `
SELECT AVG(x * 1.0)
FROM (VALUES (3), (4)) AS t(x);`,
    ],
  ),
  k(
    "bit-isaretleri",
    "Tek bitle işaret tutma",
    "Birkaç evet/hayır bilgisini tek sayıda saklamak.",
    "Hepsinde OR biti açar, AND sınar. SQL'de her bilgi için ayrı bir bit sütunu genellikle daha okunaklıdır.",
    "Bit açmak için toplama kullanmak. Bit zaten açıksa toplama başka bitleri bozar; OR bozmaz.",
    [
      "80h yalnız bit 7'si 1 olan sayıdır.",
      "a12-mantik",
      "AL = 81h",
      "MOV AL, 1\nOR AL, 80h",
    ],
    [
      "| ve & bitlere tek tek uygulanır.",
      "c03-aritmetik",
      "5 1",
      `
int b = 1;
b |= 4;
std::cout << b << " " << ((b & 4) != 0);`,
    ],
    [
      "T-SQL'de | ve & tam sayılarda çalışır.",
      "t04-sayi-fonksiyonlari",
      "5",
      "SELECT 1 | 4;",
    ],
  ),
  k(
    "ozyineleme",
    "Kendini çağırma",
    "Bir işi aynı işin daha küçüğüyle çözmek.",
    "Assembly'de dönüş adresleri ve saklanan değerler yığında görülür. C++ bunu kendisi yapar. SQL'de özyinelemeli CTE bir önceki adımın satırlarından yenisini üretir.",
    "Durma koşulunu unutmak. Yığın dolar; SQL Server ise varsayılan olarak 100 adımda hata verir.",
    [
      "CX sıfır olana kadar kendini çağırır ve dönerken toplar.",
      "a14-ozyineleme",
      "AX = 6",
      `
      MOV AX, 0
      MOV CX, 3
      CALL topla
      HLT
topla: CMP CX, 0
      JE don
      PUSH CX
      DEC CX
      CALL topla
      POP CX
      ADD AX, CX
don:  RET`,
    ],
    [
      "n = 0 durma koşuludur.",
      "c07-ozyineleme",
      "6",
      `
int topla(int n) { return n == 0 ? 0 : n + topla(n - 1); }

int main() {
    std::cout << topla(3);
}`,
    ],
    [
      "WHERE durma koşuludur.",
      "t07-with-ile-cte",
      "6",
      `
WITH s AS (
  SELECT 1 AS n
  UNION ALL
  SELECT n + 1 FROM s WHERE n < 3
)
SELECT SUM(n) FROM s;`,
    ],
  ),
  k(
    "tekrarlari-atma",
    "Tekrarları atma",
    "Her değeri yalnız bir kez almak.",
    "C++ set ve SQL DISTINCT bunu hazır yapar. Assembly'de sıralı listede yan yana duranları karşılaştırmak en kısa yoldur.",
    "DISTINCT'in tek bir sütuna uygulandığını sanmak. Seçilen sütunların tamamına birlikte bakar.",
    [
      "Sıralı listede öncekinden farklı olanlar sayılır.",
      "a11-dizi-erisimi",
      "BL = 2",
      `
      MOV SI, d
      MOV CX, 2
      MOV BL, 1
tur:  MOV AL, [SI]
      INC SI
      CMP AL, [SI]
      JE gec
      INC BL
gec:  LOOP tur
      HLT
d:    DB 4, 4, 7`,
    ],
    [
      "set yinelenen değeri eklemez.",
      "c16-set",
      "2",
      `
std::set<int> s{4, 7, 4};
std::cout << s.size();`,
    ],
    [
      "COUNT(DISTINCT x) farklı değerleri sayar.",
      "t01-distinct",
      "2",
      `
SELECT COUNT(DISTINCT x)
FROM (VALUES (4), (7), (4)) AS t(x);`,
    ],
  ),
  k(
    "gruplayip-toplama",
    "Gruplara göre toplama",
    "Aynı türdeki kayıtları bir araya getirip toplamak.",
    "C++'ta her grubun toplamını bir map tutar. SQL'de GROUP BY bunu tek sorguyla yapar. Assembly'de grup numarası toplamlar tablosunda yer seçer.",
    "Grupta olmayan bir sütunu SELECT'e yazmak. SQL Server hangi satırın değerini göstereceğini bilemez ve hata verir.",
    [
      "Grup numarası BX'tedir; toplam o yere eklenir.",
      "a11-dizi-erisimi",
      "DL = 5, DH = 4",
      `
      MOV BX, 0
      ADD BYTE [t+BX], 2
      MOV BX, 1
      ADD BYTE [t+BX], 4
      MOV BX, 0
      ADD BYTE [t+BX], 3
      MOV DL, [t]
      MOV DH, [t+1]
      HLT
t:    DB 0, 0`,
    ],
    [
      "map, ilk kez görülen anahtarı 0 ile başlatır.",
      "c16-map",
      "a5 b4 ",
      `
std::map<char, int> t;
t['a'] += 2;
t['b'] += 4;
t['a'] += 3;
for (auto [g, n] : t) std::cout << g << n << " ";`,
    ],
    [
      "Her grup tek satır olur.",
      "t05-group-by",
      "a, 5 | b, 4",
      `
SELECT g, SUM(n)
FROM (VALUES ('a', 2), ('b', 4), ('a', 3)) AS t(g, n)
GROUP BY g
ORDER BY g;`,
    ],
  ),
  k(
    "siralama",
    "Sıralama",
    "Değerleri küçükten büyüğe dizmek.",
    "C++ listenin kendisini sıralar. SQL yalnız sonucu sıralar; tablo değişmez. Assembly'de komşuları karşılaştırıp yer değiştirirsin.",
    "Bir kez sıralanan SQL sonucunun sonraki sorguda da sıralı geleceğini sanmak. Her sorgunun kendi ORDER BY'ı gerekir.",
    [
      "İki değerin sıralanması; daha uzun listede aynı adım yinelenir.",
      "a11-xchg",
      "AL = 4, BL = 9",
      `
      MOV AL, 9
      MOV BL, 4
      CMP AL, BL
      JBE son
      XCHG AL, BL
son:  HLT`,
    ],
    [
      "begin ve end sıralanacak aralığı verir.",
      "c22-siralama",
      "479",
      `
std::vector<int> v{9, 4, 7};
std::sort(v.begin(), v.end());
for (int x : v) std::cout << x;`,
    ],
    [
      "Büyükten küçüğe için DESC yazılır.",
      "t03-order-by",
      "4 | 7 | 9",
      `
SELECT x
FROM (VALUES (9), (4), (7)) AS t(x)
ORDER BY x;`,
    ],
  ),
];
