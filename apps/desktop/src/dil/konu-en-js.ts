/**
 * JavaScript etkileşimli konularının İngilizce metinleri (0.9.5). Anahtar, sayıları ve tırnaklı değerleri yer tutucuya
 * çevrilmiş Türkçe cümledir (lessons/etkilesim/ceviri.ts). Yalnız dil denemesinde yüklenir; bir insan henüz gözden
 * geçirmedi.
 */
export const KONU_EN_JS: Record<string, string> = {
  "Döngüde toplam nasıl değişir?": "How does the total change in the loop?",
  "Hazır anlatım: adımları PraxByte hesaplar. Kodu değiştirip çalıştırmak için dersteki örneği ya da laboratuvarı kullan.":
    "Guided example: PraxByte calculates the steps. To change and run the code, use the example in the lesson or the lab.",
  "{0}. sayı": "Number {0}",
  "Toplam {0} olsun ama bütün sayılar {1} olmasın.":
    "The total should be {0}, but not all numbers {1}.",
  "Eksi sayılar artıları götürebilir.":
    "Negative numbers can cancel positive ones.",
  "Toplam {0}'ü geçsin.": "The total should be more than {0}.",
  "Sayıları büyüt.": "Make the numbers larger.",
  "Konsola hangi sayı yazılır?": "Which number is written to the console?",
  "Her turda sıradaki sayı toplama eklenir; döngü bitince toplam yazılır.":
    "Each round adds the next number to the total; when the loop ends, the total is written.",
  "Beş sayı bir dizide duruyor. Sıra numaraları {0}'dan başlar.":
    "Five numbers are in an array. Index numbers start at {0}.",
  sayilar: "sayilar",
  toplam: "toplam",
  "**toplam** {0} ile başlar. Değeri değişeceği için **let** ile tanımlanır.":
    "**toplam** starts at {0}. Its value will change, so it is defined with **let**.",
  "{0}. tur: n = {1}. {2} + {3} = **{4}**.":
    "Round {0}: n = {1}. {2} + {3} = **{4}**.",
  "Dizi bitti, döngüden çıkıldı. Konsola **{0}** yazılır.":
    "The array is finished and the loop ends. The console shows **{0}**.",
  "{0}. tur: n = -{1}. {2} + (-{3}) = **-{4}**.":
    "Round {0}: n = -{1}. {2} + (-{3}) = **-{4}**.",
  "{0}. tur: n = -{1}. -{2} + (-{3}) = **-{4}**.":
    "Round {0}: n = -{1}. -{2} + (-{3}) = **-{4}**.",
  "Dizi bitti, döngüden çıkıldı. Konsola **-{0}** yazılır.":
    "The array is finished and the loop ends. The console shows **-{0}**.",
  "{0}. tur: n = -{1}. {2} + (-{3}) = **{4}**.":
    "Round {0}: n = -{1}. {2} + (-{3}) = **{4}**.",
  "{0}. tur: n = {1}. -{2} + {3} = **{4}**.":
    "Round {0}: n = {1}. -{2} + {3} = **{4}**.",
  "{0}. tur: n = {1}. -{2} + {3} = **-{4}**.":
    "Round {0}: n = {1}. -{2} + {3} = **-{4}**.",
  "İki değer arasında + ve -": "+ and - between two values",
  "Sol değer": "Left value",
  "{0} (sayı)": "{0} (number)",
  "{0} (metin)": "{0} (text)",
  "{0} (boş metin)": "{0} (empty text)",
  true: "true",
  null: "null",
  undefined: "undefined",
  NaN: "NaN",
  "Sağ değer": "Right value",
  İşlem: "Operation",
  "{0} + {1} işleminin sonucu {2} olsun.":
    "The result of {0} + {1} should be {2}.",
  "İki yan da sayı olmalı.": "Both sides must be numbers.",
  "undefined kullanmadan sonucu NaN yap.":
    "Make the result NaN without using undefined.",
  "Sayı türünde olup sayı olmayan bir değer var.":
    "There is a value of the type number that is not a number.",
  "Konsola ne yazılır?": "What is written to the console?",
  "+ bir yanda metin varsa birleştirir. Öteki durumlarda ve - işleminde iki yan da sayıya çevrilir.":
    "+ joins if one side is a text. In all other cases, and with -, both sides are converted to numbers.",
  "a'nın türü **number**, b'nin türü **number**.":
    "type of a: **number**, type of b: **number**.",
  number: "number",
  "Birleştirilecek metin yok. İki yan da **sayıya** çevrilir.":
    "There is no text to join. Both sides are converted to **numbers**.",
  Karar: "Decision",
  "+ ve bir yanda metin": "+ and a text on one side",
  değil: "no",
  "Sayıya çevir ve hesapla": "Convert to numbers and calculate",
  "Çevrilen değerler: **{0}** ve **{1}**.":
    "Converted values: **{0}** and **{1}**.",
  "a çevrildi": "a converted",
  "b çevrildi": "b converted",
  "Sonuç **{0}** ve türü **number**.":
    "The result is **{0}** and its type is **number**.",
  sonuç: "result",
  "Birleştirilecek metin aranmaz: - yalnız sayılarla çalışır. İki yan da **sayıya** çevrilir.":
    "Nobody looks for a text to join: - works only with numbers. Both sides are converted to **numbers**.",
  "a'nın türü **number**, b'nin türü **string**.":
    "type of a: **number**, type of b: **string**.",
  string: "string",
  "İşlem **+** ve en az bir yan metin. JavaScript iki yanı da **metne** çevirir.":
    "The operation is **+** and at least one side is a text. JavaScript converts both sides to **texts**.",
  birleştir: "join",
  "Çevrilen değerler: **'{0}'** ve **'{1}'**.":
    "Converted values: **'{0}'** and **'{1}'**.",
  "Sonuç **{0}** ve türü **string**.":
    "The result is **{0}** and its type is **string**.",
  "Çevrilen değerler: **'{0}'** ve **''**.":
    "Converted values: **'{0}'** and **''**.",
  "a'nın türü **number**, b'nin türü **boolean**.":
    "type of a: **number**, type of b: **boolean**.",
  boolean: "boolean",
  "a'nın türü **number**, b'nin türü **null**.":
    "type of a: **number**, type of b: **null**.",
  "a'nın türü **number**, b'nin türü **undefined**.":
    "type of a: **number**, type of b: **undefined**.",
  "Çevrilen değerler: **{0}** ve **NaN**.":
    "Converted values: **{0}** and **NaN**.",
  "Sonuç **NaN** ve türü **number**.":
    "The result is **NaN** and its type is **number**.",
  "a'nın türü **string**, b'nin türü **number**.":
    "type of a: **string**, type of b: **number**.",
  "a'nın türü **string**, b'nin türü **string**.":
    "type of a: **string**, type of b: **string**.",
  "a'nın türü **string**, b'nin türü **boolean**.":
    "type of a: **string**, type of b: **boolean**.",
  "Çevrilen değerler: **'{0}'** ve **'true'**.":
    "Converted values: **'{0}'** and **'true'**.",
  "Sonuç **{0}true** ve türü **string**.":
    "The result is **{0}true** and its type is **string**.",
  "{0}true": "{0}true",
  "a'nın türü **string**, b'nin türü **null**.":
    "type of a: **string**, type of b: **null**.",
  "Çevrilen değerler: **'{0}'** ve **'null'**.":
    "Converted values: **'{0}'** and **'null'**.",
  "Sonuç **{0}null** ve türü **string**.":
    "The result is **{0}null** and its type is **string**.",
  "{0}null": "{0}null",
  "a'nın türü **string**, b'nin türü **undefined**.":
    "type of a: **string**, type of b: **undefined**.",
  "Çevrilen değerler: **'{0}'** ve **'undefined'**.":
    "Converted values: **'{0}'** and **'undefined'**.",
  "Sonuç **{0}undefined** ve türü **string**.":
    "The result is **{0}undefined** and its type is **string**.",
  "{0}undefined": "{0}undefined",
  "Çevrilen değerler: **'{0}'** ve **'NaN'**.":
    "Converted values: **'{0}'** and **'NaN'**.",
  "Sonuç **{0}NaN** ve türü **string**.":
    "The result is **{0}NaN** and its type is **string**.",
  "{0}NaN": "{0}NaN",
  "Sonuç **-{0}** ve türü **number**.":
    "The result is **-{0}** and its type is **number**.",
  "Çevrilen değerler: **'{0}{1}'**.": "Converted values: **'{0}{1}'**.",
  "Çevrilen değerler: **'{0}'**.": "Converted values: **'{0}'**.",
  "Sonuç **** ve türü **string**.":
    "The result is **** and its type is **string**.",
  "Çevrilen değerler: **''** ve **'true'**.":
    "Converted values: **''** and **'true'**.",
  "Sonuç **true** ve türü **string**.":
    "The result is **true** and its type is **string**.",
  "Çevrilen değerler: **''** ve **'null'**.":
    "Converted values: **''** and **'null'**.",
  "Sonuç **null** ve türü **string**.":
    "The result is **null** and its type is **string**.",
  "Çevrilen değerler: **''** ve **'undefined'**.":
    "Converted values: **''** and **'undefined'**.",
  "Sonuç **undefined** ve türü **string**.":
    "The result is **undefined** and its type is **string**.",
  "Çevrilen değerler: **''** ve **'NaN'**.":
    "Converted values: **''** and **'NaN'**.",
  "Sonuç **NaN** ve türü **string**.":
    "The result is **NaN** and its type is **string**.",
  "a'nın türü **boolean**, b'nin türü **number**.":
    "type of a: **boolean**, type of b: **number**.",
  "a'nın türü **boolean**, b'nin türü **string**.":
    "type of a: **boolean**, type of b: **string**.",
  "Çevrilen değerler: **'true'** ve **'{0}'**.":
    "Converted values: **'true'** and **'{0}'**.",
  "Sonuç **true{0}** ve türü **string**.":
    "The result is **true{0}** and its type is **string**.",
  "true{0}": "true{0}",
  "Çevrilen değerler: **'true'** ve **''**.":
    "Converted values: **'true'** and **''**.",
  "a'nın türü **boolean**, b'nin türü **boolean**.":
    "type of a: **boolean**, type of b: **boolean**.",
  "a'nın türü **boolean**, b'nin türü **null**.":
    "type of a: **boolean**, type of b: **null**.",
  "a'nın türü **boolean**, b'nin türü **undefined**.":
    "type of a: **boolean**, type of b: **undefined**.",
  "a'nın türü **null**, b'nin türü **number**.":
    "type of a: **null**, type of b: **number**.",
  "a'nın türü **null**, b'nin türü **string**.":
    "type of a: **null**, type of b: **string**.",
  "Çevrilen değerler: **'null'** ve **'{0}'**.":
    "Converted values: **'null'** and **'{0}'**.",
  "Sonuç **null{0}** ve türü **string**.":
    "The result is **null{0}** and its type is **string**.",
  "null{0}": "null{0}",
  "Çevrilen değerler: **'null'** ve **''**.":
    "Converted values: **'null'** and **''**.",
  "a'nın türü **null**, b'nin türü **boolean**.":
    "type of a: **null**, type of b: **boolean**.",
  "a'nın türü **null**, b'nin türü **null**.":
    "type of a: **null**, type of b: **null**.",
  "a'nın türü **null**, b'nin türü **undefined**.":
    "type of a: **null**, type of b: **undefined**.",
  "a'nın türü **undefined**, b'nin türü **number**.":
    "type of a: **undefined**, type of b: **number**.",
  "Çevrilen değerler: **NaN** ve **{0}**.":
    "Converted values: **NaN** and **{0}**.",
  "a'nın türü **undefined**, b'nin türü **string**.":
    "type of a: **undefined**, type of b: **string**.",
  "Çevrilen değerler: **'undefined'** ve **'{0}'**.":
    "Converted values: **'undefined'** and **'{0}'**.",
  "Sonuç **undefined{0}** ve türü **string**.":
    "The result is **undefined{0}** and its type is **string**.",
  "undefined{0}": "undefined{0}",
  "Çevrilen değerler: **'undefined'** ve **''**.":
    "Converted values: **'undefined'** and **''**.",
  "a'nın türü **undefined**, b'nin türü **boolean**.":
    "type of a: **undefined**, type of b: **boolean**.",
  "a'nın türü **undefined**, b'nin türü **null**.":
    "type of a: **undefined**, type of b: **null**.",
  "a'nın türü **undefined**, b'nin türü **undefined**.":
    "type of a: **undefined**, type of b: **undefined**.",
  "Çevrilen değerler: **NaN** ve **NaN**.":
    "Converted values: **NaN** and **NaN**.",
  "Çevrilen değerler: **'NaN'** ve **'{0}'**.":
    "Converted values: **'NaN'** and **'{0}'**.",
  "Sonuç **NaN{0}** ve türü **string**.":
    "The result is **NaN{0}** and its type is **string**.",
  "NaN{0}": "NaN{0}",
  "Çevrilen değerler: **'NaN'** ve **''**.":
    "Converted values: **'NaN'** and **''**.",
  "== ile === aynı yanıtı verir mi?": "Do == and === give the same answer?",
  "== true, === false olsun ve metin kullanma.":
    "== should be true and === false, without using a text.",
  "Boş değerlerin ikisi birbirine gevşek eşittir.":
    "The two empty values are loosely equal to each other.",
  "İki yana aynı değeri koy ama iki sonuç da false olsun.":
    "Put the same value on both sides, but both results should be false.",
  "Bir değer kendisine bile eşit değildir.":
    "One value is not even equal to itself.",
  "Konsola ne yazılır? (iki sözcük, arada boşluk)":
    "What is written to the console? (two words with a space between them)",
  "=== türler farklıysa hemen false verir. == ise türleri birbirine çevirip yeniden karşılaştırır.":
    "=== gives false at once if the types differ. == converts the types and compares again.",
  "Türler: **number** ve **number**.": "Types: **number** and **number**.",
  "Türler aynı. **==** çevirme yapmadan karşılaştırır.":
    "The types are the same. **==** compares without converting.",
  "**===** de aynı türdeki değerleri karşılaştırır: **true**.":
    "**===** compares values of the same type too: **true**.",
  "Türler: **number** ve **string**.": "Types: **number** and **string**.",
  "**==** türler farklı olduğu için sayıya çevirir: {0} ve {1}.":
    "The types differ, so **==** converts to numbers: {0} and {1}.",
  "**===** türlerin farklı olduğunu görür ve hemen **false** verir.":
    "**===** sees that the types differ and gives **false** at once.",
  false: "false",
  "**===** de aynı türdeki değerleri karşılaştırır: **false**.":
    "**===** compares values of the same type too: **false**.",
  "Türler: **number** ve **boolean**.": "Types: **number** and **boolean**.",
  "Türler: **number** ve **null**.": "Types: **number** and **null**.",
  "**null** ve **undefined** yalnız birbirine gevşek eşittir; sayıya çevrilmezler.":
    "**null** and **undefined** are loosely equal only to each other; they are not converted to numbers.",
  "Türler: **number** ve **undefined**.":
    "Types: **number** and **undefined**.",
  "Türler: **string** ve **number**.": "Types: **string** and **number**.",
  "Türler: **string** ve **string**.": "Types: **string** and **string**.",
  "Türler: **string** ve **boolean**.": "Types: **string** and **boolean**.",
  "Türler: **string** ve **null**.": "Types: **string** and **null**.",
  "Türler: **string** ve **undefined**.":
    "Types: **string** and **undefined**.",
  "**==** türler farklı olduğu için sayıya çevirir: {0} ve NaN.":
    "The types differ, so **==** converts to numbers: {0} and NaN.",
  "Türler: **boolean** ve **number**.": "Types: **boolean** and **number**.",
  "Türler: **boolean** ve **string**.": "Types: **boolean** and **string**.",
  "Türler: **boolean** ve **boolean**.": "Types: **boolean** and **boolean**.",
  "Türler: **boolean** ve **null**.": "Types: **boolean** and **null**.",
  "Türler: **boolean** ve **undefined**.":
    "Types: **boolean** and **undefined**.",
  "Türler: **null** ve **number**.": "Types: **null** and **number**.",
  "Türler: **null** ve **string**.": "Types: **null** and **string**.",
  "Türler: **null** ve **boolean**.": "Types: **null** and **boolean**.",
  "Türler: **null** ve **null**.": "Types: **null** and **null**.",
  "Türler: **null** ve **undefined**.": "Types: **null** and **undefined**.",
  "Türler: **undefined** ve **number**.":
    "Types: **undefined** and **number**.",
  "Türler: **undefined** ve **string**.":
    "Types: **undefined** and **string**.",
  "Türler: **undefined** ve **boolean**.":
    "Types: **undefined** and **boolean**.",
  "Türler: **undefined** ve **null**.": "Types: **undefined** and **null**.",
  "Türler: **undefined** ve **undefined**.":
    "Types: **undefined** and **undefined**.",
  "**===** de aynı türdeki değerleri karşılaştırır: **false**. NaN hiçbir değere, kendisine bile eşit değildir.":
    "**===** compares values of the same type too: **false**. NaN is equal to no value, not even to itself.",
  "**==** türler farklı olduğu için sayıya çevirir: NaN ve {0}.":
    "The types differ, so **==** converts to numbers: NaN and {0}.",
  "Çağrı yığını": "Call stack",
  "faktoriyel(n)": "faktoriyel(n)",
  "Yığında yalnız bir çağrı olsun.":
    "There should be only one call on the stack.",
  "Durma koşulu ilk çağrıda sağlansın.":
    "The stopping condition should be met in the first call.",
  "Sonuç {0}'ü geçsin.": "The result should be more than {0}.",
  "Daha derin bir çağrı dene.": "Try a deeper call.",
  "Her çağrı bir öncekini bekletir. En son açılan çağrı önce biter ve değerini altındakine verir.":
    "Every call makes the one before it wait. The call opened last ends first and gives its value to the one below.",
  "Ana program **faktoriyel** fonksiyonunu çağırıyor.":
    "The main program calls the function **faktoriyel**.",
  "Çağrı yığını (en üstteki çalışıyor)":
    "Call stack (the one on top is running)",
  "ana program": "main program",
  çalışıyor: "running",
  "n = {0}. Sonuç için önce **faktoriyel({1})** gerekir; bu çağrı bekler.":
    "n = {0}. The result first needs **faktoriyel({1})**; this call waits.",
  "faktoriyel({0})": "faktoriyel({0})",
  bekliyor: "waiting",
  "{0} × ? bekliyor": "{0} × ? waiting",
  "n = {0}: durma koşulu sağlandı, **{1}** döner.":
    "n = {0}: the stopping condition is met, **{1}** is returned.",
  "döndürür: {0}": "returns: {0}",
  "Üstteki çağrı bitti. {0} × {1} = **{2}**.":
    "The call on top has ended. {0} × {1} = **{2}**.",
  "Yığın boşaldı. Konsola **{0}** yazılır.":
    "The stack is empty. The console shows **{0}**.",
  "Closure: her sayacın kendi n'si": "Closure: every counter has its own n",
  "a kaç kez çağrılsın?": "How many times should a be called?",
  "b kaç kez çağrılsın?": "How many times should b be called?",
  "n fonksiyonun dışında tanımlansın": "Define n outside the function",
  "İki sayaç ortak n kullansın ve ikisi de sıfırdan çok çağrılsın.":
    "Two counters should share one n, and both should be called at least once.",
  "Kutuyu işaretle.": "Tick the box.",
  "Ayrı sayaçlar aynı sayıyı göstersin.":
    "Separate counters should show the same number.",
  "Çağrı sayılarını eşitle.": "Make the numbers of calls equal.",
  "Son satır ne yazar? (iki sayı, arada boşluk)":
    "What does the last line write? (two numbers with a space between them)",
  "sayacYap her çağrıldığında yeni bir n oluşur ve dönen fonksiyon onu hatırlar. n dışarıdaysa tek kopya vardır.":
    "Every call of sayacYap creates a new n, and the returned function remembers it. If n is outside, there is only one copy.",
  "**a** oluşturuldu. n fonksiyonun dışında; a da onu kullanır.":
    "**a** was created. n is outside the function; a uses it too.",
  "ortak n": "shared n",
  "**b** de aynı n'yi kullanır; yeni değişken oluşmadı.":
    "**b** uses the same n too; no new variable was created.",
  "a {0} kez çağrıldı.": "a was called {0} times.",
  "b {0} kez çağrıldı ve aynı n'yi artırdı.":
    "b was called {0} times and increased the same n.",
  "Konsola **{0} {1}** yazılır.": "The console shows **{0} {1}**.",
  "İlk çağrı kendi **n** değişkenini oluşturdu. Fonksiyon bitti ama a onu hatırladığı için n yaşamaya devam eder.":
    "The first call created its own variable **n**. The function has ended, but a remembers n, so n lives on.",
  "a'nın n'si": "n of a",
  "b'nin n'si": "n of b",
  "İkinci çağrı **ayrı** bir n oluşturdu.":
    "The second call created a **separate** n.",
  "b {0} kez çağrıldı. a'nın n'si değişmedi.":
    "b was called {0} times. The n of a did not change.",
  "filter, map ve reduce zinciri": "A chain of filter, map and reduce",
  "En az": "At least",
  "Eklenecek puan": "Points to add",
  "Hiçbir sayı kalmasın; sonuç {0} olsun.":
    "No number should be left; the result should be {0}.",
  "Sınırı bütün sayılardan büyük yap.":
    "Make the limit larger than all numbers.",
  "Hiçbir sayı elenmesin.": "No number should be dropped.",
  "Sınırı en küçük sayıya indir.": "Lower the limit to the smallest number.",
  "Önce uymayanlar elenir, kalanlara puan eklenir, sonra hepsi toplanır.":
    "First those that do not fit are dropped, points are added to the rest, then all are added up.",
  "Asıl dizi. Zincirdeki üç metot da onu değiştirmez.":
    "The original array. None of the three methods in the chain changes it.",
  "l (hiç değişmez)": "l (never changes)",
  "**filter** {0} ve üstünü seçip **yeni** dizi verir: {1} öğe kaldı.":
    "**filter** chooses {0} and above and gives a **new** array: {1} elements are left.",
  "filter sonucu": "result of filter",
  "**map** her öğeye {0} ekler; öğe sayısı değişmez.":
    "**map** adds {0} to every element; the number of elements does not change.",
  "map sonucu": "result of map",
  "**reduce**: {0} + {1} = **{2}**.": "**reduce**: {0} + {1} = **{2}**.",
  "Tek bir sayı kaldı: **{0}**.": "A single number is left: **{0}**.",
  "Toplanacak öğe yok; reduce başlangıç değeri **{0}**'ı verir.":
    "There is nothing to add up; reduce gives the starting value **{0}**.",
  "Kopya mı, aynı nesne mi?": "A copy or the same object?",
  "b nasıl oluşsun?": "How should b be created?",
  "b = structuredClone(a)": "b = structuredClone(a)",
  "b.yas": "b.yas",
  "b.notlar[{0}]": "b.notlar[{0}]",
  "a hiç değişmesin.": "a should not change at all.",
  "Bütün düzeyleri kopyalayan yolu seç.":
    "Choose the way that copies all levels.",
  "a.yas değişmesin ama a.notlar[{0}] değişsin.":
    "a.yas should not change, but a.notlar[{0}] should.",
  "Yalnız ilk düzeyi kopyala.": "Copy only the first level.",
  "a.yas ve a.notlar[{0}] ne olur? (iki sayı, arada boşluk)":
    "What are a.yas and a.notlar[{0}]? (two numbers with a space between them)",
  "Atama yalnız başvuruyu kopyalar. Üç nokta ilk düzeyi, structuredClone bütün düzeyleri kopyalar.":
    "Assignment copies only the reference. Three dots copy the first level, structuredClone copies all levels.",
  "**a** nesnenin kendisini değil, yerini tutar.":
    "**a** holds the place of the object and not the object itself.",
  başvuru: "reference",
  "Nesne {0}": "Object {0}",
  "yas: {0}": "yas: {0}",
  notlar: "notlar",
  "Dizi {0}": "Array {0}",
  "Atama yeni nesne oluşturmaz. **a** ve **b** aynı nesneye gider.":
    "Assignment creates no new object. **a** and **b** lead to the same object.",
  "aynı nesne": "same object",
  "b.yas değişti; tek nesne olduğu için a.yas da değişti.":
    "b.yas changed; there is only one object, so a.yas changed too.",
  "Dizi ortak olduğu için değişiklik a'dan da görünür.":
    "The array is shared, so the change is visible from a too.",
  "Üç nokta **yeni bir nesne** oluşturdu ama içindeki notlar dizisi hâlâ **ortak**.":
    "The three dots created **a new object**, but the array notlar inside it is still **shared**.",
  "Yalnız b'nin nesnesi değişti.": "Only the object of b changed.",
  "structuredClone hem nesneyi hem içindeki diziyi **yeniden** oluşturdu.":
    "structuredClone created both the object and the array inside it **anew**.",
  "b'nin kendi dizisi değişti; a'nınki aynı kaldı.":
    "The own array of b changed; that of a stayed the same.",
  "Olay döngüsü: hangisi önce çalışır?": "Event loop: which one runs first?",
  "Z{0} beklemesi (ms)": "Delay of Z{0} (ms)",
  "Promise işi de olsun": "Include a Promise job",
  "Z{0}, Z{1}'den önce çalışsın.": "Z{0} should run before Z{1}.",
  "Z{0}'in beklemesini Z{1}'ninkinden uzun yap.":
    "Make the delay of Z{0} longer than that of Z{1}.",
  "İki zamanlayıcıya aynı süreyi ver ve sırayı gözle.":
    "Give both timers the same time and watch the order.",
  "Eşit sürede önce kurulan önce çalışır.":
    "With equal times the one set first runs first.",
  "Harfler hangi sırayla yazılır? (boşluksuz yaz)":
    "In which order are the letters written? (without spaces)",
  "Önce eldeki kod biter. Sonra bekleyen bütün Promise işleri, en son süresi dolan zamanlayıcılar çalışır.":
    "First the current code ends. Then all waiting Promise jobs run, and last the timers whose time is up.",
  "Eldeki kod çalışmaya başladı. Renkli kutu, **eldeki kod** ile kuyrukların durumunu gösterir.":
    "The current code has started. The coloured box shows the **current code** and the state of the queues.",
  Çalışan: "Running",
  "eldeki kod": "current code",
  "Promise işleri (önce bunlar)": "Promise jobs (these first)",
  boş: "empty",
  "Bekleyen zamanlayıcılar": "Waiting timers",
  "Zamanlayıcı kuruldu. İçindeki kod **şimdi** çalışmaz.":
    "The timer was set. The code inside it does **not** run **now**.",
  "Y ekle": "add Y",
  "{0} ms": "{0} ms",
  "İkinci zamanlayıcı da sıraya girdi.": "The second timer is waiting too.",
  "Z ekle": "add Z",
  "Promise hazır ama **then** içindeki iş yine bekler; eldeki kod bitmedi.":
    "The Promise is ready, but the job in **then** still waits; the current code has not ended.",
  "P ekle": "add P",
  "Eldeki kod sürüyor: **B** eklendi.":
    "The current code goes on: **B** was added.",
  AB: "AB",
  "Eldeki kod bitti. Zamanlayıcılardan önce **bütün** Promise işleri çalışır.":
    "The current code has ended. **All** Promise jobs run before the timers.",
  Promise: "Promise",
  ABP: "ABP",
  "{0} ms doldu: **Y** eklendi.": "{0} ms are up: **Y** was added.",
  zamanlayıcı: "timer",
  ABPY: "ABPY",
  "{0} ms doldu: **Z** eklendi.": "{0} ms are up: **Z** was added.",
  ABPYZ: "ABPYZ",
  "En son yazma işi çalışır: **ABPYZ**.":
    "The writing job runs last: **ABPYZ**.",
  ABPZ: "ABPZ",
  ABPZY: "ABPZY",
  "En son yazma işi çalışır: **ABPZY**.":
    "The writing job runs last: **ABPZY**.",
  ABY: "ABY",
  ABYZ: "ABYZ",
  "En son yazma işi çalışır: **ABYZ**.": "The writing job runs last: **ABYZ**.",
  ABZ: "ABZ",
  ABZY: "ABZY",
  "En son yazma işi çalışır: **ABZY**.": "The writing job runs last: **ABZY**.",
  "Promise zinciri: başarı ve hata yolu":
    "Promise chain: the way of success and of error",
  "İlk iş başarılı olsun": "The first job succeeds",
  "then içinde hata oluşsun": "An error happens inside then",
  "then hiç çalışmasın.": "then should not run at all.",
  "İlk iş başarısız olmalı.": "The first job must fail.",
  "Hem then hem catch çalışsın.": "Both then and catch should run.",
  "Hata then'in içinde oluşmalı.": "The error must happen inside then.",
  "Konsola hangi harfler yazılır? (boşluksuz)":
    "Which letters are written to the console? (without spaces)",
  "Hata oluşunca zincir ilk catch'e kadar then'leri atlar. catch bittikten sonra zincir yeniden başarılı sayılır. finally her durumda çalışır.":
    "When an error happens, the chain skips the then steps up to the first catch. After catch the chain counts as successful again. finally runs in every case.",
  "İş başarıyla sonuçlandı.": "The job ended with success.",
  "Zincirin durumu": "State of the chain",
  "başarılı (fulfilled)": "successful (fulfilled)",
  "(boş)": "(empty)",
  Halkalar: "Links of the chain",
  // biome-ignore lint/suspicious/noThenProperty: sözlük anahtarıdır, bu nesne beklenmez (await edilmez).
  then: "then",
  catch: "catch",
  finally: "finally",
  yazdır: "write",
  "**then** çalıştı ama içinde hata fırladı; zincir reddedildi.":
    "**then** ran, but an error was thrown inside it; the chain was rejected.",
  "reddedildi (rejected)": "rejected",
  "**catch** hatayı yakaladı; zincir yeniden başarılı.":
    "**catch** caught the error; the chain is successful again.",
  TC: "TC",
  "**finally** iki yolda da çalışır.": "**finally** runs on both ways.",
  TCF: "TCF",
  "Son halka **TCF** yazar.": "The last link writes **TCF**.",
  "**then** çalıştı.": "**then** ran.",
  "Hata yok; **catch** atlandı.": "No error; **catch** was skipped.",
  atlandı: "skipped",
  TF: "TF",
  "Son halka **TF** yazar.": "The last link writes **TF**.",
  "İş hatayla sonuçlandı.": "The job ended with an error.",
  "Zincir reddedildiği için **then** atlandı.":
    "The chain was rejected, so **then** was skipped.",
  CF: "CF",
  "Son halka **CF** yazar.": "The last link writes **CF**.",
  "Tıklama sayfada nasıl yayılır?": "How does a click travel through the page?",
  "Hazır anlatım: sayfa ağacı ve olay bu ekranda çizilir. Derste ve laboratuvarda gerçekten tıklayabilirsin.":
    "Guided example: the page tree and the event are drawn on this screen. In the lesson and in the lab you can really click.",
  "Düğme stopPropagation çağırsın": "The button calls stopPropagation",
  "li öğesinin de dinleyicisi olsun": "The li element has a listener too",
  "Yalnız düğmenin dinleyicisi çalışsın.":
    "Only the listener of the button should run.",
  "Yayılmayı durdur.": "Stop the event from travelling.",
  "ul'nin dinleyicisi li'yi atlayarak çalışsın.":
    "The listener of ul should run while li is skipped.",
  "li dinleyicisini kaldır, yayılmayı durdurma.":
    "Remove the li listener and do not stop the event.",
  "Düğmeye tıklanınca hangi harfler yazılır? (boşluksuz)":
    "Which letters are written when the button is clicked? (without spaces)",
  "Olay önce tıklanan öğede, sonra üstündeki öğelerde sırayla duyulur. stopPropagation yukarı çıkışı keser.":
    "The event is heard first on the clicked element and then on those above it in turn. stopPropagation cuts the way up.",
  "Dinleyiciler kuruldu. ul en dışta, düğme en içte.":
    "The listeners were added. ul is the outermost element, the button the innermost.",
  "Olayın yolu: tıklanan öğeden yukarı":
    "The way of the event: up from the clicked element",
  button: "button",
  dinliyor: "listening",
  yukarı: "up",
  li: "li",
  ul: "ul",
  "Tıklanan öğe **button**; önce onun dinleyicisi çalışır. stopPropagation olayın yukarı çıkmasını durdurur.":
    "The clicked element is **button**; its listener runs first. stopPropagation stops the event from going up.",
  durdu: "stopped",
  "Konsola **B** yazılır.": "The console shows **B**.",
  "dinleyici yok": "no listener",
  "Tıklanan öğe **button**; önce onun dinleyicisi çalışır.":
    "The clicked element is **button**; its listener runs first.",
  "Olay bir üstteki **li** öğesine çıktı.":
    "The event went up to the **li** element.",
  BL: "BL",
  "Olay **ul** öğesine ulaştı. Listeye tek dinleyici koymak bu yüzden işe yarar (event delegation).":
    "The event reached the **ul** element. This is why a single listener on the list is useful (event delegation).",
  BLU: "BLU",
  "Konsola **BLU** yazılır.": "The console shows **BLU**.",
  "Olay **li** öğesinden geçti; dinleyicisi olmadığı için bir şey çalışmadı.":
    "The event passed the **li** element; it has no listener, so nothing ran.",
  BU: "BU",
  "Konsola **BU** yazılır.": "The console shows **BU**.",
  "sort sayıları neden karıştırıyor?": "Why does sort mix up the numbers?",
  "(a, b) => a - b verilsin": "Give (a, b) => a - b",
  "Sayılar gerçekten küçükten büyüğe dizilsin.":
    "The numbers should really be sorted from low to high.",
  "Karşılaştırma fonksiyonunu ver.": "Give the comparison function.",
  "Fonksiyon vermeden de doğru sıra çıksın.":
    "The right order should appear without a function too.",
  "Bütün sayıların basamak sayısını eşitle.":
    "Give all numbers the same number of digits.",
  "Konsola ne yazılır? (sayıları boşlukla ayır)":
    "What is written to the console? (separate the numbers with spaces)",
  "Karşılaştırma verilmezse sayılar metne çevrilir ve ilk farklı karaktere bakılır: {0}, '{1}'ten önce gelir.":
    "Without a comparison the numbers are turned into texts and the first different character decides: {0} comes before '{1}'.",
  "Sıralanacak sayılar.": "The numbers to sort.",
  "Fonksiyon iki sayının **farkını** verir. Fark eksiyse a, artıysa b öne geçer.":
    "The function gives the **difference** of two numbers. If it is negative, a comes first; if positive, b.",
  "Sayı olarak": "As numbers",
  "Örnek: {0} - {1} = {2}": "Example: {0} - {1} = {2}",
  "**sort** diziyi yerinde sıralar; eski sıra kaybolur.":
    "**sort** sorts the array in place; the old order is lost.",
  "Konsola **{0} {1} {2} {3} {4}** yazılır.":
    "The console shows **{0} {1} {2} {3} {4}**.",
  "Örnek: {0} - {1} = -{2}": "Example: {0} - {1} = -{2}",
  "Karşılaştırma verilmedi: her sayı **metin** gibi okunur.":
    "No comparison was given: every number is read like a **text**.",
  "Metin olarak": "As texts",
  "Örnek: {0} ile {1} soldan sağa karakter karakter karşılaştırılır.":
    "Example: {0} and {1} are compared character by character from left to right.",
  "Hata oluşunca hangi satırlar çalışır?":
    "Which lines run when an error happens?",
  "Okunacak metin": "Text to read",
  "finally de olsun": "Include finally",
  "catch hiç çalışmasın.": "catch should not run at all.",
  "Geçerli bir JSON seç.": "Choose valid JSON.",
  "JSON geçerli olsun ama yine de hata oluşsun.":
    "The JSON should be valid, but there should still be an error.",
  "null'ın özelliği okunamaz.": "You cannot read a property of null.",
  "Konsola ne yazılır? (parçaları boşlukla ayır)":
    "What is written to the console? (separate the parts with spaces)",
  "Hata oluşan satırdan sonra try'ın kalanı atlanır ve catch çalışır. finally iki durumda da çalışır.":
    "After the line with the error the rest of try is skipped and catch runs. finally runs in both cases.",
  "try içine girildi.": "try was entered.",
  "Metin nesneye çevrildi.": "The text was turned into an object.",
  "Değer eklendi. Hata olmadığı için **catch** atlanır.":
    "The value was added. There was no error, so **catch** is skipped.",
  "**finally** her durumda çalışır.": "**finally** runs in every case.",
  "Konsola **başla {0} son** yazılır. Program hatayla kapanmadı.":
    "The console shows **başla {0} son**. The program did not end with an error.",
  "Konsola **başla {0}** yazılır. Program hatayla kapanmadı.":
    "The console shows **başla {0}**. The program did not end with an error.",
  "Metin geçerli JSON değil; **JSON.parse** hata fırlattı. try'ın kalanı atlandı, **catch** çalıştı.":
    "The text is not valid JSON; **JSON.parse** threw an error. The rest of try was skipped and **catch** ran.",
  "Konsola **başla SyntaxError son** yazılır. Program hatayla kapanmadı.":
    "The console shows **başla SyntaxError son**. The program did not end with an error.",
  "Konsola **başla SyntaxError** yazılır. Program hatayla kapanmadı.":
    "The console shows **başla SyntaxError**. The program did not end with an error.",
  "Metin geçerli JSON: değer **null**.":
    "The text is valid JSON: the value is **null**.",
  "null'ın **n** özelliği okunamaz; TypeError oluştu ve **catch** çalıştı.":
    "The property **n** of null cannot be read; there was a TypeError and **catch** ran.",
  "Konsola **başla TypeError son** yazılır. Program hatayla kapanmadı.":
    "The console shows **başla TypeError son**. The program did not end with an error.",
  "Konsola **başla TypeError** yazılır. Program hatayla kapanmadı.":
    "The console shows **başla TypeError**. The program did not end with an error.",
  "İki satır yer değiştirirse ne olur?":
    "What happens if two lines change places?",
  Fiyat: "Price",
  İndirim: "Discount",
  "Hangisi önce?": "Which one first?",
  "önce indirim, sonra {0} ile çarpma": "first the discount, then times {0}",
  "önce {0} ile çarpma, sonra indirim": "first times {0}, then the discount",
  "İki sırada da aynı sonuç çıksın.":
    "Both orders should give the same result.",
  "İndirim yoksa sıra önemsizdir.":
    "Without a discount the order does not matter.",
  "{0} liralık iki üründen toplam {1} lira düşsün.":
    "Two products cost {0} lira each. The total should go down by {1} lira.",
  "İndirim çarpmadan sonra gelsin ya da ürün başına {0} olsun.":
    "Put the discount after the multiplication or make it {0} per product.",
  "Satırlar yazıldıkları sırada çalışır. İndirim önce yapılırsa iki üründen de düşer, sonra yapılırsa bir kez düşer.":
    "Lines run in the order in which they are written. If the discount comes first, it is taken off both products; if it comes later, only once.",
  "**tutar** {0} ile başlar.": "**tutar** starts at {0}.",
  tutar: "tutar",
  "Sağ taraf eski değerle hesaplanır: {0} - {1} = **{2}**. Sonuç aynı ada yazılır.":
    "The right side is calculated with the old value: {0} - {1} = **{2}**. The result goes to the same name.",
  "Sağ taraf eski değerle hesaplanır: {0} × {1} = **{2}**. Sonuç aynı ada yazılır.":
    "The right side is calculated with the old value: {0} × {1} = **{2}**. The result goes to the same name.",
  "Konsola **{0}** yazılır.": "The console shows **{0}**.",
  "Sağ taraf eski değerle hesaplanır: {0} - {1} = **-{2}**. Sonuç aynı ada yazılır.":
    "The right side is calculated with the old value: {0} - {1} = **-{2}**. The result goes to the same name.",
  "Sağ taraf eski değerle hesaplanır: -{0} × {1} = **-{2}**. Sonuç aynı ada yazılır.":
    "The right side is calculated with the old value: -{0} × {1} = **-{2}**. The result goes to the same name.",
  "Konsola **-{0}** yazılır.": "The console shows **-{0}**.",
  "Aynı iki sayı kaç farklı biçimde yazılır?":
    "In how many ways can the same two numbers be written?",
  "console.log içine": "Inside console.log",
  "“Toplam: {0}” yazdır.": "Write “Toplam: {0}”.",
  "Toplamayı ayraç içine al.": "Put the addition in parentheses.",
  "Sayılar {0} ve {1} iken “{2} + {3} = {4}” yazdır.":
    "With the numbers {0} and {1}, write “{2} + {3} = {4}”.",
  "Şablon metni işlemi süslü ayraç içinde hesaplar.":
    "A template text calculates the operation inside braces.",
  "Virgül değerleri ayrı ayrı yazar. + ise soldan sağa ilerler: bir yan metinse birleştirir, iki yan da sayıysa toplar.":
    "A comma writes the values separately. + goes from left to right: it joins if one side is a text and adds if both sides are numbers.",
  "İki sayı tanımlandı.": "Two numbers were defined.",
  "**Virgül** iki ayrı değer verir. Konsol aralarına boşluk koyar; işlem yapılmaz.":
    "A **comma** gives two separate values. The console puts a space between them; nothing is calculated.",
  "iki değer": "two values",
  "{0} ve {1}": "{0} and {1}",
  "İki yan da sayı; **+** toplar.": "Both sides are numbers; **+** adds.",
  "Önce `a + {0}` hesaplanır. Bir yan metin olduğu için birleşir.":
    "First `a + {0}` is calculated. One side is a text, so they are joined.",
  "Metne **b** eklenir.": "**b** is added to the text.",
  "Soldan başlanır: metin ile **a** birleşir ve sonuç artık **metindir**.":
    "It starts on the left: the text and **a** are joined, and the result is now **a text**.",
  "Sol yan metin olduğu için **b** de yanına yazılır; {0} ile {1} toplanmaz.":
    "The left side is a text, so **b** is written next to it too; {0} and {1} are not added.",
  "Konsola **Toplam: {0}** yazılır.": "The console shows **Toplam: {0}**.",
  "**Ayraç** önce hesaplanır: iki yan da sayı.":
    "The **parentheses** are calculated first: both sides are numbers.",
  "Sonra metinle birleşir.": "Then it is joined with the text.",
  "Her `${ }` önce kendi içinde hesaplanır, sonucu metnin o yerine konur.":
    "Every `${ }` is calculated first, and its result is put in that place of the text.",
  "yerleşen değerler": "inserted values",
  "Konsola **{0} + {1} = {2}** yazılır.":
    "The console shows **{0} + {1} = {2}**.",
  "const neyi korur, neyi korumaz?": "What does const protect, and what not?",
  Tanım: "Definition",
  const: "const",
  let: "let",
  "Sonraki satır": "The next line",
  "ada yeni dizi ver": "give the name a new array",
  "dizinin içine öğe ekle": "add an element to the array",
  "yalnız uzunluğunu oku": "only read its length",
  "const kullan ama dizinin iki öğesi olsun.":
    "Use const, but the array should have two elements.",
  "Adı değil, dizinin içini değiştir.":
    "Change the inside of the array and not the name.",
  "Ada yeni dizi ver ama hata oluşmasın.":
    "Give the name a new array without an error.",
  "Değişecek ad let ile tanımlanır.":
    "A name that will change is defined with let.",
  "Konsola ne yazılır? (sözcük, boşluk, sayı)":
    "What is written to the console? (word, space, number)",
  "const yalnız adın başka bir değere bağlanmasını engeller. Dizinin içi değişebilir.":
    "const only prevents the name from being bound to another value. The inside of the array can change.",
  "**l** adı bir öğeli diziye bağlandı.":
    "The name **l** was bound to an array with one element.",
  "Ad ve bağlı olduğu değer": "The name and the value it is bound to",
  ad: "name",
  "const l": "const l",
  bağlı: "bound",
  dizi: "array",
  "Ad başka bir diziye bağlanmak isteniyor. **const** buna izin vermez; TypeError oluşur ve catch çalışır.":
    "The name should be bound to another array. **const** does not allow this; there is a TypeError and catch runs.",
  değişmez: "does not change",
  "Konsola **TypeError {0}** yazılır.": "The console shows **TypeError {0}**.",
  "**push** adı değiştirmez; bağlı olduğu dizinin **içine** öğe koyar.":
    "**push** does not change the name; it puts an element **into** the bound array.",
  "Konsola **sorunsuz {0}** yazılır.": "The console shows **sorunsuz {0}**.",
  "Okumak hiçbir şeyi değiştirmez.": "Reading changes nothing.",
  "let l": "let l",
  "**let** adı yeni diziye bağlar. Eski dizi artık bu addan görünmez.":
    "**let** binds the name to the new array. The old array is no longer visible through this name.",
  yeni: "new",
  "typeof hangi türü söyler?": "Which type does typeof name?",
  Değer: "Value",
  "[{0}, {1}] (dizi)": "[{0}, {1}] (array)",
  "{ ad: {0} }": "{ ad: {0} }",
  "Dizi ya da nesne seçmeden “object” yazdır.":
    "Write “object” without choosing an array or an object.",
  "“Bilerek boş” anlamına gelen değeri dene.":
    "Try the value that means “empty on purpose”.",
  "Sayı gibi görünen ama number olmayan bir değer seç.":
    "Choose a value that looks like a number but is not of the type number.",
  "Tırnağa ya da sondaki harfe bak.":
    "Look at the quotes or at the letter at the end.",
  "Tam sayı da number türündendir.":
    "A whole number is of the type number too.",
  "Değer bir ada kondu. Tür ada değil, **değere** aittir.":
    "The value was given a name. The type belongs to the **value** and not to the name.",
  "**typeof** sekiz yanıttan birini verir: **number**. Tam sayı da number türündendir.":
    "**typeof** gives one of eight answers: **number**. A whole number is of the type number too.",
  "Olası yanıtlar": "Possible answers",
  bigint: "bigint",
  symbol: "symbol",
  function: "function",
  object: "object",
  "Konsola **number** yazılır.": "The console shows **number**.",
  "Ondalık sayı için ayrı bir tür yoktur.":
    "There is no separate type for decimal numbers.",
  "**typeof** sekiz yanıttan birini verir: **number**. Ondalık sayı için ayrı bir tür yoktur.":
    "**typeof** gives one of eight answers: **number**. There is no separate type for decimal numbers.",
  "Tırnak içindeki her şey metindir; rakam olsa bile.":
    "Everything in quotes is a text, even digits.",
  "**typeof** sekiz yanıttan birini verir: **string**. Tırnak içindeki her şey metindir; rakam olsa bile.":
    "**typeof** gives one of eight answers: **string**. Everything in quotes is a text, even digits.",
  "Konsola **string** yazılır.": "The console shows **string**.",
  "Yalnız true ve false bu türdendir.": "Only true and false have this type.",
  "**typeof** sekiz yanıttan birini verir: **boolean**. Yalnız true ve false bu türdendir.":
    "**typeof** gives one of eight answers: **boolean**. Only true and false have this type.",
  "Konsola **boolean** yazılır.": "The console shows **boolean**.",
  "Henüz değer konmamış demektir.": "It means that no value has been set yet.",
  "**typeof** sekiz yanıttan birini verir: **undefined**. Henüz değer konmamış demektir.":
    "**typeof** gives one of eight answers: **undefined**. It means that no value has been set yet.",
  "Konsola **undefined** yazılır.": "The console shows **undefined**.",
  "Dilin ilk sürümünden kalan bir yanlıştır ve eski siteler bozulmasın diye düzeltilmez. null'ı === null ile sına.":
    "This is a mistake left from the first version of the language, kept so that old sites do not break. Test for null with === null.",
  "**typeof** sekiz yanıttan birini verir: **object**. Dilin ilk sürümünden kalan bir yanlıştır ve eski siteler bozulmasın diye düzeltilmez. null'ı === null ile sına.":
    "**typeof** gives one of eight answers: **object**. This is a mistake left from the first version of the language, kept so that old sites do not break. Test for null with === null.",
  "Konsola **object** yazılır.": "The console shows **object**.",
  "Dizi de bir nesnedir. Dizi mi diye Array.isArray ile sor.":
    "An array is an object too. Ask with Array.isArray whether it is an array.",
  "**typeof** sekiz yanıttan birini verir: **object**. Dizi de bir nesnedir. Dizi mi diye Array.isArray ile sor.":
    "**typeof** gives one of eight answers: **object**. An array is an object too. Ask with Array.isArray whether it is an array.",
  "Nesne.": "An object.",
  "**typeof** sekiz yanıttan birini verir: **object**. Nesne.":
    "**typeof** gives one of eight answers: **object**. An object.",
  "Adı “sayı değil” ama türü sayıdır: geçersiz sayı.":
    "Its name is “not a number”, but its type is number: an invalid number.",
  "**typeof** sekiz yanıttan birini verir: **number**. Adı “sayı değil” ama türü sayıdır: geçersiz sayı.":
    "**typeof** gives one of eight answers: **number**. Its name is “not a number”, but its type is number: an invalid number.",
  "Fonksiyonlar için ayrı yanıt verilir.":
    "Functions have an answer of their own.",
  "**typeof** sekiz yanıttan birini verir: **function**. Fonksiyonlar için ayrı yanıt verilir.":
    "**typeof** gives one of eight answers: **function**. Functions have an answer of their own.",
  "Konsola **function** yazılır.": "The console shows **function**.",
  "Sondaki n çok büyük tam sayı türünü seçer.":
    "The n at the end chooses the type for very large whole numbers.",
  "**typeof** sekiz yanıttan birini verir: **bigint**. Sondaki n çok büyük tam sayı türünü seçer.":
    "**typeof** gives one of eight answers: **bigint**. The n at the end chooses the type for very large whole numbers.",
  "Konsola **bigint** yazılır.": "The console shows **bigint**.",
  "Dakikayı saate çevirmek: bölme ve kalan":
    "Turning minutes into hours: division and remainder",
  "Toplam dakika": "Total minutes",
  "Math.floor kullan": "Use Math.floor",
  "Kalan {0} olsun.": "The remainder should be {0}.",
  "{0}'ın katı bir dakika yaz.":
    "Write a number of minutes that is a multiple of {0}.",
  "Math.floor olmadan ondalıklı bir saat gör.":
    "See an hour with decimals, without Math.floor.",
  "Kutuyu kapat ve {0}'ın katı olmayan bir sayı yaz.":
    "Untick the box and write a number that is not a multiple of {0}.",
  "Konsola ne yazılır? (saat, boşluk, dakika)":
    "What is written to the console? (hours, space, minutes)",
  "/ ondalıklı sonuç verir; Math.floor tam saati bırakır. % ise saatlere sığmayan dakikayı verir.":
    "/ gives a decimal result; Math.floor leaves the whole hours. % gives the minutes that do not fit into hours.",
  "Toplam **{0}** dakika var.": "There are **{0}** minutes in total.",
  "{0} / {1} = {2}. **Math.floor** aşağı yuvarlar: **{3}** tam saat.":
    "{0} / {1} = {2}. **Math.floor** rounds down: **{3}** whole hours.",
  "{0} dakikalık bölümler ve artan": "Parts of {0} minutes and the rest",
  artan: "rest",
  saat: "saat",
  "**%** bölmeden artanı verir: {0} × {1} = {2}; {3} - {4} = **{5}**.":
    "**%** gives what is left after the division: {0} × {1} = {2}; {3} - {4} = **{5}**.",
  dakika: "dakika",
  "Tam sayıya yuvarlanmadı: / her zaman ondalıklı sonuç verebilir: **{0}**.":
    "Not rounded to a whole number: / can always give a decimal result: **{0}**.",
  "||, && ve ?? hangi yanı verir?": "Which side do ||, && and ?? give?",
  İşleç: "Operator",
  "Sol değer {0} iken sonuç da {1} olsun; && kullanma.":
    "With the left value {0} the result should be {1} too; do not use &&.",
  "{0} geçerli bir sayı; yalnız boş değerde sağa geçen işleci seç.":
    "{0} is a valid number; choose the operator that goes to the right only for an empty value.",
  "Sol değer doğru sayılsın ama sonuç {0} olsun.":
    "The left value should count as true, but the result should be {0}.",
  "&& sol yan doğruysa sağ yanı verir.":
    "&& gives the right side if the left side is true.",
  "Bu işleçler true ya da false değil, iki yandan birini verir. ?? yalnız null ve undefined'da sağa geçer.":
    "These operators give one of the two sides and not true or false. ?? goes to the right only for null and undefined.",
  "Sol yandaki değer.": "The value on the left side.",
  adet: "adet",
  "sağ yan": "right side",
  "**||** sol yanı mantıksal değere çevirir: {0} → **false**.":
    "**||** converts the left side to a logical value: {0} → **false**.",
  "Sol yan verilir": "The left side is given",
  "Sağ yan verilir": "The right side is given",
  "Sonuç **{0}**.": "The result is **{0}**.",
  sonuc: "sonuc",
  "**&&** sol yanı mantıksal değere çevirir: {0} → **false**.":
    "**&&** converts the left side to a logical value: {0} → **false**.",
  "hiç hesaplanmaz": "never evaluated",
  "**??** yalnız “değer var mı?” diye bakar. {0} bir değerdir.":
    "**??** only asks “is there a value?”. {0} is a value.",
  "**||** sol yanı mantıksal değere çevirir: {0} → **true**.":
    "**||** converts the left side to a logical value: {0} → **true**.",
  "**&&** sol yanı mantıksal değere çevirir: {0} → **true**.":
    "**&&** converts the left side to a logical value: {0} → **true**.",
  "Sonuç **Ada**.": "The result is **Ada**.",
  Ada: "Ada",
  "**||** sol yanı mantıksal değere çevirir: null → **false**.":
    "**||** converts the left side to a logical value: null → **false**.",
  "**&&** sol yanı mantıksal değere çevirir: null → **false**.":
    "**&&** converts the left side to a logical value: null → **false**.",
  "Sonuç **null**.": "The result is **null**.",
  "**??** yalnız “değer var mı?” diye bakar. null boş sayılır.":
    "**??** only asks “is there a value?”. null counts as empty.",
  "**||** sol yanı mantıksal değere çevirir: undefined → **false**.":
    "**||** converts the left side to a logical value: undefined → **false**.",
  "**&&** sol yanı mantıksal değere çevirir: undefined → **false**.":
    "**&&** converts the left side to a logical value: undefined → **false**.",
  "Sonuç **undefined**.": "The result is **undefined**.",
  "**??** yalnız “değer var mı?” diye bakar. undefined boş sayılır.":
    "**??** only asks “is there a value?”. undefined counts as empty.",
  "**||** sol yanı mantıksal değere çevirir: false → **false**.":
    "**||** converts the left side to a logical value: false → **false**.",
  "**&&** sol yanı mantıksal değere çevirir: false → **false**.":
    "**&&** converts the left side to a logical value: false → **false**.",
  "Sonuç **false**.": "The result is **false**.",
  "**??** yalnız “değer var mı?” diye bakar. false bir değerdir.":
    "**??** only asks “is there a value?”. false is a value.",
  "else if zincirinde ilk doğru koşul kazanır":
    "In an else if chain the first true condition wins",
  Puan: "Score",
  "Koşulları küçükten büyüğe diz":
    "Put the conditions in order from low to high",
  "{0} ve üstü bir puan C alsın.": "A score of {0} or above should get a C.",
  "Küçük sınır önce sınanırsa büyük puan da ona takılır.":
    "If the low limit is tested first, a high score stops there too.",
  "Hiçbir koşul doğru olmasın.": "No condition should be true.",
  "En küçük sınırın altına in.": "Go below the lowest limit.",
  "Konsola hangi harf yazılır?": "Which letter is written to the console?",
  "Koşullar yukarıdan aşağıya sınanır. İlk doğru koşulun bloğu çalışır, kalanlara bakılmaz.":
    "The conditions are tested from top to bottom. The block of the first true condition runs and the rest are not looked at.",
  "Puan alındı.": "The score was read.",
  puan: "puan",
  Koşullar: "Conditions",
  "puan >= {0} → C": "puan >= {0} → C",
  "puan >= {0} → B": "puan >= {0} → B",
  "puan >= {0} → A": "puan >= {0} → A",
  "else → F": "else → F",
  "{0} >= {1} **doğru**. harf = **C**; kalan koşullara bakılmaz.":
    "{0} >= {1} is **true**. harf = **C**; the remaining conditions are not looked at.",
  doğru: "true",
  bakılmadı: "not looked at",
  "Konsola **C** yazılır.": "The console shows **C**.",
  harf: "harf",
  "{0} >= {1} **yanlış**. Sonraki koşula geçilir.":
    "{0} >= {1} is **false**. The next condition follows.",
  yanlış: "false",
  "Hiçbiri doğru değil; **else** çalışır.":
    "None of them is true; **else** runs.",
  "Konsola **F** yazılır.": "The console shows **F**.",
  "{0} >= {1} **doğru**. harf = **A**; kalan koşullara bakılmaz.":
    "{0} >= {1} is **true**. harf = **A**; the remaining conditions are not looked at.",
  "Konsola **A** yazılır.": "The console shows **A**.",
  "{0} >= {1} **doğru**. harf = **B**; kalan koşullara bakılmaz.":
    "{0} >= {1} is **true**. harf = **B**; the remaining conditions are not looked at.",
  "switch: break unutulursa": "switch: when break is forgotten",
  Seçim: "Choice",
  çay: "tea (cay)",
  kahve: "coffee (kahve)",
  su: "water (su)",
  "ayran (listede yok)": "ayran (not in the list)",
  "Her case'in sonunda break olsun": "Put a break at the end of every case",
  "Kahve seçiliyken yalnız {0} yazılsın.":
    "With kahve chosen, only {0} should be written.",
  "Her bölümü kapat.": "Close every part.",
  "break olmadan dört parça birden yazılsın.":
    "Without break four pieces should be written at once.",
  "En üstteki case'den başla.": "Start with the case at the top.",
  "Eşleşen case'e atlanır. break yoksa program sonraki case'lerin içine düşer ve onları da çalıştırır.":
    "The program jumps to the matching case. Without break it falls into the following cases and runs them too.",
  "**switch** değeri case'lerle **===** gibi karşılaştırır: {0}.":
    "**switch** compares the value with the cases like **===**: {0}.",
  secim: "secim",
  cay: "cay",
  "Eşleşen case bulundu: **{0}** eklendi. **break** switch'ten çıkarır.":
    "A matching case was found: **{0}** was added. **break** leaves the switch.",
  Bölümler: "Parts",
  "case {0}": "case {0}",
  default: "default",
  "Eşleşen case bulundu: **{0}** eklendi.":
    "A matching case was found: **{0}** was added.",
  "**break** yok; program karşılaştırma yapmadan sonraki bölüme düştü: **{0}** eklendi.":
    "There is no **break**; the program fell into the next part without comparing: **{0}** was added.",
  "**break** yok; program karşılaştırma yapmadan sonraki bölüme düştü: **yok** eklendi.":
    "There is no **break**; the program fell into the next part without comparing: **yok** was added.",
  "Konsola **{0} {1} {2} yok** yazılır.":
    "The console shows **{0} {1} {2} yok**.",
  "Konsola **{0} {1} yok** yazılır.": "The console shows **{0} {1} yok**.",
  "Konsola **{0} yok** yazılır.": "The console shows **{0} yok**.",
  ayran: "ayran",
  "Eşleşen case yok; **default** çalışır: **yok** eklendi.":
    "There is no matching case; **default** runs: **yok** was added.",
  "Konsola **yok** yazılır.": "The console shows **yok**.",
  "while kaç tur döner?": "How many rounds does while make?",
  "Kumbaradaki para": "Money in the box",
  "Her hafta eklenen": "Added every week",
  Hedef: "Goal",
  Döngü: "Loop",
  while: "while",
  "do...while": "do...while",
  "Döngü hiç dönmesin.": "The loop should not run at all.",
  "Para baştan hedefe ulaşmış olmalı ve koşul önce sınanmalı.":
    "The money must reach the goal from the start, and the condition must be tested first.",
  "Hedef baştan aşılmış olsun ama yine bir tur dönsün.":
    "The goal should be passed from the start, but there should still be one round.",
  "do...while'ı seç.": "Choose do...while.",
  "Konsola ne yazılır? (hafta sayısı, boşluk, para)":
    "What is written to the console? (number of weeks, space, money)",
  "while koşula turdan önce bakar; hedefe baştan ulaşılmışsa hiç dönmez. do...while en az bir tur döner.":
    "while looks at the condition before the round; if the goal is reached from the start, it never runs. do...while makes at least one round.",
  "Başlangıç: henüz hafta geçmedi.": "Start: no week has passed yet.",
  "Haftalık durum": "State by week",
  hafta: "week",
  hedef: "goal",
  "Önce koşul: {0} < {1} **doğru; tura girilir**.":
    "First the condition: {0} < {1} is **true; the round starts**.",
  "{0}. tur: para **{1}** oldu.": "Round {0}: the money is now **{1}**.",
  "{0} < {1} **doğru; bir tur daha**.":
    "{0} < {1} is **true; one more round**.",
  "{0} < {1} **yanlış; döngü biter**.":
    "{0} < {1} is **false; the loop ends**.",
  "Önce koşul: {0} < {1} **yanlış; gövde hiç çalışmaz**.":
    "First the condition: {0} < {1} is **false; the body never runs**.",
  "{0}. tur: para **{1}** oldu. do...while koşula bakmadan ilk tura girdi.":
    "Round {0}: the money is now **{1}**. do...while started the first round without looking at the condition.",
  "Ok fonksiyonu ne döndürür?": "What does the arrow function give back?",
  Yazım: "Form",
  "(n) => { return n * {0}; }": "(n) => { return n * {0}; }",
  "(n) => ({ kat: n * {0} })": "(n) => ({ kat: n * {0} })",
  "(n) => { kat: n * {0} }": "(n) => { kat: n * {0} }",
  "Süslü ayraçlı yazımla {0} döndür.":
    "Give back {0} with a form that has braces.",
  "Gövde açıldıysa return gerekir.": "If a body was opened, you need return.",
  "Fonksiyon bir nesne döndürsün.": "The function should give back an object.",
  "Nesnenin süslü ayraçlarını yuvarlak ayraçla sar.":
    "Put parentheses around the braces of the object.",
  "Süslü ayraç yok: ifadenin sonucu kendiliğinden döner.":
    "No braces: the result of the expression is returned by itself.",
  "Fonksiyon tanımlandı ama henüz çalışmadı.":
    "The function was defined but has not run yet.",
  fonksiyon: "function",
  "**f({0})** çağrıldı: n = {1}, n × {2} = {3}.":
    "**f({0})** was called: n = {1}, n × {2} = {3}.",
  Çağrı: "Call",
  "Süslü ayraç yok: ifadenin sonucu **kendiliğinden** döner.":
    "No braces: the result of the expression is returned **by itself**.",
  hesaplanan: "calculated",
  dönen: "returned",
  "Süslü ayraç bir gövde açtı. İşlem yapıldı ama return yok; sonuç atıldı.":
    "The braces opened a body. The operation was done, but there is no return; the result was thrown away.",
  "Süslü ayraç bir **gövde** açtı. İşlem yapıldı ama return yok; sonuç atıldı.":
    "The braces opened a **body**. The operation was done, but there is no return; the result was thrown away.",
  "Gövdede return var; değer geri verildi.":
    "The body has a return; the value was given back.",
  "Gövdede **return** var; değer geri verildi.":
    "The body has a **return**; the value was given back.",
  "Nesne ayraç içinde olduğu için gövde değil değer sayıldı ve döndü.":
    "The object is in parentheses, so it counted as a value and not as a body, and was returned.",
  "Nesne **ayraç** içinde olduğu için gövde değil değer sayıldı ve döndü.":
    "The object is in **parentheses**, so it counted as a value and not as a body, and was returned.",
  "{ kat: {0} }": "{ kat: {0} }",
  "Konsola **{ kat: {0} }** yazılır.": "The console shows **{ kat: {0} }**.",
  "Süslü ayraç nesne değil gövde sayıldı; `kat:` bir satır etiketi oldu, dönen değer yok.":
    "The braces counted as a body and not as an object; `kat:` became a line label, and there is no returned value.",
  "Süslü ayraç nesne değil **gövde** sayıldı; `kat:` bir satır etiketi oldu, dönen değer yok.":
    "The braces counted as a **body** and not as an object; `kat:` became a line label, and there is no returned value.",
  "İçerideki x ile dışarıdaki x aynı mı?":
    "Are the x inside and the x outside the same?",
  "Fonksiyonun ilk satırı": "First line of the function",
  "let x = {0};": "let x = {0};",
  "Fonksiyon dışarıdaki x'i değiştirsin.":
    "The function should change the x outside.",
  "let yazmadan ata.": "Assign without writing let.",
  "Fonksiyon x'i yalnız okusun.": "The function should only read x.",
  "İçeride tanım ya da atama olmasın.":
    "There should be no definition or assignment inside.",
  "Konsola ne yazılır? (içerideki x, boşluk, dışarıdaki x)":
    "What is written to the console? (x inside, space, x outside)",
  "Bir ad önce en içteki kapsamda aranır, yoksa dışa çıkılır. let yeni bir ad açar; tek başına = var olanı değiştirir.":
    "A name is first looked for in the innermost scope and then further out. let opens a new name; = on its own changes the existing one.",
  "Dosya kapsamında **x** var.": "There is an **x** in the scope of the file.",
  "Kapsamlar (içten dışa)": "Scopes (from inside to outside)",
  dosya: "file",
  "**f** çağrıldı; kendi kapsamı açıldı.":
    "**f** was called; its own scope was opened.",
  "f'nin içi": "inside f",
  "**let** bu kapsamda **yeni** bir x açtı. Dışarıdaki x gizlendi ama değişmedi.":
    "**let** opened a **new** x in this scope. The x outside was hidden but did not change.",
  "x önce içeride aranır ve bulunur.":
    "x is first looked for inside and found.",
  "f bitti, iç kapsam kapandı. Konsola **{0} {1}** yazılır.":
    "f has ended and the inner scope was closed. The console shows **{0} {1}**.",
  "let yok: içeride x bulunmadı, dışarıdaki x bulundu ve **o** değişti.":
    "There is no let: x was not found inside, the x outside was found and **that one** changed.",
  "x içeride yok; bir dış kapsamda bulunur.":
    "There is no x inside; it is found one scope further out.",
  "Tanımdan önce çağırmak": "Calling before the definition",
  "Alttaki tanım": "The definition below",
  "function is() { … }": "function is() { … }",
  "const is = () => …": "const is = () => …",
  "var is = () => …": "var is = () => …",
  "Çağrı tanımdan önce olsun": "Put the call before the definition",
  "Çağrı önce olsun ve TypeError oluşsun.":
    "The call should come first and give a TypeError.",
  "Adı öne alınan ama değeri alınmayan tanımı seç.":
    "Choose the definition whose name is moved up but not its value.",
  "const ile yazılan fonksiyon çalışsın.":
    "The function written with const should work.",
  "Çağrıyı tanımın altına taşı.": "Move the call below the definition.",
  "function tanımı gövdesiyle birlikte öne alınır; tanımdan önce çağrılabilir.":
    "A function definition is moved up with its body; it can be called before the definition.",
  "Motor çalışmaya başlamadan önce tanımları tarar ve adları not eder.":
    "Before it starts to run, the engine looks through the definitions and notes the names.",
  is: "is",
  "**function** tanımı gövdesiyle birlikte öne alınır; tanımdan önce çağrılabilir.":
    "A **function** definition is moved up with its body; it can be called before the definition.",
  çalıştı: "it ran",
  "Konsola **çalıştı** yazılır.": "The console shows **çalıştı**.",
  "Çağrı tanımdan sonra; üç yazım da çalışır.":
    "The call comes after the definition; all three forms work.",
  "Çalışma tanım satırına geldi; ad artık hazır.":
    "Execution has reached the definition line; the name is now ready.",
  "Çağrı tanımdan **sonra** olduğu için sorun yok.":
    "The call comes **after** the definition, so there is no problem.",
  "Ad biliniyor ama satırına gelinmeden kullanılamaz. Bu aralığa geçici ölü bölge denir.":
    "The name is known but cannot be used before its line is reached. This stretch is called the temporal dead zone.",
  "henüz kullanılamaz": "cannot be used yet",
  "Ad biliniyor ama satırına gelinmeden **kullanılamaz**. Bu aralığa geçici ölü bölge denir.":
    "The name is known but **cannot be used** before its line is reached. This stretch is called the temporal dead zone.",
  ReferenceError: "ReferenceError",
  "Konsola **ReferenceError** yazılır.":
    "The console shows **ReferenceError**.",
  "var adı öne alınır ama değeri henüz undefined. undefined bir fonksiyon gibi çağrılamaz.":
    "A var name is moved up, but its value is still undefined. undefined cannot be called like a function.",
  "**var** adı öne alınır ama değeri henüz **undefined**. undefined bir fonksiyon gibi çağrılamaz.":
    "A **var** name is moved up, but its value is still **undefined**. undefined cannot be called like a function.",
  TypeError: "TypeError",
  "Konsola **TypeError** yazılır.": "The console shows **TypeError**.",
  "Fonksiyonu vermek mi, çağırmak mı?": "Giving the function or calling it?",
  "Kaç kez": "How many times",
  "İkinci değer": "The second value",
  "yaz (fonksiyonun kendisi)": "yaz (the function itself)",
  "yaz() (çağrının sonucu)": "yaz() (the result of the call)",
  "Fonksiyon tam beş kez çağrılsın.":
    "The function should be called exactly five times.",
  "Adı ayraçsız ver, sayıyı artır.":
    "Give the name without parentheses and raise the number.",
  "“is is not a function” hatasına yol açan yazımı bul.":
    "Find the form that leads to the error “is is not a function”.",
  "Ayraç fonksiyonu hemen çalıştırır.": "Parentheses run the function at once.",
  "yaz fonksiyonun kendisidir; tekrarla onu istediği zaman çağırır. yaz() ise hemen çalışır ve geriye undefined kalır.":
    "yaz is the function itself; tekrarla calls it whenever it wants. yaz() runs at once and leaves undefined.",
  "**yaz** ayraçsız verildi: çalışmadı, fonksiyonun kendisi iletildi.":
    "**yaz** was given without parentheses: it did not run; the function itself was passed on.",
  tekrarla: "tekrarla",
  "n = {0}, is = yaz": "n = {0}, is = yaz",
  "{0}. tur: tekrarla **is({1})** diyerek yaz'ı çağırır.":
    "Round {0}: tekrarla calls yaz with **is({1})**.",
  yaz: "yaz",
  "Konsola **{0} {1} {2}** yazılır.": "The console shows **{0} {1} {2}**.",
  "Konsola **{0} {1} {2} {3}** yazılır.":
    "The console shows **{0} {1} {2} {3}**.",
  "**yaz()** önce kendisi çalışır; i verilmediği için **undefined** eklenir. Geriye değer döndürmez.":
    "**yaz()** runs first; no i was given, so **undefined** is added. It gives back no value.",
  "tekrarla'ya fonksiyon yerine **undefined** gitti. is({0}) çağrılamaz: TypeError.":
    "tekrarla received **undefined** and not a function. is({0}) cannot be called: TypeError.",
  "n = {0}, is = undefined": "n = {0}, is = undefined",
  "Konsola **undefined TypeError** yazılır.":
    "The console shows **undefined TypeError**.",
  "Diziye baştan ve sondan ekle, çıkar":
    "Add to and remove from the front and the end of an array",
  "İlk işlem": "First operation",
  "sona ekle: push({0})": "add at the end: push({0})",
  "sondan çıkar: pop()": "remove from the end: pop()",
  "başa ekle: unshift({0})": "add at the front: unshift({0})",
  "baştan çıkar: shift()": "remove from the front: shift()",
  "İkinci işlem": "Second operation",
  "İki işlemden sonra dizi yine {0} {1} {2} olsun.":
    "After both operations the array should be {0} {1} {2} again.",
  "Eklediğini aynı uçtan çıkar.": "Remove what you added from the same end.",
  "l[{0}] {1} olsun.": "l[{0}] should be {1}.",
  "Baştan iki kez çıkar.": "Remove from the front twice.",
  "Konsola ne yazılır? (öğeler boşlukla, sonra | ve l[{0}])":
    "What is written to the console? (elements with spaces, then | and l[{0}])",
  "push ve pop sonda, unshift ve shift başta çalışır. Baştaki işlem bütün sıra numaralarını kaydırır.":
    "push and pop work at the end, unshift and shift at the front. An operation at the front moves all index numbers.",
  "Sıra numaraları **{0}**'dan başlar: ilk öğe l[{1}].":
    "Index numbers start at **{0}**: the first element is l[{1}].",
  "Sona eklendi; öbür öğelerin sırası değişmedi.":
    "Added at the end; the positions of the other elements did not change.",
  "l.length": "l.length",
  "Konsola **{0} {1} {2} {3} {4} | {5}** yazılır.":
    "The console shows **{0} {1} {2} {3} {4} | {5}**.",
  "Son öğe çıktı; öbür öğelerin sırası değişmedi.":
    "The last element was removed; the positions of the other elements did not change.",
  "Konsola **{0} {1} {2} | {3}** yazılır.":
    "The console shows **{0} {1} {2} | {3}**.",
  "Başa eklendi; bütün öğeler **bir sağa** kaydı.":
    "Added at the front; all elements moved **one to the right**.",
  "İlk öğe çıktı; bütün öğeler **bir sola** kaydı.":
    "The first element was removed; all elements moved **one to the left**.",
  "Konsola **{0} | {1}** yazılır.": "The console shows **{0} | {1}**.",
  "slice ile splice arasındaki fark": "The difference between slice and splice",
  Metot: "Method",
  "slice(x, y): x'ten y'ye kadar": "slice(x, y): from x up to y",
  "splice(x, y): x'ten başla, y öğe çıkar":
    "splice(x, y): start at x, remove y elements",
  "Dizi değişmeden “de” dönsün.":
    "It should return “de” without changing the array.",
  "Eksi değer sondan sayar; y dizinin uzunluğu olsun.":
    "A negative value counts from the end; y should be the length of the array.",
  "Dizide yalnız a ve e kalsın.": "Only a and e should be left in the array.",
  "splice {0}. sıradan başlayıp üç öğe çıkarsın.":
    "splice should start at position {0} and remove three elements.",
  "Konsola ne yazılır? (dönen / kalan, boşluklarla)":
    "What is written to the console? (returned / remaining, with spaces)",
  "slice kopya verir ve ikinci değer bitiş sırasıdır (o öğe girmez). splice diziyi değiştirir ve ikinci değer kaç öğe çıkacağıdır.":
    "slice gives a copy and its second value is the end position (that element is not included). splice changes the array and its second value is how many elements to remove.",
  "Beş öğeli dizi.": "An array with five elements.",
  "**slice**: {0}. sıradan başlar, **{1}. sıradan önce** biter.":
    "**slice**: starts at position {0} and ends **before position {1}**.",
  "l (önce)": "l (before)",
  "r (dönen)": "r (returned)",
  "Asıl dizi **olduğu gibi** kaldı.":
    "The original array stayed **as it was**.",
  "l (sonra)": "l (after)",
  "Konsola **bc / abcde** yazılır.": "The console shows **bc / abcde**.",
  "Önce dönen dizi, sonra asıl dizi.":
    "First the returned array, then the original.",
  "Eksi sıra sondan sayılır: -{0} → {1} -{2} = **{3}**.":
    "A negative position counts from the end: -{0} → {1} -{2} = **{3}**.",
  başlangıç: "start",
  "**slice**: {0}. sıradan başlar, **{1}. sıradan önce** biter. Bitiş başlangıçtan sonra gelmediği için boş dizi verir.":
    "**slice**: starts at position {0} and ends **before position {1}**. The end is not after the start, so it gives an empty array.",
  "Konsola **yok / abcde** yazılır.": "The console shows **yok / abcde**.",
  "Konsola **d / abcde** yazılır.": "The console shows **d / abcde**.",
  "Konsola **bcd / abcde** yazılır.": "The console shows **bcd / abcde**.",
  "Konsola **cd / abcde** yazılır.": "The console shows **cd / abcde**.",
  "Konsola **ab / abcde** yazılır.": "The console shows **ab / abcde**.",
  "Konsola **abcd / abcde** yazılır.": "The console shows **abcd / abcde**.",
  "**splice**: {0}. sıradan başlayıp en çok **{1} öğe** çıkarır.":
    "**splice**: starts at position {0} and removes at most **{1} elements**.",
  "Çıkan öğeler asıl diziden **silindi**; kalanlar kaydı.":
    "The removed elements were **deleted** from the original array; the rest moved up.",
  "Konsola **bcd / ae** yazılır.": "The console shows **bcd / ae**.",
  "Konsola **ab / cde** yazılır.": "The console shows **ab / cde**.",
  "Konsola **cde / ab** yazılır.": "The console shows **cde / ab**.",
  "Konsola **de / abc** yazılır.": "The console shows **de / abc**.",
  "Konsola **e / abcd** yazılır.": "The console shows **e / abcd**.",
  "Konsola **cd / abe** yazılır.": "The console shows **cd / abe**.",
  "Konsola **bc / ade** yazılır.": "The console shows **bc / ade**.",
  "Nesnenin özelliğine ulaşmanın yolları":
    "Ways to reach a property of an object",
  "urun.ad": "urun.ad",
  "urun[{0}]": "urun[{0}]",
  "urun[ad]": "urun[ad]",
  "urun.stok": "urun.stok",
  "urun.stok.adet": "urun.stok.adet",
  "urun.stok?.adet": "urun.stok?.adet",
  "Olmayan stok bilgisinin içindeki adet'i hata almadan oku.":
    "Read adet inside the missing stok without an error.",
  "Soru işaretli erişimi seç.": "Choose the access with a question mark.",
  "Hataya yol açan yazımı bul.": "Find the form that leads to an error.",
  "İki kez üst üste okunan yola bak.":
    "Look at the path that is read twice in a row.",
  "Noktadan sonraki sözcük özelliğin adıdır: ad.":
    "The word after the dot is the name of the property: ad.",
  "Nesnede iki özellik var. Dışarıda da **ad** adında bir değişken duruyor.":
    "The object has two properties. Outside there is also a variable called **ad**.",
  "urun nesnesi": "the object urun",
  "ad: {0}": "ad: {0}",
  "fiyat: {0}": "fiyat: {0}",
  "stok yok": "no stok",
  "ad değişkeni": "the variable ad",
  "`urun.ad`: Noktadan sonraki sözcük **özelliğin adıdır**: ad.":
    "`urun.ad`: The word after the dot is **the name of the property**: ad.",
  "Konsola **Kalem** yazılır.": "The console shows **Kalem**.",
  "Köşeli ayraçta tırnaklı metin de aynı özelliği verir.":
    "A text in quotes inside square brackets gives the same property too.",
  "`urun[{0}]`: Köşeli ayraçta tırnaklı metin de aynı özelliği verir.":
    "`urun[{0}]`: A text in quotes inside square brackets gives the same property too.",
  "Tırnak yok: önce ad değişkeni okunur. Değeri {0} olduğu için urun[{1}] alınır.":
    "No quotes: the variable ad is read first. Its value is {0}, so urun[{1}] is taken.",
  "`urun[ad]`: Tırnak yok: önce **ad değişkeni** okunur. Değeri {0} olduğu için urun[{1}] alınır.":
    "`urun[ad]`: No quotes: **the variable ad** is read first. Its value is {0}, so urun[{1}] is taken.",
  "Olmayan özelliği okumak hata değildir; undefined verir.":
    "Reading a missing property is not an error; it gives undefined.",
  "`urun.stok`: Olmayan özelliği okumak hata değildir; **undefined** verir.":
    "`urun.stok`: Reading a missing property is not an error; it gives **undefined**.",
  "urun.stok undefined'dır. undefined'ın özelliği okunamaz; program hata verir.":
    "urun.stok is undefined. You cannot read a property of undefined; the program gives an error.",
  "`urun.stok.adet`: urun.stok undefined'dır. **undefined'ın özelliği okunamaz**; program hata verir.":
    "`urun.stok.adet`: urun.stok is undefined. **You cannot read a property of undefined**; the program gives an error.",
  "?. solundaki değer null ya da undefined ise durur ve undefined verir.":
    "?. stops and gives undefined if the value on its left is null or undefined.",
  "`urun.stok?.adet`: **?.** solundaki değer null ya da undefined ise durur ve undefined verir.":
    "`urun.stok?.adet`: **?.** stops and gives undefined if the value on its left is null or undefined.",
  "Varsayılan değer ne zaman kullanılır?": "When is the default value used?",
  "Gelen kayıt": "Received record",
  "{ ad: {0}, yas: {1} }": "{ ad: {0}, yas: {1} }",
  "{ ad: {0}, yas: undefined }": "{ ad: {0}, yas: undefined }",
  "{ ad: {0}, yas: null }": "{ ad: {0}, yas: null }",
  "Varsayılan değer kullanılsın ama yas özelliği nesnede yazılı olsun.":
    "The default should be used, but the property yas should be written in the object.",
  "Özelliğin değeri undefined olabilir.":
    "The value of a property can be undefined.",
  "Yaş {0} olarak kalsın.": "The age should stay {0}.",
  "{0} boş sayılmaz.": "{0} does not count as empty.",
  "Konsola ne yazılır? (ad, boşluk, yaş)":
    "What is written to the console? (name, space, age)",
  "Parçalamadaki varsayılan yalnız değer undefined ise (ya da özellik hiç yoksa) kullanılır. null ve {0} birer değerdir.":
    "A default in destructuring is used only if the value is undefined (or the property does not exist at all). null and {0} are values.",
  "Kayıt geldi.": "The record arrived.",
  kisi: "kisi",
  "**ad** özelliği aynı adlı değişkene alınır.":
    "The property **ad** goes into the variable of the same name.",
  "yas için bir değer var (**{0}**); varsayılana bakılmaz.":
    "There is a value for yas (**{0}**); the default is not looked at.",
  "yas değeri": "value of yas",
  "Nesnedeki değer": "Value in the object",
  "Varsayılan {0}": "Default {0}",
  yas: "yas",
  "Konsola **Ada {0}** yazılır.": "The console shows **Ada {0}**.",
  "yas özelliği yok; **varsayılan {0}** kullanılır.":
    "There is no property yas; **the default {0}** is used.",
  "yas değeri undefined; **varsayılan {0}** kullanılır.":
    "The value of yas is undefined; **the default {0}** is used.",
  "yas için bir değer var (**null**); varsayılana bakılmaz. null “bilerek boş” demektir ve değer sayılır.":
    "There is a value for yas (**null**); the default is not looked at. null means “empty on purpose” and counts as a value.",
  "Konsola **Ada null** yazılır.": "The console shows **Ada null**.",
  "Yaymada sıra neden önemli?": "Why does the order matter in spreading?",
  "Öğrenci koyu temayı seçti": "The student chose the dark theme",
  "Öğrenci {0} punto seçti": "The student chose size {0}",
  Birleştirme: "Merging",
  "{ ...varsayilan, ...secim }": "{ ...varsayilan, ...secim }",
  "{ ...secim, ...varsayilan }": "{ ...secim, ...varsayilan }",
  "Koyu tema gerçekten uygulansın.": "The dark theme should really apply.",
  "Seçim en sonda yayılsın.": "The choice should be spread last.",
  "Hem koyu tema hem {0} punto uygulansın.":
    "Both the dark theme and size {0} should apply.",
  "İki kutuyu da işaretle.": "Tick both boxes.",
  "Konsola ne yazılır? (tema, boşluk, boyut)":
    "What is written to the console? (theme, space, size)",
  "Aynı özellik iki kez yazılırsa sonraki kazanır. Öğrencinin seçimi varsayılandan sonra yayılmalıdır.":
    "If the same property is written twice, the later one wins. The student's choice must be spread after the defaults.",
  "İki nesne hazır: varsayılanlar ve öğrencinin seçtikleri.":
    "Two objects are ready: the defaults and what the student chose.",
  varsayilan: "varsayilan",
  "açık, {0}": "açık, {0}",
  "koyu, {0}": "koyu, {0}",
  "Önce **...varsayilan** kopyalanır.": "First **...varsayilan** is copied.",
  "ayar.tema": "ayar.tema",
  açık: "açık",
  "ayar.boyut": "ayar.boyut",
  "Sonra **...secim** kopyalanır. **tema ve boyut** ikinci kez yazıldı; sonraki değer kazandı.":
    "Then **...secim** is copied. **tema and boyut** were written a second time; the later value won.",
  koyu: "koyu",
  "Konsola **koyu {0}** yazılır.": "The console shows **koyu {0}**.",
  "Önce **...secim** kopyalanır.": "First **...secim** is copied.",
  "Sonra **...varsayilan** kopyalanır. **tema ve boyut** ikinci kez yazıldı; sonraki değer kazandı.":
    "Then **...varsayilan** is copied. **tema and boyut** were written a second time; the later value won.",
  "Konsola **açık {0}** yazılır.": "The console shows **açık {0}**.",
  "Sonra **...secim** kopyalanır. **tema** ikinci kez yazıldı; sonraki değer kazandı.":
    "Then **...secim** is copied. **tema** was written a second time; the later value won.",
  "Sonra **...varsayilan** kopyalanır. **tema** ikinci kez yazıldı; sonraki değer kazandı.":
    "Then **...varsayilan** is copied. **tema** was written a second time; the later value won.",
  "Sonra **...secim** kopyalanır. **boyut** ikinci kez yazıldı; sonraki değer kazandı.":
    "Then **...secim** is copied. **boyut** was written a second time; the later value won.",
  "Sonra **...varsayilan** kopyalanır. **boyut** ikinci kez yazıldı; sonraki değer kazandı.":
    "Then **...varsayilan** is copied. **boyut** was written a second time; the later value won.",
  "**...secim** boş; hiçbir şey eklemez.":
    "**...secim** is empty; it adds nothing.",
  "Sonra **...varsayilan** kopyalanır.": "Then **...varsayilan** is copied.",
  "indexOf ile metni bölmek": "Splitting a text with indexOf",
  "E-posta": "Email",
  "ada@ornek.com": "ada@ornek.com",
  "ada.ornek.com (@ yok)": "ada.ornek.com (no @)",
  "@ornek.com (ad yok)": "@ornek.com (no name)",
  "a@b@c (iki @)": "a@b@c (two @)",
  "Önce @ var mı diye bak": "First check whether there is an @",
  "@ olmayan adreste “geçersiz” yazdır.":
    "For an address without @, write “geçersiz”.",
  "Denetimi aç.": "Switch the check on.",
  "Doğru adresten kullanıcı adını al.":
    "Take the user name from a correct address.",
  "@ işaretinden önce en az bir harf olmalı.":
    "There must be at least one letter before the @ sign.",
  "indexOf bulamazsa -{0} verir. slice({1}, -{2}) ise “son karakter hariç hepsi” demektir; hata sessizce geçer.":
    "If indexOf finds nothing, it gives -{0}. slice({1}, -{2}) means “everything except the last character”; the mistake goes unnoticed.",
  "Metin, karakterlerin sıralı dizisi gibidir; ilk sıra {0}.":
    "A text is like an ordered row of characters; the first position is {0}.",
  "**indexOf** ilk @ işaretini **{0}**. sırada buldu.":
    "**indexOf** found the first @ sign at position **{0}**.",
  "{0} < {1} **yanlış**: devam edilir.": "{0} < {1} is **false**: it goes on.",
  "slice({0}, {1}) @ işaretinden öncesini verir.":
    "slice({0}, {1}) gives the part before the @ sign.",
  ada: "ada",
  "Konsola **ada** yazılır.": "The console shows **ada**.",
  "**indexOf** @ işaretini bulamadı ve **-{0}** verdi. Bu bir sıra değil, “yok” demektir.":
    "**indexOf** did not find the @ sign and gave **-{0}**. This is not a position; it means “not there”.",
  "-{0} < {1} **doğru**: ad bölümü yok; adres geri çevrilir.":
    "-{0} < {1} is **true**: there is no name part; the address is rejected.",
  "Konsola **geçersiz** yazılır.": "The console shows **geçersiz**.",
  "slice({0}, **-{1}**) son karakteri atar, kalan her şeyi verir. Program hata vermez ama sonuç **yanlıştır**.":
    "slice({0}, **-{1}**) drops the last character and gives all the rest. The program gives no error, but the result is **wrong**.",
  "ada.ornek.co": "ada.ornek.co",
  "Konsola **ada.ornek.co** yazılır.": "The console shows **ada.ornek.co**.",
  "{0} < {1} **doğru**: ad bölümü yok; adres geri çevrilir.":
    "{0} < {1} is **true**: there is no name part; the address is rejected.",
  "slice({0}, {1}) @ işaretinden öncesini verir; burada hiçbir şey yok, metin **boş**.":
    "slice({0}, {1}) gives the part before the @ sign; there is nothing here, the text is **empty**.",
  "Konsola **boş** yazılır.": "The console shows **boş**.",
  "**indexOf** ilk @ işaretini **{0}**. sırada buldu. İkincisine bakmaz.":
    "**indexOf** found the first @ sign at position **{0}**. It does not look at the second one.",
  "Konsola **a** yazılır.": "The console shows **a**.",
  "Nesne JSON'a çevrilince ne kaybolur?":
    "What gets lost when an object is turned into JSON?",
  "v değeri": "value of v",
  "[{0}, undefined]": "[{0}, undefined]",
  "Sonuç boş nesne {} olsun.": "The result should be the empty object {}.",
  "JSON'da karşılığı olmayan bir değer seç.":
    "Choose a value that JSON does not have.",
  "Tırnak içinde {0} görünsün.": "{0} should appear in quotes.",
  "Sayı değil, metin ver.": "Give a text and not a number.",
  "Konsola ne yazılır? (JSON metni, boşluksuz)":
    "What is written to the console? (the JSON text, without spaces)",
  "Sayı olduğu gibi yazılır.": "A number is written as it is.",
  "Nesne bellekte duruyor. Diske ya da ağa ancak **metin** gönderilebilir.":
    "The object is in memory. Only a **text** can be sent to the disk or the network.",
  "kayit.v": "kayit.v",
  metin: "text",
  "Konsola **{{0}:{1}}** yazılır.": "The console shows **{{0}:{1}}**.",
  "Bu metni JSON.parse ile geri okursan yalnız yazılanlar döner.":
    "If you read this text back with JSON.parse, you get only what was written.",
  "Metin çift tırnak içinde yazılır; türü korunur.":
    "A text is written in double quotes; its type is kept.",
  "Metin **çift tırnak** içinde yazılır; türü korunur.":
    "A text is written in **double quotes**; its type is kept.",
  "JSON'da undefined yoktur; özellik tamamen atılır.":
    "JSON has no undefined; the property is dropped completely.",
  "JSON'da undefined yoktur; özellik **tamamen atılır**.":
    "JSON has no undefined; the property is **dropped completely**.",
  "Konsola **{}** yazılır.": "The console shows **{}**.",
  "Fonksiyon JSON'a yazılamaz; özellik atılır.":
    "A function cannot be written to JSON; the property is dropped.",
  "Fonksiyon JSON'a yazılamaz; özellik **atılır**.":
    "A function cannot be written to JSON; the property is **dropped**.",
  "JSON'da NaN yoktur; yerine null yazılır.":
    "JSON has no NaN; null is written in its place.",
  "JSON'da NaN yoktur; yerine **null** yazılır.":
    "JSON has no NaN; **null** is written in its place.",
  "{{0}:null}": "{{0}:null}",
  "Konsola **{{0}:null}** yazılır.": "The console shows **{{0}:null}**.",
  "null JSON'da vardır.": "JSON has null.",
  "Dizide sıra bozulmasın diye undefined yerine null konur.":
    "In an array null replaces undefined so that the positions stay right.",
  "Dizide sıra bozulmasın diye undefined yerine **null** konur.":
    "In an array **null** replaces undefined so that the positions stay right.",
  "{{0}:[{1},null]}": "{{0}:[{1},null]}",
  "Konsola **{{0}:[{1},null]}** yazılır.":
    "The console shows **{{0}:[{1},null]}**.",
  "Öğe sayfaya nasıl eklenir, taşınır, silinir?":
    "How is an element added to, moved in and removed from the page?",
  "Hazır anlatım: sayfa bu ekranda çizilir. Derste ve laboratuvarda aynı kodu gerçekten çalıştırabilirsin.":
    "Guided example: the page is drawn on this screen. In the lesson and in the lab you can really run the same code.",
  "Üçüncü satır": "The third line",
  "ul.append(yeni);": "ul.append(yeni);",
  "ul.prepend(yeni);": "ul.prepend(yeni);",
  "ul.append(ul.firstElementChild);": "ul.append(ul.firstElementChild);",
  "ul.firstElementChild.remove();": "ul.firstElementChild.remove();",
  "// yeni öğe eklenmedi": "// no new element was added",
  "Çay listenin başında olsun.": "Çay should be at the start of the list.",
  "Başa ekleyen metodu seç.": "Choose the method that adds at the start.",
  "Listede tek öğe kalsın.": "A single element should be left in the list.",
  "Birini sayfadan çıkar.": "Remove one from the page.",
  "Listede sırayla ne görünür? (boşlukla ayır)":
    "What appears in the list, in order? (separate with spaces)",
  "append yeni öğeyi son çocuk yapar.":
    "append makes the new element the last child.",
  "Sayfada iki maddeli bir liste var.": "The page has a list with two items.",
  "Sayfadaki liste": "List on the page",
  "li: Ekmek": "li: Ekmek",
  "li: Süt": "li: Süt",
  "Yeni bir **li** oluşturuldu ve yazısı kondu. Henüz sayfada değil.":
    "A new **li** was created and given its text. It is not on the page yet.",
  "li: Çay": "li: Çay",
  "sayfada değil": "not on the page",
  "**append** yeni öğeyi son çocuk yapar.":
    "**append** makes the new element the last child.",
  sayfada: "on the page",
  "Listede sırayla **Ekmek Süt Çay** görünür.":
    "The list shows **Ekmek Süt Çay**, in this order.",
  "prepend yeni öğeyi ilk çocuk yapar.":
    "prepend makes the new element the first child.",
  "**prepend** yeni öğeyi ilk çocuk yapar.":
    "**prepend** makes the new element the first child.",
  "Listede sırayla **Çay Ekmek Süt** görünür.":
    "The list shows **Çay Ekmek Süt**, in this order.",
  "Öğe zaten sayfada. append onu kopyalamaz, taşır; eski yerinden kalkar.":
    "The element is already on the page. append does not copy it, it moves it; it leaves its old place.",
  "Öğe zaten sayfada. append onu **kopyalamaz, taşır**; eski yerinden kalkar.":
    "The element is already on the page. append **does not copy it, it moves it**; it leaves its old place.",
  "Listede sırayla **Süt Ekmek** görünür.":
    "The list shows **Süt Ekmek**, in this order.",
  "remove öğeyi sayfadan çıkarır; kalanlar yukarı kayar.":
    "remove takes the element off the page; the rest move up.",
  "**remove** öğeyi sayfadan çıkarır; kalanlar yukarı kayar.":
    "**remove** takes the element off the page; the rest move up.",
  "Listede sırayla **Süt** görünür.": "The list shows **Süt**.",
  "createElement yalnız öğeyi oluşturur. Sayfaya eklenmedikçe kimse göremez.":
    "createElement only creates the element. Nobody can see it until it is added to the page.",
  "createElement yalnız öğeyi **oluşturur**. Sayfaya eklenmedikçe kimse göremez.":
    "createElement only **creates** the element. Nobody can see it until it is added to the page.",
  "Listede sırayla **Ekmek Süt** görünür.":
    "The list shows **Ekmek Süt**, in this order.",
  "Form alanındaki yazı hangi denetime takılır?":
    "Which check stops the text in the form field?",
  "Kutuya yazılan": "Written in the box",
  "{0} (iki yanında boşluk)": "{0} (spaces on both sides)",
  "on iki": "on iki",
  "Boş alan ayrıca denetlensin": "Check for an empty field separately",
  "Boş alanda “adet yaz” iletisi çıksın.":
    "For an empty field the message “adet yaz” should appear.",
  "Boş alan denetimini aç.": "Switch on the check for an empty field.",
  "Yazılan değer kabul edilsin.": "The written value should be accepted.",
  "{0} ya da daha büyük bir tam sayı seç.":
    "Choose a whole number of {0} or more.",
  "Konsola hangi ileti yazılır?": "Which message is written to the console?",
  "Alanın value değeri her zaman metindir. Boş metin sayıya çevrilince {0} olur; bu yüzden boşluk ayrıca ve önce denetlenir.":
    "The value of a field is always a text. An empty text becomes {0} when converted to a number; that is why emptiness is checked separately and first.",
  "Alandan okunan değer **metindir**: {0}.":
    "The value read from the field is **a text**: {0}.",
  ham: "ham",
  "Number({0}) sonucu **{1}**.": "The result of Number({0}) is **{1}**.",
  sayı: "number",
  "Boş mu? **Hayır.** Sonraki denetime geç.":
    "Empty? **No.** On to the next check.",
  Denetimler: "Checks",
  "Boş mu?": "Empty?",
  hayır: "no",
  "Sayı değil mi?": "Not a number?",
  "Tam sayı değil ya da {0}'den küçük mü?": "Not a whole number or below {0}?",
  "Sayı değil mi? **Hayır.** Sonraki denetime geç.":
    "Not a number? **No.** On to the next check.",
  "Tam sayı değil ya da {0}'den küçük mü? **Hayır.** Sonraki denetime geç.":
    "Not a whole number or below {0}? **No.** On to the next check.",
  "Konsola **tamam** yazılır.": "The console shows **tamam**.",
  "Number({0}) sonucu **{1}**. Boş metin hata değil, {2} verir!":
    "The result of Number({0}) is **{1}**. An empty text gives no error, it gives {2}!",
  "Boş mu? **Evet.** İleti: adet yaz.":
    "Empty? **Yes.** The message: adet yaz.",
  evet: "yes",
  "Konsola **adet yaz** yazılır.": "The console shows **adet yaz**.",
  "Tam sayı değil ya da {0}'den küçük mü? **Evet.** İleti: en az {1}.":
    "Not a whole number or below {0}? **Yes.** The message: en az {1}.",
  "Konsola **en az {0}** yazılır. İleti yanıltıcı: öğrenci hiçbir şey yazmadı.":
    "The console shows **en az {0}**. The message is misleading: the student wrote nothing at all.",
  "Number({0}) sonucu **{1}**. Baştaki ve sondaki boşluk önemsenmez.":
    "The result of Number({0}) is **{1}**. Spaces at the start and at the end are ignored.",
  "Number({0}) sonucu **NaN**.": "The result of Number({0}) is **NaN**.",
  "Sayı değil mi? **Evet.** İleti: sayı yaz.":
    "Not a number? **Yes.** The message: **sayı yaz**.",
  "Konsola **sayı yaz** yazılır.": "The console shows **sayı yaz**.",
  "Number({0}) sonucu **-{1}**.": "The result of Number({0}) is **-{1}**.",
  "Konsola **en az {0}** yazılır.": "The console shows **en az {0}**.",
  "localStorage neyi nasıl saklar?": "What does localStorage store, and how?",
  "Saklanan değer": "Stored value",
  "JSON ile yaz ve oku": "Write and read with JSON",
  "Saklanan false yine boolean olarak dönsün.":
    "The stored false should come back as a boolean.",
  "JSON kullan. Yoksa {0} metni if içinde doğru sayılır.":
    "Use JSON. Otherwise the text {0} counts as true in an if.",
  "Nesnenin içeriği kaybolsun ve “[object Object]” saklansın.":
    "The content of the object should get lost and “[object Object]” be stored.",
  "Nesneyi JSON'a çevirmeden yaz.":
    "Write the object without turning it into JSON.",
  "Konsola ne yazılır? (tür, boşluk, değer)":
    "What is written to the console? (type, space, value)",
  "localStorage yalnız metin saklar. JSON.stringify ile yazıp JSON.parse ile okuyunca tür geri gelir.":
    "localStorage stores only texts. Writing with JSON.stringify and reading with JSON.parse brings the type back.",
  "Saklanacak değer: {0}.": "Value to store: {0}.",
  "**JSON.stringify** değeri geri çevrilebilir bir metne yazdı: {0}":
    "**JSON.stringify** wrote the value as a text that can be turned back: {0}",
  "localStorage k": "localStorage k",
  "**JSON.parse** metinden değeri yeniden kurdu; türü **number**.":
    "**JSON.parse** rebuilt the value from the text; its type is **number**.",
  "Konsola **number {0}** yazılır.": "The console shows **number {0}**.",
  "Sayfa yenilense de depodaki metin kalır.":
    "The text in the storage stays even if the page is reloaded.",
  "Depo yalnız metin alır; değer kendiliğinden metne çevrildi: {0}":
    "The storage takes only texts; the value was turned into a text by itself: {0}",
  "Okunan değer metin; türü **string**.":
    "The value read is a text; its type is **string**.",
  "Konsola **string {0}** yazılır.": "The console shows **string {0}**.",
  "Saklanacak değer: false.": "Value to store: false.",
  "**JSON.stringify** değeri geri çevrilebilir bir metne yazdı: false":
    "**JSON.stringify** wrote the value as a text that can be turned back: false",
  "**JSON.parse** metinden değeri yeniden kurdu; türü **boolean**.":
    "**JSON.parse** rebuilt the value from the text; its type is **boolean**.",
  "Konsola **boolean false** yazılır.": "The console shows **boolean false**.",
  "Depo yalnız metin alır; değer kendiliğinden metne çevrildi: false":
    "The storage takes only texts; the value was turned into a text by itself: false",
  "Okunan değer metin; türü **string**. Dolu bir metin olduğu için if içinde **doğru** sayılır!":
    "The value read is a text; its type is **string**. The text is not empty, so in an if it counts as **true**!",
  "Konsola **string false** yazılır.": "The console shows **string false**.",
  "Saklanacak değer: [{0}, {1}].": "Value to store: [{0}, {1}].",
  "**JSON.stringify** değeri geri çevrilebilir bir metne yazdı: [{0}]":
    "**JSON.stringify** wrote the value as a text that can be turned back: [{0}]",
  "**JSON.parse** metinden değeri yeniden kurdu; türü **object**.":
    "**JSON.parse** rebuilt the value from the text; its type is **object**.",
  "Konsola **object {0}** yazılır.": "The console shows **object {0}**.",
  "Saklanacak değer: { a: {0} }.": "Value to store: { a: {0} }.",
  "**JSON.stringify** değeri geri çevrilebilir bir metne yazdı: {{0}:{1}}":
    "**JSON.stringify** wrote the value as a text that can be turned back: {{0}:{1}}",
  "[object Object]": "[object Object]",
  "Konsola **object [object Object]** yazılır.":
    "The console shows **object [object Object]**.",
  "Depo yalnız metin alır; değer kendiliğinden metne çevrildi: [object Object]":
    "The storage takes only texts; the value was turned into a text by itself: [object Object]",
  "Okunan değer metin; türü **string**. a: {0} bilgisi kayboldu.":
    "The value read is a text; its type is **string**. The information a: {0} is lost.",
  "Konsola **string [object Object]** yazılır.":
    "The console shows **string [object Object]**.",
  "Yazma bitince ara (bekletme)": "Search when typing stops (debouncing)",
  "Hazır anlatım: tuşlar kodda zamanlayıcıyla taklit edilir. Süreler milisaniyedir.":
    "Guided example: the keys are imitated with timers in the code. Times are in milliseconds.",
  "Tuşlar arası (ms)": "Between keys (ms)",
  "Bekleme (ms)": "Delay (ms)",
  "clearTimeout ile beklet": "Debounce with clearTimeout",
  "Bekletme açıkken dört arama yapılsın.":
    "With debouncing on, four searches should be made.",
  "Tuşlar bekleme süresinden daha seyrek gelsin.":
    "The keys should come further apart than the delay.",
  "Bekletmeyi kapat ve farkı gör.":
    "Switch debouncing off and see the difference.",
  "Kutunun işaretini kaldır.": "Untick the box.",
  "Kutuya art arda dört harf yazılınca kaç arama yapılır?":
    "Four letters are typed into the box one after the other. How many searches are made?",
  "Her tuş önceki zamanlayıcıyı siler ve yenisini kurar. Tuşlar beklemeden hızlı gelirse yalnız sonuncusu çalışır.":
    "Every key deletes the previous timer and sets a new one. If the keys come faster than the delay, only the last one runs.",
  "Henüz tuşa basılmadı; arama sayısı {0}.":
    "No key has been pressed yet; the number of searches is {0}.",
  arama: "arama",
  "{0}. ms: zamanlayıcı kuruldu; {1}. ms'de çalışacak.":
    "At {0} ms: the timer was set; it will run at {1} ms.",
  Tuşlar: "Keys",
  Tuş: "Key",
  "Basıldığı an": "Pressed at",
  Arama: "Search",
  "{0}. ms: önceki zamanlayıcı çalışmadan **silindi**, yenisi kuruldu.":
    "At {0} ms: the previous timer was **deleted** before it ran and a new one was set.",
  silindi: "deleted",
  "Toplam **{0}** arama yapıldı.": "**{0}** searches were made in total.",
  "{0}. ms: önceki arama {1}. ms'de yapılmıştı; silinecek zamanlayıcı kalmadı. Yenisi kuruldu.":
    "At {0} ms: the previous search was made at {1} ms; there was no timer left to delete. A new one was set.",
  "{0}. ms: tuşa basıldı ve **hemen** arama yapıldı.":
    "At {0} ms: a key was pressed and the search was made **at once**.",
  "Sırayla mı bekle, birlikte mi?": "Wait one after the other or together?",
  "Hazır anlatım: süreler zamanlayıcıyla taklit edilir; gerçek ağ isteği yapılmaz.":
    "Guided example: the times are imitated with timers; no real network request is made.",
  "A işinin süresi (ms)": "Time of job A (ms)",
  "B işinin süresi (ms)": "Time of job B (ms)",
  Bekleme: "Waiting",
  "await is A; await is B": "await job A; await job B",
  "await Promise.all([A, B])": "await Promise.all([A, B])",
  "İki iş aynı anda başlasın.": "The two jobs should start at the same time.",
  "Promise.all'ı seç.": "Choose Promise.all.",
  "Birlikte başlasınlar ama B önce bitsin.":
    "They should start together, but B should end first.",
  "B'nin süresi daha kısa olsun.": "B should take less time.",
  "Büyük harf başlangıç, küçük harf bitiş. Sıra ne olur? (boşluksuz)":
    "A capital letter is a start, a small letter an end. What is the order? (without spaces)",
  "Arka arkaya await yazılırsa B, A bitmeden başlamaz. Promise.all iki işi birlikte başlatır ve ikisini de bekler.":
    "With one await after the other, B does not start before A has ended. Promise.all starts both jobs together and waits for both.",
  "**A** {0}. ms'de başladı.": "**A** started at {0} ms.",
  "Zaman çizgisi": "Timeline",
  An: "Moment",
  Olay: "Event",
  "A başladı": "A started",
  "**A** {0}. ms'de bitti.": "**A** ended at {0} ms.",
  "A bitti": "A ended",
  Aa: "Aa",
  "**B** {0}. ms'de başladı. await A'nın bitmesini beklediği için daha önce başlayamadı.":
    "**B** started at {0} ms. await waited for A to end, so it could not start earlier.",
  "B başladı": "B started",
  AaB: "AaB",
  "**B** {0}. ms'de bitti.": "**B** ended at {0} ms.",
  "B bitti": "B ended",
  AaBb: "AaBb",
  "İki iş de bitti; toplam yaklaşık **{0} ms**. Konsola **AaBb** yazılır.":
    "Both jobs have ended; about **{0} ms** in total. The console shows **AaBb**.",
  "**B** {0}. ms'de başladı. A bitmeden, onunla birlikte.":
    "**B** started at {0} ms, together with A and before A had ended.",
  ABb: "ABb",
  ABba: "ABba",
  "İki iş de bitti; toplam yaklaşık **{0} ms**. Konsola **ABba** yazılır.":
    "Both jobs have ended; about **{0} ms** in total. The console shows **ABba**.",
  ABa: "ABa",
  ABab: "ABab",
  "İki iş de bitti; toplam yaklaşık **{0} ms**. Konsola **ABab** yazılır.":
    "Both jobs have ended; about **{0} ms** in total. The console shows **ABab**.",
  "fetch {0}'ü hata sayar mı?": "Does fetch treat {0} as an error?",
  "Hazır anlatım: gerçek ağ isteği yapılmaz. getir, fetch gibi davranan küçük bir taklittir.":
    "Guided example: no real network request is made. getir is a small imitation that behaves like fetch.",
  "Sunucunun yanıtı": "The server's response",
  "{0} (bulundu)": "{0} (found)",
  "{0} (kayıt yok)": "{0} (no record)",
  "{0} (sunucu hatası)": "{0} (server error)",
  "ağ bağlantısı yok": "no network connection",
  "yanit.ok denetlensin": "Check yanit.ok",
  "{0} yanıtında “hata {1}” yazılsın.":
    "For the response {0}, “hata {1}” should be written.",
  "ok denetimini aç.": "Switch on the ok check.",
  "catch bölümü çalışsın ama yanit.ok denetimi yüzünden değil.":
    "The catch part should run, but not because of the yanit.ok check.",
  "Sunucuya hiç ulaşılamasın.": "The server should not be reachable at all.",
  "fetch yalnız sunucuya ulaşılamazsa reddedilir. {0} ve {1} de birer yanıttır; yanit.ok ile senin bakman gerekir.":
    "fetch is rejected only if the server cannot be reached. {0} and {1} are responses too; you have to look at yanit.ok yourself.",
  "Sunucudan **{0}** kodlu yanıt geldi. Yanıt geldiği için Promise **başarılıdır**.":
    "A response with the code **{0}** came from the server. A response arrived, so the Promise is **successful**.",
  status: "status",
  ok: "ok",
  Yol: "Way",
  "Yanıt geldi": "Response arrived",
  "ok denetimi": "ok check",
  "yanit.ok **true** ({0}–{1} arası); devam edilir.":
    "yanit.ok is **true** (between {0} and {1}); it goes on.",
  "Konsola **Ada** yazılır.": "The console shows **Ada**.",
  yazılmadı: "not written",
  "yanit.ok **false**; hatayı **sen** fırlattın.":
    "yanit.ok is **false**; **you** threw the error.",
  "Konsola **hata {0}** yazılır.": "The console shows **hata {0}**.",
  "Denetim yok: hata yanıtının gövdesi kişi sanılarak okundu. İçinde **ad** yok.":
    "No check: the body of the error response was read as if it were a person. It has no **ad**.",
  "Konsola **undefined** yazılır. Kullanıcı neyin ters gittiğini anlayamaz.":
    "The console shows **undefined**. The user cannot tell what went wrong.",
  "Sunucuya ulaşılamadı: Promise **reddedildi**, await hatayı fırlattı.":
    "The server could not be reached: the Promise was **rejected** and await threw the error.",
  "(yanıt yok)": "(no response)",
  "Konsola **bağlantı yok** yazılır.": "The console shows **bağlantı yok**.",
  "Her nesnenin kendi alanı, sınıfın ortak alanı":
    "A field for each object, a shared field for the class",
  "a.artir() kaç kez?": "How many times a.artir()?",
  "b.artir() kaç kez?": "How many times b.artir()?",
  "Toplam {0} olsun ama iki nesnenin sayısı eşit olsun.":
    "The total should be {0}, but both objects should have the same number.",
  "{0}'yı ikiye böl.": "Divide {0} by two.",
  "b hiç değişmesin, toplam {0} olsun.":
    "b should not change at all, and the total should be {0}.",
  "Yalnız a'yı artır.": "Increase only a.",
  "Konsola ne yazılır? (a.n, b.n, Sayac.toplam; boşlukla)":
    "What is written to the console? (a.n, b.n, Sayac.toplam; with spaces)",
  "n her nesnede ayrıdır; static alan sınıfa aittir ve bütün nesneler aynı kutuyu değiştirir.":
    "n is separate in every object; a static field belongs to the class, and all objects change the same box.",
  "**new** iki ayrı nesne kurdu; her birinin kendi **n** alanı var. **static** toplam ise tektir.":
    "**new** created two separate objects; each has its own field **n**. There is only one **static** toplam.",
  "Sayac.toplam": "Sayac.toplam",
  ortak: "shared",
  "a.artir(): **this** burada **a**. a.n = {0}, ortak toplam = {1}.":
    "a.artir(): here **this** is **a**. a.n = {0}, shared total = {1}.",
  "b.artir(): **this** burada **b**. b.n = {0}, ortak toplam = {1}.":
    "b.artir(): here **this** is **b**. b.n = {0}, shared total = {1}.",
  "Metot hangi halkada bulunur?": "In which link is the method found?",
  "Nesnenin kendisinde ses olsun": "Put ses in the object itself",
  "Kopek sınıfında ses olsun": "Put ses in the class Kopek",
  "Hayvan sınıfında ses olsun": "Put ses in the class Hayvan",
  "Üst sınıftaki metot çalışsın.": "The method of the parent class should run.",
  "Daha yakındaki halkalarda aynı ad olmasın.":
    "The closer links should not have the same name.",
  "Metot hiç bulunamasın.": "The method should not be found at all.",
  "Üç kutuyu da kapat.": "Untick all three boxes.",
  "Metot önce nesnede, sonra sınıfının prototipinde, sonra üst sınıfınkinde aranır. İlk bulunan çalışır.":
    "The method is looked for first in the object, then in the prototype of its class, then in that of the parent class. The first one found runs.",
  "Nesne kuruldu. Her halka bir üsttekine bağlı.":
    "The object was created. Every link is tied to the one above it.",
  "Arama yolu": "Search path",
  "ses var": "has ses",
  "Kopek.prototype": "Kopek.prototype",
  "Hayvan.prototype": "Hayvan.prototype",
  "Object.prototype": "Object.prototype",
  "ses yok": "no ses",
  "**nesnenin kendisi**: ses bulundu. Arama burada biter. Daha yukarıdaki aynı adlı metot gizlenir.":
    "**the object itself**: ses was found. The search ends here. A method of the same name further up is hidden.",
  "Konsola **nesne** yazılır.": "The console shows **nesne**.",
  "**nesnenin kendisi**: ses bulundu. Arama burada biter.":
    "**the object itself**: ses was found. The search ends here.",
  "**nesnenin kendisi**: ses yok; bir üst halkaya çıkılır.":
    "**the object itself**: no ses; the search goes up one link.",
  "**Kopek sınıfı**: ses bulundu. Arama burada biter. Daha yukarıdaki aynı adlı metot gizlenir.":
    "**the class Kopek**: ses was found. The search ends here. A method of the same name further up is hidden.",
  "yok, yukarı": "no, go up",
  "Konsola **alt sınıf** yazılır.": "The console shows **alt sınıf**.",
  "**Kopek sınıfı**: ses bulundu. Arama burada biter.":
    "**the class Kopek**: ses was found. The search ends here.",
  "**Kopek sınıfı**: ses yok; bir üst halkaya çıkılır.":
    "**the class Kopek**: no ses; the search goes up one link.",
  "**Hayvan sınıfı**: ses bulundu. Arama burada biter.":
    "**the class Hayvan**: ses was found. The search ends here.",
  "Konsola **üst sınıf** yazılır.": "The console shows **üst sınıf**.",
  "**Hayvan sınıfı**: ses yok; bir üst halkaya çıkılır.":
    "**the class Hayvan**: no ses; the search goes up one link.",
  "Son halkada da yok; k.ses **undefined** kalır.":
    "The last link does not have it either; k.ses stays **undefined**.",
  "undefined çağrılamaz. Konsola **TypeError** yazılır.":
    "undefined cannot be called. The console shows **TypeError**.",
  "Hatayı iz tablosuyla bul": "Find the mistake with a trace table",
  "Döngü koşulu": "Loop condition",
  "i <= l.length": "i <= l.length",
  "i < l.length": "i < l.length",
  Başlangıç: "Start",
  "let t = {0};": "let t = {0};",
  "let t;": "let t;",
  "Programı düzelt; {0} yazsın.": "Correct the program; it should write {0}.",
  "Son geçerli sıra uzunluğun bir eksiğidir; toplam {0}'dan başlar.":
    "The last valid position is one less than the length; the total starts at {0}.",
  "Döngü doğruyken NaN'ın ilk turda oluştuğu hatayı bul.":
    "With the right loop, find the mistake that gives NaN in the first round.",
  "Başlangıç değerine bak.": "Look at the starting value.",
  "Konsola ne yazılır? (doğru toplam {0} olmalı)":
    "What is written to the console? (the right total is {0})",
  "Dizinin dışındaki öğe undefined'dır. undefined ile toplama NaN verir ve NaN bir daha düzelmez.":
    "An element outside the array is undefined. Adding undefined gives NaN, and NaN never becomes a number again.",
  "Beklenen {0} + {1} + {2} = {3}. t şu an **{4}**. Her turu tabloya yaz.":
    "Expected: {0} + {1} + {2} = {3}. t is now **{4}**. Write every round in the table.",
  "İz tablosu": "Trace table",
  "önceki t": "t before",
  "yeni t": "t after",
  "Henüz tur yok": "No round yet",
  "i = {0}: l[{1}] **yok**. {2} + undefined = **NaN**. Hatanın yeri burası: koşul bir tur fazla döndürüyor.":
    "i = {0}: there is **no** l[{1}]. {2} + undefined = **NaN**. This is the place of the mistake: the condition makes one round too many.",
  "Konsola **NaN** yazılır. İz tablosunda ilk bozulan satır nedeni gösterir.":
    "The console shows **NaN**. In the trace table the first broken row shows the cause.",
  "Beklenen {0} + {1} + {2} = {3}. t şu an **undefined**. Her turu tabloya yaz.":
    "Expected: {0} + {1} + {2} = {3}. t is now **undefined**. Write every round in the table.",
  "i = {0}: t'nin başlangıcı yok. undefined + {1} = **NaN**. Hatanın yeri başlangıç satırı.":
    "i = {0}: t has no starting value. undefined + {1} = **NaN**. The place of the mistake is the starting line.",
  "NaN'a ne eklenirse eklensin sonuç **NaN** kalır.":
    "Whatever you add to NaN, the result stays **NaN**.",
  "Konsola **{0}** yazılır. Beklenen sonuç bu.":
    "The console shows **{0}**. This is the expected result.",
  "Kullanıcının yazısı sayfada koda dönüşür mü?":
    "Does the user's text turn into code on the page?",
  "Kullanıcının yorumu": "The user's comment",
  Merhaba: "Merhaba",
  "<b>Selam</b>": "<b>Selam</b>",
  "Sayfaya yazma": "Writing to the page",
  "p.innerHTML = yorum": "p.innerHTML = yorum",
  "p.textContent = yorum": "p.textContent = yorum",
  "Etiket içeren yorum düz yazı olarak görünsün.":
    "A comment with a tag should appear as plain text.",
  "Metni metin olarak yaz.": "Write the text as text.",
  "innerHTML seçiliyken öğe oluşmasın.":
    "With innerHTML chosen, no element should be created.",
  "Etiket içermeyen bir yorum seç. Bu güvenli olduğunu göstermez; sonraki yorum içerebilir.":
    "Choose a comment without a tag. This does not show that it is safe; the next comment may have one.",
  "Yorumun içinden kaç öğe oluşur? (“{0} öğe” gibi yaz)":
    "How many elements does the comment create? (write it like “{0} öğe”)",
  "innerHTML metni HTML diye okur; etiketler gerçek öğe olur. textContent her karakteri düz yazı sayar.":
    "innerHTML reads the text as HTML; tags become real elements. textContent treats every character as plain text.",
  "Yorum kullanıcıdan geldi; içinde ne olduğunu **bilemezsin**.":
    "The comment came from the user; you **cannot know** what is in it.",
  yorum: "yorum",
  "**innerHTML** metni HTML olarak okudu; bu kez etiket yoktu.":
    "**innerHTML** read the text as HTML; this time there was no tag.",
  "Sayfada oluşan": "Created on the page",
  "yazı: Merhaba": "text: Merhaba",
  "Konsola **{0} öğe** yazılır.": "The console shows **{0} öğe**.",
  "**textContent** bütün karakterleri düz yazı saydı; küçüktür işareti ekranda aynen görünür.":
    "**textContent** treated all characters as plain text; the less-than sign appears on the screen as it is.",
  "**innerHTML** metni HTML olarak okudu: etiket gerçek bir **öğe** oldu. Zararlı bir etiket de aynı yoldan girebilirdi.":
    "**innerHTML** read the text as HTML: the tag became a real **element**. A harmful tag could have come in the same way.",
  "yazı: Selam": "text: Selam",
  "yazı: <b>Selam</b>": "text: <b>Selam</b>",
  "yazı: {0} < {1}": "text: {0} < {1}",
  "Durum değişti, ekran neden değişmedi?":
    "The state changed; why did the screen not change?",
  "Eklenen görev sayısı": "Number of tasks added",
  "Her eklemeden sonra ciz() çağır": "Call ciz() after every addition",
  "ciz() önce listeyi temizlesin": "ciz() first clears the list",
  "Dizi ile ekran aynı sayıyı göstersin.":
    "The array and the screen should show the same number.",
  "Hem çiz hem önce temizle.": "Both draw and clear first.",
  "Üç görev ekle ama ekranda altı satır oluşsun.":
    "Add three tasks, but there should be six rows on the screen.",
  "Temizlemeyi kapat: {0} + {1} + {2}.":
    "Switch clearing off: {0} + {1} + {2}.",
  "Konsola ne yazılır? (dizideki sayı, boşluk, ekrandaki sayı)":
    "What is written to the console? (number in the array, space, number on the screen)",
  "Veri dizide durur, ekran ise ciz() çağrılınca yeniden kurulur. Temizlemeden çizmek eski satırların üstüne ekler.":
    "The data is in the array; the screen is rebuilt when ciz() is called. Drawing without clearing adds to the old rows.",
  "Dizi de ekran da boş.": "Both the array and the screen are empty.",
  "gorevler (durum)": "gorevler (state)",
  "Ekrandaki satırlar": "Rows on the screen",
  "Görev {0} eklendi. **ciz()** listeyi temizleyip diziden yeniden kurdu.":
    "Task {0} was added. **ciz()** cleared the list and rebuilt it from the array.",
  "Konsola **{0} {1}** yazılır. Durum ile ekran uyumlu.":
    "The console shows **{0} {1}**. State and screen match.",
  "Görev {0} eklendi. **ciz()** eskileri silmeden {1} satır daha ekledi.":
    "Task {0} was added. **ciz()** added {1} more rows without deleting the old ones.",
  "Konsola **{0} {1}** yazılır. Durum ile ekran **uyuşmuyor**.":
    "The console shows **{0} {1}**. State and screen **do not match**.",
  "Görev {0} yalnız **diziye** eklendi. Ekranı kimse yenilemedi.":
    "Task {0} was added only **to the array**. Nobody refreshed the screen.",
  "Bu ad dilden mi, ortamdan mı?":
    "Does this name come from the language or the environment?",
  Ad: "Name",
  Math: "Math",
  parseInt: "parseInt",
  document: "document",
  setTimeout: "setTimeout",
  process: "process",
  "Sayfada bulunmayan, yalnız Node.js'te olan adı seç.":
    "Choose the name that does not exist on a page and only in Node.js.",
  "typeof, tanımsız ad için undefined verir.":
    "typeof gives undefined for an undefined name.",
  "Dilin kendisinden gelen bir işlevi seç.":
    "Choose a function that comes from the language itself.",
  "typeof sonucu function olmalı ve sayfa ya da süreyle ilgisi olmamalı.":
    "The result of typeof must be function, and it must have nothing to do with the page or with time.",
  "Bir web sayfasında konsola ne yazılır?":
    "What is written to the console on a web page?",
  "Hesap işlevleri dilin parçasıdır.":
    "Functions for calculating are part of the language.",
  "Motor `Math` adını önce dilin hazır adlarında arar.":
    "The engine first looks for the name `Math` among the built-in names of the language.",
  "Motor adı nerede bulur?": "Where does the engine find the name?",
  "Dil (ECMAScript)": "Language (ECMAScript)",
  "Ortam: tarayıcı": "Environment: browser",
  "Hiçbiri: undefined": "Neither: undefined",
  "Hesap işlevleri **dilin** parçasıdır.":
    "Functions for calculating are part of **the language**.",
  tur: "tur",
  "Konsola **object** yazılır. typeof, olmayan ad için de hata vermez.":
    "The console shows **object**. typeof gives no error, not even for a missing name.",
  "Metni sayıya çevirmek dilin işidir.":
    "Turning a text into a number is the job of the language.",
  "Motor `parseInt` adını önce dilin hazır adlarında arar.":
    "The engine first looks for the name `parseInt` among the built-in names of the language.",
  "Metni sayıya çevirmek **dilin** işidir.":
    "Turning a text into a number is the job of **the language**.",
  "Konsola **function** yazılır. typeof, olmayan ad için de hata vermez.":
    "The console shows **function**. typeof gives no error, not even for a missing name.",
  "Sayfaya ulaşan nesneyi tarayıcı verir. Sunucuda çalışan Node.js'te yoktur.":
    "The browser provides the object that leads to the page. Node.js, which runs on a server, does not have it.",
  "Motor `document` adını önce dilin hazır adlarında arar.":
    "The engine first looks for the name `document` among the built-in names of the language.",
  "Sayfaya ulaşan nesneyi **tarayıcı** verir. Sunucuda çalışan Node.js'te yoktur.":
    "The **browser** provides the object that leads to the page. Node.js, which runs on a server, does not have it.",
  "Süre beklemek dilin değil ortamın işidir. Tarayıcıda da Node.js'te de vardır.":
    "Waiting for a time is the job of the environment and not of the language. Both browsers and Node.js have it.",
  "Motor `setTimeout` adını önce dilin hazır adlarında arar.":
    "The engine first looks for the name `setTimeout` among the built-in names of the language.",
  "Süre beklemek dilin değil **ortamın** işidir. Tarayıcıda da Node.js'te de vardır.":
    "Waiting for a time is the job of **the environment** and not of the language. Both browsers and Node.js have it.",
  "Node.js ortamının nesnesidir; sayfada tanımlı değildir.":
    "It is an object of the Node.js environment; it is not defined on a page.",
  "Motor `process` adını önce dilin hazır adlarında arar.":
    "The engine first looks for the name `process` among the built-in names of the language.",
  "**Node.js** ortamının nesnesidir; sayfada tanımlı değildir.":
    "It is an object of the **Node.js** environment; it is not defined on a page.",
  "Konsola **undefined** yazılır. typeof, olmayan ad için de hata vermez.":
    "The console shows **undefined**. typeof gives no error, not even for a missing name.",
  "Modül kaç kez çalışır?": "How many times does the module run?",
  "Alma biçimi": "Form of the import",
  "{ artir }": "{ artir }",
  "{ artir as ileri }": "{ artir as ileri }",
  "* as sayac": "* as sayac",
  "Başlangıç değeri": "Starting value",
  "ana.js'teki çağrı sayısı": "Number of calls in ana.js",
  "Son yazılan sayı {0} olsun.": "The last number written should be {0}.",
  "Son sayı = başlangıç + çağrı sayısı.":
    "Last number = starting value + number of calls.",
  "Fonksiyonu bu dosyada başka adla kullan.":
    "Use the function under another name in this file.",
  "as sözcüğü olan biçimi seç.": "Choose the form with the word as.",
  "Konsola sırayla neler yazılır?": "What is written to the console, in order?",
  "Modülün gövdesi kaç dosyadan alınırsa alınsın bir kez çalışır. n değişkeni sayac.js'in içinde kalır ve çağrılar arasında değerini korur.":
    "The body of a module runs once, however many files import it. The variable n stays inside sayac.js and keeps its value between calls.",
  "Program ana.js'ten başlar. import satırı önce sayac.js'i yükletir.":
    "The program starts with ana.js. The import line first loads sayac.js.",
  Dosyalar: "Files",
  "ana.js": "ana.js",
  "sayac.js": "sayac.js",
  "sayac.js'in gövdesi **bir kez** çalışır; n = {0} olur.":
    "The body of sayac.js runs **once**; n = {0}.",
  "sayac.js içinde n": "n in sayac.js",
  "Süslü ayraç, **export** yazılmış adı aynı adla alır.":
    "Braces import a name written with **export** under the same name.",
  "`artir()` sayac.js'teki n'yi **{0}** yapar. ana.js bu değişkeni doğrudan göremez.":
    "`artir()` sets n in sayac.js to **{0}**. ana.js cannot see this variable directly.",
  "**as** yalnız bu dosyadaki adı değiştirir; fonksiyon aynıdır.":
    "**as** changes only the name in this file; the function is the same.",
  "`ileri()` sayac.js'teki n'yi **{0}** yapar. ana.js bu değişkeni doğrudan göremez.":
    "`ileri()` sets n in sayac.js to **{0}**. ana.js cannot see this variable directly.",
  "Yıldızlı biçim bütün dışa aktarmaları tek nesnede toplar.":
    "The form with an asterisk collects all exports in one object.",
  "`sayac.artir()` sayac.js'teki n'yi **{0}** yapar. ana.js bu değişkeni doğrudan göremez.":
    "`sayac.artir()` sets n in sayac.js to **{0}**. ana.js cannot see this variable directly.",
  "Projede sıradaki iş nasıl bulunur?":
    "How do you find the next job in a project?",
  "Sınaması kalan ilk aşama": "First stage whose test fails",
  "Veri ve hesap": "Data and calculation",
  Çizim: "Drawing",
  Olaylar: "Events",
  Kayıt: "Saving",
  "Hepsi geçiyor": "All pass",
  "Hiç aşama bitmemiş bir proje göster.":
    "Show a project without any finished stage.",
  "İlk aşamanın sınaması kalsın.": "The test of the first stage should fail.",
  "Projeyi bitmiş duruma getir.": "Bring the project to its finished state.",
  "Bütün sınamalar geçmeli.": "All tests must pass.",
  "Program hangi satırı yazar?": "Which line does the program write?",
  "find ilk geçmeyen aşamada durur. Önceki aşamaların hepsi geçtiği için o sıra numarası aynı zamanda biten aşama sayısıdır.":
    "find stops at the first stage that does not pass. All stages before it passed, so its index is also the number of finished stages.",
  "Her aşamanın yanında **sınanmış bir sonuç** duruyor.":
    "Every stage has **a tested result** next to it.",
  Aşamalar: "Stages",
  "**Veri ve hesap** geçmedi. findIndex burada durur ve {0} verir.":
    "**Data and calculation** did not pass. findIndex stops here and gives {0}.",
  "sınama kaldı": "test failed",
  sira: "sira",
  "Sonraki aşamaya geçmeden önce bu bitirilir.":
    "This is finished before the next stage starts.",
  "**Veri ve hesap** geçti, aramaya devam edilir.":
    "**Data and calculation** passed; the search goes on.",
  "sınama geçti": "test passed",
  "**Çizim** geçmedi. findIndex burada durur ve {0} verir.":
    "**Drawing** did not pass. findIndex stops here and gives {0}.",
  "**Çizim** geçti, aramaya devam edilir.":
    "**Drawing** passed; the search goes on.",
  "**Olaylar** geçmedi. findIndex burada durur ve {0} verir.":
    "**Events** did not pass. findIndex stops here and gives {0}.",
  "**Olaylar** geçti, aramaya devam edilir.":
    "**Events** passed; the search goes on.",
  "**Kayıt** geçmedi. findIndex burada durur ve {0} verir.":
    "**Saving** did not pass. findIndex stops here and gives {0}.",
  "**Kayıt** geçti, aramaya devam edilir.":
    "**Saving** passed; the search goes on.",
  "Geçmeyen aşama yok; findIndex **-{0}** verir.":
    "There is no stage that fails; findIndex gives **-{0}**.",
  "Koşul bu değeri doğru sayar mı?":
    "Does the condition count this value as true?",
  "Boş olduğu hâlde doğru sayılan bir değer seç.":
    "Choose a value that counts as true although it is empty.",
  "Metin değil, nesne olmalı.": "It must be an object and not a text.",
  "Sayı türünde olup yanlış sayılan bir değer seç.":
    "Choose a value of the type number that counts as false.",
  "{0} ya da hesap sonucu sayı çıkmayan değer.":
    "{0}, or the value when a calculation gives no number.",
  "Sıfır sayısı koşulda yanlış sayılır.":
    "The number zero counts as false in a condition.",
  "Değişkene `{0}` konur.": "`{0}` is put into the variable.",
  deger: "deger",
  "Boolean(deger)": "Boolean(deger)",
  "if, değeri true ya da false'a çevirir. Sıfır sayısı koşulda yanlış sayılır.":
    "if turns the value into true or false. The number zero counts as false in a condition.",
  "**else** bölümü çalışır.": "The **else** part runs.",
  "İçinde bir karakter olan her metin doğrudur.":
    "Any text with a character in it is true.",
  "if, değeri true ya da false'a çevirir. İçinde bir karakter olan her metin doğrudur.":
    "if turns the value into true or false. Any text with a character in it is true.",
  "**if** bölümü çalışır.": "The **if** part runs.",
  "Uzunluğu {0} olan metin yanlış sayılır.":
    "A text with the length {0} counts as false.",
  "if, değeri true ya da false'a çevirir. Uzunluğu {0} olan metin yanlış sayılır.":
    "if turns the value into true or false. A text with the length {0} counts as false.",
  "Dizi bir nesnedir; boş olsa da doğru sayılır.":
    "An array is an object; even an empty one counts as true.",
  "Değişkene `[]` konur.": "`[]` is put into the variable.",
  "if, değeri true ya da false'a çevirir. Dizi bir nesnedir; boş olsa da doğru sayılır.":
    "if turns the value into true or false. An array is an object; even an empty one counts as true.",
  "null, değer yok demektir ve yanlış sayılır.":
    "null means no value and counts as false.",
  "Değişkene `null` konur.": "`null` is put into the variable.",
  "if, değeri true ya da false'a çevirir. null, değer yok demektir ve yanlış sayılır.":
    "if turns the value into true or false. null means no value and counts as false.",
  "Sayı olmayan sonuç yanlış sayılır.":
    "A result that is not a number counts as false.",
  "Değişkene `NaN` konur.": "`NaN` is put into the variable.",
  "if, değeri true ya da false'a çevirir. Sayı olmayan sonuç yanlış sayılır.":
    "if turns the value into true or false. A result that is not a number counts as false.",
  "Sıfırdan farklı her sayı doğrudur, eksi olsa da.":
    "Every number other than zero is true, even a negative one.",
  "Değişkene `-{0}` konur.": "`-{0}` is put into the variable.",
  "if, değeri true ya da false'a çevirir. Sıfırdan farklı her sayı doğrudur, eksi olsa da.":
    "if turns the value into true or false. Every number other than zero is true, even a negative one.",
  "İki köşeli ayraç hangi değeri bulur?":
    "Which value do two square brackets find?",
  Satır: "Row",
  Sütun: "Column",
  "Ekrana {0} yazdır.": "Write {0} to the screen.",
  "İkinci satırın sonuna bak.": "Look at the end of the second row.",
  "Satırda bulunmayan bir sütun iste.":
    "Ask for a column that the row does not have.",
  "Satırların {0} öğesi var; sıralar {1}, {2} ve {3}.":
    "The rows have {0} elements; the positions are {1}, {2} and {3}.",
  "izgara[{0}] bir satırdır; ikinci ayraç o satırın içinden seçer.":
    "izgara[{0}] is a row; the second pair of brackets chooses inside that row.",
  "Dış dizinin iki öğesi vardır; ikisi de dizidir.":
    "The outer array has two elements; both are arrays.",
  "izgara[{0}]": "izgara[{0}]",
  "İlk ayraç **{0}** sıralı satırı verir.":
    "The first pair of brackets gives the row at position **{0}**.",
  "İkinci ayraç satırın **{0}** sıralı öğesini verir.":
    "The second pair of brackets gives the element at position **{0}** of the row.",
  "Satırda {0} sıralı öğe yok. JavaScript hata vermez, **undefined** verir.":
    "The row has no element at position {0}. JavaScript gives no error, it gives **undefined**.",
  "Set yinelenen değeri ne yapar?": "What does a Set do with a repeated value?",
  "{0}. ekleme": "Addition {0}",
  elma: "elma",
  armut: "armut",
  kiraz: "kiraz",
  "Kümede {0} değer kalsın.": "{0} values should be left in the set.",
  "Son iki ekleme de zaten kümede olan değerler olmalı.":
    "The last two additions must be values already in the set.",
  "Aynı yeni değeri iki kez ekle; sonuç {0} olsun.":
    "Add the same new value twice; the result should be {0}.",
  "İki kutuda da kiraz seç.": "Choose kiraz in both boxes.",
  "Kümede kaç değer kalır?": "How many values are left in the set?",
  "Set her değeri bir kez tutar; var olanı eklemek kümeyi değiştirmez.":
    "A Set keeps every value once; adding an existing one does not change the set.",
  "Küme boş başlar.": "The set starts empty.",
  "kume.size": "kume.size",
  "**elma** kümede yok, eklenir.": "**elma** is not in the set; it is added.",
  kume: "kume",
  "**armut** kümede yok, eklenir.": "**armut** is not in the set; it is added.",
  "**elma** zaten var; küme aynı kalır.":
    "**elma** is already there; the set stays the same.",
  "size, kümedeki farklı değerlerin sayısıdır.":
    "size is the number of different values in the set.",
  "**armut** zaten var; küme aynı kalır.":
    "**armut** is already there; the set stays the same.",
  "**kiraz** kümede yok, eklenir.": "**kiraz** is not in the set; it is added.",
  "**kiraz** zaten var; küme aynı kalır.":
    "**kiraz** is already there; the set stays the same.",
  "this hangi nesneyi gösterir?": "Which object does this point to?",
  "masa.oku()": "masa.oku()",
  "lamba.oku()": "lamba.oku()",
  "masa.oku.call(lamba)": "masa.oku.call(lamba)",
  "masa yazdır.": "Write masa.",
  "Noktanın solunda masa olsun ve this değiştirilmesin.":
    "masa should be on the left of the dot, and this should not be changed.",
  "masa.oku işlevini lamba nesnesiyle çalıştır.":
    "Run the function masa.oku with the object lamba.",
  "call ilk değerini this yapar.": "call makes its first value this.",
  "Noktanın solundaki nesne masa.":
    "The object on the left of the dot is masa.",
  "İki nesne de **aynı** işlevi taşır.":
    "Both objects carry the **same** function.",
  "masa.ad": "masa.ad",
  masa: "masa",
  "lamba.ad": "lamba.ad",
  lamba: "lamba",
  this: "this",
  "Çağrı: `masa.oku()`. Noktanın solundaki nesne **masa**.":
    "The call: `masa.oku()`. The object on the left of the dot is **masa**.",
  "this.ad, **masa** nesnesinin adını okur.":
    "this.ad reads the name of the object **masa**.",
  "Sonuç konsola yazılır.": "The result is written to the console.",
  "İşlev aynıdır ama noktanın solunda bu kez lamba var.":
    "The function is the same, but this time lamba is on the left of the dot.",
  "Çağrı: `lamba.oku()`. İşlev aynıdır ama noktanın solunda bu kez **lamba** var.":
    "The call: `lamba.oku()`. The function is the same, but this time **lamba** is on the left of the dot.",
  "this.ad, **lamba** nesnesinin adını okur.":
    "this.ad reads the name of the object **lamba**.",
  "call, this değerini kendisi verir; noktanın solu önemini yitirir.":
    "call sets this itself; the left of the dot no longer matters.",
  "Çağrı: `masa.oku.call(lamba)`. **call**, this değerini kendisi verir; noktanın solu önemini yitirir.":
    "The call: `masa.oku.call(lamba)`. **call** sets this itself; the left of the dot no longer matters.",
  "İşlev kendini çağırınca ne birikir?":
    "What piles up when a function calls itself?",
  "İşlev kendini hiç çağırmasın.":
    "The function should not call itself at all.",
  "Durma koşulu ilk çağrıda sağlanmalı.":
    "The stopping condition must be met in the first call.",
  "Yığında aynı anda {0} çağrı bulunsun.":
    "There should be {0} calls on the stack at the same time.",
  "n değerinden {0}'e kadar her sayı için bir çağrı vardır.":
    "There is one call for each number from n down to {0}.",
  "Çağrılar {0}'e kadar birikir, sonra sonuçlar çarpılarak geri döner.":
    "Calls pile up down to {0}, then the results are multiplied on the way back.",
  "carp({0}), carp({1}) sonucunu bekler.":
    "carp({0}) waits for the result of carp({1}).",
  "Bekleyen çağrılar": "Waiting calls",
  "carp({0})": "carp({0})",
  "{0} × bekliyor": "{0} × waiting",
  "**Durma koşulu** sağlandı; yeni çağrı yapılmaz, {0} döner.":
    "The **stopping condition** is met; there is no new call, {0} is returned.",
  "{0} × {1} = **{2}** döner.": "{0} × {1} = **{2}** is returned.",
  "Bütün çağrılar bitti; sonuç yazılır.":
    "All calls have ended; the result is written.",
  "Üreteç nerede durur, nereden sürer?":
    "Where does a generator stop and go on?",
  "next() sayısı": "number of next() calls",
  "{0} değerini al.": "Get the value {0}.",
  "Üçüncü yield'e ulaş.": "Reach the third yield.",
  "Üreteci tüket; value undefined olsun.":
    "Use up the generator; value should be undefined.",
  "yield sayısından bir fazla çağır.":
    "Call it once more than there are yields.",
  "Son next() çağrısının value değeri nedir?":
    "What is the value of the last next() call?",
  "Her next() bir sonraki yield'e kadar çalıştırır. Üç yield bitince değer kalmaz.":
    "Every next() runs up to the next yield. After three yields there is no value left.",
  "uret() çağrısı gövdeyi **çalıştırmaz**, yalnız üreteci hazırlar.":
    "The call uret() does **not** run the body; it only prepares the generator.",
  "Üretecin durduğu yer": "Where the generator stands",
  "yield {0}": "yield {0}",
  "{0}. next() kaldığı yerden sürer ve **{1}** ile durur.":
    "next() number {0} goes on from where it stopped and halts with **{1}**.",
  "burada bekliyor": "waiting here",
  value: "value",
  "Başka yield yok. Üreteç **biter**; done artık true, value undefined.":
    "There is no other yield. The generator **ends**; done is now true and value undefined.",
  "Kopya eski nesneyi korur mu?": "Does a copy protect the old object?",
  "Önce kopyasını al: { ...eski }": "Take a copy first: { ...eski }",
  "Yeni adet": "New adet",
  "eski nesne de değişsin.": "The old object should change too.",
  "Kopya alınmazsa iki ad tek nesneyi gösterir.":
    "Without a copy both names point to one object.",
  "eski korunurken yeni nesnenin adedi {0} olsun.":
    "eski should stay the same, and adet of the new object should be {0}.",
  "Kopya açık kalsın, adedi değiştir.": "Keep the copy on and change adet.",
  "eski.adet için ne yazılır?": "What is written for eski.adet?",
  "Üç nokta yeni bir nesne kurar; değişiklik yalnız onda olur.":
    "Three dots build a new object; the change happens only there.",
  "eski adı, adet değeri {0} olan nesneyi gösterir.":
    "The name eski points to the object with the adet value {0}.",
  "{0}. nesne (eski)": "object {0} (eski)",
  "{0}. nesne (yeni)": "object {0} (yeni)",
  "Özellikler **yeni bir nesneye** kopyalanır.":
    "The properties are copied into **a new object**.",
  "yeni üzerinden adet **{0}** yapılır.":
    "Through yeni, adet is set to **{0}**.",
  "eski değişmedi.": "eski did not change.",
  "İki ad aynı nesneyi gösterir; birinden yapılan değişiklik ötekinden de görünür.":
    "Two names point to the same object; a change made through one is visible through the other.",
  "Nesne kopyalanmaz; yeni adı da **aynı nesneyi** gösterir.":
    "The object is not copied; the name yeni points to **the same object** too.",
  "{0}. nesne (eski ve yeni)": "object {0} (eski and yeni)",
  "eski de değişmiş görünür.": "eski seems to have changed too.",
  "Kalıp bu metne uyar mı?": "Does the pattern match this text?",
  Kalıp: "Pattern",
  Metin: "Text",
  "no {0}!": "no {0}!",
  "oda {0}": "oda {0}",
  Ankara: "Ankara",
  "İçinde beş rakam olduğu hâlde false çıkar.":
    "It should give false although it contains five digits.",
  "Baş ve son işaretleri fazladan karakter bırakmaz.":
    "The signs for start and end leave no room for extra characters.",
  "Metnin tamamını denetleyen kalıpla true al.":
    "Get true with the pattern that checks the whole text.",
  "Metinde beş rakamdan başka bir şey olmamalı.":
    "The text must contain nothing but five digits.",
  "Metnin herhangi bir yerinde bir rakam arar.":
    "It looks for one digit anywhere in the text.",
  "Metnin herhangi bir yerinde **bir rakam** arar.":
    "It looks for **one digit** anywhere in the text.",
  kalip: "kalip",
  "Metin karakter karakter incelenir.":
    "The text is examined character by character.",
  "**{0}** kalıba uyar; test true verir.":
    "**{0}** matches the pattern; test gives true.",
  "Hiçbir yerde kalıba uyan bir parça yok; test false verir.":
    "No part of the text matches the pattern; test gives false.",
  "Yan yana beş rakam arar; başı sonu serbest.":
    "It looks for five digits in a row; anything may come before and after.",
  "Yan yana **beş rakam** arar; başı sonu serbest.":
    "It looks for **five digits** in a row; anything may come before and after.",
  "^ baş, $ son demektir: metnin tamamı beş rakam olmalı.":
    "^ means start and $ means end: the whole text must be five digits.",
  "^ baş, $ son demektir: metnin **tamamı** beş rakam olmalı.":
    "^ means start and $ means end: the **whole** text must be five digits.",
  "Gün eklenince ay nasıl değişir?":
    "How does the month change when days are added?",
  "{0} Aralık {1}": "{0} December {1}",
  "{0} Şubat {1}": "{0} February {1}",
  "{0} Şubat {1} (artık yıl)": "{0} February {1} (leap year)",
  "Eklenecek gün": "Days to add",
  "{0} Şubat tarihini yazdır.": "Write the date {0} February.",
  "Bu gün yalnız artık yıllarda vardır.": "This day exists only in leap years.",
  "{0} Ocak {1}'ye ulaş.": "Reach {0} January {1}.",
  "Aralık {0} gündür.": "December has {0} days.",
  "Konsola hangi tarih yazılır? (yıl-ay-gün)":
    "Which date is written to the console? (year-month-day)",
  "Gün sayısı ayı aşınca Date artanı sonraki aya kendisi aktarır.":
    "If the number of days goes past the month, Date moves the rest into the next month by itself.",
  "Tarih saklanır. Bu ay **{0}** gün sürer.":
    "The date is stored. This month has **{0}** days.",
  "ayın günü": "day of the month",
  "{0} + {1} = {2}; ay {3} gün olduğu için **{4}** gün sonraki aya geçer.":
    "{0} + {1} = {2}; the month has {3} days, so **{4}** days go into the next month.",
  "istenen gün": "wanted day",
  "Yıl-ay-gün bölümü yazılır.": "The year-month-day part is written.",
  "{0} + {1} = **{2}**; aynı ayın içinde kalır.":
    "{0} + {1} = **{2}**; it stays in the same month.",
  "Aynı ad iki saklama alanında karışır mı?":
    "Does the same name get mixed up in two storage areas?",
  "Hazır anlatım: adımları PraxByte hesaplar. Kodu değiştirip çalıştırmak için dersteki örneği ya da laboratuvarı kullan. Gerçek tarayıcıda sessionStorage sekme kapanınca kendiliğinden boşalır.":
    "Guided example: PraxByte calculates the steps. To change and run the code, use the example in the lesson or the lab. In a real browser sessionStorage is emptied by itself when the tab is closed.",
  "Temizlenen alan": "Area cleared",
  hiçbiri: "none",
  sessionStorage: "sessionStorage",
  localStorage: "localStorage",
  "Okunan alan": "Area read",
  "Kaydı silinmiş bir alandan oku.":
    "Read from an area whose entry was deleted.",
  "Temizlenen ile okunan aynı alan olsun.":
    "The area cleared and the area read should be the same.",
  "sessionStorage temizlenmeden koyu yazdır.":
    "Write koyu without clearing sessionStorage.",
  "koyu değeri sessionStorage içinde.": "The value koyu is in sessionStorage.",
  "İki alan ayrıdır: birini temizlemek ötekini etkilemez. Olmayan ad null verir.":
    "The two areas are separate: clearing one does not affect the other. A missing name gives null.",
  "Değer yalnız **sessionStorage** içine yazılır.":
    "The value is written only into **sessionStorage**.",
  "sessionStorage: tema": "sessionStorage: tema",
  "localStorage: tema": "localStorage: tema",
  "Aynı ad **localStorage** içinde ayrı bir kayıttır.":
    "The same name is a separate entry in **localStorage**.",
  mavi: "mavi",
  "**sessionStorage** içindeki değer okunur.":
    "The value in **sessionStorage** is read.",
  "**localStorage** içindeki değer okunur.":
    "The value in **localStorage** is read.",
  "**sessionStorage** boşaltılır; öteki alan olduğu gibi kalır.":
    "**sessionStorage** is emptied; the other area stays as it is.",
  "Alanda bu ad yok; getItem **null** verir.":
    "The area does not have this name; getItem gives **null**.",
  "**localStorage** boşaltılır; öteki alan olduğu gibi kalır.":
    "**localStorage** is emptied; the other area stays as it is.",
  "Yanıt mı önce gelir, süre mi dolar?":
    "Which comes first: the response or the time limit?",
  "Yanıtın süresi (ms)": "Time of the response (ms)",
  "Süre sınırı (ms)": "Time limit (ms)",
  "Yanıt sınırdan önce gelsin.": "The response should arrive before the limit.",
  "Sınırı yanıttan uzun yap.": "Make the limit longer than the response.",
  "Yanıt {0} ms sürsün, yine de zaman aşımı olsun.":
    "The response should take {0} ms, and there should still be a timeout.",
  "Sınır {0}'den kısa olmalı.": "The limit must be shorter than {0}.",
  "Promise.race ilk biten işin sonucunu alır, ötekini beklemez.":
    "Promise.race takes the result of the job that ends first and does not wait for the other.",
  "İki bekleyiş **aynı anda** başlar.":
    "Both waits start **at the same time**.",
  "geçen süre": "time passed",
  yanıt: "response",
  sınır: "limit",
  "**{0} ms** sonra ilk biten budur.": "This one ends first, after **{0} ms**.",
  "zaman aşımı": "timeout",
  "race ilk sonucu alır. Öteki iş sürer ama sonucu kullanılmaz.":
    "race takes the first result. The other job goes on, but its result is not used.",
  "İki süre farklı olsun; eşitken hangisinin önce biteceğine güvenilmez.":
    "The two times should be different; when they are equal, you cannot rely on which one ends first.",
  veri: "data",
  "Geciktirilen iş kaç kez çalışır?":
    "How many times does the delayed job run?",
  "Gecikme (ms)": "Delay (ms)",
  "İki tuş arası (ms)": "Between two keys (ms)",
  "Arama iki kez yapılsın.": "The search should be made twice.",
  "İkinci tuş gecikmeden sonra gelsin.":
    "The second key should come after the delay.",
  "Tuşlar arasında {0} ms varken tek arama yapılsın.":
    "With {0} ms between the keys, only one search should be made.",
  "Gecikme bu aralıktan uzun olmalı.":
    "The delay must be longer than this gap.",
  "Arama kaç kez yapılır?": "How many times is the search made?",
  "İkinci tuş, ilk bekleyişi bitmeden iptal eder.":
    "The second key cancels the first wait before it ends.",
  "İlk tuş: arama **{0}. ms** için kurulur.":
    "First key: the search is set for **{0} ms**.",
  "bekleyen arama": "waiting search",
  "{0}. ms": "{0} ms",
  "**{0}. ms**: ikinci tuş eski bekleyişi iptal eder, süre baştan başlar.":
    "**{0} ms**: the second key cancels the old wait, and the time starts again.",
  "Başka tuş gelmedi; bekleyen arama yapılır.":
    "No other key came; the waiting search is made.",
  "Toplam arama sayısı yazılır.": "The total number of searches is written.",
  "İlk bekleyiş ikinci tuştan önce doldu; arama iki kez yapıldı.":
    "The first wait ended before the second key; the search was made twice.",
  "İki süre birbirinden farklı olsun.":
    "The two times should differ from each other.",
  "Süre doldu; **ilk arama** yapılır.":
    "The time is up; **the first search** is made.",
  "İkinci tuş gelince iptal edilecek bir bekleyiş kalmamıştır; yenisi kurulur.":
    "When the second key comes, there is no wait left to cancel; a new one is set.",
  "Sınama hatayı yakalar mı?": "Does the test catch the mistake?",
  "Hazır anlatım: adımları PraxByte hesaplar. Kodu değiştirip çalıştırmak için dersteki örneği ya da laboratuvarı kullan. Kural: {0} yaş ve üstü reşittir.":
    "Guided example: PraxByte calculates the steps. To change and run the code, use the example in the lesson or the lab. The rule: at the age of {0} or above you are an adult.",
  "Koddaki işleç": "Operator in the code",
  ">= (doğru)": ">= (right)",
  "> (hatalı)": "> (wrong)",
  "Sınanan yaş": "Age tested",
  "Hatalı kodu yakalayan yaşı bul.":
    "Find the age that catches the wrong code.",
  "Hatalar en çok sınır değerinde saklanır.":
    "Mistakes hide most often at the limit value.",
  "Doğru kodu sınır değeriyle sına.":
    "Test the right code with the limit value.",
  "Kural {0} yaşından söz ediyor.": "The rule speaks of the age of {0}.",
  "Sınama ne yazar?": "What does the test write?",
  "Kodun yanıtı bu yaş için beklenenle aynı.":
    "For this age the answer of the code equals the expected one.",
  "Kod çalışır: `{0} >= {1}` sonucu **true**.":
    "The code runs: the result of `{0} >= {1}` is **true**.",
  gelen: "received",
  "Beklenen yanıt koddan değil, **kuraldan** yazılır.":
    "The expected answer is taken from **the rule** and not from the code.",
  beklenen: "expected",
  "İkisi aynı: sınama geçti.": "Both are the same: the test passed.",
  "Kod çalışır: `{0} >= {1}` sonucu **false**.":
    "The code runs: the result of `{0} >= {1}` is **false**.",
  "Kod çalışır: `{0} > {1}` sonucu **true**.":
    "The code runs: the result of `{0} > {1}` is **true**.",
  "İkisi aynı: sınama geçti ama kod **hâlâ hatalı**. Bu yaş hatayı göstermez.":
    "Both are the same: the test passed, but the code is **still wrong**. This age does not show the mistake.",
  "Kod çalışır: `{0} > {1}` sonucu **false**.":
    "The code runs: the result of `{0} > {1}` is **false**.",
  "{0} tam sınırdadır; > onu dışarıda bırakır.":
    "{0} is exactly at the limit; > leaves it out.",
  "İkisi farklı: sınama hatayı **yakaladı**.":
    "They differ: the test **caught** the mistake.",
  "Liste büyüyünce iş kaç katına çıkar?":
    "How much more work is there when the list grows?",
  "Hazır anlatım: adımları PraxByte hesaplar. Kodu değiştirip çalıştırmak için dersteki örneği ya da laboratuvarı kullan. Sayılan, süre değil karşılaştırma ve soru sayısıdır.":
    "Guided example: PraxByte calculates the steps. To change and run the code, use the example in the lesson or the lab. What is counted is the number of comparisons and questions, not the time.",
  "iki döngü": "two loops",
  "Set ile sormak": "asking a Set",
  "Liste uzunluğu": "Length of the list",
  "{0} kez bakılsın.": "There should be {0} looks.",
  "{0} öğe için yalnız {1} kez bakılsın.":
    "There should be only {1} looks for {0} elements.",
  "İkinci listeyi gezmeyen yolu seç.":
    "Choose the way that does not go through the second list.",
  "Kaç kez bakılır?": "How many looks are there?",
  "Her öğe için liste baştan sona gezilir: n × n.":
    "For every element the list is gone through from start to end: n × n.",
  "Listede **{0}** öğe var; sayaç {1}.":
    "The list has **{0}** elements; the counter is {1}.",
  "incelenen öğe": "element examined",
  bakis: "bakis",
  "İlk öğe için bütün liste gezilir: **{0}** bakış.":
    "For the first element the whole list is gone through: **{0}** looks.",
  "İkinci öğe aynı işi yineler: **{0}**.":
    "The second element repeats the same work: **{0}**.",
  "Son öğeden sonra {0} × {1} = **{2}**.":
    "After the last element {0} × {1} = **{2}**.",
  "Liste iki katına çıksaydı bu sayı **dört** katına çıkardı.":
    "If the list doubled, this number would grow **four** times.",
  "{0} öğe için bakış sayısı": "number of looks for {0} elements",
  "Set'e her öğe için bir kez sorulur: n.":
    "The Set is asked once for each element: n.",
  "Set öğeleri aramaya hazır tutar.":
    "A Set keeps its elements ready for searching.",
  "İlk öğe için Set'e **bir** soru sorulur.":
    "For the first element the Set is asked **one** question.",
  "Liste iki katına çıksaydı bu sayı **iki** katına çıkardı.":
    "If the list doubled, this number would **double** too.",
  "{0}": "{0}",
  "+": "+",
  "-": "-",
  a: "a",
  b: "b",
  "-{0}": "-{0}",
  "a == b": "a == b",
  "a === b": "a === b",
  t: "t",
  "b = a": "b = a",
  "b = { ...a }": "b = { ...a }",
  "": "",
  "[{0}]": "[{0}]",
  s: "s",
  A: "A",
  T: "T",
  C: "C",
  B: "B",
  l: "l",
  "{{0}:{1}}": "{{0}:{1}}",
  "{n:{0}": "{n:{0}",
  v: "v",
  "{ n: {0} }": "{ n: {0} }",
  "a, b": "a, b",
  "a + b": "a + b",
  "a + {0} + b": "a + {0} + b",
  "{0} + a + b": "{0} + a + b",
  "{0} + (a + b)": "{0} + (a + b)",
  "`${a} + ${b} = ${a + b}`": "`${a} + ${b} = ${a + b}`",
  "a + {0}": "a + {0}",
  "{0} + a": "{0} + a",
  "(a + b)": "(a + b)",
  "{0}, {1}, {2}": "{0}, {1}, {2}",
  "[{0}, {1}]": "[{0}, {1}]",
  "() => {0}": "() => {0}",
  "{0}n": "{0}n",
  x: "x",
  d: "d",
  "||": "||",
  "&&": "&&",
  "??": "??",
  F: "F",
  n: "n",
  "(n) => n * {0}": "(n) => n * {0}",
  "(n) => { n * {0}; }": "(n) => { n * {0}; }",
  f: "f",
  "n = {0}": "n = {0}",
  "x = {0};": "x = {0};",
  "x = {0}": "x = {0}",
  "i = {0}": "i = {0}",
  y: "y",
  e: "e",
  i: "i",
  "{}": "{}",
  "{ a: {0} }": "{ a: {0} }",
  o: "o",
  "a.n": "a.n",
  "b.n": "b.n",
  k: "k",
  "l[i]": "l[i]",
  "i = {0}: {1} + {2} = **{3}**.": "i = {0}: {1} + {2} = **{3}**.",
  "{0} < {1}": "{0} < {1}",
  p: "p",
  "…": "…",
  "[]": "[]",
  "/\\d/": "/\\d/",
  "/\\d{{0}}/": "/\\d{{0}}/",
  "/^\\d{{0}}$/": "/^\\d{{0}}$/",
  "{0}-{1}-{2}": "{0}-{1}-{2}",
  "{0} × {1} = {2}.": "{0} × {1} = {2}.",
  "{0} / {1}": "{0} / {1}",
  "Konsola **a / abcde** yazılır.": "The console shows **a / abcde**.",
  "Konsola **a / bcde** yazılır.": "The console shows **a / bcde**.",
  "Konsola **b / acde** yazılır.": "The console shows **b / acde**.",
  "Konsola **c / abde** yazılır.": "The console shows **c / abde**.",
  "Konsola **d / abce** yazılır.": "The console shows **d / abce**.",
  "Konsola **b / abcde** yazılır.": "The console shows **b / abcde**.",
  "Konsola **abc / abcde** yazılır.": "The console shows **abc / abcde**.",
  "Konsola **abc / de** yazılır.": "The console shows **abc / de**.",
  "Konsola **c / abcde** yazılır.": "The console shows **c / abcde**.",
  "Konsola **abcd / e** yazılır.": "The console shows **abcd / e**.",
  "Konsola **bcde / a** yazılır.": "The console shows **bcde / a**.",
  "Konsola **abcde / abcde** yazılır.": "The console shows **abcde / abcde**.",
  "Konsola **abcde / yok** yazılır.": "The console shows **abcde / yok**.",
  "Konsola **bcde / abcde** yazılır.": "The console shows **bcde / abcde**.",
  "Konsola **cde / abcde** yazılır.": "The console shows **cde / abcde**.",
  "Konsola **de / abcde** yazılır.": "The console shows **de / abcde**.",
  "Konsola **e / abcde** yazılır.": "The console shows **e / abcde**.",
  "Tuş aralığı ile beklemeyi farklı seç; eşit olunca sıra yalnız zamanlayıcıların kuruluş sırasına kalır.":
    "Choose different values for the gap between keys and the delay; if they are equal, only the order in which the timers were set decides.",
};
