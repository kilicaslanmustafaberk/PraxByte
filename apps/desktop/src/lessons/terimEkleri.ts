/** Sözlüğün 0.9.4 ekleri: örneği olmayan sık terimlere örnek, neden, sık hata ve karıştırılan kavram. */
import type { TerimEki } from "./terimler.ts";

export const terimEki = (
  ornek: string,
  neden: string,
  hata: string,
  karisan?: [string, string],
): TerimEki => ({
  ornek,
  neden,
  hata,
  ...(karisan ? { karisan: [karisan] } : {}),
});

const t = terimEki;

export const TERIM_EKLERI: Record<string, TerimEki> = {
  // C++
  "cpp|escape sequence": t(
    `std::cout << "Ad:\\tAda\\n";`,
    "Satır sonu ve sekme gibi görünmeyen karakterleri metne yazmanın yoludur.",
    "Ters bölüyü tek yazmak. Metinde \\ göstermek için \\\\ yazılır.",
  ),
  "cpp|assignment": t(
    "int x = 3;\nx = 5; // eski değer gider",
    "Değişkenin değerini program çalışırken değiştirir.",
    "Koşulda == yerine = yazmak. O zaman karşılaştırma değil atama yapılır.",
    [
      "cpp|initialization",
      "Başlatma, değişken oluşurken verilen ilk değerdir.",
    ],
  ),
  "cpp|literal": t(
    `std::cout << 3.5 << 'A' << "metin";`,
    "Koda doğrudan yazılan değerlerin adıdır; türü yazılışından anlaşılır.",
    "3 ile 3.0'ı aynı sanmak. İlki int, ikincisi double'dır.",
  ),
  "cpp|constant": t(
    "const int GUN = 7;",
    "Değişmemesi gereken değeri korur ve koda bir ad kazandırır.",
    "Değer vermeden tanımlamak. const değişkene sonradan değer verilemez.",
  ),
  "cpp|integer division": t(
    "std::cout << 7 / 2 << ' ' << 7 / 2.0; // 3 3.5",
    "Kaç tam parça olduğunu bulmaya yarar; kalan için % kullanılır.",
    "Sonucu double değişkene koyunca kesrin geleceğini sanmak. Kesir bölmede kaybolmuştur.",
  ),
  "cpp|remainder": t(
    "std::cout << 17 % 5; // 2",
    "Bölünebilirliği sınamak, basamak ayırmak ve belli bir sayıda başa dönmek için kullanılır.",
    "Ondalıklı sayıda % kullanmak. Bunun için std::fmod vardır.",
  ),
  "cpp|compound assignment": t(
    "int t = 10;\nt += 5; // t = t + 5",
    "Aynı adı iki kez yazmadan değeri değiştirir.",
    "=+ yazmak. x =+ 5, x'e +5 atar.",
  ),
  "cpp|prefix and postfix increment": t(
    "int i = 5;\nint a = i++; // a 5, i 6\nint b = ++i; // b 7, i 7",
    "Sayaç artırmanın kısa yoludur; değer kullanılmıyorsa ikisi de aynı işi yapar.",
    "Aynı ifadede bir değişkeni hem artırıp hem kullanmak.",
  ),
  "cpp|explicit conversion": t(
    "int a = 7;\nstd::cout << static_cast<double>(a) / 2; // 3.5",
    "Dönüşümün bilerek yapıldığını gösterir ve hesabın türünü seçtirir.",
    "Bölme bittikten sonra dönüştürmek. Kesir geri gelmez.",
    [
      "cpp|implicit conversion",
      "Örtük dönüşümü derleyici kendiliğinden yapar.",
    ],
  ),
  "cpp|short-circuit evaluation": t(
    "int* p = nullptr;\nif (p && *p > 0) std::cout << *p; // p boşsa *p okunmaz",
    "Sağ taraf ancak sol taraf uygunsa çalışır; güvenli denetim yazmayı sağlar.",
    "Sağ tarafa mutlaka yapılması gereken bir iş koymak. Hiç çalışmayabilir.",
  ),
  "cpp|fallthrough": t(
    'switch (1) {\n    case 1:\n    case 2: std::cout << "hafta başı"; break;\n}',
    "Birkaç değeri aynı kola bağlamak için bilerek kullanılabilir.",
    "break'i unutup alttaki kolu da çalıştırmak.",
  ),
  "cpp|infinite loop": t(
    'while (true) {\n    std::cout << "bir kez";\n    break; // çıkış olmasa sürerdi\n}',
    "Ne zaman biteceği içeride belli olan döngülerde kullanılır.",
    "Koşuldaki değişkeni gövdede değiştirmeyi unutmak.",
  ),
  "cpp|off-by-one error": t(
    "int d[3] = {1, 2, 3};\nfor (int i = 0; i < 3; i++) // <= 3 olsaydı taşardı\n    std::cout << d[i];",
    "Döngü sınırlarında en sık görülen hatanın adıdır; bilince sınırı ayrıca denetlersin.",
    "Dizide i <= boyut yazmak. Son geçerli indis boyut − 1'dir.",
  ),
  "cpp|substring": t(
    `std::string s = "kalem";\nstd::cout << s.substr(1, 3); // ale`,
    "Metnin bir bölümünü ayrı metin olarak almaya yarar.",
    "İkinci sayıyı bitiş yeri sanmak. O, alınacak karakter sayısıdır.",
  ),
  "cpp|pass by value": t(
    "void artir(int x) { x++; }\n\nint main() {\n    int a = 5;\n    artir(a);\n    std::cout << a; // 5\n}",
    "Fonksiyonun, çağıranın değişkenini yanlışlıkla değiştirmesini önler.",
    "Parametredeki değişikliğin dışarıya yansıyacağını beklemek.",
    ["cpp|pass by reference", "Referansta fonksiyon asıl değişkenle çalışır."],
  ),
  "cpp|pass by reference": t(
    "void artir(int& x) { x++; }\n\nint main() {\n    int a = 5;\n    artir(a);\n    std::cout << a; // 6\n}",
    "Asıl değişkeni değiştirmek ya da büyük bir nesneyi kopyalamamak için kullanılır.",
    "Değişmeyecek parametrede const yazmamak.",
  ),
  "cpp|local variable": t(
    "{\n    int x = 1; // yalnız bu blokta vardır\n    std::cout << x;\n}",
    "Adların birbirine karışmasını önler; blok bitince yeri geri verilir.",
    "Yerel değişkenin adresini ya da referansını döndürmek.",
  ),
  "cpp|shadowing": t(
    "int x = 1;\n{\n    int x = 2; // dıştaki x'i gizler\n    std::cout << x;\n}\nstd::cout << x; // 1",
    "Aynı adın iç blokta başka bir değişkeni göstermesidir; bilinmesi hatayı bulmayı kolaylaştırır.",
    "İçeride int yazıp dıştaki değişkeni değiştirdiğini sanmak.",
  ),
  "cpp|base case": t(
    "int f(int n) { return n <= 1 ? 1 : n * f(n - 1); }\n\nint main() { std::cout << f(4); } // 24",
    "Özyinelemenin ne zaman duracağını belirler.",
    "Hiç ulaşılmayan bir durma koşulu yazmak.",
  ),
  "cpp|address": t(
    "int a = 5;\nint* p = &a; // p, a'nın adresini tutar\nstd::cout << *p; // 5",
    "Verinin kendisini taşımadan yerini söylemeyi sağlar.",
    "Adresin her çalıştırmada aynı olacağını sanmak.",
  ),
  "cpp|null pointer": t(
    'int* p = nullptr;\nif (p == nullptr) std::cout << "yok";',
    "Pointer'ın şu an bir şeyi göstermediğini açıkça belirtir.",
    "Denetlemeden *p yazmak. Sonuç tanımsız davranıştır.",
  ),
  "cpp|dangling pointer": t(
    "int* p = new int(5);\ndelete p;\np = nullptr; // artık silinmiş yeri göstermez",
    "Silinmiş nesneyi gösteren pointer'ın adıdır; en zor bulunan bellek hatalarındandır.",
    "delete sonrasında aynı adresi okumak. Eski değer bir süre görünebilir.",
  ),
  "cpp|struct": t(
    "struct Nokta { int x; int y; };\n\nint main() {\n    Nokta n{3, 4};\n    std::cout << n.x;\n}",
    "Birbirine ait değerleri tek ad altında toplar.",
    "Tanımın sonundaki noktalı virgülü unutmak.",
    ["cpp|class", "class'ta üyeler başta gizli, struct'ta açıktır."],
  ),
  "cpp|access specifier": t(
    "class Kasa {\npublic:\n    int oku() const { return para; }\nprivate:\n    int para = 50;\n};\n\nint main() { std::cout << Kasa{}.oku(); }",
    "Dışarının neye erişebileceğini belirler; iç düzen sonradan rahatça değişir.",
    "class içinde public yazmayı unutmak. Üyeler gizli kalır.",
  ),
  "cpp|virtual function": t(
    "struct Sekil {\n    virtual int kenar() const { return 0; }\n    virtual ~Sekil() = default;\n};\nstruct Kare : Sekil {\n    int kenar() const override { return 4; }\n};\n\nint main() {\n    Kare k;\n    const Sekil& s = k;\n    std::cout << s.kenar(); // 4\n}",
    "Hangi sürümün çalışacağını nesnenin gerçek türü belirlesin diye kullanılır.",
    "Taban sınıfın yıkıcısını virtual yapmayı unutmak.",
  ),
  "cpp|capacity": t(
    "std::vector<int> v;\nv.reserve(10);\nstd::cout << v.size() << ' ' << (v.capacity() >= 10); // 0 1",
    "Yeniden yer ayırmadan kaç eleman sığacağını gösterir.",
    "capacity ile size'ı karıştırmak. reserve eleman eklemez.",
  ),
  "cpp|std::map": t(
    `std::map<std::string, int> stok;\nstok["elma"] = 3;\nstd::cout << stok["elma"];`,
    "Değerleri sıra numarasıyla değil anahtarla bulmayı sağlar.",
    "Yalnız sormak için [] kullanmak. Olmayan anahtar 0 değeriyle eklenir.",
  ),
  "cpp|std::set": t(
    "std::set<int> s{3, 1, 3};\nstd::cout << s.size(); // 2",
    "Her değeri bir kez ve sıralı tutar.",
    "Eklenen sıranın korunacağını sanmak.",
  ),
  "cpp|lambda expression": t(
    "auto kare = [](int x) { return x * x; };\nstd::cout << kare(5); // 25",
    "Kısa bir işi, kullanılacağı yerde adsız fonksiyon olarak yazmayı sağlar.",
    "Dışarıdaki değişkeni yakalama listesine yazmadan kullanmak.",
  ),
  "cpp|std::optional": t(
    "std::optional<int> yas;\nstd::cout << yas.value_or(-1); // -1",
    "Sonucun olmayabileceğini açıkça gösterir; özel bir sayı uydurmak gerekmez.",
    "Boşken *yas ile okumak. Bu tanımsız davranıştır.",
  ),
  "cpp|binary search": t(
    "std::vector<int> v{1, 3, 5, 7};\nstd::cout << std::binary_search(v.begin(), v.end(), 5); // 1",
    "Sıralı listede her adımda kalan bölümün yarısını eler.",
    "Sırasız listede kullanmak. Sonuç yanlış çıkar.",
  ),

  // Assembly 8086
  "asm8086|byte": t(
    "mov al, 255 ; bir bayta sığan en büyük işaretsiz sayı",
    "8086 belleğinde her adres bir bayttır.",
    "300'ü tek bayta yazmak.",
  ),
  "asm8086|word": t(
    "mov ax, 1234h ; AH = 12h, AL = 34h",
    "Yazmaçların ve yığının temel boyudur: 16 bit.",
    "Bellekte bir sonraki sözcük için adresi 1 artırmak. 2 artırılır.",
  ),
  "asm8086|hexadecimal": t(
    "mov ax, 0FFh ; 255",
    "Dört bit bir basamağa denk gelir; bitleri okumak kolaylaşır.",
    "Harfle başlayan sayının önüne 0 koymamak. FFh bir ad sanılır.",
  ),
  "asm8086|two's complement": t(
    "mov al, 5\nneg al ; 0FBh, yani -5",
    "Eksi sayıların aynı toplama komutuyla işlenmesini sağlar.",
    "Yalnız bitleri çevirip 1 eklemeyi unutmak.",
  ),
  "asm8086|sign extension": t(
    "mov al, -5\ncbw ; AX = 0FFFBh, yine -5",
    "Eksi sayıyı değerini bozmadan daha geniş yere taşır.",
    "Eksi sayıda AH'yi 0 yapmak. Sayı artıya döner.",
    ["asm8086|zero extension", "Sıfırla genişletme işaretsiz sayılar içindir."],
  ),
  "asm8086|mask": t(
    "mov al, 0B7h\nand al, 0Fh ; yalnız alt dört bit kalır",
    "İstenen bitleri seçip diğerlerine dokunmadan işlem yapmayı sağlar.",
    "AND ile bit açmaya çalışmak. Açmak için OR gerekir.",
  ),
  "asm8086|immediate": t(
    "mov ax, 5 ; 5 komutun içindedir",
    "Değer komutla birlikte gelir; ayrıca bellekten okunmaz.",
    "Anlık değeri hedef yapmak: mov 5, ax yazılamaz.",
    [
      "asm8086|memory operand",
      "Bellek işleneninde köşeli parantez içindeki adresten okunur.",
    ],
  ),
  "asm8086|size mismatch": t(
    "mov bl, 5\nmov al, bl ; ikisi de 8 bit",
    "Hatanın adını bilmek iletiyi okumayı kolaylaştırır: iki işlenen aynı boyda olmalıdır.",
    "mov ax, bl yazmak.",
  ),
  "asm8086|zero flag": t(
    "mov ax, 5\ncmp ax, 5 ; fark 0, ZF = 1",
    "Eşitliği ve sayacın bittiğini anlamaya yarar.",
    "ZF = 1'i “sonuç 1” diye okumak. Sonuç 0 demektir.",
  ),
  "asm8086|sign flag": t(
    "mov al, 3\nsub al, 5 ; sonuç -2, SF = 1",
    "Sonucun en üst bitini gösterir.",
    "İşaretli karşılaştırmada yalnız SF'ye bakmak. Taşma varsa OF de gerekir.",
  ),
  "asm8086|borrow": t(
    "mov al, 3\nsub al, 5 ; CF = 1: ödünç alındı",
    "Çok baytlı çıkarmada üst parçaya aktarılır.",
    "Sonraki parçada SBB yerine SUB kullanmak.",
  ),
  "asm8086|compare": t(
    "mov al, 7\ncmp al, 5 ; AL değişmez, bayraklar kurulur",
    "Karar vermeden önce iki değerin ilişkisini bayraklara yazar.",
    "CMP'nin sonucu AL'ye yazacağını sanmak.",
  ),
  "asm8086|conditional jump": t(
    "mov al, 5\ncmp al, 5\nje esit\nmov bl, 1\nesit: hlt",
    "Bayraklara göre farklı komutlardan sürmeyi sağlar.",
    "İşaretli sayılarda JB, işaretsizlerde JL kullanmak.",
  ),
  "asm8086|above / below": t(
    "mov al, 0FFh\ncmp al, 1\nja buyuk ; 255 > 1, atlar\nmov bl, 1\nbuyuk: hlt",
    "İşaretsiz sayıların sözcükleridir: JA, JB.",
    "Eksi olabilecek sayıda kullanmak.",
    ["asm8086|greater / less", "JG ve JL işaretli sayılar içindir."],
  ),
  "asm8086|zero-count guard": t(
    "mov cx, 0\njcxz son ; döngüye hiç girilmez\ntur: loop tur\nson: hlt",
    "CX = 0 iken LOOP'un 65536 tur dönmesini önler.",
    "Sayacı kullanıcıdan gelen döngüde denetimi unutmak.",
  ),
  "asm8086|physical address": t(
    "mov ax, 1234h ; segment\nmov cl, 4\nshl ax, cl ; segment x 16 (alt 16 bit)",
    "Belleğe giden gerçek adrestir: segment × 16 + ofset.",
    "Segment ile ofseti doğrudan toplamak.",
  ),
  "asm8086|effective address": t(
    "mov bx, 10\nmov si, 5\nlea ax, [bx+si+3] ; 18",
    "Köşeli parantez içindeki parçaların toplamıdır; hangi bayta gidileceğini söyler.",
    "LEA'nın bellekten okuduğunu sanmak.",
  ),
  "asm8086|base register": t(
    "mov bx, 200h\nmov al, [bx]",
    "Verinin başlangıç adresini tutar: BX ya da BP.",
    "Adres için AX, CX ya da DX kullanmak.",
  ),
  "asm8086|size specifier": t(
    "mov byte [200h], 5\nmov word [202h], 5",
    "Bellekte kaç bayt yazılacağını söyler.",
    "Sabit sayıyı belleğe yazarken byte ya da word yazmamak.",
  ),
  "asm8086|exchange": t(
    "mov ax, 1\nmov bx, 2\nxchg ax, bx",
    "İki değeri üçüncü bir yazmaç harcamadan yer değiştirir.",
    "İki bellek yerini doğrudan değiştirmeye çalışmak.",
  ),
  "asm8086|logical shift": t(
    "mov al, 3\nshl al, 1 ; 6",
    "İşaretsiz sayıyı 2 ile çarpmanın ve bölmenin hızlı yoludur.",
    "Eksi sayıyı SHR ile bölmek.",
    ["asm8086|arithmetic shift", "SAR işaret bitini korur."],
  ),
  "asm8086|rotate": t(
    "mov al, 81h\nrol al, 1 ; 03h",
    "Çıkan bit öbür uçtan girer; hiçbir bit kaybolmaz.",
    "Kaydırma ile karıştırmak. Kaydırmada boşalan yere 0 gelir.",
  ),
  "asm8086|add with carry": t(
    "mov ax, 0FFFFh\nmov dx, 0\nadd ax, 1\nadc dx, 0 ; DX = 1",
    "16 bitten büyük sayıları parça parça toplamayı sağlar.",
    "Üst parçada ADD kullanıp eldeyi kaybetmek.",
  ),
  "asm8086|divide error": t(
    "mov ax, 100\nmov dx, 0 ; unutulursa bölüm sığmayabilir\nmov bx, 7\ndiv bx",
    "Sıfıra bölmede ve bölüm yazmaca sığmadığında oluşur.",
    "16 bitlik DIV'den önce DX'i sıfırlamamak.",
  ),
  "asm8086|return address": t(
    "call yordam\nhlt\nyordam: ret ; HLT'nin adresine döner",
    "Yordam bitince nereden sürüleceğini söyler; CALL yığına koyar.",
    "Yordamda PUSH edip POP etmeden RET yazmak.",
  ),
  "asm8086|register preservation": t(
    "mov cx, 5\npush cx\nmov cx, 1\npop cx ; yine 5",
    "Yordamın çağıranın değerlerini bozmasını önler.",
    "POP sırasını ters yazmamak. Son konan ilk alınır.",
  ),
  "asm8086|direction flag": t(
    "cld ; SI ve DI artar\nmov si, 200h\nlodsb ; SI = 201h",
    "Dizi komutlarının hangi yöne ilerleyeceğini belirler.",
    "STD'den sonra CLD yazmayı unutmak.",
  ),
  "asm8086|repeat prefix": t(
    "cld\nmov cx, 3\nmov di, 200h\nmov al, 0\nrep stosb ; üç bayt 0 olur",
    "Dizi komutunu CX kez yineler; ayrıca döngü yazılmaz.",
    "REP'i MOV ya da ADD'in önüne koymak.",
  ),
  "asm8086|i/o port": t(
    "mov dx, 300h\nmov al, 5\nout dx, al",
    "Klavye denetleyicisi ve zamanlayıcı gibi aygıtlarla konuşmanın yoludur.",
    "255'ten büyük port numarasını komuta doğrudan yazmak.",
  ),

  // SQL ve T-SQL
  "tsql|data type": t(
    "DECLARE @fiyat decimal(8,2) = 12.50;",
    "Hangi değerlerin sığacağını ve hangi işlemlerin yapılacağını belirler.",
    "Para için float seçmek. Küçük yuvarlama farkları oluşur.",
  ),
  "tsql|composite key": t(
    "CREATE TABLE Kayit (\n  OgrenciNo int,\n  DersId int,\n  PRIMARY KEY (OgrenciNo, DersId)\n);",
    "Tek sütunun yetmediği yerde iki sütunun birlikte benzersiz olmasını sağlar.",
    "Her sütunun tek başına da benzersiz olduğunu sanmak.",
  ),
  "tsql|one-to-many": t(
    "SELECT KategoriId, COUNT(*)\nFROM Urun\nGROUP BY KategoriId;",
    "Bir kategoride çok ürün bulunması gibi en yaygın ilişkidir; yabancı anahtar “çok” tarafta durur.",
    "Yabancı anahtarı “bir” tarafa koymak.",
  ),
  "tsql|alias": t(
    "SELECT u.Ad AS Urun\nFROM Urun AS u;",
    "Uzun adları kısaltır, sonuç başlığını okunur yapar.",
    "SELECT'te verilen adı aynı sorgunun WHERE'inde kullanmak. WHERE daha önce çalışır.",
  ),
  "tsql|distinct": t(
    "SELECT DISTINCT Sehir\nFROM Musteri;",
    "Yinelenen satırları teke indirir.",
    "Yalnız ilk sütuna uygulandığını sanmak. Bütün sütunlara birlikte bakar.",
  ),
  "tsql|in": t(
    "SELECT Ad\nFROM Urun\nWHERE KategoriId IN (1, 3);",
    "Birkaç değerden birine eşitliği kısaca yazar.",
    "Listede NULL varken NOT IN kullanmak. Hiç satır dönmez.",
  ),
  "tsql|between": t(
    "SELECT Ad\nFROM Urun\nWHERE Fiyat BETWEEN 10 AND 30;",
    "Aralığı iki sınırıyla birlikte yazar; sınırlar da dahildir.",
    "Büyük sayıyı önce yazmak. Sorgu boş döner.",
  ),
  "tsql|wildcard": t(
    "SELECT AdSoyad\nFROM Musteri\nWHERE AdSoyad LIKE N'A%';",
    "LIKE içinde bilinmeyen bölümün yerini tutar: % çok, _ tek karakter.",
    "= ile kullanmak. Orada % sıradan bir karakterdir.",
  ),
  "tsql|is null": t(
    "SELECT AdSoyad\nFROM Musteri\nWHERE Sehir IS NULL;",
    "Değeri girilmemiş satırları bulmanın yoludur.",
    "= NULL yazmak. Sonuç hep bilinmiyor olur.",
  ),
  "tsql|order by": t(
    "SELECT Ad, Fiyat\nFROM Urun\nORDER BY Fiyat DESC;",
    "Sonucun sırasını garanti eden tek yazımdır.",
    "Yazmayınca satırların ekleniş sırasıyla geleceğini sanmak.",
  ),
  "tsql|top": t(
    "SELECT TOP (3) Ad\nFROM Urun\nORDER BY Fiyat DESC;",
    "Sonucun yalnız ilk satırlarını alır.",
    "ORDER BY olmadan kullanmak. Hangi satırların geleceği belli olmaz.",
  ),
  "tsql|modulo": t(
    "SELECT 17 % 5; -- 2",
    "Bölünebilirliği sınar ve satırları sırayla gruplara dağıtır.",
    "Negatif sayıda sonucun hep artı olacağını sanmak.",
  ),
  "tsql|date difference": t(
    "SELECT DATEDIFF(day, '2026-12-01', '2026-12-05'); -- 4",
    "İki tarih arasında kaç sınır geçildiğini sayar.",
    "year farkını yaş sanmak. 31 Aralık'tan 1 Ocak'a fark 1 yıldır.",
  ),
  "tsql|coalesce": t(
    "SELECT COALESCE(Sehir, N'girilmemiş')\nFROM Musteri;",
    "Boş değerin yerine okunur bir değer koyar.",
    "Ortalamadan önce NULL'u 0 yapmak. Ortalama düşer.",
  ),
  "tsql|case expression": t(
    "SELECT Ad,\n  CASE WHEN Stok = 0 THEN N'Yok' ELSE N'Var' END AS Durum\nFROM Urun;",
    "Satıra göre farklı değer üretir.",
    "CASE sütun WHEN NULL yazmak. NULL eşitlikle bulunmaz.",
  ),
  "tsql|aggregate function": t(
    "SELECT COUNT(*), MAX(Fiyat)\nFROM Urun;",
    "Birçok satırdan tek değer üretir.",
    "WHERE içinde kullanmak. Grup koşulu HAVING'e yazılır.",
  ),
  "tsql|left outer join": t(
    "SELECT m.AdSoyad, s.SiparisId\nFROM Musteri AS m\nLEFT JOIN Siparis AS s ON s.MusteriId = m.MusteriId;",
    "Eşi olmayan kayıtları da göstermek için kullanılır.",
    "Sağ tablonun koşulunu WHERE'e yazmak. Eşi olmayanlar elenir.",
  ),
  "tsql|self join": t(
    "SELECT c.AdSoyad, y.AdSoyad AS Yonetici\nFROM Calisan AS c\nJOIN Calisan AS y ON y.CalisanId = c.YoneticiId;",
    "Aynı tablodaki kayıtların birbiriyle ilişkisini okur.",
    "İki takma ad vermeyi unutmak.",
  ),
  "tsql|junction table": t(
    "SELECT OgrenciNo, DersId\nFROM DersKaydi;",
    "Çoka çok ilişkiyi iki bire çok ilişkiye böler.",
    "Ders numaralarını tek sütunda virgülle tutmak.",
  ),
  "tsql|row multiplication": t(
    "SELECT COUNT(DISTINCT s.SiparisId)\nFROM Siparis AS s\nJOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId;",
    "Birleştirmede bir satırın her eşi için yinelenmesidir; toplamların neden şiştiğini açıklar.",
    "Sorunu nedenini anlamadan DISTINCT ile gizlemek.",
  ),
  "tsql|correlated subquery": t(
    "SELECT u.Ad\nFROM Urun AS u\nWHERE u.Fiyat > (SELECT AVG(x.Fiyat) FROM Urun AS x\n                 WHERE x.KategoriId = u.KategoriId);",
    "Alt sorgu dıştaki satıra göre farklı sonuç verir.",
    "İç ve dış tabloya aynı takma adı vermek.",
  ),
  "tsql|exists": t(
    "SELECT m.AdSoyad\nFROM Musteri AS m\nWHERE EXISTS (SELECT 1 FROM Siparis AS s\n              WHERE s.MusteriId = m.MusteriId);",
    "Eşleşen satır var mı diye sorar; satırları çoğaltmaz.",
    "Alt sorguda dış tabloyla bağı yazmamak. Koşul herkes için doğru olur.",
  ),
  "tsql|window function": t(
    "SELECT Ad, RANK() OVER (ORDER BY Fiyat DESC) AS Sira\nFROM Urun;",
    "Satırları birleştirmeden her satıra sıra ya da toplam ekler.",
    "Sonucu aynı sorgunun WHERE'inde kullanmak. Önce CTE yazılır.",
    [
      "tsql|aggregate function",
      "Toplama fonksiyonu GROUP BY ile satırları tek satıra indirir.",
    ],
  ),
  "tsql|running total": t(
    "SELECT HareketId,\n  SUM(Miktar) OVER (ORDER BY HareketId) AS Kalan\nFROM StokHareketi\nWHERE UrunId = 1;",
    "Bakiye ve stok gibi birikerek ilerleyen değerleri hesaplar.",
    "OVER içinde ORDER BY yazmamak. Her satıra genel toplam gelir.",
  ),
  "tsql|insert": t(
    "INSERT INTO Kategori (KategoriId, Ad)\nVALUES (5, N'Bahçe');",
    "Tabloya yeni satır ekler.",
    "Değerleri sütunlardan farklı sırada yazmak.",
  ),
  "tsql|update": t(
    "UPDATE Urun\nSET Stok = Stok + 10\nWHERE UrunId = 2;",
    "Var olan satırların değerini değiştirir.",
    "WHERE'i unutmak. Bütün satırlar değişir.",
  ),
  "tsql|rollback": t(
    "BEGIN TRANSACTION;\nDELETE FROM Izin;\nROLLBACK;",
    "İşlem onaylanmadan önce yapılan değişiklikleri geri alır.",
    "COMMIT'ten sonra işe yarayacağını sanmak.",
  ),
  "tsql|dirty read": t(
    "SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;\nSELECT Stok FROM Urun WHERE UrunId = 1;",
    "Başka bir işlemin henüz onaylamadığı değerin okunmasıdır; geri alınırsa okunan değer hiç var olmamış olur.",
    "NOLOCK'u zararsız bir hızlandırma sanmak.",
  ),
  "tsql|sargable predicate": t(
    "SELECT SiparisId\nFROM Siparis\nWHERE Tarih >= '2026-12-01' AND Tarih < '2027-01-01';",
    "Sütun çıplak bırakılınca dizin kullanılabilir.",
    "WHERE YEAR(Tarih) = 2026 yazmak. Her satır için fonksiyon çalışır.",
  ),
};
