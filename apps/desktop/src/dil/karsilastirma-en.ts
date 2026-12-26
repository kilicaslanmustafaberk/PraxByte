/**
 * Dil karşılaştırmalarının İngilizcesi (0.9.5). Kod ve programın yazdığı sonuç çevrilmez. Yalnız dil denemesinde
 * yüklenir; bir insan henüz gözden geçirmedi.
 */
export const KARSILASTIRMA_EN: Record<string, string> = {
  Değişkenler: "Variables",
  "Bir değeri saklayıp sonra kullanmak ve değiştirmek.":
    "To store a value, then use and change it later.",
  "C++ ve T-SQL'de değişkenin adı ve türü vardır. Assembly'de yazmaç kullanırsın; değerin ne anlama geldiğini sen bilirsin.":
    "In C++ and T-SQL a variable has a name and a type. In Assembly you use a register; you know what the value means.",
  "AX'i bir değişken adı sanmak. AX işlemcide tek bir yerdir; başka bir işte kullanınca eski değeri gider.":
    "Taking AX for a variable name. AX is one single place in the processor; using it for another job destroys the old value.",
  "Değer yazmaçta ya da bellekte durur.":
    "The value is in a register or in memory.",
  "Türü ve adıyla tanımlanır.": "Defined with its type and name.",
  "Adı @ ile başlar ve yalnız birlikte gönderilen komutlar boyunca yaşar.":
    "Its name starts with @, and it lives only during the commands sent together.",
  "let ile ad verilir; tür yazılmaz ve değer sonradan başka türden olabilir.":
    "let gives a name; no type is written, and the value can later be of another type.",
  "Veri türleri ve sınırlar": "Data types and limits",
  "Bir değer için ne kadar yer ayrılacağını ve hangi değerlerin sığacağını belirlemek.":
    "To decide how much room a value gets and which values fit.",
  "C++'ta her taşmanın başa döneceğini sanmak. Bu yalnız işaretsiz türlerde kesindir; int taşması tanımsız davranıştır.":
    "Thinking that every overflow in C++ starts again from zero. This is certain only for unsigned types; int overflow is undefined behaviour.",
  "Tür yoktur; yalnız 8 ya da 16 bitlik boyut vardır.":
    "There are no types, only the sizes 8 and 16 bits.",
  "unsigned char yaygın sistemlerde 0–255 arasını tutar.":
    "On common systems unsigned char holds 0–255.",
  "tinyint 0–255 arasını tutar; dışına çıkan değer yazılamaz.":
    "tinyint holds 0–255; a value outside this range cannot be written.",
  "Tür değişkene değil değere aittir. Tam ve ondalıklı sayılar aynı number türündedir.":
    "The type belongs to the value and not to the variable. Whole and decimal numbers have the same type, number.",
  Sabitler: "Constants",
  "Değişmemesi gereken bir değere ad vermek.":
    "To give a name to a value that must not change.",
  "Assembly ve C++'ta sabite ad verebilirsin. T-SQL'de adlandırılmış sabit yoktur.":
    "In Assembly and C++ you can name a constant. T-SQL has no named constants.",
  "DECLARE ile tanımlanan T-SQL değişkenini sabit sanmak. SET ile her an değiştirilebilir.":
    "Taking a T-SQL variable defined with DECLARE for a constant. SET can change it at any time.",
  "EQU derleyiciye verilen bir addır; bellekte yer kaplamaz ve komuta sayı olarak yazılır.":
    "EQU is a name for the assembler; it takes no room in memory and is written into the instruction as a number.",
  "constexpr değer derlenirken bellidir, sonradan değişmez.":
    "A constexpr value is known when compiling and does not change later.",
  "Karşılığı yoktur. Değer doğrudan yazılır ya da bir ayar tablosunda tutulur.":
    "There is no equivalent. The value is written directly or kept in a settings table.",
  "const ada yeniden değer verilmesini engeller; nesnenin içi yine değişebilir.":
    "const prevents the name from getting a new value; the inside of an object can still change.",
  "Eksi sayıların tutulması": "How negative numbers are stored",
  "Eksi sayıları bitlerle göstermek.": "To show negative numbers with bits.",
  "Bellekte ayrı bir eksi işareti aramak. −1'in bütün bitleri 1'dir; işaret yalnız yorumda ortaya çıkar.":
    "Looking for a separate minus sign in memory. All bits of −1 are 1; the sign appears only when they are read.",
  "Aynı bitler hem −1 hem 255 olarak okunabilir.":
    "The same bits can be read as −1 and as 255.",
  "Türü değiştirince aynı bitler 255 olarak okunur.":
    "If you change the type, the same bits are read as 255.",
  "binary türü değerin baytlarını gösterir.":
    "The type binary shows the bytes of the value.",
  "number her zaman 64 bit ondalıklı sayıdır. Tam sayılar 2 üzeri 53'e kadar kesin tutulur, sonrası için BigInt gerekir.":
    "number is always a 64-bit floating-point number. Whole numbers are exact up to 2 to the power of 53; beyond that you need BigInt.",
  Karşılaştırma: "Comparison",
  "İki değerin eşit, büyük ya da küçük olduğunu bulmak.":
    "To find out whether two values are equal, or which one is larger.",
  "Assembly'de sonuç bayraklarda, C++'ta bool değerindedir. SQL'de üçüncü bir sonuç daha vardır: bilinmiyor.":
    "In Assembly the result is in the flags, in C++ it is a bool value. SQL has a third result: unknown.",
  "SQL'de NULL = NULL karşılaştırmasının doğru çıkacağını sanmak. Sonuç bilinmiyordur; IS NULL kullanılır.":
    "Expecting NULL = NULL to be true in SQL. The result is unknown; IS NULL is used.",
  "CMP sonucu yazmaz, yalnız bayrakları değiştirir.":
    "CMP does not write the result; it only changes the flags.",
  "== bir bool verir; ekrana 1 ya da 0 olarak yazılır.":
    "== gives a bool; it is written to the screen as 1 or 0.",
  "Eşitlik tek = ile yazılır. Karşılaştırma doğrudan seçilemez, CASE içinde kullanılır.":
    "Equality is written with a single =. A comparison cannot be selected directly; it is used inside CASE.",
  "=== türü de karşılaştırır. == önce türleri birbirine çevirir ve şaşırtabilir.":
    "=== compares the type too. == first converts the types and can surprise you.",
  "Koşullu işlemler": "Conditional operations",
  "Bir işi yalnız koşul sağlanınca yapmak.":
    "To do something only if a condition is met.",
  "Assembly'de koşul sağlanmayınca komutların üstünden atlarsın. C++'ta blok, SQL'de çoğunlukla her satır için değer seçilir.":
    "In Assembly you jump over the instructions when the condition is not met. In C++ you use a block, and in SQL you mostly choose a value for each row.",
  "CASE'i C++'taki if gibi komut çalıştıran bir yapı sanmak. CASE bir ifadedir; yalnız değer üretir.":
    "Taking CASE for a structure that runs commands like if in C++. CASE is an expression; it only gives a value.",
  "Koşulun tersi yazılır: 5'ten büyük değilse atla.":
    "The opposite condition is written: if not greater than 5, skip.",
  "Koşul doğruysa blok çalışır.": "If the condition is true, the block runs.",
  "CASE, sorgudaki her satır için ayrı değerlendirilir.":
    "CASE is evaluated separately for every row of the query.",
  "Yazım C++ ile aynıdır; koşulda sayı ve metin de doğru ya da yanlış sayılır.":
    "The spelling is the same as in C++; numbers and texts count as true or false in a condition too.",
  "Döngüler ve toplama": "Loops and adding up",
  "1'den 5'e kadar olan sayıları toplamak.":
    "To add up the numbers from 1 to 5.",
  "Assembly ve C++'ta adımları sen yazarsın. SQL'de ne istediğini söylersin; satırların nasıl gezileceğini SQL Server seçer.":
    "In Assembly and C++ you write the steps. In SQL you say what you want; SQL Server chooses how to go through the rows.",
  "SQL'de her iş için WHILE yazmak. T-SQL'de WHILE vardır, ama satır toplamak için SUM daha kısa ve genellikle daha hızlıdır.":
    "Writing WHILE for every job in SQL. T-SQL has WHILE, but for adding up rows SUM is shorter and usually faster.",
  "LOOP, CX'i bir azaltır ve sıfır değilse başa döner.":
    "LOOP lowers CX by one and goes back to the start if it is not zero.",
  "Sayaç, koşul ve artış aynı satırdadır.":
    "The counter, the condition and the step are on one line.",
  "Döngü yazılmaz; bütün satırlar tek komutta toplanır.":
    "No loop is written; one command adds up all rows.",
  "Sayaçlı for C++ ile aynıdır. Diziyi gezmek için for...of vardır.":
    "A for loop with a counter is the same as in C++. To go through an array there is for...of.",
  "Fonksiyonlar ve yordamlar": "Functions and procedures",
  "Bir işe ad verip farklı değerlerle yeniden kullanmak.":
    "To name a job and use it again with different values.",
  "C++ ve T-SQL'de parametre ve dönüş türü bildirilir. Assembly'de hangi yazmacın ne taşıyacağını sen kararlaştırırsın.":
    "C++ and T-SQL declare the parameters and the return type. In Assembly you decide which register carries what.",
  "T-SQL fonksiyonunu saklı yordamla aynı sanmak. Fonksiyon sorgunun içinde kullanılır; saklı yordam EXEC ile çalıştırılır.":
    "Taking a T-SQL function for a stored procedure. A function is used inside a query; a stored procedure is run with EXEC.",
  "CALL dönüş adresini yığına koyar, RET oraya döner.":
    "CALL puts the return address on the stack, RET goes back there.",
  "Parametreler ve dönüş türü derlenirken denetlenir.":
    "The parameters and the return type are checked when compiling.",
  "Fonksiyon veritabanına kaydedilir. GO, komut grubunu ayırır.":
    "The function is saved in the database. GO separates batches of commands.",
  "Parametre ve dönüş türü yazılmaz. Fonksiyon bir değerdir; değişkende saklanabilir.":
    "No parameter types and no return type are written. A function is a value; it can be stored in a variable.",
  "Değer aktarma": "Passing values",
  "Çağrılan koda değer vermek ve değişikliği geri almak.":
    "To give a value to the called code and get the change back.",
  "C++ ve T-SQL varsayılan olarak kopya verir; değişikliği geri almak için bunu açıkça yazarsın. Yazmaç ise ortaktır, değişiklik hemen görünür.":
    "C++ and T-SQL pass a copy by default; to get the change back you write this explicitly. A register is shared, so the change is visible at once.",
  "C++ referansı ile OUTPUT'u aynı sanmak. Referans aynı nesneye bağlanır; OUTPUT değeri yordam bitince geri kopyalar.":
    "Taking a C++ reference and OUTPUT for the same thing. A reference is bound to the same object; OUTPUT copies the value back when the procedure ends.",
  "Yordam AX'i değiştirir, çağıran da yeni değeri görür.":
    "The procedure changes AX, and the caller sees the new value too.",
  "& olmasaydı kopya artar, x 5 kalırdı.":
    "Without & the copy would increase and x would stay 5.",
  "OUTPUT hem tanımda hem çağrıda yazılır.":
    "OUTPUT is written both in the definition and in the call.",
  "Sayı ve metin kopyalanır. Nesne ve dizide başvurunun kopyası gider; içindeki değişiklik dışarıdan görülür.":
    "Numbers and texts are copied. For an object or an array the reference is copied; a change inside is visible from outside.",
  "Bellek yönetimi": "Memory management",
  "Verinin duracağı yeri ayırmak ve işi bitince bırakmak.":
    "To reserve the place for the data and give it back when it is no longer needed.",
  "Assembly'de adresleri sen düzenlersin. C++'ta nesnenin ömrü biter ve yeri bırakılır. SQL'de bu iş sana bırakılmaz.":
    "In Assembly you arrange the addresses yourself. In C++ the lifetime of an object ends and its place is given back. In SQL this is not your job.",
  "SQL'de DELETE'i C++'taki delete ile eşleştirmek. SQL'deki DELETE belleği değil, tablodaki satırları siler.":
    "Matching DELETE in SQL with delete in C++. DELETE in SQL deletes rows of a table and not memory.",
  "sayi etiketi bellekte iki baytlık bir yeri gösterir.":
    "The label sayi marks a place of two bytes in memory.",
  "vector yerini kendisi ayırır ve blok bitince bırakır.":
    "vector reserves its own place and gives it back when the block ends.",
  "Karşılığı yoktur. Hangi sayfaların bellekte tutulacağına SQL Server karar verir.":
    "There is no equivalent. SQL Server decides which pages stay in memory.",
  "Bellek elle geri verilmez. Hiçbir yerden ulaşılamayan nesneyi çöp toplayıcı temizler; ne zaman yapacağı belli değildir.":
    "Memory is not given back by hand. The garbage collector clears an object that can no longer be reached; when it does this is not fixed.",
  "Tamsayı bölmesi": "Integer division",
  "17'yi 5'e bölüp bölümü ve kalanı bulmak.":
    "To divide 17 by 5 and find the quotient and the remainder.",
  "Sıfıra bölmenin her yerde aynı hatayı vereceğini sanmak. 8086 kesme üretir, SQL Server varsayılan ayarlarda hata verir, C++'ta davranış tanımsızdır.":
    "Thinking that division by zero gives the same error everywhere. The 8086 raises an interrupt, SQL Server gives an error with its default settings, and in C++ the behaviour is undefined.",
  "8 bitlik DIV, AX'i böler: bölüm AL'ye, kalan AH'ye gider.":
    "The 8-bit DIV divides AX: the quotient goes to AL, the remainder to AH.",
  "İki tamsayıda / bölümü, % kalanı verir.":
    "With two integers / gives the quotient and % the remainder.",
  "int değerlerde aynıdır. Kesir için 17 / 5.0 yazılır.":
    "It is the same for int values. For a fraction write 17 / 5.0.",
  "Bölme her zaman ondalıklı sonuç verir. Tam bölüm için Math.trunc kullanılır.":
    "Division always gives a decimal result. For a whole quotient use Math.trunc.",
  "Metin karşılaştırma": "Comparing texts",
  "kod ile KOD metinlerinin aynı olup olmadığını bulmak.":
    "To find out whether the texts kod and KOD are the same.",
  "Assembly ve C++ harflerin kodlarını karşılaştırır. SQL Server, karşılaştırma düzenine (collation) bakar.":
    "Assembly and C++ compare the codes of the letters. SQL Server looks at the collation.",
  "SQL'deki sonucu her sunucuda aynı sanmak. Büyük-küçük harfi ayıran bir düzende bu iki metin farklıdır.":
    "Thinking that the SQL result is the same on every server. With a collation that separates capital and small letters, these two texts differ.",
  "CMPSB baytları sırayla karşılaştırır, ilk farkta durur.":
    "CMPSB compares the bytes in order and stops at the first difference.",
  "std::string için == bütün karakterlere bakar.":
    "For std::string, == looks at all characters.",
  "CI, büyük-küçük harfin ayrılmadığı düzendir.":
    "CI is a collation that does not separate capital and small letters.",
  "=== metinleri içerikleriyle karşılaştırır; büyük ve küçük harf ayrıdır. Türkçe sıralama için localeCompare gerekir.":
    "=== compares the content of texts; capital and small letters differ. For Turkish sorting you need localeCompare.",
  "Birden çok veriyi saklama": "Storing several values",
  "10 ve 20 değerlerini saklayıp yeniden okumak.":
    "To store the values 10 and 20 and read them again.",
  "Dizi ve vector program kapanınca kaybolur. Tablodaki satırlar, işlem onaylandıktan sonra diskte kalır.":
    "An array and a vector are lost when the program closes. The rows of a table stay on the disk after the transaction is committed.",
  "Tabloyu dizi gibi düşünmek. Tabloda “ikinci satır” yoktur; satır, anahtarıyla bulunur ve sıra ORDER BY ile istenir.":
    "Thinking of a table as an array. A table has no “second row”; a row is found by its key, and an order is requested with ORDER BY.",
  "İki baytlık değerler art arda durur; ikincisi 2 bayt ilerdedir.":
    "Values of two bytes follow each other; the second one is 2 bytes further on.",
  "Elemana sıra numarasıyla ulaşılır; ilk numara 0'dır.":
    "An element is reached by its index; the first index is 0.",
  "Satır, içindeki bir değerle aranır.":
    "A row is searched for by a value in it.",
  "Değişkenler sayfa kapanınca gider. localStorage metin olarak saklar.":
    "Variables are gone when the page is closed. localStorage stores texts.",
  "Bir işin başarısız olduğunu fark edip uygun yolu seçmek.":
    "To notice that something failed and choose the right way.",
  "Assembly'de bayrağa kendin bakarsın. C++ ve T-SQL'de hata, onu yakalayan bloğa kendiliğinden gider.":
    "In Assembly you look at the flag yourself. In C++ and T-SQL the error goes by itself to the block that catches it.",
  "try yazınca her hatanın yakalanacağını sanmak. C++'ta tamsayıyı sıfıra bölmek istisna değil, tanımsız davranıştır.":
    "Thinking that try catches every error. In C++ dividing an integer by zero is undefined behaviour and not an exception.",
  "Toplam 8 bite sığmazsa CF 1 olur; JC bunu yakalar.":
    "If the sum does not fit into 8 bits, CF becomes 1; JC catches this.",
  "stoi, sayı olmayan metinde istisna fırlatır.":
    "stoi throws an exception for a text that is not a number.",
  "Hata olunca CATCH bloğuna geçilir.":
    "When there is an error, the CATCH block runs.",
  "throw ile fırlatılır, tek catch bütün türleri yakalar. finally her durumda çalışır.":
    "throw raises the error, and a single catch catches all types. finally runs in every case.",
  "Mantıksal işlemler": "Logical operations",
  "Koşulları ya da bitleri VE ile birleştirmek.":
    "To join conditions or bits with AND.",
  "Assembly'deki AND bitler üzerinde çalışır. C++ ve T-SQL'de koşulları birleştiren işleç ile bit işleci ayrıdır.":
    "AND in Assembly works on bits. C++ and T-SQL have separate operators for joining conditions and for bits.",
  "C++'ta && yerine & yazmak. & bitleri birleştirir ve sağ tarafı da her zaman hesaplar.":
    "Writing & for && in C++. & joins bits and always evaluates the right side too.",
  "1100 ile 1010'un ortak biti 1000'dir.":
    "The common bit of 1100 and 1010 is 1000.",
  "&& koşulları, & bitleri birleştirir.": "&& joins conditions, & joins bits.",
  "Koşullar AND, bitler & ile birleştirilir.":
    "Conditions are joined with AND, bits with &.",
  "&& ve || true ya da false değil, işlenenlerden birini döndürür. Bit işlemleri & ve | ile yapılır.":
    "&& and || return one of the operands and not true or false. Bits are joined with & and |.",
  "En büyük değeri bulma": "Finding the largest value",
  "Bir listedeki en büyük sayıyı bulmak.":
    "To find the largest number in a list.",
  "Assembly ve C++'ta listeyi gezip o ana kadarki en büyüğü saklarsın. SQL'de yalnız ne istediğini yazarsın; nasıl gezileceğine sunucu karar verir.":
    "In Assembly and C++ you go through the list and keep the largest so far. In SQL you only write what you want; the server decides how to go through the rows.",
  "Başlangıç değerine 0 yazmak. Bütün sayılar eksiyse sonuç yanlış olur; ilk elemanla başla.":
    "Writing 0 as the starting value. If all numbers are negative, the result is wrong; start with the first element.",
  "İlk bayt AL'ye alınır, sonrakiler onunla karşılaştırılır.":
    "The first byte goes into AL, and the following ones are compared with it.",
  "Aynı gezinti for ile yazılır.": "The same walk is written with for.",
  "MAX, NULL değerleri atlar.": "MAX skips NULL values.",
  "Hazır Math.max ayrı değerler ister; dizi üç noktayla açılır.":
    "The built-in Math.max wants separate values; three dots spread the array.",
  "Koşula uyanları sayma": "Counting the matches",
  "Listede kaç değerin bir koşula uyduğunu bulmak.":
    "To find how many values in a list meet a condition.",
  "Assembly ve C++'ta sayaç yalnız koşul doğruyken artar. SQL'de WHERE uymayan satırları eler, COUNT kalanları sayar.":
    "In Assembly and C++ the counter goes up only when the condition is true. In SQL WHERE drops the rows that do not match and COUNT counts the rest.",
  "SQL'de COUNT(x > 5) yazılabileceğini sanmak. T-SQL bunu kabul etmez; koşul WHERE'e ya da CASE'e yazılır.":
    "Thinking that you can write COUNT(x > 5) in SQL. T-SQL does not accept this; the condition goes into WHERE or CASE.",
  "BL sayaçtır; koşul tutmazsa INC atlanır.":
    "BL is the counter; if the condition does not hold, INC is skipped.",
  "std::count_if aynı işi hazır yapar.":
    "std::count_if does the same job ready-made.",
  "WHERE önce, COUNT sonra çalışır.": "WHERE runs first, COUNT afterwards.",
  "Uyanlar filter ile seçilir, uzunluğu alınır.":
    "filter chooses the matches, and their length is taken.",
  "İki değeri yer değiştirme": "Swapping two values",
  "İki değeri kaybetmeden birbirinin yerine koymak.":
    "To put two values in each other's place without losing one.",
  "Assembly'de tek komut, C++'ta hazır fonksiyon vardır. SQL'de UPDATE'in sağ tarafı hep satırın eski değerini okur; geçici değişken gerekmez.":
    "Assembly has one instruction for this and C++ a ready function. In SQL the right side of UPDATE always reads the old value of the row; no temporary variable is needed.",
  "Sırayla a = b; b = a; yazmak. İlk satır a'nın eski değerini siler ve ikisi de aynı olur.":
    "Writing a = b; b = a; one after the other. The first line destroys the old value of a, and both become the same.",
  "XCHG iki yazmacı tek adımda değiştirir.":
    "XCHG swaps two registers in one step.",
  "std::swap geçici değişkeni kendisi kullanır.":
    "std::swap uses the temporary variable itself.",
  "Sütunlar aynı UPDATE içinde yer değiştirir.":
    "The columns are swapped in the same UPDATE.",
  "Parçalama ile ara değişken gerekmez.":
    "With destructuring no extra variable is needed.",
  "Tek mi, çift mi?": "Odd or even?",
  "Bir sayının ikiye bölünüp bölünmediğini anlamak.":
    "To find out whether a number can be divided by two.",
  "Assembly'de en alt bite bakmak yeterlidir. C++ ve T-SQL'de % kalanı verir.":
    "In Assembly it is enough to look at the lowest bit. In C++ and T-SQL % gives the remainder.",
  "x % 2 == 1 ile tek sayı aramak. −3 % 2, C++'ta da T-SQL'de de −1'dir; x % 2 != 0 yaz.":
    "Looking for odd numbers with x % 2 == 1. −3 % 2 is −1 in both C++ and T-SQL; write x % 2 != 0.",
  "AND yalnız bit 0'ı bırakır; 1 ise sayı tektir.":
    "AND leaves only bit 0; if it is 1, the number is odd.",
  "Kalan 0 değilse sayı tektir.":
    "If the remainder is not 0, the number is odd.",
  "<> işareti “eşit değil” demektir.": "The sign <> means “not equal”.",
  "% kalanı verir; eksi sayıda kalan da eksi olur.":
    "% gives the remainder; for a negative number the remainder is negative too.",
  "Çok seçenekli karar": "A decision with many options",
  "Bir değere göre birkaç yoldan birini seçmek.":
    "To choose one of several ways according to a value.",
  "Assembly'de her seçenek için karşılaştırma ve atlama yazılır. C++'ta switch, T-SQL'de CASE vardır; CASE bir ifadedir, değer üretir.":
    "In Assembly a comparison and a jump are written for every option. C++ has switch, T-SQL has CASE; CASE is an expression and gives a value.",
  "CASE'in switch gibi alttaki kola düşeceğini sanmak. CASE ilk uyan kolda biter; break yoktur.":
    "Thinking that CASE falls into the branch below like switch. CASE ends at the first matching branch; there is no break.",
  "Eşleşen seçenek kendi satırına atlar.":
    "The matching option jumps to its own line.",
  "break yazılmazsa sonraki case de çalışır.":
    "If break is not written, the next case runs too.",
  "ELSE yazılmazsa uymayan değer NULL olur.":
    "If ELSE is not written, a value without a match gives NULL.",
  "switch metinle de çalışır ve === ile karşılaştırır. break unutulursa sonraki duruma geçilir.":
    "switch works with texts too and compares with ===. If break is forgotten, the next case follows.",
  "Aramayı erken bitirme": "Ending a search early",
  "Aranan bulununca kalan elemanlara bakmamak.":
    "To skip the remaining elements once the wanted one is found.",
  "Assembly ve C++'ta döngüden sen çıkarsın. SQL'de EXISTS yalnız “var mı?” diye sorar; sunucu ilk eşleşmede durabilir.":
    "In Assembly and C++ you leave the loop yourself. In SQL EXISTS only asks “is there one?”; the server can stop at the first match.",
  "Yalnız varlığı öğrenmek için COUNT(*) > 0 yazmak. Bütün eşleşmeleri saymak gereksizdir.":
    "Writing COUNT(*) > 0 only to find out whether something exists. Counting all matches is unnecessary.",
  "REPNE SCASB eşitlik bulununca durur; kalan tur CX'tedir.":
    "REPNE SCASB stops when it finds an equal value; the rounds left are in CX.",
  "break döngüyü o anda bitirir.": "break ends the loop at once.",
  "Alt sorguda ne seçildiğinin önemi yoktur; satır olması yeter.":
    "What is selected in the subquery does not matter; a row is enough.",
  "find ilk uyanı bulunca durur; döngüde break aynı işi yapar.":
    "find stops at the first match; in a loop break does the same.",
  "Metnin uzunluğu": "Length of a text",
  "Bir metinde kaç karakter olduğunu bulmak.":
    "To find how many characters a text has.",
  "Assembly'de sonu işaretleyen baytı sen ararsın. C++ metni uzunluğunu bilir. T-SQL'de LEN sondaki boşlukları saymaz.":
    "In Assembly you look for the byte that marks the end. C++ knows the length of the text. LEN in T-SQL does not count spaces at the end.",
  "size() sonucunu harf sayısı sanmak. UTF-8'de ş ve ğ ikişer bayttır; size() baytları sayar.":
    "Taking the result of size() for the number of letters. In UTF-8 some Turkish letters take two bytes; size() counts bytes.",
  "0 değerli bayta kadar sayılır.":
    "It counts up to the byte with the value 0.",
  "size() bayt sayısını verir.": "size() gives the number of bytes.",
  "Sondaki boşluk da gerekiyorsa DATALENGTH kullanılır.":
    "If you need the spaces at the end too, use DATALENGTH.",
  "length 16 bitlik birimleri sayar. Türkçe harfler 1, emojilerin çoğu 2 sayılır.":
    "length counts 16-bit units. Turkish letters count as 1, most emojis as 2.",
  "Metinleri birleştirme": "Joining texts",
  "İki metni arka arkaya getirmek.": "To put one text after another.",
  "Assembly'de baytları hedefe sırayla kopyalarsın. C++'ta + yeni metin üretir. T-SQL'de + kullanılırsa tek bir NULL sonucu NULL yapar.":
    "In Assembly you copy the bytes to the target in order. In C++ + creates a new text. With + in T-SQL a single NULL makes the result NULL.",
  "T-SQL'de + ile CONCAT'i aynı sanmak. CONCAT, NULL'u boş metin sayar.":
    "Taking + and CONCAT for the same thing in T-SQL. CONCAT treats NULL as an empty text.",
  "DI durduğu yerden sürer; ikinci parça birincinin arkasına gelir.":
    "DI goes on from where it stopped; the second part comes after the first.",
  "En az bir taraf std::string olmalıdır.":
    "At least one side must be a std::string.",
  "CONCAT sayıları da metne çevirir.": "CONCAT turns numbers into texts too.",
  "+ birleştirir; şablon metin değerleri araya yerleştirir.":
    "+ joins; a template text inserts the values.",
  "Küçük harfi büyük harf yapmak.": "To turn a small letter into a capital.",
  "İngilizce harflerin kodları arasında 32 fark vardır; Assembly'de bu bit elle kapatılır. C++ ve SQL'de hazır fonksiyon vardır.":
    "The codes of English letters differ by 32; in Assembly this bit is cleared by hand. C++ and SQL have a ready function.",
  "Aynı yöntemin Türkçe harflerde çalışacağını sanmak. ı, i, ş ve ğ bu kurala uymaz.":
    "Thinking that the same method works for Turkish letters. Letters outside the English alphabet do not follow this rule.",
  "Bit 5 kapanınca 'a' (97), 'A' (65) olur.":
    "When bit 5 is cleared, 'a' (97) becomes 'A' (65).",
  "toupper sayı döndürür; harf olarak yazmak için char'a çevrilir.":
    "toupper returns a number; to write it as a letter it is converted to char.",
  "Türkçe i harfinin sonucu karşılaştırma düzenine bağlıdır.":
    "For the Turkish letter i the result depends on the collation.",
  "toLocaleUpperCase('tr') i harfini İ yapar; düz toUpperCase I verir.":
    "toLocaleUpperCase('tr') gives the Turkish capital with a dot for i; plain toUpperCase gives I.",
  "Veriyi kopyalama": "Copying data",
  "Bir listenin bağımsız kopyasını çıkarmak.":
    "To make an independent copy of a list.",
  "Assembly'de baytlar tek tek taşınır. C++'ta vector ataması bütün elemanları kopyalar. SQL'de satırlar INSERT … SELECT ile kopyalanır.":
    "In Assembly the bytes are moved one by one. In C++ assigning a vector copies all elements. In SQL rows are copied with INSERT … SELECT.",
  "C++'ta pointer kopyalamanın veriyi kopyaladığını sanmak. İki pointer aynı veriyi gösterir.":
    "Thinking that copying a pointer in C++ copies the data. Two pointers point to the same data.",
  "REP MOVSB, CX kadar bayt taşır.":
    "REP MOVSB moves as many bytes as CX says.",
  "Kopya değişince asıl liste değişmez.":
    "When the copy changes, the original list does not.",
  "Sütunlar sırayla eşleşir.": "The columns are matched in order.",
  "Atama diziyi kopyalamaz; üç nokta yeni dizi oluşturur, iç nesneler yine ortaktır.":
    "Assignment does not copy an array; three dots create a new array, but inner objects are still shared.",
  "Yeni eleman ekleme": "Adding a new element",
  "Var olan verilere bir değer daha katmak.":
    "To add one more value to existing data.",
  "Assembly'de yer önceden ayrılmış olmalıdır. C++ vector gerektiğinde büyür. SQL tablosunda satırların bir sırası yoktur; “sona” eklenmez, yalnız eklenir.":
    "In Assembly the place must be reserved beforehand. A C++ vector grows when needed. The rows of an SQL table have no order; you do not add “at the end”, you only add.",
  "SQL'de son eklenen satırın en altta geleceğini sanmak. ORDER BY yoksa sıra garanti değildir.":
    "Thinking that the last added row comes at the bottom in SQL. Without ORDER BY the order is not guaranteed.",
  "Uzunluk elle artırılır; ayrılan yerin aşılmaması senin işindir.":
    "The length is raised by hand; staying within the reserved place is your job.",
  "push_back sona ekler.": "push_back adds at the end.",
  "Sütun adlarını yazmak yanlış sıraya karşı korur.":
    "Writing the column names protects you from a wrong order.",
  "Dizi kendiliğinden büyür; push yeni uzunluğu döndürür.":
    "An array grows by itself; push returns the new length.",
  "Değer yok demek": "Saying that there is no value",
  "“Henüz bilinmiyor” durumunu sıfırdan ayırmak.":
    "To separate “not known yet” from zero.",
  "Assembly'de böyle bir kavram yoktur; anlamı sen verirsin. C++'ta std::optional, SQL'de NULL vardır. NULL karşılaştırmaları doğru ya da yanlış değil, bilinmiyor olur.":
    "Assembly has no such idea; you give the meaning. C++ has std::optional and SQL has NULL. Comparisons with NULL are unknown and neither true nor false.",
  "NULL = NULL sonucunu doğru sanmak. SQL'de IS NULL ile sorulur.":
    "Expecting NULL = NULL to be true. In SQL you ask with IS NULL.",
  "Kullanılmayan bir değer “yok” sayılır; burada FFh seçildi.":
    "A value that is not used counts as “none”; here FFh was chosen.",
  "value_or, değer yoksa yedeği verir.":
    "value_or gives the substitute if there is no value.",
  "COALESCE ilk NULL olmayan değeri verir.":
    "COALESCE gives the first value that is not NULL.",
  "İki boş değer vardır: undefined değer verilmediğini, null bilerek boş bırakıldığını anlatır.":
    "There are two empty values: undefined says that no value was given, null that it was left empty on purpose.",
  "Ortalama hesaplama": "Calculating an average",
  "Toplamı adede bölüp ortalamayı bulmak.":
    "To divide the total by the count and find the average.",
  "AVG'nin her zaman kesirli sonuç verdiğini sanmak. T-SQL'de int sütunun AVG sonucu da int'tir.":
    "Thinking that AVG always gives a fraction. In T-SQL the AVG of an int column is an int too.",
  "Bölüm AL'de, kalan AH'dedir: 7 / 2.":
    "The quotient is in AL and the remainder in AH: 7 / 2.",
  "2.0 yazınca bölme ondalıklı yapılır.":
    "With 2.0 the division is done with decimals.",
  "1.0 ile çarpım sayıyı ondalıklı yapar. SQL Server 3.500000 yazar.":
    "Multiplying by 1.0 makes the number decimal. SQL Server writes 3.500000.",
  "Toplam reduce ile bulunur. Boş dizide 0 / 0 NaN verir; önce uzunluğu denetle.":
    "The total is found with reduce. For an empty array 0 / 0 gives NaN; check the length first.",
  "Tek bitle işaret tutma": "Keeping a flag in one bit",
  "Birkaç evet/hayır bilgisini tek sayıda saklamak.":
    "To keep several yes/no facts in one number.",
  "Bit açmak için toplama kullanmak. Bit zaten açıksa toplama başka bitleri bozar; OR bozmaz.":
    "Using addition to set a bit. If the bit is already set, addition spoils other bits; OR does not.",
  "80h yalnız bit 7'si 1 olan sayıdır.":
    "80h is the number in which only bit 7 is 1.",
  "| ve & bitlere tek tek uygulanır.":
    "| and & are applied to the bits one by one.",
  "T-SQL'de | ve & tam sayılarda çalışır.":
    "In T-SQL | and & work on whole numbers.",
  "Bit işlemleri sayıyı 32 bit işaretli tam sayıya çevirerek çalışır.":
    "Bit operations turn the number into a signed 32-bit integer.",
  "Kendini çağırma": "Calling itself",
  "Bir işi aynı işin daha küçüğüyle çözmek.":
    "To solve a job with a smaller version of the same job.",
  "Assembly'de dönüş adresleri ve saklanan değerler yığında görülür. C++ bunu kendisi yapar. SQL'de özyinelemeli CTE bir önceki adımın satırlarından yenisini üretir.":
    "In Assembly you see the return addresses and the saved values on the stack. C++ does this itself. In SQL a recursive CTE makes new rows from the rows of the step before.",
  "Durma koşulunu unutmak. Yığın dolar; SQL Server ise varsayılan olarak 100 adımda hata verir.":
    "Forgetting the stopping condition. The stack fills up; SQL Server gives an error after 100 steps by default.",
  "CX sıfır olana kadar kendini çağırır ve dönerken toplar.":
    "It calls itself until CX is zero and adds up on the way back.",
  "n = 0 durma koşuludur.": "n = 0 is the stopping condition.",
  "WHERE durma koşuludur.": "WHERE is the stopping condition.",
  "Yazım C++ ile aynıdır. Çok derin çağrıda RangeError oluşur.":
    "The spelling is the same as in C++. A call that goes too deep gives a RangeError.",
  "Tekrarları atma": "Removing repeats",
  "Her değeri yalnız bir kez almak.": "To take every value only once.",
  "C++ set ve SQL DISTINCT bunu hazır yapar. Assembly'de sıralı listede yan yana duranları karşılaştırmak en kısa yoldur.":
    "C++ set and SQL DISTINCT do this ready-made. In Assembly the shortest way is to compare neighbours in a sorted list.",
  "DISTINCT'in tek bir sütuna uygulandığını sanmak. Seçilen sütunların tamamına birlikte bakar.":
    "Thinking that DISTINCT applies to a single column. It looks at all selected columns together.",
  "Sıralı listede öncekinden farklı olanlar sayılır.":
    "In a sorted list those that differ from the one before are counted.",
  "set yinelenen değeri eklemez.": "A set does not add a repeated value.",
  "COUNT(DISTINCT x) farklı değerleri sayar.":
    "COUNT(DISTINCT x) counts the different values.",
  "Set her değeri bir kez tutar ve eklenme sırasını korur.":
    "A Set keeps every value once and remembers the order of adding.",
  "Gruplara göre toplama": "Adding up by groups",
  "Aynı türdeki kayıtları bir araya getirip toplamak.":
    "To bring records of the same kind together and add them up.",
  "C++'ta her grubun toplamını bir map tutar. SQL'de GROUP BY bunu tek sorguyla yapar. Assembly'de grup numarası toplamlar tablosunda yer seçer.":
    "In C++ a map holds the total of each group. In SQL GROUP BY does this in one query. In Assembly the group number chooses a place in the table of totals.",
  "Grupta olmayan bir sütunu SELECT'e yazmak. SQL Server hangi satırın değerini göstereceğini bilemez ve hata verir.":
    "Writing a column in SELECT that is not in the group. SQL Server cannot know which row's value to show and gives an error.",
  "Grup numarası BX'tedir; toplam o yere eklenir.":
    "The group number is in BX; the sum is added at that place.",
  "map, ilk kez görülen anahtarı 0 ile başlatır.":
    "map starts a key seen for the first time with 0.",
  "Her grup tek satır olur.": "Every group becomes a single row.",
  "Anahtarı grup olan bir nesnede biriktirilir.":
    "The totals are collected in an object whose keys are the groups.",
  Sıralama: "Sorting",
  "Değerleri küçükten büyüğe dizmek.":
    "To put values in order from low to high.",
  "C++ listenin kendisini sıralar. SQL yalnız sonucu sıralar; tablo değişmez. Assembly'de komşuları karşılaştırıp yer değiştirirsin.":
    "C++ sorts the list itself. SQL sorts only the result; the table does not change. In Assembly you compare neighbours and swap them.",
  "Bir kez sıralanan SQL sonucunun sonraki sorguda da sıralı geleceğini sanmak. Her sorgunun kendi ORDER BY'ı gerekir.":
    "Thinking that an SQL result sorted once comes sorted in the next query too. Every query needs its own ORDER BY.",
  "İki değerin sıralanması; daha uzun listede aynı adım yinelenir.":
    "Sorting two values; in a longer list the same step is repeated.",
  "begin ve end sıralanacak aralığı verir.":
    "begin and end give the range to sort.",
  "Büyükten küçüğe için DESC yazılır.": "For high to low, DESC is written.",
  "Karşılaştırma fonksiyonu verilmezse sayılar bile metin gibi sıralanır.":
    "Without a comparison function even numbers are sorted like texts.",
  "Hata yönetimi": "Handling errors",
  "Büyük harfe çevirme": "Turning letters into capitals",
  "Ad, değere bağlanır; tür yazılmaz ve ad sonradan başka türden bir değere bağlanabilir.":
    "A name is bound to a value; no type is written, and the name can later be bound to a value of another type.",
  "Türü ve adıyla tanımlanır; türü sonradan değişmez.":
    "Defined with its type and name; the type never changes afterwards.",
  "Sığmayan değerde diller farklı davranır: Assembly bayrakla haber verir, C++'ta işaretsiz tür başa döner, SQL Server hata verir.":
    "Languages differ when a value does not fit: Assembly reports it with a flag, an unsigned type in C++ wraps around, and SQL Server raises an error.",
  "Tam sayının üst sınırı yoktur; bellek yettikçe büyür. Bu yüzden burada taşma olmaz.":
    "An integer has no upper limit; it grows as long as there is memory. So there is no overflow here.",
  "İşaretsiz türde değer başa döner. İşaretli türde taşma ise tanımsız davranıştır.":
    "An unsigned type wraps around. Overflow of a signed type is undefined behavior.",
  "Dil sabiti korumaz. Büyük harfli ad, yalnız “bunu değiştirme” anlamına gelen bir anlaşmadır.":
    "The language does not protect constants. An uppercase name is only an agreement that means “do not change this”.",
  "#define derlemeden önce metni değiştirir; const ise değiştirilemeyen bir değişken tanımlar.":
    "#define replaces text before compilation; const defines a variable that cannot be changed.",
  "Assembly, C, C++ ve SQL Server ikiye tümleyen kullanır. Bitlere nasıl bakılacağını Assembly'de seçtiğin komut, diğerlerinde veri türü belirler.":
    "Assembly, C, C++ and SQL Server use two's complement. In Assembly the instruction you choose decides how the bits are read; in the others the data type does.",
  "Tam sayının sabit bir bit sayısı yoktur. Alt 8 biti görmek için & ile kendin ayırırsın.":
    "An integer has no fixed number of bits. To see the low 8 bits, separate them yourself with &.",
  "Aynı bitlere işaretli ya da işaretsiz bakmak değeri değiştirir.":
    "Reading the same bits as signed or unsigned changes the value.",
  "Sonuç True ya da False değeridir.": "The result is True or False.",
  "Sonuç int türündedir: doğruysa 1, yanlışsa 0.":
    "The result is an int: 1 if true, 0 if false.",
  "Blok, süslü parantezle değil girintiyle belirlenir.":
    "A block is marked by indentation, not braces.",
  "Koşul parantez içindedir; sıfır olmayan her sayı doğru sayılır.":
    "The condition is in parentheses; every number other than zero counts as true.",
  "for, bir topluluğun elemanlarını gezer. range(1, 6) 1’den 5’e kadar sayılar üretir; 6 dahil değildir.":
    "for walks through the items of a collection. range(1, 6) produces 1 to 5; 6 is not included.",
  "Başlangıç, koşul ve artış tek satırda yazılır.":
    "The start, condition and step are written on one line.",
  "def ile tanımlanır; tür yazılması gerekmez.":
    "Defined with def; types are not required.",
  "Parametre ve dönüş türü yazılır. Kullanılmadan önce derleyicinin onu görmüş olması gerekir.":
    "Parameter and return types are written. The compiler must have seen the function before it is used.",
  "Parametre aynı nesneye bağlanan yeni bir addır. Listenin içini değiştirmek dışarıda görünür; parametreye yeni değer atamak görünmez.":
    "A parameter is a new name bound to the same object. Changing the contents of a list is visible outside; assigning a new value to the parameter is not.",
  "Her değer kopyalanır; C’de referans yoktur. Değişkeni değiştirmek için adresi verilir.":
    "Every value is copied; C has no references. To change a variable, you pass its address.",
  "Yer kendiliğinden ayrılır. Hiçbir adın ulaşamadığı nesnenin yeri de kendiliğinden bırakılır.":
    "Space is allocated automatically. The space of an object that no name can reach is also released automatically.",
  "Yeri sen istersin, sen geri verirsin. free unutulursa bellek sızar, iki kez yazılırsa davranış tanımsızdır.":
    "You ask for the space and you give it back. Forgetting free leaks memory; calling it twice is undefined behavior.",
  "Assembly, C, C++ ve T-SQL kesri atar; Python ve JavaScript ondalıklı sonuç verir. Assembly bölümü ve kalanı tek komutla verir; diğerlerinde bölüm ve kalan için ayrı işleç kullanılır.":
    "Assembly, C, C++ and T-SQL drop the fraction; Python and JavaScript give a decimal result. Assembly gives the quotient and remainder with one instruction; the others use separate operators.",
  "/ her zaman ondalıklı sonuç verir. Kesri atmak için // kullanılır; eksi sayılarda sıfıra değil aşağıya yuvarlar.":
    "/ always gives a decimal result. Use // to drop the fraction; with negative numbers it rounds down, not toward zero.",
  "İki yanı da tam sayıysa / kesri atar.":
    "If both sides are integers, / drops the fraction.",
  "== iki metnin harflerini karşılaştırır; büyük ve küçük harf farklıdır.":
    "== compares the letters of two strings; upper and lower case are different.",
  "== yalnız adresleri karşılaştırır. Harfler için strcmp kullanılır; 0 eşit demektir.":
    "== only compares addresses. Use strcmp for the letters; 0 means equal.",
  "Liste farklı türden değerleri bir arada tutabilir ve büyüyebilir.":
    "A list can hold values of different types and can grow.",
  "Dizinin boyu sabittir ve sınırı çalışırken denetlenmez.":
    "The size of an array is fixed and its limit is not checked at run time.",
  "Hata, onu yakalayan except bloğuna kendiliğinden gider.":
    "The error goes to the except block that catches it.",
  "Yakalama bloğu yoktur. Fonksiyonun dönüş değerine her çağrıdan sonra kendin bakarsın.":
    "There is no catch block. You check the function's return value yourself after each call.",
  "Koşullar and ile, bitler & ile birleştirilir.":
    "Conditions are joined with and, bits with &.",
  "max hazırdır; listeyi kendisi gezer. Boş listede hata verir.":
    "max is ready to use and walks the list itself. It raises an error on an empty list.",
  "Hazır fonksiyon yoktur; diziyi sen gezersin.":
    "There is no ready function; you walk the array yourself.",
  "Koşula uyan her eleman için 1 üretilip toplanır.":
    "A 1 is produced for every matching item and they are added up.",
  "Sayaç yalnız koşul doğruyken artar.":
    "The counter increases only when the condition is true.",
  "Sağ taraf önce demet olarak hesaplanır; geçici değişken gerekmez.":
    "The right side is first computed as a tuple; no temporary variable is needed.",
  "Hazır fonksiyon yoktur; geçici bir değişken kullanılır.":
    "There is no ready function; a temporary variable is used.",
  "Kalan, bölenin işaretini taşır; -7 % 2 sonucu 1’dir.":
    "The remainder takes the sign of the divisor; -7 % 2 is 1.",
  "Kalan, bölünenin işaretini taşır; -7 % 2 sonucu -1’dir. Bu yüzden == 1 yerine != 0 yazılır.":
    "The remainder takes the sign of the dividend; -7 % 2 is -1. That is why you write != 0 instead of == 1.",
  "elif zinciri yazılır. Python 3.10’dan beri match de vardır; o ayrıca verinin biçimine bakabilir.":
    "You write an elif chain. Since Python 3.10 there is also match, which can look at the shape of the data.",
  "break yazılmazsa sıradaki seçeneğe de girilir.":
    "Without break, execution continues into the next case.",
  "break döngüyü bitirir. enumerate hem yeri hem değeri verir.":
    "break ends the loop. enumerate gives both the position and the value.",
  "break yalnız içinde bulunduğu döngüyü bitirir.":
    "break ends only the loop it is in.",
  "len harfleri sayar, baytları değil.": "len counts letters, not bytes.",
  "strlen sondaki 0 baytına kadar baytları sayar. UTF-8’de ç iki bayttır; üç harfli çay 4 verir.":
    "strlen counts bytes up to the final 0 byte. In UTF-8 ç takes two bytes, so the three-letter word çay gives 4.",
  "+ yeni bir metin üretir; metinler değiştirilemez.":
    "+ creates a new string; strings cannot be changed.",
  "+ ile birleştirilemez. Yeri sen ayırırsın; snprintf sınırı aşmadan yazar.":
    "Strings cannot be joined with +. You reserve the space; snprintf writes without passing the limit.",
  "upper bütün metni çevirir; Türkçeye özgü i → İ kuralını uygulamaz.":
    "upper converts the whole string; it does not apply the Turkish i → İ rule.",
  "toupper tek bir harfi çevirir ve ç, ş gibi harflerde işe yaramaz.":
    "toupper converts a single letter and does not work for letters such as ç and ş.",
  "b = a kopya üretmez; iki ad aynı listeyi gösterir. Kopya için copy gerekir.":
    "b = a does not make a copy; both names refer to the same list. Use copy for a copy.",
  "Diziler = ile kopyalanamaz; memcpy ya da döngü kullanılır.":
    "Arrays cannot be copied with =; use memcpy or a loop.",
  "append listeyi büyütür.": "append makes the list longer.",
  "Dizi büyümez. Büyüyen bir dizi için realloc ile daha geniş yer istenir.":
    "An array does not grow. For a growing array you ask for more space with realloc.",
  "None tek başına bir değerdir ve is ile sorulur; 0 ve boş metinden farklıdır.":
    "None is a value of its own and is tested with is; it differs from 0 and an empty string.",
  "Yalnız işaretçide NULL vardır. int için “değer yok” demek istersen ayrı bir işaret tutarsın.":
    "Only pointers have NULL. To say “no value” for an int, you keep a separate flag.",
  "Assembly, C, C++ ve T-SQL’de tam sayıların bölümü kesri atar; Python ve JavaScript atmaz. Assembly'de kalan ayrı bir yazmaçtadır; C++ ve T-SQL'de işlenenlerden birini ondalıklı yaparsın.":
    "In Assembly, C, C++ and T-SQL dividing integers drops the fraction; Python and JavaScript do not. In Assembly the remainder is in a separate register; in C++ and T-SQL you make one of the operands decimal.",
  "/ iki tam sayıda da ondalıklı sonuç verir; ayrıca bir şey yapmak gerekmez.":
    "/ gives a decimal result even for two integers; nothing else is needed.",
  "İşlenenlerden biri ondalıklı değilse kesir atılır.":
    "If none of the operands is decimal, the fraction is dropped.",
  "Hepsinde OR biti açar, AND sınar. SQL'de her bilgi için ayrı bir bit sütunu genellikle daha okunaklıdır.":
    "In all of them OR sets a bit and AND tests it. In SQL a separate bit column for each piece of information is usually easier to read.",
  "Aynı bit işleçleri vardır; ancak günlük kodda küme ya da ayrı değişken daha okunaklıdır.":
    "The same bit operators exist; in everyday code a set or separate variables are easier to read.",
  "Donanım yazmaçlarında en çok kullanılan yazımdır. != daha önce işlendiği için & parantez içindedir.":
    "This is the most common way to work with hardware registers. & is in parentheses because != is evaluated first.",
  "Derinlik sınırlıdır; yaklaşık 1000 iç içe çağrıdan sonra RecursionError verir.":
    "Depth is limited; after about 1000 nested calls it raises RecursionError.",
  "Sınırı yığının boyu belirler; aşılırsa anlaşılır bir hata gelmesi güvenceli değildir.":
    "The limit is the size of the stack; if it is exceeded, a clear error is not guaranteed.",
  "set tekrarları atar ama sırayı korumaz.":
    "set removes duplicates but does not keep the order.",
  "Karşılığı yoktur. Standart kitaplıkta küme bulunmaz; diziyi sıralayıp yan yana duran eşleri sen elersin.":
    "There is no equivalent. The standard library has no set; you sort the array and drop equal neighbors yourself.",
  "Sözlük her grubun toplamını tutar; get yeni grup için 0 verir.":
    "A dictionary holds the total of each group; get gives 0 for a new group.",
  "Hazır sözlük yoktur. Grup sayısı belliyse numarası dizinin yeri olur.":
    "There is no ready dictionary. If the number of groups is known, the group number becomes the array position.",
  "sorted yeni liste verir, sort listenin kendisini sıralar ve None döndürür.":
    "sorted returns a new list; sort sorts the list itself and returns None.",
  "qsort’a karşılaştırma fonksiyonunu sen verirsin.":
    "You give qsort the comparison function.",
  "Nesneler: veri ve davranış": "Objects: data and behavior",
  "Birbirine ait değerleri tek ad altında toplamak ve üzerlerinde çalışan işi yanlarında tutmak.":
    "To gather related values under one name and keep the work done on them close by.",
  "C++, Python ve JavaScript’te sınıfın yöntemleri vardır. C’de struct yalnız veri tutar; iş, struct’ı parametre alan ayrı bir fonksiyondur. C++’ta private alanı derleyici korur; Python’da alt çizgi yalnız bir anlaşmadır.":
    "Classes in C++, Python and JavaScript have methods. In C a struct only holds data; the work is a separate function that takes the struct as a parameter. In C++ the compiler protects a private field; in Python an underscore is only an agreement.",
  "Atamanın her dilde aynı olduğunu sanmak. C ve C++ nesneyi kopyalar, Python ve JavaScript aynı nesneye ikinci bir ad verir.":
    "Thinking that assignment is the same in every language. C and C++ copy the object; Python and JavaScript give the same object a second name.",
  "Karşılığı yoktur. Alanlar art arda bayt olarak yerleştirilir; hangisinin nerede durduğunu sen bilirsin.":
    "There is no equivalent. Fields are placed as bytes one after another; you know which one is where.",
  "Veri ve yöntemler aynı sınıftadır; private alan korunur.":
    "Data and methods are in the same class; a private field is protected.",
  "Karşılığı yoktur. Tablodaki satır yalnız veridir; üzerindeki iş saklı yordamda durur.":
    "There is no equivalent. A table row is only data; the work on it lives in a stored procedure.",
  "class yazımı vardır; # ile başlayan alan dışarıdan okunamaz.":
    "There is a class syntax; a field that starts with # cannot be read from outside.",
  "Yöntemin ilk parametresi nesnenin kendisidir ve adı self yazılır.":
    "The first parameter of a method is the object itself and is named self.",
  "struct yalnız veri tutar; fonksiyon hangi hesapla çalışacağını adresinden öğrenir.":
    "A struct only holds data; the function learns which account to work on from its address.",
  "Dosyaya yazma ve okuma": "Writing to and reading from a file",
  "Bir satırı dosyaya yazıp geri okumak.":
    "To write one line to a file and read it back.",
  "C’de dosyayı sen kapatırsın ve her adımda sonucu denetlersin. C++’ta nesnenin ömrü bitince, Python’da with bloğu bitince dosya kapanır. Tarayıcıdaki JavaScript bilgisayardaki dosyalara kendiliğinden erişemez.":
    "In C you close the file and check the result of every step. In C++ the file closes when the object's lifetime ends, in Python when the with block ends. JavaScript in the browser cannot reach the files on the computer by itself.",
  "Yazılanın hemen diskte olduğunu sanmak. Veri önce tamponda birikir; dosya kapanmadan okunursa eksik görünebilir.":
    "Thinking that what you wrote is on disk at once. Data first gathers in a buffer; if the file is read before it is closed, it may look incomplete.",
  "Karşılığı yoktur. Dosya, işlemcinin değil işletim sisteminin işidir; eğitim modelinde dosya sistemi bulunmaz.":
    "There is no equivalent. Files are the job of the operating system, not the processor; the teaching model has no file system.",
  "Akış nesnesi ömrü bitince dosyayı kapatır.":
    "The stream object closes the file when its lifetime ends.",
  "Karşılığı yoktur. Sorgu dosyayla değil tabloyla çalışır; dosya aktarımı ayrı bir yönetim işidir.":
    "There is no equivalent. A query works with tables, not files; moving data to files is a separate administration task.",
  "Karşılığı yoktur. Sayfadaki kod yalnız kullanıcının seçtiği dosyayı okuyabilir; saklanacak veri çoğunlukla JSON metni olarak sunucuya gönderilir.":
    "There is no equivalent. Code on a page can read only the file the user chooses; data to keep is usually sent to a server as JSON text.",
  "with bloğu bitince dosya kapanır; hata olsa bile.":
    "The file closes when the with block ends, even after an error.",
  "fopen NULL verebilir; her açılan dosya fclose ile kapatılır.":
    "fopen may return NULL; every opened file is closed with fclose.",
};
