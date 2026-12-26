/**
 * JavaScript terimlerinin sözlük ekleri (0.9.5): örnek, neden, sık hata ve karıştırılan kavram.
 * `console.log` satırının sonundaki yorum, o satırın gerçek çıktısıdır; birim testi örnekleri çalıştırıp
 * karşılaştırır. Sayfa ya da ağ isteyen örneklerin yalnız yazımı denetlenir.
 */
import { terimEki as t } from "./terimEkleri.ts";
import type { TerimEki } from "./terimler.ts";

export const JS_TERIMLERI: Record<string, TerimEki> = {
  "javascript|javascript engine": t(
    "console.log(1 + 2); // 3",
    "Yazdığın metni işlemcinin yapabileceği işlere çevirir. Tarayıcının içinde bir motor hazır gelir.",
    "Motoru tarayıcının kendisi sanmak. Motor yalnız dili bilir; sayfa, düğme ve ağ araçlarını tarayıcı ekler.",
    [
      "javascript|runtime environment",
      "Çalışma ortamı, motora ek araçlar veren programdır.",
    ],
  ),
  "javascript|runtime environment": t(
    "console.log(typeof Math); // object\n// document yalnız tarayıcıda vardır.",
    "Aynı dilin tarayıcıda sayfayla, sunucuda dosyalarla çalışabilmesini sağlar.",
    "Tarayıcıya ait document gibi bir adı başka ortamda kullanmak. Orada bu ad tanımlı değildir.",
    [
      "javascript|javascript engine",
      "Motor kodu yürütür; ortam motorun çevresindeki araçları sağlar.",
    ],
  ),
  "javascript|ecmascript": t(
    "const kare = (x) => x * x; // 2015 sürümüyle gelen yazım\nconsole.log(kare(4)); // 16",
    "Farklı tarayıcıların aynı kodu aynı biçimde çalıştırması için ortak kural koyar.",
    "ECMAScript'i ayrı bir dil sanmak. JavaScript, bu standardı uygulayan dilin yaygın adıdır.",
  ),
  "javascript|statement": t(
    "let puan = 70;\npuan = puan + 5;\nconsole.log(puan); // 75",
    "Program, sırayla yürütülen deyimlerden oluşur.",
    "Deyim ile ifadeyi karıştırıp if gibi bir deyimi değer beklenen yere yazmak.",
    ["javascript|expression", "İfade bir değer verir; deyim bir iş yaptırır."],
  ),
  "javascript|comment": t(
    "// Yüzde 20 indirim\nconsole.log(200 * 0.8); // 160",
    "Kodun neden öyle yazıldığını okuyana anlatır.",
    "Kodun ne yaptığını aynen yinelemek. Kod değişince yorum eskir ve yanıltır.",
  ),
  "javascript|syntax error": t(
    '// if (puan > 50 {   → kapanan ayraç eksik\nif (60 > 50) {\n  console.log("Geçti"); // Geçti\n}',
    "Yazım hatası bulunan dosyada tek satır bile çalışmaz; bu yüzden ilk bakılacak hatadır.",
    "İletideki satırın hep suçlu olduğunu düşünmek. Eksik ayraç çoğu kez bir önceki satırdadır.",
    [
      "javascript|exception",
      "İstisna program çalışırken oluşur; yazım hatasında program hiç başlamaz.",
    ],
  ),
  "javascript|console": t(
    'console.log("Toplam:", 12); // Toplam: 12',
    "Değişkenin o andaki değerini görmenin en kısa yoludur.",
    "Denemek için eklenen console.log satırlarını bitmiş programda unutmak.",
  ),
  "javascript|template literal": t(
    'const ad = "Ece";\nconsole.log(`Merhaba ${ad}`); // Merhaba Ece',
    "Metinle değeri + kullanmadan birleştirir, okunması kolaydır.",
    "Ters tırnak yerine tek ya da çift tırnak kullanmak. O zaman ${ad} olduğu gibi yazılır.",
  ),
  "javascript|expression": t(
    "const fiyat = 40;\nconsole.log(3 * fiyat); // 120",
    "Değer beklenen her yere yazılabilir: atamanın sağına, koşula, argümana.",
    "Hesaplayıp sonucu bir yere koymamak. fiyat * 3 tek başına fiyat değişkenini değiştirmez.",
    [
      "javascript|statement",
      "Deyim iş yaptırır ve değer beklenen yere yazılamaz.",
    ],
  ),
  "javascript|variable": t(
    "let sayac = 0;\nsayac = sayac + 1;\nconsole.log(sayac); // 1",
    "Değeri sonradan kullanmak ve değiştirmek için ona ad verir.",
    "let ya da const yazmamak. Katı kipte bu hata verir, eski kodda ise genel bir değişken oluşturur.",
    [
      "cpp|variable",
      "C++ değişkeninin türü sabittir; JavaScript değişkeni sonradan başka türde değer alabilir.",
    ],
  ),
  "javascript|assignment": t(
    "let x = 3;\nx = 5;\nconsole.log(x); // 5",
    "Değişkenin değerini program çalışırken değiştirir.",
    "Koşulda === yerine = yazmak. O zaman karşılaştırma değil atama yapılır.",
    ["javascript|strict equality", "=== karşılaştırır, değeri değiştirmez."],
  ),
  "javascript|undefined": t(
    "let not;\nconsole.log(not); // undefined",
    "Değer verilmediğini gösterir; eksik özellik ve return yazılmamış fonksiyon da bunu verir.",
    'undefined ile null\'u aynı saymak. null, "değer yok" demek için senin bilerek yazdığın değerdir.',
  ),
  "javascript|type": t(
    'console.log(typeof "5"); // string\nconsole.log(typeof 5); // number',
    'Hangi işlemin yapılabileceğini belirler: "5" + 1 metin, 5 + 1 sayı verir.',
    'typeof null sonucunun "object" olmasına güvenmek. Bu, dilin eski bir kusurudur; null için === null yazılır.',
    ["cpp|type", "C++'ta tür değişkene, JavaScript'te değere aittir."],
  ),
  "javascript|primitive value": t(
    "let a = 5;\nlet b = a;\nb = 9;\nconsole.log(a); // 5",
    "Kopyalanınca iki ad birbirinden bağımsız kalır.",
    "Nesnenin de böyle kopyalandığını sanmak. Nesnede yalnız başvuru kopyalanır.",
    [
      "javascript|object",
      "Nesne birden çok değer taşır ve başvuruyla paylaşılır.",
    ],
  ),
  "javascript|not a number": t(
    'const n = Number("on iki");\nconsole.log(Number.isNaN(n)); // true',
    "Geçersiz sayı işleminin sessizce sürmesini fark etmeni sağlar.",
    "n === NaN yazmak. NaN kendisine bile eşit değildir; Number.isNaN kullanılır.",
  ),
  "javascript|type conversion": t(
    'console.log(Number("12") + 1); // 13\nconsole.log(String(12) + 1); // 121',
    "Formdan gelen metni hesapta kullanmadan önce sayıya çevirmek için gerekir.",
    'Çevirmeden toplamak. "12" + 1 sonucu 13 değil "121" olur.',
    [
      "javascript|implicit coercion",
      "Örtük dönüşümü motor kendisi yapar; burada sen istersin.",
    ],
  ),
  "javascript|implicit coercion": t(
    'console.log("5" * 2); // 10\nconsole.log("5" + 2); // 52',
    "Beklenmeyen sonuçların nedenini bulmak için bilinmesi gerekir.",
    "Bütün işleçlerin aynı davrandığını sanmak. + metinle birleştirir, * sayıya çevirir.",
    [
      "javascript|type conversion",
      "Açık dönüşümde Number ya da String yazılır, niyet görünür.",
    ],
  ),
  "javascript|falsy value": t(
    'const ad = "";\nconsole.log(ad ? "var" : "yok"); // yok\nconsole.log([] ? "var" : "yok"); // var',
    "Boş metin gibi durumları kısa bir koşulla yakalar.",
    'Geçerli 0 değerini "yok" saymak. 0 da yanlış sayılır; gerekirse === undefined yazılır.',
    [
      "javascript|nullish coalescing",
      "?? yalnız null ve undefined için yedek verir, 0'ı korur.",
    ],
  ),
  "javascript|operator": t(
    "console.log(2 ** 3); // 8\nconsole.log(7 % 3); // 1",
    "Hesap, karşılaştırma ve mantık işlemlerini kısa yazdırır.",
    "^ işaretini üs sanmak. Üs ** ile alınır; ^ bitler üzerinde işlem yapar.",
  ),
  "javascript|remainder operator": t(
    "console.log(10 % 4); // 2\nconsole.log(-7 % 3); // -1",
    "Tek ya da çift sayıyı ve belli aralıkla yinelenen işleri bulur.",
    "Sonucun hep artı olduğunu sanmak. İşaret bölünen sayıdan gelir.",
  ),
  "javascript|operator precedence": t(
    "console.log(2 + 3 * 4); // 14\nconsole.log((2 + 3) * 4); // 20",
    "Parantezsiz ifadenin nasıl okunacağını belirler.",
    "Sırayı ezbere tahmin etmek. Emin olmadığın yerde parantez yaz.",
  ),
  "javascript|strict equality": t(
    'console.log(5 === "5"); // false\nconsole.log(5 === 5); // true',
    "Tür farkını gizlemediği için sonucu tahmin etmek kolaydır.",
    "İki diziyi === ile içerik yönünden karşılaştırmak. Dizilerde yalnız aynı dizi olup olmadığına bakılır.",
    [
      "javascript|loose equality",
      "== önce türleri çevirir, beklenmeyen eşitlikler verir.",
    ],
  ),
  "javascript|loose equality": t(
    'console.log(5 == "5"); // true\nconsole.log(0 == ""); // true',
    "Eski kodda görülür; ne yaptığını bilmen okumak için yeter.",
    "Yeni kodda == kullanmak. 0 ile boş metnin eşit çıkması gibi hatalar doğurur.",
    ["javascript|strict equality", "=== tür çevirmez."],
  ),
  "javascript|short-circuit evaluation": t(
    "const uye = null;\nconsole.log(uye && uye.ad); // null",
    "Olmayan bir değerin özelliğine erişip hata almayı önler.",
    "&& sonucunun hep true ya da false olduğunu sanmak. Sonuç, işlenenlerden birinin kendisidir.",
  ),
  "javascript|nullish coalescing": t(
    "const adet = 0;\nconsole.log(adet ?? 10); // 0\nconsole.log(adet || 10); // 10",
    "Değer gerçekten yoksa yedek verir, 0 ve boş metni korur.",
    "Yedek için hep || yazmak. Geçerli 0 değeri kaybolur.",
    [
      "javascript|falsy value",
      "|| bütün yanlış sayılan değerlerde yedeğe geçer.",
    ],
  ),
  "javascript|conditional operator": t(
    'const yas = 20;\nconsole.log(yas >= 18 ? "yetişkin" : "çocuk"); // yetişkin',
    "İki değerden birini tek ifadede seçer.",
    "İç içe birkaç üçlü işleç yazmak. Üç ya da daha çok durumda if daha okunaklıdır.",
  ),
  "javascript|condition": t(
    'const puan = 60;\nif (puan >= 50) console.log("Geçti"); // Geçti',
    "Programın hangi yoldan gideceğine karar verdirir.",
    "0 < x < 10 yazmak. İlk karşılaştırmanın sonucu true ya da false olur; x > 0 && x < 10 yazılır.",
  ),
  "javascript|block": t(
    "{\n  const gizli = 1;\n  console.log(gizli); // 1\n}",
    "Birden çok deyimi tek deyim gibi kullandırır; let ve const adları içinde kalır.",
    "if sonrasında ayraç koymayıp ikinci satırı da koşula bağlı sanmak.",
    [
      "javascript|scope",
      "Kapsam adın görüldüğü bölgedir; blok bu bölgelerden birini oluşturur.",
    ],
  ),
  "javascript|early return": t(
    'function bol(a, b) {\n  if (b === 0) return "bölünemez";\n  return a / b;\n}\nconsole.log(bol(8, 0)); // bölünemez',
    "Geçersiz durumu başta bitirir, kalan kod iç içe girmez.",
    "return'den sonra çalışması gereken satır bırakmak. O satır hiç çalışmaz.",
  ),
  "javascript|fall-through": t(
    'switch (6) {\n  case 6:\n  case 7:\n    console.log("hafta sonu"); // hafta sonu\n}',
    "Birkaç durumun aynı işi yapmasını sağlar.",
    "break unutmak. Bir sonraki case, değer uymasa da çalışır.",
  ),
  "javascript|default": t(
    'switch ("mor") {\n  case "kırmızı":\n    console.log("dur");\n    break;\n  default:\n    console.log("bilinmiyor"); // bilinmiyor\n}',
    "Beklenmeyen değerin sessizce geçmesini önler.",
    "default bölümünü yazmayıp yeni bir değerin neden işlenmediğini aramak.",
  ),
  "javascript|loop": t(
    "for (let i = 1; i <= 2; i++) {\n  console.log(i);\n}\n// Yazılanlar: 1, 2",
    "Aynı işi, satırları çoğaltmadan istenen sayıda yaptırır.",
    "Sınırda < ile <= işaretini karıştırmak. Bir eksik ya da bir fazla tur döner.",
    ["javascript|iteration", "Tur, döngünün tek bir dönüşüdür."],
  ),
  "javascript|iteration": t(
    "let tur = 0;\nwhile (tur < 3) tur++;\nconsole.log(tur); // 3",
    'Döngüyü adım adım izlerken "kaçıncı turda ne oldu" sorusunu sordurur.',
    "Koşul denetimini tur saymak. Üç turluk while döngüsünde koşul dört kez denetlenir.",
  ),
  "javascript|index": t(
    'const renk = ["mavi", "yeşil"];\nconsole.log(renk[0]); // mavi\nconsole.log(renk[2]); // undefined',
    "Dizideki öğeye doğrudan ulaştırır.",
    "Son öğe için uzunluğu kullanmak. Son sıra length - 1'dir.",
    [
      "tsql|index",
      "SQL'deki index aramayı hızlandıran yapıdır; sıra numarası değildir.",
    ],
  ),
  "javascript|infinite loop": t(
    "let i = 0;\nwhile (i < 3) {\n  i++; // bu satır olmazsa döngü bitmez\n}\nconsole.log(i); // 3",
    "Donan programın en sık nedenlerinden biridir; tanımak zaman kazandırır.",
    "Koşuldaki değişkeni döngü içinde değiştirmeyi unutmak.",
  ),
  "javascript|input validation": t(
    'const metin = "abc";\nconst n = Number(metin);\nconsole.log(Number.isFinite(n) ? n : "geçersiz"); // geçersiz',
    "Hatalı girdiyi hesaba girmeden durdurur.",
    'Boş metni geçerli saymak. Number("") sonucu 0\'dır, ayrıca denetlenmelidir.',
  ),
  "javascript|parameter": t(
    'function selam(ad) { // ad: parametre\n  return "Merhaba " + ad;\n}\nconsole.log(selam("Can")); // Merhaba Can',
    "Aynı fonksiyonun farklı değerlerle çalışmasını sağlar.",
    "Eksik verilen parametrenin hata vereceğini sanmak. Değeri undefined olur.",
    ["javascript|argument", "Argüman, çağrıda verilen gerçek değerdir."],
  ),
  "javascript|argument": t(
    "console.log(Math.max(3, 9)); // 9\n// 3 ve 9 argümandır.",
    "Fonksiyona üzerinde çalışacağı değeri verir.",
    "Sırayı karıştırmak. Argümanlar parametrelere yazıldıkları sırayla bağlanır.",
    ["javascript|parameter", "Parametre, tanımdaki addır."],
  ),
  "javascript|return value": t(
    "function iki(x) {\n  return x * 2;\n}\nconsole.log(iki(4) + 1); // 9",
    "Sonucu yazdırmak yerine geri vermek, onu başka hesapta kullanmayı sağlar.",
    "console.log ile return'ü aynı sanmak. Ekrana yazmak çağırana değer vermez.",
  ),
  "javascript|arrow function": t(
    "const topla = (a, b) => a + b;\nconsole.log(topla(2, 3)); // 5",
    "Kısa işleri, özellikle başka fonksiyona verilenleri az yazıyla anlatır.",
    "Süslü ayraç açıp return yazmamak. (a) => { a + 1 } undefined döndürür.",
  ),
  "javascript|function expression": t(
    "const kare = function (x) {\n  return x * x;\n};\nconsole.log(kare(3)); // 9",
    "Fonksiyonu değer gibi saklamayı ve başka fonksiyona vermeyi sağlar.",
    "Tanım satırından önce çağırmak. const ile tanımlanan ad o satırdan önce kullanılamaz.",
  ),
  "javascript|scope": t(
    "let x = 1;\n{\n  let x = 2;\n}\nconsole.log(x); // 1",
    "Aynı adın farklı yerlerde birbirini bozmadan kullanılmasını sağlar.",
    "Blok içinde tanımlanan değişkeni dışarıda kullanmaya çalışmak.",
  ),
  "javascript|shadowing": t(
    'const ad = "dış";\nfunction yaz() {\n  const ad = "iç";\n  return ad;\n}\nconsole.log(yaz(), ad); // iç dış',
    "Bir adın hangi değeri gösterdiğini bulurken içten dışa bakmayı öğretir.",
    "Dıştakini değiştirmek isterken içeride yeniden let yazmak. O zaman yeni bir değişken oluşur.",
  ),
  "javascript|global variable": t(
    "let toplam = 0;\nfunction ekle(x) {\n  toplam += x;\n}\nekle(5);\nconsole.log(toplam); // 5",
    "Birçok yerden görülür; bu yüzden az kullanılması istenir.",
    "Her değeri genel yapmak. Hangi fonksiyonun değiştirdiğini bulmak zorlaşır.",
  ),
  "javascript|hoisting": t(
    'console.log(selam()); // merhaba\nfunction selam() {\n  return "merhaba";\n}',
    "Fonksiyon bildiriminin tanımından önce neden çağrılabildiğini açıklar.",
    "Aynısını let ve const için beklemek. Onlar tanım satırından önce okunursa hata verir.",
  ),
  "javascript|temporal dead zone": t(
    "try {\n  console.log(x);\n  let x = 5;\n} catch (e) {\n  console.log(e.name); // ReferenceError\n}",
    "Değer verilmeden kullanılan adı sessiz geçmek yerine hatayla gösterir.",
    'Hatanın "x hiç yok" anlamına geldiğini düşünmek. x vardır, tanım satırına gelinmemiştir.',
  ),
  "javascript|callback": t(
    "[1, 2].forEach((x) => console.log(x * 10));\n// Yazılanlar: 10, 20",
    '"Şu olunca bunu yap" demeyi sağlar.',
    'Fonksiyonu vermek yerine çağırmak: dugme.addEventListener("click", kaydet()) yanlıştır, ayraçsız yazılır.',
  ),
  "javascript|higher-order function": t(
    "const katla = (n) => (x) => x * n;\nconst ucKat = katla(3);\nconsole.log(ucKat(5)); // 15",
    "Değişen işi dışarıdan alıp ortak iskeleti bir kez yazdırır.",
    "Dönen fonksiyonu sonuç sanmak. katla(3) bir sayı değil, fonksiyondur.",
  ),
  "javascript|closure": t(
    "function sayac() {\n  let n = 0;\n  return () => ++n;\n}\nconst say = sayac();\nsay();\nconsole.log(say()); // 2",
    "Veriyi dışarıdan değiştirilemeyecek biçimde fonksiyonla birlikte saklar.",
    "Her çağrının aynı değişkeni paylaştığını sanmak. sayac() her çağrıda ayrı bir n oluşturur.",
  ),
  "javascript|factory function": t(
    'const kisi = (ad) => ({ ad, puan: 0 });\nconsole.log(kisi("Ali").ad); // Ali',
    "Aynı yapıdaki nesneleri tek yerden üretir.",
    "Nesneyi ayraç içine almamak. (ad) => { ad } bir blok sayılır ve undefined döner.",
    ["javascript|class", "Sınıf aynı işi new ve ortak metotlarla yapar."],
  ),
  "javascript|array": t(
    "const notlar = [70, 85];\nnotlar.push(90);\nconsole.log(notlar.length); // 3",
    "Aynı türden çok sayıda değeri sırayla tutar.",
    "const dizinin değiştirilemeyeceğini sanmak. const yalnız ada yeni dizi atanmasını engeller.",
    [
      "cpp|array",
      "C++ dizisinin boyu ve öğe türü sabittir; JavaScript dizisi büyüyebilir.",
    ],
  ),
  "javascript|element": t(
    "const d = [4, 8];\nconsole.log(d[1]); // 8",
    "Dizi işlemleri öğe öğe düşünülür.",
    "Öğe ile sıra numarasını karıştırmak. for...of öğeyi, for...in sırayı verir.",
  ),
  "javascript|mutation": t(
    "const d = [3, 1, 2];\nd.sort();\nconsole.log(d.join()); // 1,2,3",
    "Bir metodun eldeki diziyi mi yoksa kopyasını mı değiştirdiğini bilmek hatayı önler.",
    "sort ve reverse sonucunun yeni dizi olduğunu sanmak. Özgün dizi de değişir.",
  ),
  "javascript|predicate": t(
    "const cift = (x) => x % 2 === 0;\nconsole.log([1, 2, 4].filter(cift).length); // 2",
    "Süzme ve aramada hangi öğenin istendiğini anlatır.",
    "Sonucu döndürmeyi unutmak. undefined yanlış sayılır ve hiçbir öğe seçilmez.",
  ),
  "javascript|map": t(
    "const kdvli = [100, 50].map((x) => x * 1.2);\nconsole.log(kdvli.join()); // 120,60",
    "Her öğeyi dönüştürüp özgün diziyi koruyarak yeni dizi verir.",
    "Sonucu kullanmayacakken map yazmak. Yalnız dolaşmak için for...of ya da forEach uygundur.",
    [
      "cpp|std::map",
      "C++'taki std::map anahtar ve değer tutan bir kaptır; dizi dönüştürmez.",
    ],
  ),
  "javascript|filter": t(
    "const buyuk = [5, 12, 30].filter((x) => x > 10);\nconsole.log(buyuk.join()); // 12,30",
    "Özgün diziye dokunmadan istenen öğeleri ayırır.",
    "Tek öğe ararken filter kullanmak. İlk uyan öğe için find yeterlidir.",
    [
      "tsql|where",
      "WHERE tablonun satırlarını, filter dizinin öğelerini seçer.",
    ],
  ),
  "javascript|reduce": t(
    "const toplam = [1, 2, 3].reduce((t, x) => t + x, 0);\nconsole.log(toplam); // 6",
    "Toplam, en büyük değer ya da sayım gibi tek sonuç üretir.",
    "Başlangıç değerini yazmamak. Boş dizide hata oluşur.",
    [
      "tsql|aggregate function",
      "SUM ve COUNT aynı işi tablo satırları üzerinde yapar.",
    ],
  ),
  "javascript|compare function": t(
    "const d = [10, 9, 1];\nd.sort((a, b) => a - b);\nconsole.log(d.join()); // 1,9,10",
    "Sayıların metin gibi değil, büyüklüğüne göre sıralanmasını sağlar.",
    "sort() yazıp bırakmak. Sayılar metin gibi sıralanır ve 10, 9'dan önce gelir.",
  ),
  "javascript|stable sort": t(
    'const d = [["Ece", 2], ["Can", 1], ["Ali", 2]];\nd.sort((a, b) => a[1] - b[1]);\nconsole.log(d.map((x) => x[0]).join()); // Can,Ece,Ali',
    "Önce ada, sonra puana göre sıralamada ilk sıranın korunmasını sağlar.",
    "Eşit öğelerin yerinin rastgele olacağını varsayıp gereksiz ek alan taşımak.",
  ),
  "javascript|object": t(
    'const kitap = { ad: "Masallar", sayfa: 120 };\nconsole.log(kitap.ad); // Masallar',
    "Birbirine ait bilgileri tek adla taşır.",
    "İki nesneyi === ile karşılaştırmak. İçerikleri aynı olsa da ayrı nesneler eşit değildir.",
    [
      "cpp|struct",
      "struct alanları derlemede sabittir; nesneye sonradan özellik eklenebilir.",
    ],
  ),
  "javascript|property": t(
    'const k = { ad: "Ece" };\nk.yas = 19;\nconsole.log(k["yas"]); // 19',
    "Nesnenin her bilgisine adıyla ulaştırır.",
    'Ad bir değişkendeyken nokta kullanmak. k.alan "alan" adlı özelliği arar; k[alan] yazılır.',
  ),
  "javascript|method": t(
    "const hesap = {\n  bakiye: 50,\n  ekle(x) { this.bakiye += x; },\n};\nhesap.ekle(20);\nconsole.log(hesap.bakiye); // 70",
    "Veriyi ve o veriyle yapılan işi bir arada tutar.",
    "Metodu ok fonksiyonu olarak yazmak. O zaman this nesneyi göstermez.",
  ),
  "javascript|optional chaining": t(
    "const uye = {};\nconsole.log(uye.adres?.il); // undefined",
    "Eksik ara nesnede programın hata vermesini önler.",
    "Her erişime ?. koymak. Mutlaka olması gereken verinin eksikliği gizlenir.",
  ),
  "javascript|reference": t(
    "const a = { puan: 1 };\nconst b = a;\nb.puan = 9;\nconsole.log(a.puan); // 9",
    "Neden bir yerde yapılan değişikliğin başka yerde göründüğünü açıklar.",
    "b = a yazınca kopya oluştuğunu sanmak. İki ad aynı nesneyi gösterir.",
    [
      "cpp|reference",
      "C++ başvurusu bir değişkenin ikinci adıdır ve sonradan başkasına bağlanamaz.",
    ],
  ),
  "javascript|shallow copy": t(
    'const a = { ad: "Ece", adres: { il: "İzmir" } };\nconst b = { ...a };\nb.adres.il = "Ankara";\nconsole.log(a.adres.il); // Ankara',
    "İlk düzeyi hızlıca kopyalar; tek düzeyli nesnede yeterlidir.",
    "İçteki nesnenin de kopyalandığını sanmak. İki kopya aynı iç nesneyi paylaşır.",
    ["javascript|deep copy", "Derin kopyada iç nesneler de ayrılır."],
  ),
  "javascript|deep copy": t(
    'const a = { adres: { il: "İzmir" } };\nconst b = structuredClone(a);\nb.adres.il = "Ankara";\nconsole.log(a.adres.il); // İzmir',
    "Kopyada yapılan değişikliğin özgün veriye geçmesini önler.",
    "Fonksiyon içeren nesnede structuredClone kullanmak. Fonksiyonlar kopyalanamaz ve hata oluşur.",
    ["javascript|shallow copy", "Sığ kopya yalnız ilk düzeyi ayırır."],
  ),
  "javascript|destructuring": t(
    'const { ad, yas } = { ad: "Can", yas: 21 };\nconst [ilk] = [7, 8];\nconsole.log(ad, yas, ilk); // Can 21 7',
    "Gerekli parçaları tek satırda adlandırır.",
    "Nesnede yanlış ad yazmak. Hata oluşmaz, değişken undefined olur.",
  ),
  "javascript|spread": t(
    "const a = [1, 2];\nconsole.log([...a, 3].join()); // 1,2,3",
    "Özgün diziyi değiştirmeden ekleme yapılmış yeni dizi verir.",
    "Aynı üç noktayı her yerde aynı sanmak. Parametrede toplar, çağrıda ve dizide açar.",
    [
      "javascript|rest parameter",
      "Toplama parametresi tersini yapar: değerleri dizide toplar.",
    ],
  ),
  "javascript|rest parameter": t(
    "const topla = (...s) => s.reduce((t, x) => t + x, 0);\nconsole.log(topla(1, 2, 3)); // 6",
    "Kaç değer geleceği bilinmeyen fonksiyonu yazdırır.",
    "Son sıraya koymamak. Toplama parametresinden sonra başka parametre yazılamaz.",
    ["javascript|spread", "Yayma, diziyi tek tek değerlere açar."],
  ),
  "javascript|set": t(
    "const s = new Set([3, 3, 5]);\nconsole.log(s.size); // 2",
    'Yinelenen değerleri atar, "var mı" sorusunu hızlı yanıtlar.',
    "İçeriği aynı iki nesnenin tek sayılacağını sanmak. Nesneler başvuruya göre karşılaştırılır.",
    [
      "tsql|distinct",
      "DISTINCT yinelenen satırları, Set yinelenen değerleri atar.",
    ],
  ),
  "javascript|immutable": t(
    'let m = "kedi";\nm.toUpperCase();\nconsole.log(m); // kedi',
    "Metnin başka yerde habersiz değişmeyeceğini güvenceye alır.",
    "Metot sonucunu atamamak. m = m.toUpperCase() yazılmalıdır.",
  ),
  "javascript|separator": t(
    'console.log("a;b".split(";").length); // 2\nconsole.log(["a", "b"].join("-")); // a-b',
    "Tek satırlık veriyi parçalara böler, parçaları yeniden birleştirir.",
    "Ayırıcının verinin içinde de geçebileceğini unutmak.",
  ),
  "javascript|exception": t(
    "try {\n  null.ad;\n} catch (e) {\n  console.log(e.name); // TypeError\n}",
    "Yanlış sonuçla sürmek yerine sorunu görünür kılar.",
    "Boş catch yazmak. Hata olur ama kimse öğrenmez.",
  ),
  "javascript|throw": t(
    'function yas(n) {\n  if (n < 0) throw new Error("Yaş eksi olamaz");\n  return n;\n}\ntry {\n  yas(-1);\n} catch (e) {\n  console.log(e.message); // Yaş eksi olamaz\n}',
    "Fonksiyonun işini yapamadığını çağırana kesin olarak bildirir.",
    'throw "metin" yazmak. Error nesnesi kullanılmazsa hatanın yeri bilinmez.',
  ),
  "javascript|catch": t(
    'try {\n  JSON.parse("{bozuk");\n} catch (e) {\n  console.log("Veri okunamadı"); // Veri okunamadı\n}',
    "Hata olunca programın düzgün bir yolla sürmesini sağlar.",
    "Çok uzun bir bloğu tek try içine almak. Hatanın hangi satırdan geldiği anlaşılmaz.",
  ),
  "javascript|javascript object notation": t(
    'const m = JSON.stringify({ ad: "Ece", yas: 19 });\nconsole.log(m); // {"ad":"Ece","yas":19}',
    "Programların veriyi metin olarak alıp vermesini sağlar.",
    "JSON içinde tek tırnak ya da son virgül kullanmak. İkisi de geçersizdir.",
    [
      "javascript|object",
      "Nesne bellekteki veridir; JSON onun metin biçimidir.",
    ],
  ),
  "javascript|serialization": t(
    "console.log(JSON.stringify([1, undefined])); // [1,null]",
    "Nesneyi kaydetmek ya da göndermek için metne çevirir.",
    "Fonksiyon ve undefined değerlerinin korunacağını sanmak. Nesnede atlanır, dizide null olurlar.",
    ["javascript|parsing", "Çözümleme ters yöndedir: metinden veri üretir."],
  ),
  "javascript|parsing": t(
    "const v = JSON.parse('{\"adet\": 3}');\nconsole.log(v.adet + 1); // 4",
    "Gelen metni kullanılabilir veriye dönüştürür.",
    "try içine almamak. Bozuk metinde JSON.parse hata fırlatır.",
    ["javascript|serialization", "Metne çevirme ters yöndedir."],
  ),
  "javascript|document object model": t(
    'document.querySelector("h1").textContent = "Merhaba";',
    "Kodun sayfadaki yazıyı, düğmeyi ve listeyi değiştirmesini sağlar.",
    "Öğe sayfada oluşmadan aramak. querySelector o zaman null verir.",
  ),
  "javascript|selector": t(
    'document.querySelector("#kaydet"); // kimliğe göre\ndocument.querySelectorAll(".satir"); // sınıfa göre',
    "Sayfadaki öğeyi CSS ile aynı yazımla buldurur.",
    "Sınıf için nokta, kimlik için # koymayı unutmak.",
  ),
  "javascript|event": t(
    'dugme.addEventListener("click", (olay) => {\n  console.log(olay.type);\n});',
    "Programın kullanıcının yaptığına yanıt vermesini sağlar.",
    "Klavye kullananı unutmak. Tıklanan div yerine button kullanılırsa Enter ve boşluk da çalışır.",
  ),
  "javascript|event listener": t(
    'const yaz = () => console.log("tıklandı");\ndugme.addEventListener("click", yaz);\ndugme.removeEventListener("click", yaz);',
    "Olay ile yapılacak işi birbirine bağlar.",
    "Kaldırırken yeni bir fonksiyon vermek. Aynı fonksiyon verilmezse dinleyici kalkmaz.",
  ),
  "javascript|event bubbling": t(
    'liste.addEventListener("click", () => console.log("liste"));\n// Listenin içindeki düğmeye tıklanınca da çalışır.',
    "Tek dinleyicinin içteki bütün öğeleri duymasını sağlar.",
    "Dıştaki dinleyicinin neden çalıştığını anlamadan stopPropagation eklemek.",
  ),
  "javascript|event delegation": t(
    'liste.addEventListener("click", (e) => {\n  const satir = e.target.closest("li");\n  if (satir) satir.classList.toggle("bitti");\n});',
    "Sonradan eklenen satırlar için yeni dinleyici gerekmez.",
    "Yalnız e.target'a bakmak. Satırın içindeki simgeye tıklanınca satır bulunamaz; closest kullanılır.",
  ),
  "javascript|submit": t(
    'form.addEventListener("submit", (e) => {\n  e.preventDefault();\n  kaydet();\n});',
    "Düğme ve Enter ile gönderimi tek yerde yakalar.",
    "preventDefault yazmamak. Sayfa yenilenir ve girilenler kaybolur.",
  ),
  "javascript|validation": t(
    'const eposta = "ece@";\nconsole.log(/^\\S+@\\S+\\.\\S+$/.test(eposta)); // false',
    "Yanlış veriyi kaydetmeden önce kullanıcıya düzeltme fırsatı verir.",
    "Denetimi yalnız tarayıcıda yapmak. Sunucu da aynı denetimi yapmalıdır.",
  ),
  "javascript|local storage": t(
    'localStorage.setItem("tema", "koyu");\nlocalStorage.getItem("tema"); // "koyu"',
    "Sayfa kapansa da küçük ayarları hatırlatır.",
    "Parola saklamak ya da nesneyi çevirmeden yazmak. Yalnız metin tutulur ve sayfadaki her kod okuyabilir.",
  ),
  "javascript|key": t(
    'const fiyat = new Map([["elma", 30]]);\nconsole.log(fiyat.get("elma")); // 30',
    "Değeri sırasını bilmeden adıyla buldurur.",
    'Büyük ve küçük harfi aynı saymak. "Elma" ile "elma" ayrı anahtarlardır.',
    [
      "tsql|primary key",
      "Birincil anahtar tablodaki satırı tek başına belirler.",
    ],
  ),
  "javascript|asynchronous": t(
    'setTimeout(() => console.log("sonra"), 0); // sonra\nconsole.log("önce"); // önce',
    "Uzun süren iş beklenirken sayfanın donmasını önler.",
    "Sonucu hemen kullanmak. Asenkron işin sonucu bir sonraki satırda henüz yoktur.",
    ["javascript|synchronous", "Senkron iş bitmeden sonraki satıra geçilmez."],
  ),
  "javascript|synchronous": t(
    'console.log("bir"); // bir\nconsole.log("iki"); // iki',
    "Sırayı tahmin etmeyi kolaylaştırır; kodun çoğu böyledir.",
    "Uzun bir hesabı senkron yapmak. O sürede sayfa tıklamalara yanıt vermez.",
    ["javascript|asynchronous", "Asenkron işin sonucu daha sonra gelir."],
  ),
  "javascript|timer": t(
    'const no = setTimeout(() => console.log("çalışmaz"), 1000);\nclearTimeout(no);\nconsole.log("iptal edildi"); // iptal edildi',
    "İşi geciktirir ya da belli aralıkla yineler.",
    "Sürenin kesin olduğunu sanmak. Verilen süre en az bekleme süresidir.",
  ),
  "javascript|promise": t(
    "const p = Promise.resolve(5);\np.then((x) => console.log(x)); // 5",
    "Henüz gelmemiş sonucu elde tutulabilen bir değere dönüştürür.",
    "Promise'i sonucun kendisi sanmak. İçindeki değer then ya da await ile alınır.",
  ),
  "javascript|fulfilled": t(
    'Promise.resolve("tamam").then((s) => console.log(s)); // tamam',
    "Başarılı sonucun hangi yoldan geleceğini belirtir.",
    "Sonucun sonradan değişebileceğini sanmak. Bir Promise yalnız bir kez sonuçlanır.",
    ["javascript|rejected", "Reddedilen Promise catch yolundan gelir."],
  ),
  "javascript|rejected": t(
    'Promise.reject(new Error("ağ yok"))\n  .catch((e) => console.log(e.message)); // ağ yok',
    "Asenkron hatanın da yakalanabilmesini sağlar.",
    "catch yazmamak. Hata yakalanmamış olarak kalır ve kullanıcı bir şey göremez.",
    ["javascript|fulfilled", "Tamamlanan Promise then yolundan gelir."],
  ),
  "javascript|async function": t(
    "async function getir() {\n  return 7;\n}\ngetir().then((x) => console.log(x)); // 7",
    "Asenkron adımları yukarıdan aşağı okunur biçimde yazdırır.",
    "Doğrudan değer beklemek. getir() bir Promise döndürür.",
  ),
  "javascript|await": t(
    "async function calis() {\n  const x = await Promise.resolve(3);\n  console.log(x * 2); // 6\n}\ncalis();",
    "Promise'in sonucunu sıradan bir değer gibi kullandırır.",
    "await yazmayı unutmak. Değişkende değer yerine Promise kalır.",
  ),
  "javascript|request": t(
    'const yanit = await fetch("/api/kitaplar");',
    "Sunucudaki veriyi istemek ya da göndermek için kullanılır.",
    "Ağın hep çalıştığını varsaymak. İstek try içinde yapılır.",
    ["javascript|response", "Yanıt, sunucunun isteğe verdiği karşılıktır."],
  ),
  "javascript|response": t(
    'const yanit = await fetch("/api/kitaplar");\nif (!yanit.ok) throw new Error(`Durum: ${yanit.status}`);\nconst kitaplar = await yanit.json();',
    "Verinin yanında işin başarılı olup olmadığını da bildirir.",
    "ok denetimini atlamak. fetch, 404 yanıtında hata fırlatmaz.",
    ["javascript|request", "İstek senden sunucuya gider."],
  ),
  "javascript|status code": t(
    "const basarili = (kod) => kod >= 200 && kod < 300;\nconsole.log(basarili(204), basarili(404)); // true false",
    "Yanıtın içine bakmadan sonucu anlatır.",
    "Yalnız 200'ü başarı saymak. 201 ve 204 de başarılı yanıtlardır.",
  ),
  "javascript|cross-origin resource sharing": t(
    "// Sunucunun yanıt başlığı:\n// Access-Control-Allow-Origin: https://ornek.com",
    "Bir sitenin, izni olmadan başka sitedeki veriyi okumasını engeller.",
    "Sorunu tarayıcı kodunda çözmeye çalışmak. İzni isteğin gittiği sunucu verir.",
  ),
  "javascript|event loop": t(
    'setTimeout(() => console.log("görev"), 0); // görev\nPromise.resolve().then(() => console.log("mikro")); // mikro\nconsole.log("yığın"); // yığın\n// Sıra: yığın, mikro, görev',
    "Asenkron kodun hangi sırayla çalışacağını açıklar.",
    "0 ms süreli zamanlayıcının hemen çalışacağını sanmak. Önce eldeki kod ve mikro görevler biter.",
  ),
  "javascript|call stack": t(
    'const ic = () => "iç";\nconst dis = () => ic() + " bitti";\nconsole.log(dis()); // iç bitti',
    "Hangi fonksiyonun hangisini çağırdığını izletir.",
    "Durma koşulu olmayan özyineleme yazmak. Yığın dolar ve RangeError oluşur.",
    [
      "cpp|call stack",
      "Aynı fikirdir; C++'ta yığın taşması yakalanabilir bir hata yerine tanımsız davranıştır.",
    ],
  ),
  "javascript|microtask": t(
    'queueMicrotask(() => console.log("sonra")); // sonra\nconsole.log("şimdi"); // şimdi',
    "Eldeki kod biter bitmez, yeni göreve geçmeden iş yaptırır.",
    "Kendini sürekli yeniden ekleyen mikro görev yazmak. Görevlere sıra gelmez ve sayfa donar.",
    ["javascript|task", "Görev, mikro görevlerin hepsi bitince alınır."],
  ),
  "javascript|task": t(
    'setTimeout(() => console.log("ikinci"), 0); // ikinci\nconsole.log("birinci"); // birinci',
    "Tıklama ve zamanlayıcı işlerinin sırasını belirler.",
    "Uzun süren görev yazmak. O bitene kadar ekran yenilenmez.",
    ["javascript|microtask", "Mikro görevler sıradaki görevden önce çalışır."],
  ),
  "javascript|module": t(
    '// hesap.js\nexport const kdv = 0.2;\n// ana.js\nimport { kdv } from "./hesap.js";',
    "Kodu dosyalara böler, adların birbirine karışmasını önler.",
    'HTML\'de type="module" yazmamak. import satırı yazım hatası verir.',
  ),
  "javascript|export": t(
    "export function topla(a, b) {\n  return a + b;\n}",
    "Dosyanın dışarıya verdiği adları açıkça gösterir.",
    "Her şeyi dışa açmak. İç ayrıntı da başkasının kullandığı bir söze dönüşür.",
    ["javascript|import", "İçe alma, açılan adı kullanan taraftır."],
  ),
  "javascript|import": t(
    'import { topla } from "./hesap.js";',
    "Başka dosyadaki işi yeniden yazmadan kullandırır.",
    "Tarayıcıda dosya yolunun başındaki ./ işaretini ya da uzantıyı unutmak.",
    [
      "cpp|preprocessor directive",
      "#include dosyanın metnini kopyalar; import yalnız açılan adları bağlar.",
    ],
  ),
  "javascript|class": t(
    "class Hesap {\n  bakiye = 0;\n  yatir(x) { this.bakiye += x; }\n}\nconst h = new Hesap();\nh.yatir(50);\nconsole.log(h.bakiye); // 50",
    "Aynı alanları ve işleri taşıyan nesneleri tek yerde tanımlatır.",
    "new yazmadan çağırmak. TypeError oluşur.",
    [
      "cpp|class",
      "C++ sınıfında türler derlemede denetlenir; JavaScript sınıfı prototiplerle çalışır.",
    ],
  ),
  "javascript|instance": t(
    "class Nokta {}\nconst p = new Nokta();\nconsole.log(p instanceof Nokta); // true",
    "Her nesnenin kendi değerlerini ayrı tutmasını sağlar.",
    "Bir örnekteki değişikliğin diğerlerine geçeceğini sanmak.",
  ),
  "javascript|constructor": t(
    'class Kisi {\n  constructor(ad) { this.ad = ad; }\n}\nconsole.log(new Kisi("Ece").ad); // Ece',
    "Nesnenin eksiksiz başlamasını sağlar.",
    "Alt sınıfta super() çağırmadan this kullanmak. ReferenceError oluşur.",
  ),
  "javascript|private field": t(
    "class Kasa {\n  #para = 10;\n  goster() { return this.#para; }\n}\nconsole.log(new Kasa().goster()); // 10",
    "Verinin yalnız sınıfın metotlarıyla değişmesini sağlar.",
    "Adın başına alt çizgi koymanın yettiğini sanmak. _para dışarıdan yine değiştirilebilir.",
    ["cpp|encapsulation", "C++'ta aynı amaç private bölümüyle sağlanır."],
  ),
  "javascript|inheritance": t(
    'class Hayvan { ses() { return "?"; } }\nclass Kedi extends Hayvan {}\nconsole.log(new Kedi().ses()); // ?',
    "Ortak davranışı bir kez yazdırır.",
    '"Bir tür ... değildir" ilişkisinde kalıtım kullanmak. Araba bir motor değildir, motoru vardır.',
  ),
  "javascript|prototype": t(
    'const temel = { selam: "merhaba" };\nconst n = Object.create(temel);\nconsole.log(n.selam); // merhaba',
    "Metotların her nesnede yinelenmeden paylaşılmasını sağlar.",
    "Yazmanın da prototipi değiştirdiğini sanmak. Atama, nesnenin kendisine yeni özellik ekler.",
  ),
  "javascript|overriding": t(
    'class A { ad() { return "A"; } }\nclass B extends A { ad() { return "B" + super.ad(); } }\nconsole.log(new B().ad()); // BA',
    "Alt sınıfın ortak davranışı kendine göre değiştirmesini sağlar.",
    "Metodun adını yanlış yazmak. Hata oluşmaz, üst sınıfın metodu çalışır.",
    [
      "cpp|override",
      "C++'ta override sözcüğü yanlış adı derleyiciye yakalatır; JavaScript uyarmaz.",
    ],
  ),
  "javascript|debugging": t(
    'const fiyat = "20";\nconsole.log(typeof fiyat, fiyat + 5); // string 205',
    "Tahmin yerine değeri ve türü görerek nedeni bulursun.",
    "Aynı anda birkaç yeri değiştirmek. Sorunu hangisinin çözdüğü anlaşılmaz.",
  ),
  "javascript|breakpoint": t(
    "function topla(a, b) {\n  debugger; // geliştirici araçları açıksa burada durur\n  return a + b;\n}\nconsole.log(topla(1, 2)); // 3",
    "O andaki bütün değişkenleri tek seferde gösterir.",
    "debugger satırını bitmiş programda unutmak.",
  ),
  "javascript|stack trace": t(
    'function bol() {\n  throw new Error("sıfıra bölme");\n}\ntry {\n  bol();\n} catch (e) {\n  console.log(e.stack.includes("bol")); // true\n}',
    "Hatanın hangi çağrı yolundan geldiğini gösterir.",
    "Yalnız ilk satırı okumak. Yanlış değeri veren yer çoğu kez alttaki çağrılardadır.",
  ),
  "javascript|cross-site scripting": t(
    "kutu.textContent = yorum; // güvenli: yalnız yazı\n// kutu.innerHTML = yorum;   yorumdaki kod çalışabilir",
    "Kullanıcı metninin sayfayı ele geçirmesini önlemek için bilinmelidir.",
    "Dışarıdan gelen metni innerHTML ile basmak.",
  ),
  "javascript|allowlist": t(
    'const izinli = new Set(["ad", "puan"]);\nconsole.log(izinli.has("puan"), izinli.has("parola")); // true false',
    "Beklenmeyen her değeri kendiliğinden reddeder.",
    "Tersini yapıp yalnız bilinen kötü değerleri yasaklamak. Unutulan bir değer içeri girer.",
  ),
  "javascript|escaping": t(
    'const m = "<b>";\nconsole.log(m.replaceAll("<", "&lt;")); // &lt;b>',
    "Özel karakterin kod değil yazı olarak görünmesini sağlar.",
    "Kaçış işini elle ve eksik yapmak. Sayfaya yazarken textContent bunu gerektirmez.",
  ),
  "javascript|state": t(
    'const durum = { sepet: [] };\ndurum.sepet.push("kalem");\nconsole.log(durum.sepet.length); // 1',
    "Ekranı tek bir gerçek kaynağa bağlar.",
    "Aynı bilgiyi hem sayfada hem değişkende tutmak. İkisi zamanla ayrışır.",
    ["javascript|render", "Çizim, durumu ekrana yansıtan adımdır."],
  ),
  "javascript|render": t(
    "const ciz = (d) => `Sepette ${d.adet} ürün`;\nconsole.log(ciz({ adet: 2 })); // Sepette 2 ürün",
    "Durum değişince ekranın nasıl görüneceğini tek yerde anlatır.",
    "Durumu değiştirip yeniden çizmeyi unutmak. Ekranda eski bilgi kalır.",
  ),
  "javascript|pure function": t(
    "const indir = (fiyat) => fiyat * 0.5;\nconsole.log(indir(80), indir(80)); // 40 40",
    "Denemesi kolaydır; sonucu yalnız girdisine bağlıdır.",
    "İçeride verilen diziyi değiştirmek. Fonksiyon artık saf değildir.",
  ),
  "javascript|requirement": t(
    '// Gereksinim: 10\'dan az puan "zayıf" yazsın.\nconst yaz = (p) => (p < 10 ? "zayıf" : "yeterli");\nconsole.log(yaz(9), yaz(10)); // zayıf yeterli',
    "Yapılan işin doğru olup olmadığını denetlemeyi sağlar.",
    '"Güzel çalışsın" gibi ölçülemeyen bir istek yazmak.',
  ),
  "javascript|minimum viable product": t(
    'const isler = [];\nisler.push("ödev"); // ekle\nconsole.log(isler.join()); // ödev\n// Tarih, renk ve arama sonraki sürüme kalır.',
    "Yarım kalmış çok özellik yerine çalışan küçük bir program verir.",
    "Ana iş bitmeden süslemeye başlamak.",
  ),
  "javascript|truthy": t(
    'console.log(Boolean("0"), Boolean([])); // true true',
    "Koşula true yazmadan “değer var mı?” diye sorabilmeni sağlar.",
    "Boş diziyi yanlış saymak. Boş dizi de bir nesnedir ve doğru sayılır.",
  ),
  "javascript|falsy": t(
    'console.log([0, "", null, 5].filter(Boolean).join()); // 5',
    "Boş alan ve olmayan değer aynı koşulla elenebilir.",
    "0 geçerliyken sayi || 10 yazmak. 0 kaybolur; ?? kullanılmalıdır.",
  ),
  "javascript|nested array": t(
    'const t = [["a", "b"], ["c", "d"]];\nconsole.log(t[1][0]); // c',
    "Tahta, takvim ve tablo gibi satırlı veriyi anlatır.",
    "Array(3).fill([]) yazmak. Üç satır da aynı dizi olur.",
  ),
  "javascript|flatten": t(
    "console.log([[1, 2], [3]].flat().join()); // 1,2,3",
    "Gruplardan gelen sonuçları tek listede toplar.",
    "flat() yöntemini bütün katları açar sanmak. Verilmezse yalnız bir kat açılır.",
  ),
  "javascript|duplicate": t(
    "console.log([...new Set([1, 2, 2])].join()); // 1,2",
    "Aynı kaydın iki kez işlenmesini önlemek için önce fark edilmesi gerekir.",
    "İçeriği aynı iki nesneyi yinelenen sanmak. Set onları ayrı sayar.",
  ),
  "javascript|map object": t(
    'const m = new Map([["a", 1]]);\nm.set("b", 2);\nconsole.log(m.get("b"), m.size); // 2 2',
    "Anahtarı bilinen kaydı diziyi baştan aramadan bulur.",
    'm["a"] = 1 yazmak. Bu, çift eklemez; set kullanılmalıdır.',
    ["javascript|map", "map metodu diziyi dönüştürür, Map ise çift saklar."],
  ),
  "javascript|this binding": t(
    'const k = { ad: "Ada", yaz() { return this.ad; } };\nconsole.log(k.yaz()); // Ada',
    "Aynı metodun birçok nesnede kendi verisiyle çalışmasını sağlar.",
    "this'i fonksiyonun yazıldığı nesne sanmak. Çağrının biçimi belirler.",
  ),
  "javascript|bind": t(
    "function oku() { return this.n; }\nconst f = oku.bind({ n: 7 });\nconsole.log(f()); // 7",
    "Callback olarak verilen metodun nesnesini korur.",
    "bind sonucunu saklamamak. Asıl fonksiyon değişmez.",
  ),
  "javascript|strict mode": t(
    "function f() { return this; }\nconsole.log(f()); // undefined",
    "Sessizce geçen hataları görünür yapar. Modül ve sınıflarda kendiliğinden açıktır.",
    '"use strict" satırını dosyanın ortasına yazmak. Yalnız en başta geçerlidir.',
  ),
  "javascript|recursion": t(
    "const f = (n) => (n <= 1 ? 1 : n * f(n - 1));\nconsole.log(f(4)); // 24",
    "Derinliği bilinmeyen yapılar, örneğin klasörler, birkaç satırda gezilir.",
    "Düz bir liste için kullanmak. Orada döngü daha açıktır.",
    [
      "javascript|base case",
      "Durma koşulu, özyinelemenin kendini çağırmayı bıraktığı durumdur.",
    ],
  ),
  "javascript|base case": t(
    'const say = (n) => (n === 0 ? "bitti" : say(n - 1));\nconsole.log(say(3)); // bitti',
    "Özyinelemenin bir yerde bitmesini sağlar.",
    "Koşula hiç uğramayan bir adım seçmek: 5'ten ikişer azalıp 0'ı beklemek.",
  ),
  "javascript|stack overflow": t(
    'const f = () => f();\ntry { f(); } catch { console.log("durdu"); } // durdu',
    "Sınır, bitmeyen özyinelemenin bütün belleği tüketmesini önler.",
    "Sınırı büyütmeyi çözüm sanmak. Neden çoğu zaman eksik durma koşuludur.",
  ),
  "javascript|regular expression": t(
    'console.log(/^\\d{4}$/.test("2026")); // true',
    "Metindeki biçimi karakter karakter gezmeden denetler.",
    "^ ve $ yazmayı unutmak. O zaman biçimin metnin içinde geçmesi yeter.",
  ),
  "javascript|capturing group": t(
    'console.log("24.12".match(/(\\d+)\\.(\\d+)/)[2]); // 12',
    "Eşleşen metnin yalnız istenen parçasını verir.",
    "Grup numarasını 0'dan saymak. 0 eşleşmenin tamamıdır, ilk grup 1'dir.",
  ),
  "javascript|flag": t(
    'console.log("a1b2".match(/\\d/g).length); // 2',
    "Aynı kalıbın bütün eşleşmeleri aramasını ya da harf boyunu önemsememesini sağlar.",
    "g yazmadan bütün eşleşmeleri beklemek. Yalnız ilki gelir.",
  ),
  "javascript|utc": t(
    'console.log(new Date("2026-12-24T09:00:00Z").getUTCHours()); // 9',
    "Farklı ülkelerdeki bilgisayarlar aynı anı aynı sayıyla yazar.",
    "Ekranda da UTC göstermek. Kullanıcı kendi yerel saatini bekler.",
  ),
  "javascript|timestamp": t(
    'console.log(new Date("1970-01-02T00:00:00Z").getTime()); // 86400000',
    "İki anı sıralamak ve farkını almak tek bir çıkarma olur.",
    "Saniye sanmak. JavaScript milisaniye kullanır.",
  ),
  "javascript|iso 8601": t(
    'const l = ["2027-01-02", "2026-12-30"];\nconsole.log(l.sort()[0]); // 2026-12-30',
    "Metin olarak sıralanınca tarihler de doğru sıraya girer.",
    "02.01.2027 biçiminde saklamak. Hem sırası bozulur hem de gün ile ay karışabilir.",
  ),
  "javascript|sessionstorage": t(
    'sessionStorage.setItem("adim", "2");\nconst adim = Number(sessionStorage.getItem("adim"));',
    "Yenilemede kaybolmayan ama sekmeyle birlikte silinen veri için uygundur.",
    "Kalıcı ayarı buraya yazmak. Sekme kapanınca kaybolur.",
    ["javascript|local storage", "LocalStorage tarayıcı kapansa da durur."],
  ),
  "javascript|lifetime": t(
    "const say = () => { let n = 0; return ++n; };\nconsole.log(say(), say()); // 1 1",
    "Verinin nerede saklanacağı, ne kadar süre gerektiğine göre seçilir.",
    "Fonksiyonun içindeki değişkenin bir sonraki çağrıya kalacağını sanmak.",
  ),
  "javascript|timeout": t(
    'const b = (ms, v) => new Promise((r) => setTimeout(r, ms, v));\nPromise.race([b(50, "veri"), b(1, "aşım")]).then((s) => console.log(s)); // aşım',
    "Kullanıcı yanıt vermeyen bir işi sonsuza kadar beklemez.",
    "Süre dolunca işin de durduğunu sanmak. race yalnız sonucu yok sayar.",
  ),
  "javascript|exponential backoff": t(
    "console.log([1, 2, 3].map((i) => 100 * 2 ** i).join()); // 200,400,800",
    "Zorlanan sunucuya her seferinde daha çok zaman tanır.",
    "Deneme sayısına sınır koymamak.",
  ),
  "javascript|race condition": t(
    "let son = 0;\nconst yeniMi = (no) => no === son;\nson = 2;\nconsole.log(yeniMi(1), yeniMi(2)); // false true",
    "Bu durumu tanımak, eski yanıtın yeni sonucu ezmesini önler.",
    "Bilgisayarında çalıştı diye sorun yok sanmak. Sıra yavaş ağda değişir.",
  ),
  "javascript|debounce": t(
    'let z;\nconst ara = (m) => { clearTimeout(z); z = setTimeout(() => {\n  console.log(m); // ev\n}, 1); };\nara("e");\nara("ev");',
    "Yazma durunca tek istek gönderilir.",
    "Her olayda yeni bir sarılmış fonksiyon üretmek. Zamanlayıcılar birbirini iptal edemez.",
    [
      "javascript|throttle",
      "Seyreltme, iş sürerken de belli aralıkla çalışır.",
    ],
  ),
  "javascript|throttle": t(
    'let acik = true;\nconst f = () => { if (!acik) return; acik = false;\n  console.log("bir kez"); // bir kez\n};\nf();\nf();',
    "Kaydırma gibi sık olaylarda işi azaltır ama ekranı güncel tutar.",
    "Arama kutusunda kullanmak. İlk harfte hemen istek gider.",
  ),
  "javascript|iterator": t(
    'const y = ["a"][Symbol.iterator]();\nconsole.log(y.next().value, y.next().done); // a true',
    "for...of döngüsü dizi, metin ve Map için aynı biçimde çalışır.",
    "Biten yineleyiciyi baştan gezmeye çalışmak. Başa dönmez.",
  ),
  "javascript|generator": t(
    "function* say() { yield 1; yield 2; }\nconsole.log([...say()].join()); // 1,2",
    "Değerler ancak istenince hesaplanır; sonsuz dizi bile yazılabilir.",
    "function sözcüğünden sonra yıldızı unutmak.",
  ),
  "javascript|iterable": t(
    'console.log([..."ay"].join("-")); // a-y',
    "Yayma, for...of ve Set gibi araçlar gezilebilir her değerle çalışır.",
    "Olağan nesneyi for...of ile gezmek. Önce Object.entries kullan.",
  ),
  "javascript|unit test": t(
    'const kare = (n) => n * n;\nconsole.log(kare(3) === 9 ? "geçti" : "kaldı"); // geçti',
    "Değişiklikten sonra eski davranışın bozulup bozulmadığını hemen gösterir.",
    "Beklenen değeri programın çıktısından kopyalamak.",
  ),
  "javascript|regression test": t(
    "const ort = (l) => (l.length ? l.reduce((a, b) => a + b) / l.length : 0);\nconsole.log(ort([])); // 0",
    "Bir kez düzeltilen hatanın sessizce geri dönmesini engeller.",
    "Sınamayı düzeltmeden sonra yazıp kaldığını hiç görmemek.",
  ),
  "javascript|edge case": t(
    "console.log(Math.max(...[])); // -Infinity",
    "Hataların büyük bölümü boş liste, 0 ve son öğe gibi uçlardadır.",
    "Yalnız olağan örneklerle denemek.",
  ),
  "javascript|cache": t(
    "const m = new Map();\nlet is = 0;\nconst kare = (n) => m.get(n) ?? (is++, m.set(n, n * n), n * n);\nkare(4);\nkare(4);\nconsole.log(is); // 1",
    "Aynı hesabı yinelemeyerek süre kazandırır.",
    "Sonucu değişebilen işleri saklamak. Eski bilgi gösterilir.",
  ),
  "javascript|bottleneck": t(
    "let is = 0;\nfor (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) is++;\nconsole.log(is); // 10000",
    "Yalnız bu bölümü hızlandırmak toplam süreyi belirgin biçimde kısaltır.",
    "Ölçmeden tahmin etmek.",
  ),
  "javascript|profiling": t(
    "const bas = performance.now();\nconst sure = performance.now() - bas;\nconsole.log(sure >= 0); // true",
    "Değiştirilecek yeri tahmine bırakmaz.",
    "Tek ölçüme güvenmek. Süre her çalıştırmada değişir.",
  ),
};
