/**
 * Doğru kodu seçme soruları (0.9.5): iki kod arasındaki fark, eksik satır ve doğru yöntem. Her parça ortak
 * satırların arasına konup gerçekten çalıştırılır (tools/egitim/sirala-dogrula.mjs); yazılan sonuçlar bununla
 * karşılaştırılır. Yanıttan sonra her parçanın kendi sonucu gösterilir.
 */
import type { Zorluk } from "../lessons/dizin.ts";
import {
  C_SEC,
  CPP_SEC,
  ELEKTRONIK_SEC,
  GIT_SEC,
  PYTHON_SEC,
  WEB_SEC,
} from "./sec-2.ts";
import type { SoruDili } from "./tip.ts";

export interface Parca {
  kod: string[];
  /** Parçanın verdiği sonuç; null ise kod derlenmez ya da hatayla durur. */
  sonuc: string | null;
  neden: string;
}
export interface SecSorusu {
  id: string;
  ders: string;
  zorluk: Zorluk;
  amac: string;
  bas: string[];
  son: string[];
  sonuc: string;
  /** Veride doğru parça baştadır; ekranda karışık gelir. */
  parcalar: Parca[];
  aciklama: string;
}

export type SecVerisi = Parameters<ReturnType<typeof sec>>;

const satir = (s: string) => s.replace(/^\n|\n[ \t]*$/g, "").split("\n");
const sec =
  (dil: SoruDili) =>
  (
    ad: string,
    ders: string,
    zorluk: Zorluk,
    amac: string,
    parcalar: [string, string | null, string][],
    aciklama: string,
    ek: { bas?: string; son?: string } = {},
  ): SecSorusu => ({
    id: `${dil}.sec.${ad}`,
    ders: `${dil}.${ders}`,
    zorluk,
    amac,
    bas: ek.bas ? satir(ek.bas) : [],
    son: ek.son ? satir(ek.son) : [],
    sonuc: parcalar[0]?.[1] ?? "",
    parcalar: parcalar.map(([kod, sonuc, neden]) => ({
      kod: satir(kod),
      sonuc,
      neden,
    })),
    aciklama,
  });

export const parcaKodu = (q: SecSorusu, p: Parca) => [
  ...q.bas,
  ...p.kod,
  ...q.son,
];

const js = sec("javascript");
const cpp = sec("cpp");
const asm = sec("asm8086");
const sql = sec("tsql");

const coz = (dil: SoruDili, l: SecVerisi[]) => l.map((x) => sec(dil)(...x));

export const SECIMLER: Record<SoruDili, SecSorusu[]> = {
  javascript: [
    js(
      "sifir-stok",
      "j02-dogru-ve-yanlis-sayilanlar",
      "Orta",
      "Stok 0 olabilir. Değer hiç yoksa -1 yaz; burada ekranda 0 görünsün.",
      [
        [
          "console.log(stok ?? -1);",
          "0",
          "?? yalnız null ve undefined için sağdaki değere geçer; 0 gerçek bir değerdir.",
        ],
        [
          "console.log(stok || -1);",
          "-1",
          "|| için 0 da yanlış sayılır; gerçek stok bilgisi kayboldu.",
        ],
        [
          "console.log(stok ? stok : -1);",
          "-1",
          "Koşul 0 değerini yanlış sayar ve ikinci değere geçer.",
        ],
      ],
      "0 ve boş metin çoğu zaman geçerli bilgidir. Yalnız eksik değeri yakalamak istiyorsan ?? kullan.",
      { bas: "const stok = 0;" },
    ),
    js(
      "tek-sayi",
      "j02-operatorler",
      "Kolay",
      "Sayı tekse true yazılsın.",
      [
        [
          "console.log(n % 2 === 1);",
          "true",
          "7'nin 2'ye bölümünden kalan 1'dir.",
        ],
        [
          "console.log(n / 2 === 1);",
          "false",
          "/ kalanı değil bölümü verir: 3.5.",
        ],
        [
          "console.log(n % 2 === 0);",
          "false",
          "Bu koşul sayının çift olup olmadığını sorar.",
        ],
      ],
      "% işareti bölmenin kalanını verir. Kalanı 1 olan pozitif tam sayı tektir, 0 olan çifttir.",
      { bas: "const n = 7;" },
    ),
    js(
      "son-eleman",
      "j05-diziler",
      "Kolay",
      "Listenin son elemanını yaz.",
      [
        [
          "console.log(l[l.length - 1]);",
          "5",
          "Sıra 0'dan başlar; üç elemanlı listede son sıra 2'dir.",
        ],
        [
          "console.log(l[l.length]);",
          "undefined",
          "3 numaralı sıra yok; en büyük sıra 2'dir.",
        ],
        [
          "console.log(l[-1]);",
          "undefined",
          "Köşeli ayraç eksi sırayı sondan saymaz.",
        ],
      ],
      "Uzunluk eleman sayısını verir, son sıra ondan bir eksiktir. Olmayan sıra hata vermez, undefined döndürür.",
      { bas: "const l = [3, 8, 5];" },
    ),
    js(
      "eklenmis-kopya",
      "j05-dizi-metotlari",
      "Orta",
      "Eski listeyi değiştirmeden, sonuna 4 eklenmiş yeni bir liste kur.",
      [
        [
          "const yeni = l.concat(4);",
          "2 3",
          "concat yeni bir liste döndürür; eskisi iki elemanlı kalır.",
        ],
        [
          "l.push(4);\nconst yeni = l;",
          "3 3",
          "push eski listeyi değiştirdi; iki ad da aynı listeyi gösteriyor.",
        ],
        [
          "const yeni = l.push(4);",
          "3 undefined",
          "push listeyi değil yeni uzunluğu döndürür; sayının length özelliği yoktur.",
        ],
      ],
      "Bir metodu kullanmadan önce iki şeyi bil: listeyi yerinde değiştiriyor mu ve ne döndürüyor?",
      { bas: "const l = [1, 2];", son: "console.log(l.length, yeni.length);" },
    ),
    js(
      "harfe-bakmadan",
      "j07-metin-islemleri",
      "Kolay",
      'Büyük ve küçük harf ayrımı yapmadan metinde "yolda" sözcüğünü ara.',
      [
        [
          "console.log(m.toLowerCase().includes('yolda'));",
          "true",
          "Metin de aranan sözcük de küçük harfli.",
        ],
        [
          "console.log(m.includes('yolda'));",
          "false",
          "includes harf büyüklüğüne bakar; metinde büyük Y var.",
        ],
        [
          "console.log(m.toLowerCase().includes('Yolda'));",
          "false",
          "Metin küçüldü ama aranan sözcük büyük harfle kaldı.",
        ],
      ],
      "Karşılaştırmanın iki yanını da aynı biçime getir. Yalnız birini çevirmek aramayı yine bozar.",
      { bas: "const m = 'Kargo Yolda';" },
    ),
    js(
      "ok-donusu",
      "j04-ok-fonksiyonlari",
      "Orta",
      "Verilen sayının karesini döndüren bir ok fonksiyonu yaz.",
      [
        [
          "const kare = (n) => n * n;",
          "9",
          "Süslü ayraç yoksa ifadenin sonucu kendiliğinden döner.",
        ],
        [
          "const kare = (n) => { n * n; };",
          "undefined",
          "Süslü ayraç açılınca return yazmak gerekir.",
        ],
        [
          "const kare = (n) => { return n + n; };",
          "6",
          "return var ama bu, sayının karesi değil iki katıdır.",
        ],
      ],
      "Ok fonksiyonunda süslü ayraç açarsan return yazman gerekir. Tek ifadelik işlerde ayraçsız biçim daha kısadır.",
      { son: "console.log(kare(3));" },
    ),
    js(
      "metin-sayi",
      "j02-esitlik",
      "Kolay",
      "Formdan gelen '5' metni ile 5 sayısı farklı sayılsın; ekrana false yazılsın.",
      [
        [
          "console.log(gelen === 5);",
          "false",
          "=== türe de bakar; metin ile sayı eşit değildir.",
        ],
        [
          "console.log(gelen == 5);",
          "true",
          "== önce metni sayıya çevirir, sonra karşılaştırır.",
        ],
        [
          "console.log(Number(gelen) === 5);",
          "true",
          "Metni kendin sayıya çevirdin; iki taraf da 5 oldu.",
        ],
      ],
      "Tür farkının önemli olduğu yerde === kullan. Sayı bekliyorsan önce Number ile çevir, sonra yine === ile karşılaştır.",
      { bas: "const gelen = '5';" },
    ),
    js(
      "sayi-topla",
      "j01-tur-donusumleri",
      "Kolay",
      "Formdan metin olarak gelen iki sayıyı topla; sonuç 5 olsun.",
      [
        [
          "console.log(Number(a) + Number(b));",
          "5",
          "İki metin önce sayıya çevrildi, sonra toplandı.",
        ],
        [
          "console.log(a + b);",
          "23",
          "Metinlerde + işareti toplamaz, uç uca ekler.",
        ],
        [
          "console.log(Number(a + b));",
          "23",
          "Önce birleştirme yapıldı; '23' metni sonradan sayıya çevrildi.",
        ],
      ],
      "Dönüşümün yeri önemlidir: toplama işleminden önce her değer ayrı ayrı sayıya çevrilmelidir.",
      { bas: "const a = '2';\nconst b = '3';" },
    ),
    js(
      "sayi-sirala",
      "j05-siralama",
      "Orta",
      "Sayıları küçükten büyüğe sırala.",
      [
        [
          "l.sort((a, b) => a - b);",
          "1,9,10",
          "Fark eksiyse a öne gelir; sayılar büyüklüğüne göre dizilir.",
        ],
        [
          "l.sort();",
          "1,10,9",
          "Karşılaştırma verilmezse sayılar metin gibi sıralanır; '10' metni '9'dan önce gelir.",
        ],
        [
          "l.sort((a, b) => b - a);",
          "10,9,1",
          "Çıkarmanın yönü ters; büyükten küçüğe dizer.",
        ],
      ],
      "sort sayılar için her zaman karşılaştırma fonksiyonu ister. Tek basamaklı sayılarla denersen yanlış yazım doğru görünebilir.",
      { bas: "const l = [10, 9, 1];", son: "console.log(l.join(','));" },
    ),
    js(
      "dizi-kopyasi",
      "j06-yayma-ve-toplama",
      "Orta",
      "Kopyaya eklenen öğe asıl diziyi değiştirmesin; asıl dizinin uzunluğu 2 kalsın.",
      [
        [
          "const kopya = [...asil];",
          "2",
          "Öğeler yeni bir diziye aktarılır; iki dizi birbirinden bağımsızdır.",
        ],
        [
          "const kopya = asil;",
          "3",
          "İki ad aynı diziyi gösterir. Kopya oluşmaz.",
        ],
        [
          "const kopya = asil.length;",
          null,
          "kopya bir sayı olur; sayının push metodu yoktur ve program durur.",
        ],
      ],
      "= işareti diziyi kopyalamaz, aynı diziye ikinci bir ad verir. Üç nokta ilk düzeyi kopyalar; içteki nesneler yine ortaktır.",
      {
        bas: "const asil = [1, 2];",
        son: "kopya.push(3);\nconsole.log(asil.length);",
      },
    ),
    js(
      "filter-map",
      "j05-map-filter-reduce",
      "Orta",
      "Yalnız çift sayıların karelerini listele.",
      [
        [
          "const s = l.filter((x) => x % 2 === 0).map((x) => x * x);",
          "4,16",
          "Önce çiftler seçilir, sonra her birinin karesi alınır.",
        ],
        [
          "const s = l.map((x) => x * x).filter((x) => x > 2);",
          "4,9,16",
          "Süzgeç çiftliğe değil büyüklüğe bakıyor; 9 da kalır.",
        ],
        [
          "const s = l.map((x) => x % 2 === 0);",
          "false,true,false,true",
          "map öğe atmaz; her öğenin yerine koşulun sonucunu koyar.",
        ],
      ],
      "filter öğe seçer, map öğeyi dönüştürür. İkisi birden gerekiyorsa önce seçmek daha az iş yaptırır.",
      { bas: "const l = [1, 2, 3, 4];", son: "console.log(s.join(','));" },
    ),
    js(
      "eksik-alan",
      "j06-nesneler",
      "Orta",
      "Adresi olmayan üyede program durmasın; 'yok' yazılsın.",
      [
        [
          "console.log(uye.adres?.il ?? 'yok');",
          "yok",
          "?. adres yoksa undefined verip durur; ?? onun yerine 'yok' koyar.",
        ],
        [
          "console.log(uye.adres.il ?? 'yok');",
          null,
          "adres undefined; onun il alanını okumak hata verir ve ?? bölümüne sıra gelmez.",
        ],
        [
          "console.log(uye.adres?.il);",
          "undefined",
          "Program durmaz ama öğrenciye anlamsız bir undefined gösterilir.",
        ],
      ],
      "?. eksik ara nesneyi güvenle geçer, ?? eksik değerin yerine konacak metni belirler. Çoğu zaman ikisi birlikte gerekir.",
      { bas: "const uye = { ad: 'Ada' };" },
    ),
  ],
  cpp: [
    ...coz("cpp", CPP_SEC),
    cpp(
      "acikta-kalan",
      "c03-aritmetik",
      "Kolay",
      "17 ürün beşerli kolilere konuyor. Koliye girmeyen ürün sayısını yaz.",
      [
        [
          "std::cout << 17 % 5;",
          "2",
          "% bölmenin kalanını verir: 17 = 3 x 5 + 2.",
        ],
        [
          "std::cout << 17 / 5;",
          "3",
          "Bu, dolan koli sayısıdır; açıkta kalan değildir.",
        ],
        [
          "std::cout << 17 - 5;",
          "12",
          "Yalnız bir koli dolduruldu, bölme yapılmadı.",
        ],
      ],
      "Tam sayılarda / dolan grupları, % geriye kalanı verir. İkisi birlikte paylaştırma sorularını çözer.",
    ),
    cpp(
      "ozgun-degisken",
      "c09-referanslar",
      "Orta",
      "r adını kullanarak a değişkeninin kendisini 9 yap.",
      [
        [
          "int& r = a;",
          "9",
          "r, a'nın ikinci adıdır; r'ye yazmak a'yı değiştirir.",
        ],
        [
          "int r = a;",
          "4",
          "r ayrı bir değişkendir; a'nın yalnız değeri kopyalandı.",
        ],
        [
          "const int& r = a;",
          null,
          "const referans üzerinden yazılamaz; kod derlenmez.",
        ],
      ],
      "Referans yeni bir değer tutmaz, var olan değişkeni gösterir. const eklenirse yalnız okumaya izin verir.",
      { bas: "int a = 4;", son: "r = 9;\nstd::cout << a;" },
    ),
    cpp(
      "adresten-yaz",
      "c09-pointer-mantigi",
      "Orta",
      "p'nin gösterdiği değişkeni 9 yap.",
      [
        ["*p = 9;", "9", "* ile adresteki değişkene gidildi ve oraya yazıldı."],
        [
          "p = 9;",
          null,
          "p adres tutar; 9 sayısı adres olarak verilemez, kod derlenmez.",
        ],
        [
          "int b = *p;\nb = 9;",
          "4",
          "b yalnız değerin kopyasını aldı; a değişmedi.",
        ],
      ],
      "p adresin kendisidir, *p o adresteki değişkendir. Kopyaya yazmak özgün değişkeni etkilemez.",
      { bas: "int a = 4;\nint* p = &a;", son: "std::cout << a;" },
    ),
    cpp(
      "esit-mi",
      "c04-if-else",
      "Kolay",
      'Stok 0 ise "bitti", değilse "var" yaz.',
      [
        [
          "if (stok == 0)",
          "bitti",
          "== iki değeri karşılaştırır; 0 ile 0 eşittir.",
        ],
        [
          "if (stok = 0)",
          "var",
          "= karşılaştırmaz, stoka 0 yazar; ifadenin değeri 0, yani yanlıştır.",
        ],
        [
          "if (stok != 0)",
          "var",
          "Koşul ters kuruldu; stok 0 iken yanlış olur.",
        ],
      ],
      "Koşulda tek = yazmak atama yapar. Derleyici çoğu zaman uyarır ama kod yine derlenir.",
      {
        bas: "int stok = 0;",
        son: '    std::cout << "bitti";\nelse\n    std::cout << "var";',
      },
    ),
    cpp(
      "satir-sonu-yeri",
      "c05-ic-ice-donguler",
      "Orta",
      "Alt alta iki satır çiz; her satırda üç yıldız olsun.",
      [
        [
          "    std::cout << '\\n';\n}",
          "***\n***",
          "Satır sonu dış döngünün içinde; her satırdan sonra bir kez çalışır.",
        ],
        [
          "}\nstd::cout << '\\n';",
          "******",
          "Satır sonu iki döngü de bittikten sonra bir kez yazıldı.",
        ],
        [
          "    std::cout << ' ';\n}",
          "*** ***",
          "Satır sonu yerine boşluk yazıldı; şekil tek satırda kaldı.",
        ],
      ],
      "İç döngü bir satırın yıldızlarını yazar. Satırı bitiren komut iç döngüden sonra, dış döngünün içinde durur.",
      {
        bas: "for (int s = 0; s < 2; s++) {\n    for (int i = 0; i < 3; i++)\n        std::cout << '*';",
      },
    ),
    cpp(
      "sondan-sil",
      "c16-vector",
      "Kolay",
      "Listeden yalnız son elemanı sil; geriye iki eleman kalsın.",
      [
        ["v.pop_back();", "2", "pop_back sondaki tek elemanı siler."],
        ["v.clear();", "0", "clear bütün elemanları siler."],
        ["v.push_back(0);", "4", "push_back silmez, sona yeni eleman ekler."],
      ],
      "pop_back ile push_back sondan çalışan bir çifttir. clear ise listeyi tümüyle boşaltır.",
      { bas: "std::vector<int> v{1, 2, 3};", son: "std::cout << v.size();" },
    ),
    cpp(
      "ortalama",
      "c03-tur-donusumleri",
      "Kolay",
      "İki sınavın ortalaması 3.5 olarak yazılsın.",
      [
        [
          "std::cout << static_cast<double>(toplam) / adet;",
          "3.5",
          "Bölmeden önce bir taraf double yapıldı; kesir korunur.",
        ],
        ["std::cout << toplam / adet;", "3", "İki int bölünürse kesir atılır."],
        [
          "std::cout << static_cast<double>(toplam / adet);",
          "3",
          "Önce tam sayı bölmesi yapıldı; kesir gittikten sonra çevirmek onu geri getirmez.",
        ],
      ],
      "Dönüşüm bölmeden önce yapılmalıdır. İşlenenlerden yalnız birinin double olması yeter.",
      { bas: "int toplam = 7;\nint adet = 2;" },
    ),
    cpp(
      "aralik",
      "c04-karsilastirma-mantiksal",
      "Kolay",
      "30 derece, 18 ile 24 arasında değildir; ekrana 0 yazılsın.",
      [
        [
          "std::cout << (x >= 18 && x <= 24);",
          "0",
          "İki sınır ayrı ayrı denetlenir ve ikisinin de doğru olması istenir.",
        ],
        [
          "std::cout << (18 <= x <= 24);",
          null,
          "18 <= x sonucu 1 ya da 0'dır; 24 ile bu sayı karşılaştırılırdı. Yeni Clang yazımı hata sayar, bazı derleyiciler derleyip hep 1 verir.",
        ],
        [
          "std::cout << (x >= 18 || x <= 24);",
          "1",
          "|| için tek tarafın doğru olması yeter; her sayı bu koşulu sağlar.",
        ],
      ],
      "Matematikteki 18 ≤ x ≤ 24 yazımı C++'ta iki karşılaştırma ve && ile anlatılır.",
      { bas: "int x = 30;" },
    ),
    cpp(
      "dongu-siniri",
      "c05-for-dongusu",
      "Kolay",
      "1'den 4'e kadar olan sayıların toplamını bul.",
      [
        [
          "for (int i = 1; i <= 4; ++i) t += i;",
          "10",
          "i sırayla 1, 2, 3, 4 olur; dört değer de toplanır.",
        ],
        [
          "for (int i = 1; i < 4; ++i) t += i;",
          "6",
          "i 4 olunca koşul yanlıştır; son sayı toplanmaz.",
        ],
        [
          "for (int i = 1; i <= 4; ++i) t = i;",
          "4",
          "= önceki toplamı siler; geriye son değer kalır.",
        ],
      ],
      "Sınırda < ile <= arasındaki fark bir turdur. İlk ve son turda i'nin kaç olduğunu yazarak denetle.",
      { bas: "int t = 0;", son: "std::cout << t;" },
    ),
    cpp(
      "break-eksik",
      "c04-switch-case",
      "Orta",
      "1 numaralı gün için yalnız Pzt yazılsın.",
      [
        [
          `
switch (gun) {
case 1: std::cout << "Pzt"; break;
case 2: std::cout << "Sal"; break;
}`,
          "Pzt",
          "break, eşleşen durumdan sonra switch'ten çıkar.",
        ],
        [
          `
switch (gun) {
case 1: std::cout << "Pzt";
case 2: std::cout << "Sal";
}`,
          "PztSal",
          "break olmayınca çalışma alttaki duruma geçer.",
        ],
        [
          `
switch (gun) {
case 0: std::cout << "Pzt"; break;
case 1: std::cout << "Sal"; break;
}`,
          "Sal",
          "Durumlar 0'dan numaralanmış; 1 ikinci güne denk gelir.",
        ],
      ],
      "case yalnız giriş yeridir. Oradan başlayan çalışma break görene ya da switch bitene kadar sürer.",
      { bas: "int gun = 1;" },
    ),
    cpp(
      "for-basvuru",
      "c16-vector",
      "Orta",
      "Listedeki her sayıyı iki katına çıkar.",
      [
        [
          "for (int& x : v) x *= 2;",
          "2 4 6",
          "& sayesinde x, listedeki öğenin kendisidir.",
        ],
        [
          "for (int x : v) x *= 2;",
          "1 2 3",
          "x her turda öğenin kopyasıdır; listedeki değer değişmez.",
        ],
        [
          "for (int& x : v) v.front() *= 2;",
          "8 2 3",
          "Her turda yalnız ilk öğe iki katına çıkar: 1, 2, 4, 8.",
        ],
      ],
      "Öğeyi değiştireceksen başvuru (&) ile gez. Yalnız okuyacaksan const başvuru niyetini açıkça gösterir.",
      {
        bas: "std::vector<int> v{1, 2, 3};",
        son: "std::cout << v[0] << ' ' << v[1] << ' ' << v[2];",
      },
    ),
  ],
  asm8086: [
    asm(
      "isaret-cevir",
      "a05-neg",
      "Kolay",
      "AX'teki 5 sayısını -5 yap. -5, 16 bitte 65531 olarak görünür.",
      [
        [
          "        neg ax",
          "AX = 65531",
          "NEG sayıyı 0'dan çıkarır; sonuç -5'in ikilik karşılığıdır.",
        ],
        [
          "        sub ax, 5",
          "AX = 0",
          "Sayının işareti değişmedi, kendisi sıfırlandı.",
        ],
        [
          "        mov bx, 0\n        sub ax, bx",
          "AX = 5",
          "Çıkarmanın yönü ters: 5 - 0 yapıldı, 0 - 5 değil.",
        ],
      ],
      "İşareti çevirmek 0 eksi sayı demektir. NEG bunu tek komutta yapar; SUB ile yazarken yön önemlidir.",
      { bas: "        mov ax, 5", son: "        hlt" },
    ),
    asm(
      "takas",
      "a11-xchg",
      "Kolay",
      "AX ile BX'in değerlerini yer değiştir.",
      [
        [
          "        xchg ax, bx",
          "AX = 2, BX = 1",
          "XCHG iki değeri aynı anda değiştirir.",
        ],
        [
          "        mov ax, bx\n        mov bx, ax",
          "AX = 2, BX = 2",
          "İlk MOV, AX'in eski değerini sildi.",
        ],
        [
          "        mov bx, ax\n        mov ax, bx",
          "AX = 1, BX = 1",
          "İlk MOV, BX'in eski değerini sildi.",
        ],
      ],
      "İki MOV ile takas yapılamaz, çünkü değerlerden biri kaybolur. XCHG ya da üçüncü bir yer gerekir.",
      { bas: "        mov ax, 1\n        mov bx, 2", son: "        hlt" },
    ),
    asm(
      "ikinci-sozcuk",
      "a11-dizi-erisimi",
      "Orta",
      "DW ile yazılmış dizinin ikinci elemanını AX'e al.",
      [
        [
          "        mov ax, [sayi + 2]",
          "AX = 20",
          "Her eleman iki bayttır; ikinci eleman 2 bayt sonra başlar.",
        ],
        [
          "        mov ax, [sayi + 1]",
          "AX = 5120",
          "İki elemanın birer baytı karıştı: 00h ile 14h, 1400h eder.",
        ],
        [
          "        mov ax, [sayi]",
          "AX = 10",
          "Bu adreste dizinin ilk elemanı durur.",
        ],
      ],
      "Adres bayt sayar, eleman saymaz. Sözcük dizisinde elemanın sırası 2 ile çarpılır.",
      { son: "        hlt\nsayi:   dw 10, 20, 30" },
    ),
    asm(
      "biti-yak",
      "a12-mantik",
      "Orta",
      "AL'nin en alt bitini 1 yap, öteki bitleri koru.",
      [
        [
          "        or al, 1",
          "AL = 9",
          "OR yalnız maskede 1 olan biti yakar; 8 olan bit korunur.",
        ],
        [
          "        and al, 1",
          "AL = 0",
          "AND maskede 0 olan bütün bitleri siler.",
        ],
        [
          "        mov al, 1",
          "AL = 1",
          "MOV eski değerin tümünün üstüne yazar.",
        ],
      ],
      "Biti 1 yapmak için OR, silmek için AND kullanılır. İkisinde de öteki bitleri koruyan şey doğru maskedir.",
      { bas: "        mov al, 8", son: "        hlt" },
    ),
    asm(
      "eldeyi-tasi",
      "a13-adc-sbb",
      "Zor",
      "DX:AX çiftinde duran 32 bitlik sayıya 1 ekle. Alt yarıdan çıkan elde üst yarıya geçsin.",
      [
        [
          "        adc dx, 0",
          "DX = 1, AX = 0",
          "ADC toplama CF'yi de katar; elde üst yarıya geçti.",
        ],
        [
          "        add dx, 0",
          "DX = 0, AX = 0",
          "ADD eldeyi toplamaya katmaz; 65536 kayboldu.",
        ],
        [
          "        sbb dx, 0",
          "DX = 65535, AX = 0",
          "SBB eldeyi eklemek yerine çıkarır.",
        ],
      ],
      "Geniş toplamada alt yarı ADD, üst yarı ADC ile toplanır. Çıkarmadaki karşılığı SUB ve SBB ikilisidir.",
      {
        bas: "        mov ax, 0FFFFh\n        mov dx, 0\n        add ax, 1",
        son: "        hlt",
      },
    ),
    asm(
      "yalniz-al",
      "a02-genel-yazmaclar",
      "Kolay",
      "AX'in alt baytını sıfırla, üst baytı koru.",
      [
        [
          "        mov al, 0",
          "AX = 1200h",
          "AL, AX'in alt baytıdır; AH olduğu gibi kalır.",
        ],
        [
          "        mov ah, 0",
          "AX = 52",
          "Üst bayt silindi; geriye 34h, yani 52 kaldı.",
        ],
        ["        mov ax, 0", "AX = 0", "16 bitin tümü silindi."],
      ],
      "AH ve AL ayrı yazmaçlar değildir; AX'in iki yarısıdır. Birine yazmak ötekini değiştirmez.",
      { bas: "        mov ax, 1234h", son: "        hlt" },
    ),
    asm(
      "sekizle-carp",
      "a12-kaydirma",
      "Orta",
      "5 sayısını kaydırarak 8 ile çarp.",
      [
        [
          "        mov cl, 3\n        shl ax, cl",
          "AX = 40",
          "Üç kez iki katına çıkar: 10, 20, 40.",
        ],
        [
          "        mov cl, 8\n        shl ax, cl",
          "AX = 1280",
          "Sekiz kaydırma 256 ile çarpar; CL çarpan değil, adım sayısıdır.",
        ],
        [
          "        mov cl, 3\n        shr ax, cl",
          "AX = 0",
          "Sağa kaydırma böler; 5 / 8 tam bölümü 0'dır.",
        ],
      ],
      "Sola n kez kaydırmak 2 üzeri n ile çarpar. 8 = 2 × 2 × 2 olduğu için üç adım gerekir.",
      { bas: "        mov ax, 5", son: "        hlt" },
    ),
    asm(
      "isaretli-atlama",
      "a08-karar-kaliplari",
      "Orta",
      "AX'teki −1, 1'den küçük sayılsın; BX 1 olsun.",
      [
        [
          "        jl kucuk",
          "BX = 1",
          "JL işaretli karşılaştırır; FFFFh, −1 olarak yorumlanır.",
        ],
        [
          "        jb kucuk",
          "BX = 0",
          "JB işaretsiz karşılaştırır; FFFFh burada 65535'tir ve 1'den büyüktür.",
        ],
        [
          "        jg kucuk",
          "BX = 0",
          "JG büyükse atlar; −1, 1'den büyük değildir.",
        ],
      ],
      "CMP her iki yorum için de bayrakları hazırlar. Sayının işaretli olup olmadığına atlama komutuyla sen karar verirsin.",
      {
        bas: "        mov ax, -1\n        cmp ax, 1",
        son: "        mov bx, 0\n        hlt\nkucuk:  mov bx, 1\n        hlt",
      },
    ),
    asm(
      "bolme-hazirligi",
      "a13-bolme",
      "Orta",
      "17'yi 5'e böl; bölüm AX'te, kalan DX'te olsun.",
      [
        [
          "        mov dx, 0\n        div bx",
          "AX = 3, DX = 2",
          "DX:AX birlikte 17 sayısıdır; bölüm AX'e, kalan DX'e yazılır.",
        ],
        [
          "        mov dx, 1\n        div bx",
          "AX = 13110, DX = 3",
          "DX üst sözcüktür; bölünen 65.553 oldu.",
        ],
        [
          "        mov dx, 0\n        div bl",
          "AX = 515, DX = 0",
          "Bayt bölmesinde bölüm AL'ye, kalan AH'ye gider; AX 0203h görünür.",
        ],
      ],
      "16 bitlik DIV, bölüneni DX:AX çiftinden okur. DX hazırlanmazsa önceki işten kalan değer sonucu bozar.",
      {
        bas: "        mov ax, 17\n        mov bx, 5",
        son: "        hlt",
      },
    ),
    asm(
      "bes-tur",
      "a09-loop",
      "Kolay",
      "Döngü beş kez dönsün; AX 10 olsun.",
      [
        [
          "        mov cx, 5",
          "AX = 10",
          "LOOP her turda CX'i bir azaltır; 5 tur boyunca 2 eklenir.",
        ],
        [
          "        mov cx, 10",
          "AX = 20",
          "CX tur sayısıdır, istenen toplam değil; on tur döner.",
        ],
        [
          "        mov cx, 5\n        dec cx",
          "AX = 8",
          "LOOP zaten kendisi azaltır; baştan bir azaltmak bir turu eksiltir.",
        ],
      ],
      "LOOP önce CX'i azaltır, sonra sıfır mı diye bakar. Gövde bu yüzden CX'e yazdığın sayı kadar çalışır.",
      {
        bas: "        mov ax, 0",
        son: "don:    add ax, 2\n        loop don\n        hlt",
      },
    ),
  ],
  tsql: [
    sql(
      "s-ile-baslayan",
      "t02-like",
      "Kolay",
      "Adı S harfiyle başlayan ürünleri bul.",
      [
        [
          "WHERE Ad LIKE N'S%'",
          "Sıvı sabun | Süt",
          "% işareti S'den sonra gelen her şeyi kabul eder.",
        ],
        [
          "WHERE Ad LIKE N'%S%'",
          "Maden suyu | Sıvı sabun | Çamaşır suyu | Süt",
          "Baştaki % yüzünden s harfi adın herhangi bir yerinde olabilir.",
        ],
        [
          "WHERE Ad = N'S%'",
          "",
          "= kalıba bakmaz; adı tam olarak S% olan ürün arar.",
        ],
      ],
      "Yüzde işaretinin yeri aramanın anlamını değiştirir. Kalıp yalnız LIKE ile çalışır, = ile çalışmaz.",
      { bas: "SELECT Ad\nFROM Urun", son: "ORDER BY UrunId;" },
    ),
    sql(
      "uclar-dahil",
      "t02-in-between",
      "Kolay",
      "Fiyatı 12,5 ile 30 arasında olan ürünleri bul; iki uç da dahil olsun.",
      [
        [
          "WHERE Fiyat BETWEEN 12.5 AND 30",
          "Ayran | Makarna | Bez çanta",
          "BETWEEN iki ucu da alır.",
        ],
        [
          "WHERE Fiyat > 12.5 AND Fiyat < 30",
          "Makarna",
          "Uçlardaki iki ürün dışarıda kaldı.",
        ],
        [
          "WHERE Fiyat IN (12.5, 30)",
          "Ayran | Bez çanta",
          "IN aralık değil liste ister; yalnız bu iki fiyat arandı.",
        ],
      ],
      "BETWEEN, büyük eşit ve küçük eşit koşullarının kısa yazımıdır. Uçları istemiyorsan > ve < kullan.",
      { bas: "SELECT Ad\nFROM Urun", son: "ORDER BY UrunId;" },
    ),
    sql(
      "farkli-yazar",
      "t05-count-sum-ve-avg",
      "Orta",
      "Kitaplığımızda kaç farklı yazar olduğunu say.",
      [
        [
          "SELECT COUNT(DISTINCT Yazar)",
          "4",
          "DISTINCT aynı adı bir kez sayar.",
        ],
        [
          "SELECT COUNT(Yazar)",
          "6",
          "Yazarı belli olan her kitap ayrı sayıldı.",
        ],
        [
          "SELECT DISTINCT COUNT(Yazar)",
          "6",
          "Önce sayıldı, tek satırlık sonuç sonra ayıklandı; işe yaramadı.",
        ],
      ],
      "DISTINCT sözcüğünün yeri önemlidir. Farklı değerleri saymak için COUNT ayraçlarının içine yazılır.",
      { son: "FROM Kitap;" },
    ),
    sql(
      "siparissiz",
      "t07-exists-ve-not-exists",
      "Zor",
      "Hiç siparişi olmayan müşteriyi bul. Bir siparişin müşterisi yazılmamış, yani NULL.",
      [
        [
          "WHERE NOT EXISTS (SELECT 1 FROM Siparis AS s WHERE s.MusteriId = m.MusteriId)",
          "Sevgi Taş",
          "NOT EXISTS her müşteri için eşleşen satır var mı diye bakar; NULL onu bozmaz.",
        ],
        [
          "WHERE m.MusteriId NOT IN (SELECT MusteriId FROM Siparis)",
          "",
          "Listede NULL olunca NOT IN hiçbir satır için doğru olamaz.",
        ],
        [
          "WHERE EXISTS (SELECT 1 FROM Siparis AS s WHERE s.MusteriId = m.MusteriId)",
          "Ayla Demir | Kaan Yurt | Ayla Demir | Onur Kılıç",
          "Koşul ters; siparişi olanlar geldi.",
        ],
      ],
      "Alt sorguda NULL çıkabiliyorsa NOT IN sessizce boş sonuç verir. Yokluğu sormak için NOT EXISTS daha güvenlidir.",
      {
        bas: "SELECT m.AdSoyad\nFROM Musteri AS m",
        son: "ORDER BY m.MusteriId;",
      },
    ),
    sql(
      "iki-olcut",
      "t03-order-by",
      "Orta",
      "Pahalıdan ucuza sırala; fiyat eşitse numarası küçük olan önce gelsin.",
      [
        [
          "ORDER BY Fiyat DESC, UrunId;",
          "Pirinç | Çamaşır suyu | Sıvı sabun",
          "Önce fiyat azalan, eşit fiyatta numara artan sıralandı.",
        ],
        [
          "ORDER BY Fiyat, UrunId;",
          "Sıvı sabun | Pirinç | Çamaşır suyu",
          "DESC yazılmadı; ucuzdan pahalıya gider.",
        ],
        [
          "ORDER BY UrunId, Fiyat DESC;",
          "Pirinç | Sıvı sabun | Çamaşır suyu",
          "İlk ölçüt numara olunca fiyat hiç devreye girmez.",
        ],
      ],
      "ORDER BY ölçütleri soldan sağa uygular. Sonraki ölçüt yalnız öncekinde eşit kalan satırları ayırır.",
      { bas: "SELECT Ad\nFROM Urun\nWHERE Fiyat > 40" },
    ),
    sql(
      "null-ara",
      "t02-is-null",
      "Kolay",
      "Kategorisi yazılmamış ürünü bul.",
      [
        [
          "WHERE KategoriId IS NULL;",
          "Bez çanta",
          "IS NULL, değerin bilinmediği satırları seçer.",
        ],
        [
          "WHERE KategoriId = NULL;",
          "",
          "NULL ile = karşılaştırması doğru değil, bilinmeyen verir; hiçbir satır gelmez.",
        ],
        [
          "WHERE NOT KategoriId <= 3;",
          "",
          "NULL <= 3 bilinmeyendir ve NOT onu doğruya çevirmez; satır yine gelmez.",
        ],
      ],
      "NULL bir değer değil, değerin bilinmemesidir. Bu yüzden =, <> ve NOT ile yakalanmaz.",
      { bas: "SELECT Ad\nFROM Urun" },
    ),
    sql(
      "say-hangisini",
      "t05-count-sum-ve-avg",
      "Orta",
      "Kategorisi belli olan kaç ürün olduğunu say.",
      [
        [
          "SELECT COUNT(KategoriId)",
          "7",
          "Sütun adı verilince NULL olan satırlar sayılmaz.",
        ],
        [
          "SELECT COUNT(*)",
          "8",
          "Yıldız bütün satırları sayar; Bez çanta da katılır.",
        ],
        [
          "SELECT COUNT(DISTINCT KategoriId)",
          "3",
          "Farklı kategori sayısını verir, ürün sayısını değil.",
        ],
      ],
      "COUNT'un ayracı neyin sayılacağını belirler: satır, dolu değer ya da farklı değer.",
      { son: "FROM Urun;" },
    ),
    sql(
      "ve-veya",
      "t02-and-or-not",
      "Orta",
      "1 ya da 2 numaralı kategoride olup stoku biten ürünleri bul.",
      [
        [
          "WHERE (KategoriId = 1 OR KategoriId = 2) AND Stok = 0",
          "Maden suyu",
          "Ayraç önce iki kategoriyi birleştirir; stok koşulu ikisine de uygulanır.",
        ],
        [
          "WHERE KategoriId = 1 OR KategoriId = 2 AND Stok = 0",
          "Ayran | Maden suyu | Süt",
          "AND önce işlenir; 1 numaralı kategoride stok hiç denetlenmez.",
        ],
        [
          "WHERE KategoriId = 1 AND KategoriId = 2 AND Stok = 0",
          "",
          "Bir ürünün kategorisi aynı anda hem 1 hem 2 olamaz.",
        ],
      ],
      "AND ile OR bir aradaysa niyetini ayraçla göster. KategoriId IN (1, 2) AND Stok = 0 de aynı işi yapar.",
      { bas: "SELECT Ad\nFROM Urun", son: "ORDER BY UrunId;" },
    ),
    sql(
      "hangi-join",
      "t06-left-join",
      "Orta",
      "Kategorisi olmayan ürün de listede kalsın; toplam 8 satır sayılsın.",
      [
        [
          "LEFT JOIN Kategori ON Kategori.KategoriId = Urun.KategoriId;",
          "8",
          "Soldaki tablonun bütün satırları kalır; eşi olmayanda sağ taraf NULL olur.",
        ],
        [
          "INNER JOIN Kategori ON Kategori.KategoriId = Urun.KategoriId;",
          "7",
          "Eşi bulunmayan Bez çanta sonuçtan düşer.",
        ],
        [
          "CROSS JOIN Kategori;",
          "32",
          "Her ürün her kategoriyle eşlenir; eşleşme koşulu yoktur.",
        ],
      ],
      "Hangi tablonun satırları mutlaka kalmalı diye sor. O tabloyu FROM'a yaz ve LEFT JOIN kullan.",
      { bas: "SELECT COUNT(*)\nFROM Urun" },
    ),
    sql(
      "where-having",
      "t05-having",
      "Zor",
      "Birden çok siparişi olan müşterileri listele.",
      [
        [
          "GROUP BY MusteriId\nHAVING COUNT(*) > 1",
          "1",
          "Önce gruplar kurulur, sonra satır sayısı 1'den çok olanlar seçilir.",
        ],
        [
          "WHERE COUNT(*) > 1\nGROUP BY MusteriId",
          null,
          "WHERE çalışırken grup yoktur; COUNT burada kullanılamaz ve sorgu hata verir.",
        ],
        [
          "GROUP BY MusteriId\nHAVING MusteriId > 1",
          "2 | 3 | 5",
          "Sipariş sayısına değil müşteri numarasına bakıyor.",
        ],
      ],
      "WHERE satırları, HAVING grupları süzer. Koşulda COUNT, SUM gibi bir toplam varsa yeri HAVING'dir.",
      { bas: "SELECT MusteriId\nFROM Siparis", son: "ORDER BY MusteriId;" },
    ),
  ],
  web: WEB_SEC.map((x) => sec("web")(...x)),
  git: GIT_SEC.map((x) => sec("git")(...x)),
  python: coz("python", PYTHON_SEC),
  c: coz("c", C_SEC),
  elektronik: coz("elektronik", ELEKTRONIK_SEC),
  donanim: [],
};
