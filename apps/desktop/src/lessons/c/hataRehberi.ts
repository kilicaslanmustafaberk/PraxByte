/** C derleyicisinin sık iletileri (0.9.7). Hatalı ve doğru örnekler gerçek C derleyicisinde sınanır; ilk uyan kullanılır. */
import { type HataMaddesi, hataMaddesi } from "../../cpplab/hataRehberi.ts";
import { cev } from "../../dil/index.ts";

const d = (
  id: string,
  kalip: RegExp,
  ad: string,
  anlam: string,
  neden: string,
  yanlis: string,
  dogru: string,
  ders: string,
  uyari = false,
): HataMaddesi => ({
  id: `c-${id}`,
  kalip,
  ad,
  anlam,
  neden,
  yanlis,
  dogru,
  ders: `c.${ders}`,
  ...(uyari ? { uyari } : {}),
});

export const C_HATALARI: HataMaddesi[] = [
  d(
    "cpp-yazimi",
    /^(?:use of undeclared identifier '(?:std|cout|cin|endl|class|nullptr|true|false)'|unknown type name '(?:class|string|using|namespace|template)'|'(?:iostream|vector|string|map)' file not found)/,
    cev("Bu yazım C’de yok"),
    cev("Kullandığın ad C++’a aittir; C derleyicisi onu tanımaz."),
    cev(
      "Ekrana yazmak için printf, metin için char dizisi, boş adres için NULL kullanılır. true ve false için <stdbool.h> eklenir.",
    ),
    "int main(void) {\n    std::cout << 5;\n    return 0;\n}",
    '#include <stdio.h>\n\nint main(void) {\n    printf("%d\\n", 5);\n    return 0;\n}',
    "k01-ilk-program",
  ),
  d(
    "baslik-eksik",
    /^(?:call to undeclared (?:library )?function '|implicit declaration of function)/,
    cev("Bu fonksiyon tanınmıyor"),
    cev("Derleyici bu adda bir fonksiyon görmedi."),
    cev(
      "Kütüphane başlığı eklenmemiştir (printf için <stdio.h>, malloc için <stdlib.h>, strlen için <string.h>), ad yanlış yazılmıştır ya da fonksiyon daha aşağıda tanımlanmıştır.",
    ),
    'int main(void) {\n    printf("Merhaba\\n");\n    return 0;\n}',
    '#include <stdio.h>\n\nint main(void) {\n    printf("Merhaba\\n");\n    return 0;\n}',
    "k01-ilk-program",
  ),
  d(
    "baslik-bulunamadi",
    /^'[^']+' file not found/,
    cev("Başlık dosyası bulunamadı"),
    cev("#include satırındaki dosya bulunamadı."),
    cev(
      "Ad yanlış yazılmış olabilir: stdio.h, stdlib.h, string.h. windows.h ve conio.h gibi başlıklar standart C’ye ait değildir ve laboratuvarda yoktur.",
    ),
    "#include <studio.h>\n\nint main(void) {\n    return 0;\n}",
    "#include <stdio.h>\n\nint main(void) {\n    return 0;\n}",
    "k01-ilk-program",
  ),
  d(
    "bitmeyen-ozyineleme",
    /^all paths through this function will call itself/,
    cev("Fonksiyon durmadan kendini çağırıyor"),
    cev("Fonksiyonun kendini çağırmadan bittiği bir yol yok."),
    cev(
      "Durma koşulu unutulmuştur ya da kendini çağırma, koşulun dışında kalmıştır. Program yığını doldurup hatayla durur.",
    ),
    "int say(int n) {\n    return say(n - 1);\n}\n\nint main(void) {\n    return say(3);\n}",
    "int say(int n) {\n    if (n == 0) return 0;\n    return say(n - 1);\n}\n\nint main(void) {\n    return say(3);\n}",
    "k04-ozyineleme",
    true,
  ),
  d(
    "bicim",
    /^format specifies type '/,
    cev("Biçim belirteci ile değer uyuşmuyor"),
    cev(
      "printf ya da scanf, metindeki belirtece bakarak değeri okur; tür farklıysa sonuç anlamsız olur.",
    ),
    cev(
      "int için %d, double için %f, metin için %s, tek karakter için %c yazılır.",
    ),
    '#include <stdio.h>\n\nint main(void) {\n    printf("%d\\n", 3.5);\n    return 0;\n}',
    '#include <stdio.h>\n\nint main(void) {\n    printf("%.1f\\n", 3.5);\n    return 0;\n}',
    "k01-bicim-belirtecleri",
    true,
  ),
  d(
    "bicim-eksik",
    /^more '%' conversions than data arguments/,
    cev("Belirteç sayısı değerden fazla"),
    cev("Metinde yer ayrılmış ama ona karşılık gelen değer verilmemiş."),
    cev("Virgülden sonra bir değer unutulmuştur ya da fazladan % vardır."),
    '#include <stdio.h>\n\nint main(void) {\n    printf("%d %d\\n", 5);\n    return 0;\n}',
    '#include <stdio.h>\n\nint main(void) {\n    printf("%d %d\\n", 5, 6);\n    return 0;\n}',
    "k01-bicim-belirtecleri",
    true,
  ),
  d(
    "dizi-atama",
    /^array type '.*' is not assignable/,
    cev("Diziye = ile metin atanmaz"),
    cev("Dizinin adı, atama ile değiştirilebilen bir değişken değildir."),
    cev("Metin strcpy ya da snprintf ile dizinin içine kopyalanır."),
    '#include <stdio.h>\n\nint main(void) {\n    char ad[10];\n    ad = "Ada";\n    puts(ad);\n    return 0;\n}',
    '#include <stdio.h>\n\nint main(void) {\n    char ad[10];\n    snprintf(ad, sizeof ad, "%s", "Ada");\n    puts(ad);\n    return 0;\n}',
    "k05-string-h",
  ),
  d(
    "isaretci-tamsayi",
    /^incompatible (?:integer to pointer|pointer to integer) conversion/,
    cev("Adres ile sayı karıştırılmış"),
    cev("Bir taraf adres, öteki taraf sayı bekliyor."),
    cev(
      "Adres almak için & , adresteki değere ulaşmak için * unutulmuş ya da fazladan yazılmıştır.",
    ),
    '#include <stdio.h>\n\nint main(void) {\n    int n = 5;\n    int *p = n;\n    printf("%d\\n", *p);\n    return 0;\n}',
    '#include <stdio.h>\n\nint main(void) {\n    int n = 5;\n    int *p = &n;\n    printf("%d\\n", *p);\n    return 0;\n}',
    "k06-adres-ve-isaretci",
  ),
  d(
    "isaretci-turu",
    /^incompatible pointer types/,
    cev("Adresin türü uymuyor"),
    cev("Adres başka türde bir değeri gösteriyor."),
    cev("İşaretçinin türü ile gösterdiği değişkenin türü aynı olmalıdır."),
    '#include <stdio.h>\n\nint main(void) {\n    double d = 2.5;\n    int *p = &d;\n    printf("%d\\n", *p);\n    return 0;\n}',
    '#include <stdio.h>\n\nint main(void) {\n    double d = 2.5;\n    double *p = &d;\n    printf("%.1f\\n", *p);\n    return 0;\n}',
    "k06-adres-ve-isaretci",
  ),
  d(
    "struct-adi",
    /^must use 'struct' tag to refer to type/,
    cev("struct sözcüğü eksik"),
    cev("C’de tür adı yalnız başına yazılmaz; önüne struct konur."),
    cev(
      "Tanım typedef ile yapılmadıysa değişken bildirirken struct yazmak gerekir.",
    ),
    '#include <stdio.h>\n\nstruct Nokta { int x; };\n\nint main(void) {\n    Nokta n = {3};\n    printf("%d\\n", n.x);\n    return 0;\n}',
    '#include <stdio.h>\n\nstruct Nokta { int x; };\n\nint main(void) {\n    struct Nokta n = {3};\n    printf("%d\\n", n.x);\n    return 0;\n}',
    "k07-struct",
  ),
  d(
    "ok-nokta",
    /^member reference (?:type|base type) '/,
    cev("Nokta ile ok karışmış"),
    cev("struct’ın kendisinde . , adresinde -> kullanılır."),
    cev("Değişkenin işaretçi olup olmadığına bak ve uygun işareti seç."),
    '#include <stdio.h>\n\nstruct Nokta { int x; };\n\nint main(void) {\n    struct Nokta n = {3};\n    struct Nokta *p = &n;\n    printf("%d\\n", p.x);\n    return 0;\n}',
    '#include <stdio.h>\n\nstruct Nokta { int x; };\n\nint main(void) {\n    struct Nokta n = {3};\n    struct Nokta *p = &n;\n    printf("%d\\n", p->x);\n    return 0;\n}',
    "k07-struct",
  ),
  d(
    "const-degisiyor",
    /^cannot assign to variable '.*' with const-qualified type|^read-only variable is not assignable/,
    cev("const değer değiştirilemez"),
    cev("const ile bildirilen değişkene sonradan değer verilemez."),
    cev(
      "Değişmesi gerekiyorsa const silinir; gerekmiyorsa atama satırı yanlıştır.",
    ),
    "int main(void) {\n    const int n = 3;\n    n = 4;\n    return n;\n}",
    "int main(void) {\n    int n = 3;\n    n = 4;\n    return n;\n}",
    "k02-degiskenler",
  ),
  d(
    "case-tekrar",
    /^duplicate case value/,
    cev("Aynı case iki kez yazılmış"),
    cev("Bir switch içinde her değer yalnız bir kez geçebilir."),
    cev("Kopyalanan case satırındaki sayı değiştirilmemiştir."),
    "int main(void) {\n    int n = 1;\n    switch (n) {\n    case 1: return 0;\n    case 1: return 2;\n    }\n    return 1;\n}",
    "int main(void) {\n    int n = 1;\n    switch (n) {\n    case 1: return 0;\n    case 2: return 2;\n    }\n    return 1;\n}",
    "k03-switch",
  ),
  d(
    "bildirilmemis",
    /^use of undeclared identifier '/,
    cev("Bu ad tanımlanmamış"),
    cev("Derleyici bu adı daha önce görmedi."),
    cev(
      "Ad yanlış yazılmıştır, değişken bildirilmemiştir ya da başka bir süslü parantezin içinde kalmıştır.",
    ),
    "int main(void) {\n    toplam = 5;\n    return 0;\n}",
    "int main(void) {\n    int toplam = 5;\n    return toplam - 5;\n}",
    "k02-degiskenler",
  ),
];

/** Önce C maddeleri; sonra C++ rehberinin C'de de geçerli, C++ yazımı içermeyen maddeleri. */
export function cHatasi(ileti: string): HataMaddesi | undefined {
  const c = C_HATALARI.find((m) => m.kalip.test(ileti));
  if (c) return c;
  const g = hataMaddesi(ileti);
  if (!g) return undefined;
  const cppMi = /std::|cout|cin\b|vector|nullptr|class\b|C\+\+/;
  if (cppMi.test(`${g.ad} ${g.anlam} ${g.neden}`)) return undefined;
  // Örnekleri C++ olan maddenin yalnız açıklaması gösterilir.
  return { ...g, yanlis: "", dogru: "", ders: "c.k01-hata-okuma" };
}
