/**
 * Teknik İngilizce modülleri (0137). Kelime kartları tek sözcüğü, bu modüller bütün bir hata iletisini öğretir.
 * İletiler elle yazılmaz: `tools/egitim/ingilizce-dogrula.mjs` her `kod` parçasını çalıştırır ve iletinin aynen
 * çıktığını denetler. Sözcük kartlarındaki bilgi burada yinelenmez. Müfredat: docs/education/TEKNIK_INGILIZCE.md
 */
export interface IletiDersi {
  id: string;
  dil: "cpp" | "python" | "javascript";
  /** İletinin harfi harfine kendisi. */
  ileti: string;
  /** İletiyi gerçekten üreten kısa program. */
  kod: string;
  /** Bütün iletinin Türkçesi. */
  turkce: string;
  /** İletinin söylediği ve söylemediği. */
  aciklama: string;
  /** Kalıbın geçtiği kısa bir belge cümlesi ve Türkçesi. */
  cumle: [en: string, tr: string];
  /** Karıştırılan iki söz ve aradaki fark. */
  karisan: [soz: string, fark: string];
  /** İlgili dersin kimliği. */
  ders: string;
  soru: string;
  secenekler: readonly [string, string, string];
  dogru: 0 | 1 | 2;
  neden: string;
}
export interface IngilizceModulu {
  id: string;
  ad: string;
  amac: string;
  iletiler: readonly IletiDersi[];
}

export const INGILIZCE_MODULLERI: readonly IngilizceModulu[] = [
  {
    id: "derleme",
    ad: "Derleyici ne diyor?",
    amac: "C++ derleyicisinin en sık verdiği altı iletiyi okuyup düzeltilecek yeri bulmak.",
    iletiler: [
      {
        id: "derleme-noktali-virgul",
        dil: "cpp",
        ileti: "expected ';' at end of declaration",
        kod: "int main() {\n    int yas = 20\n    return yas;\n}",
        turkce: "Bildirimin sonunda ';' bekleniyordu.",
        aciklama:
          "“expected”, derleyicinin o noktada görmek istediği ama bulamadığı şeyi söyler. Tırnak içindeki işaret eksik olan parçadır.",
        cumle: [
          "A semicolon is expected after each statement.",
          "Her deyimden sonra noktalı virgül beklenir.",
        ],
        karisan: [
          "expected / unexpected",
          "“expected” eksik olanı, “unexpected” fazladan ya da yanlış yerde duranı bildirir.",
        ],
        ders: "cpp.c08-derleyici-iletileri",
        soru: "Bu iletiyi görünce ne yaparsın?",
        secenekler: [
          "yas değişkeninin türünü değiştiririm.",
          "Bildirimin sonuna noktalı virgül eklerim.",
          "return satırını silerim.",
        ],
        dogru: 1,
        neden:
          "İleti türden ya da return satırından söz etmiyor; bildirimin (declaration) sonunda beklenen işareti söylüyor.",
      },
      {
        id: "derleme-tanimsiz-ad",
        dil: "cpp",
        ileti: "use of undeclared identifier 'toplam'",
        kod: "int main() {\n    int sayi = 5;\n    toplam = sayi + 1;\n    return 0;\n}",
        turkce: "Bildirilmemiş 'toplam' adı kullanılıyor.",
        aciklama:
          "“identifier”, değişken ve fonksiyon gibi şeylere senin verdiğin addır. “undeclared”, bu adın o noktaya kadar bildirilmediğini söyler. Ad yanlış yazılmış da olabilir.",
        cumle: [
          "Every identifier must be declared before it is used.",
          "Her ad kullanılmadan önce bildirilmelidir.",
        ],
        karisan: [
          "undeclared / uninitialized",
          "“undeclared” ad hiç bildirilmemiş, “uninitialized” bildirilmiş ama ilk değeri verilmemiş demektir.",
        ],
        ders: "cpp.c02-degiskenler",
        soru: "Hangisi bu iletinin nedeni olabilir?",
        secenekler: [
          "toplam bildirilmeden kullanılmış ya da adı yanlış yazılmıştır.",
          "toplam bildirilmiş ama içine değer konmamıştır.",
          "toplam çok büyük bir sayıya ulaşmıştır.",
        ],
        dogru: 0,
        neden:
          "“undeclared” değerle ilgili değildir. Derleyici bu adı hiç tanımadığını söylüyor.",
      },
      {
        id: "derleme-uyan-fonksiyon-yok",
        dil: "cpp",
        ileti: "no matching function for call to 'topla'",
        kod: "int topla(int a, int b) {\n    return a + b;\n}\nint main() {\n    return topla(3);\n}",
        turkce: "'topla' çağrısına uyan bir fonksiyon yok.",
        aciklama:
          "Fonksiyon vardır; uymayan şey çağrıdaki argümanların sayısı ya da türüdür. Derleyici alttaki “note” satırlarında denediği fonksiyonları ve neden uymadıklarını yazar.",
        cumle: [
          "The arguments must match the parameters.",
          "Argümanlar parametrelerle eşleşmelidir.",
        ],
        karisan: [
          "argument / parameter",
          "Çağrıda verdiğin değer “argument”, fonksiyonun tanımındaki ad “parameter”dır.",
        ],
        ders: "cpp.c07-parametre-donus",
        soru: "Önce neye bakarsın?",
        secenekler: [
          "Fonksiyonun return satırına.",
          "main fonksiyonunun dönüş türüne.",
          "Çağrıdaki argümanların sayısına ve türüne.",
        ],
        dogru: 2,
        neden:
          "“matching function for call” çağrı ile tanımın eşleşmediğini söyler. Örnekte iki parametreye tek argüman verilmiştir.",
      },
      {
        id: "derleme-sabite-atama",
        dil: "cpp",
        ileti:
          "cannot assign to variable 'pi' with const-qualified type 'const double'",
        kod: "int main() {\n    const double pi = 3.14;\n    pi = 3.0;\n    return 0;\n}",
        turkce: "Türü 'const double' olan 'pi' değişkenine atama yapılamaz.",
        aciklama:
          "“cannot assign” yapılamayan işi, iletinin kalanı nedenini söyler: değişken const ile bildirilmiştir.",
        cumle: [
          "You cannot assign a new value to a constant.",
          "Bir sabite yeni değer atayamazsın.",
        ],
        karisan: [
          "assign / initialize",
          "“initialize” ilk değeri verir, “assign” var olan değişkenin değerini değiştirir. const değişkende yalnız ilki yapılabilir.",
        ],
        ders: "cpp.c02-sabitler",
        soru: "Değerin programda değişmesi gerekiyorsa ne yaparsın?",
        secenekler: [
          "Atamayı iki kez yazarım.",
          "Bildirimden const sözcüğünü kaldırırım.",
          "Sayıyı tırnak içine alırım.",
        ],
        dogru: 1,
        neden:
          "Engel türün const olmasıdır. Değer hiç değişmeyecekse doğru düzeltme atamayı silmektir.",
      },
      {
        id: "derleme-donus-yok",
        dil: "cpp",
        ileti: "non-void function does not return a value",
        kod: "int kare(int x) {\n    int sonuc = x * x;\n}\nint main() {\n    return kare(2);\n}",
        turkce: "void olmayan fonksiyon değer döndürmüyor.",
        aciklama:
          "Bu bir uyarıdır (warning): program derlenebilir ama davranışı tanımsızdır. Uyarının söylediği eksik return satırı mutlaka düzeltilmelidir.",
        cumle: [
          "This function returns a value of type int.",
          "Bu fonksiyon int türünde bir değer döndürür.",
        ],
        karisan: [
          "warning / error",
          "“error” derlemeyi durdurur. “warning” durdurmaz ama çoğu zaman gerçek bir yanlışı gösterir.",
        ],
        ders: "cpp.c07-parametre-donus",
        soru: "kare fonksiyonunda eksik olan nedir?",
        secenekler: [
          "return sonuc; satırı",
          "Fonksiyonun ikinci parametresi",
          "main içindeki bir cout satırı",
        ],
        dogru: 0,
        neden:
          "“does not return a value” değerin çağrıldığı yere verilmediğini söyler. Hesaplamak yetmez, return gerekir.",
      },
      {
        id: "derleme-metni-sayiya",
        dil: "cpp",
        ileti:
          "cannot initialize a variable of type 'int' with an lvalue of type 'const char[3]'",
        kod: 'int main() {\n    int yas = "20";\n    return yas;\n}',
        turkce:
          "'int' türündeki değişkene ilk değer olarak 'const char[3]' türünde bir şey verilemez.",
        aciklama:
          "İki tür adı iletinin özüdür: “of type 'int'” istenen türü, “with … 'const char[3]'” verilen türü gösterir. Çift tırnak içindeki yazı bir karakter dizisidir; sondaki gizli sıfırla birlikte üç karakter tutar.",
        cumle: [
          "The variable is initialized with a value of type int.",
          "Değişkene int türünde bir ilk değer verilir.",
        ],
        karisan: [
          "type / value",
          "“type” verinin türü, “value” içindeki değerdir. 20 bir değer, int bir türdür.",
        ],
        ders: "cpp.c02-veri-turleri",
        soru: "Hangi satır hatayı giderir?",
        secenekler: ["int yas = '20';", 'int yas = ("20");', "int yas = 20;"],
        dogru: 2,
        neden:
          "Tırnaklar kalkınca 20 bir tam sayı olur. Tek tırnak tek karakter içindir, ayraç ise türü değiştirmez.",
      },
    ],
  },
  {
    id: "calisma",
    ad: "Program çalışırken ne oldu?",
    amac: "Python ve JavaScript'in çalışırken verdiği altı iletiyi okuyup nedenini bulmak.",
    iletiler: [
      {
        id: "calisma-ad-tanimsiz",
        dil: "python",
        ileti: "NameError: name 'toplam' is not defined",
        kod: "sayi = 5\nprint(toplam)",
        turkce: "Ad hatası: 'toplam' adı tanımlı değil.",
        aciklama:
          "İki noktadan önceki bölüm hatanın türünü, sonraki bölüm bu olaydaki ayrıntıyı verir. Tırnak içindeki ad senin kodundan gelir.",
        cumle: [
          "The name must be defined before this line runs.",
          "Bu satır çalışmadan önce ad tanımlanmış olmalıdır.",
        ],
        karisan: [
          "defined / undefined",
          "Python'da “is not defined” adın olmadığını söyler. JavaScript'teki undefined ise bir değerdir: ad vardır, içine değer konmamıştır.",
        ],
        ders: "python.p00-hata-okuma",
        soru: "İletideki hangi parça kendi kodundan gelir?",
        secenekler: ["NameError", "'toplam'", "is not defined"],
        dogru: 1,
        neden:
          "Python tırnak içinde senin yazdığın adı gösterir. Kodda önce bu adı ararsın.",
      },
      {
        id: "calisma-metin-sayi",
        dil: "python",
        ileti: 'TypeError: can only concatenate str (not "int") to str',
        kod: 'yas = 20\nprint("Yaş: " + yas)',
        turkce:
          "Tür hatası: Bir metne yalnız metin eklenebilir, tam sayı eklenemez.",
        aciklama:
          "“concatenate” uç uca eklemek demektir. “only … (not …)” kalıbı neyin kabul edildiğini ve senin ne verdiğini birlikte söyler.",
        cumle: [
          "You can only add items of the same type.",
          "Yalnız aynı türden öğeleri ekleyebilirsin.",
        ],
        karisan: [
          "concatenate / add",
          "“concatenate” metinleri uç uca ekler, “add” sayıları toplar. Python ikisi için de + işaretini kullanır.",
        ],
        ders: "python.p01-girdi-ve-donusum",
        soru: "Hangi satır çalışır?",
        secenekler: [
          'print("Yaş: " + str(yas))',
          'print("Yaş: " + int(yas))',
          'print(int("Yaş: ") + yas)',
        ],
        dogru: 0,
        neden:
          "İleti metne yalnız metin eklenebildiğini söylüyor; str(yas) sayıyı metne çevirir.",
      },
      {
        id: "calisma-gecersiz-sayi",
        dil: "python",
        ileti: "ValueError: invalid literal for int() with base 10: 'on'",
        kod: 'print(int("on"))',
        turkce:
          "Değer hatası: 'on', onluk tabanda int() için geçerli bir yazım değil.",
        aciklama:
          "“literal” kodda ya da metinde yazıldığı hâliyle değerdir. “base 10” günlük kullandığımız onluk sayı düzenidir. Verilen tür doğrudur (metin), içindeki değer sayıya çevrilemez.",
        cumle: [
          "Enter a valid number between 1 and 100.",
          "1 ile 100 arasında geçerli bir sayı gir.",
        ],
        karisan: [
          "ValueError / TypeError",
          "“ValueError” tür uygun ama değer uygunsuz, “TypeError” ise türün kendisi uygunsuz demektir.",
        ],
        ders: "python.p01-girdi-ve-donusum",
        soru: "Bu hatayı hangi girdi verir?",
        secenekler: ["'42'", "' 7 '", "'yedi'"],
        dogru: 2,
        neden:
          "int(), rakamlardan oluşan metni çevirir ve baştaki, sondaki boşlukları önemsemez. Yazıyla yazılmış sayıyı çeviremez.",
      },
      {
        id: "calisma-liste-disi",
        dil: "python",
        ileti: "IndexError: list index out of range",
        kod: "notlar = [70, 85, 90]\nprint(notlar[3])",
        turkce: "İndis hatası: Liste indisi aralığın dışında.",
        aciklama:
          "“out of range” istenen yerin izin verilen aralıkta olmadığını söyler. Üç öğeli listede geçerli indisler 0, 1 ve 2'dir.",
        cumle: [
          "The value is out of range.",
          "Değer izin verilen aralığın dışında.",
        ],
        karisan: [
          "index / value",
          "“index” öğenin listedeki yeri, “value” o yerdeki değerdir. notlar[1] ifadesinde 1 indis, 85 değerdir.",
        ],
        ders: "python.p03-listeler",
        soru: "notlar listesinin son öğesini hangisi verir?",
        secenekler: ["notlar[3]", "notlar[2]", "notlar[90]"],
        dogru: 1,
        neden:
          "Saymaya 0'dan başlanır; üç öğenin sonuncusu 2 numaralı yerdedir.",
      },
      {
        id: "calisma-sabite-atama",
        dil: "javascript",
        ileti: "TypeError: Assignment to constant variable.",
        kod: "const sayac = 0;\nsayac = sayac + 1;",
        turkce: "Tür hatası: Sabit değişkene atama yapıldı.",
        aciklama:
          "“assignment”, “assign” (atamak) eyleminin adıdır. İleti yapılan işi adlandırır: const ile bildirilen bir ada yeniden değer verilmiştir.",
        cumle: [
          "Use let if the variable needs a new assignment.",
          "Değişkene yeniden atama gerekiyorsa let kullan.",
        ],
        karisan: [
          "constant / immutable",
          "“constant” ada yeniden atama yapılamadığını söyler. const ile tutulan bir dizinin içi yine de değiştirilebilir; içi de değişmeyene “immutable” denir.",
        ],
        ders: "javascript.j01-let-const-var",
        soru: "sayac artırılacaksa bildirim nasıl olmalı?",
        secenekler: [
          "let sayac = 0;",
          "const sayac = 1;",
          'const sayac = "0";',
        ],
        dogru: 0,
        neden:
          "Sorun değerde değil, const sözcüğündedir. let yeniden atamaya izin verir.",
      },
      {
        id: "calisma-undefined-okuma",
        dil: "javascript",
        ileti:
          "TypeError: Cannot read properties of undefined (reading 'length')",
        kod: "const ogrenci = { ad: 'Ece' };\nconsole.log(ogrenci.notlar.length);",
        turkce:
          "Tür hatası: undefined değerinin özellikleri okunamaz ('length' okunurken).",
        aciklama:
          "Ayraçtaki 'length' okunmak istenen özelliktir; boş olan onun solundaki ifadedir. Örnekte ogrenci.notlar yoktur, bu yüzden undefined verir.",
        cumle: [
          "This object has two properties.",
          "Bu nesnenin iki özelliği var.",
        ],
        karisan: [
          "undefined / null",
          "“undefined” değerin hiç verilmediğini gösterir. “null” ise programcının bilerek koyduğu “değer yok” işaretidir.",
        ],
        ders: "javascript.j06-nesneler",
        soru: "Bu programda undefined olan hangisi?",
        secenekler: ["ogrenci", "length", "ogrenci.notlar"],
        dogru: 2,
        neden:
          "ogrenci bir nesnedir ama notlar özelliği yoktur. JavaScript olmayan özelliği okurken undefined verir, onun length özelliğini okuyunca hata oluşur.",
      },
    ],
  },
];
