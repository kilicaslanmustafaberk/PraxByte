/**
 * Bellek görevleri (0.9.9, 0128). Öğrenci önce sonucu tahmin eder, sonra programı adım adım izler, sonunda değiştirir.
 * Görev, kodun ilk satırındaki "Bellek görevi N" yorumundan tanınır; böylece kaydedilen kopyada da kartı görünür.
 * Kodlar ve `beklenen`, tools/egitim/c-izle-dogrula.mjs --gorev ile gerçek derleyicide yalın ve izlenerek çalıştırılır.
 */
import { cev } from "../dil/index.ts";

export interface BellekGorevi {
  no: number;
  dil: "c" | "cpp";
  ad: string;
  soru: string;
  secenekler: string[];
  /** Doğru seçeneğin sırası. */
  dogru: number;
  neden: string;
  /** İzlerken nereye bakılacağı. */
  bak: string;
  /** Son adım: öğrencinin değiştireceği yer. */
  dene: string;
  ders: string;
  kod: string;
  beklenen: string;
}
type Ham = Omit<BellekGorevi, "no" | "dil">;
const c: Ham[] = [
  {
    ad: cev("İki değişkenin değerini değiştirme"),
    soru: cev("Program ne yazar?"),
    secenekler: ["a=7 b=3", "a=3 b=7", "a=7 b=7"],
    dogru: 0,
    neden: cev(
      "gecici, a’nın ilk değerini saklar. a’ya b’nin değeri yazıldıktan sonra eski değer yalnız gecici içindedir; b onu oradan alır.",
    ),
    bak: cev(
      "Her atamadan sonra yalnız bir hücre değişir. gecici olmasa a’nın eski değeri nerede kalırdı?",
    ),
    dene: cev(
      "gecici satırını sil ve doğrudan a = b; b = a; yaz. İki hücrenin neden aynı olduğunu izle.",
    ),
    ders: "c.k02-degiskenler",
    beklenen: "a=7 b=3",
    kod: `#include <stdio.h>

int main(void) {
    int a = 3;
    int b = 7;
    int gecici = a;
    a = b;
    b = gecici;
    printf("a=%d b=%d\\n", a, b);
    return 0;
}`,
  },
  {
    ad: cev("Fonksiyona değer gönderme"),
    soru: cev("artir çağrıldıktan sonra main içindeki sayi kaçtır?"),
    secenekler: ["5", "6", cev("Bilinemez")],
    dogru: 0,
    neden: cev(
      "Fonksiyona sayının kendisi değil, değerinin kopyası gider. artir kendi çerçevesindeki x’i değiştirir; main’deki sayi başka bir hücredir.",
    ),
    bak: cev(
      "artir çağrılınca stack’te ikinci bir çerçeve açılır. x ile sayi’nin adreslerini karşılaştır: farklıdır.",
    ),
    dene: cev(
      "artir’a x’i döndürt ve main içinde sayi = artir(sayi); yaz. Bu kez hangi satır sayi’yi değiştirir?",
    ),
    ders: "c.k04-fonksiyonlar",
    beklenen: "sayi=5",
    kod: `#include <stdio.h>

void artir(int x) {
    x = x + 1;
}

int main(void) {
    int sayi = 5;
    artir(sayi);
    printf("sayi=%d\\n", sayi);
    return 0;
}`,
  },
  {
    ad: cev("Fonksiyona adres gönderme"),
    soru: cev("Bu kez main içindeki sayi kaç olur?"),
    secenekler: ["5", "6", cev("Program derlenmez")],
    dogru: 1,
    neden: cev(
      "&sayi, sayi’nin adresidir. p bu adresi tutar; *p yazmak doğrudan main’deki sayi’nin hücresine yazmaktır.",
    ),
    bak: cev(
      "artir çerçevesindeki p’den main’deki sayi’ye giden oku izle. Değişen hücre artir’ın değil, main’in çerçevesindedir.",
    ),
    dene: cev(
      "*p = *p + 1; yerine p = p + 1; yaz. Bu kez ok yer değiştirir ama sayi değişmez.",
    ),
    ders: "c.k06-isaretci-parametre",
    beklenen: "sayi=6",
    kod: `#include <stdio.h>

void artir(int *p) {
    *p = *p + 1;
}

int main(void) {
    int sayi = 5;
    artir(&sayi);
    printf("sayi=%d\\n", sayi);
    return 0;
}`,
  },
  {
    ad: cev("İşaretçiyle değişkeni değiştirme"),
    soru: cev("Program ne yazar?"),
    secenekler: ["10 20", "99 20", "10 99"],
    dogru: 2,
    neden: cev(
      "*p = 99; satırı çalışırken p artık b’yi gösterir. p = &b; yalnız okun ucunu taşır, a’ya dokunmaz.",
    ),
    bak: cev(
      "p = &b; satırında hangi hücre değişiyor? *p = 99; satırında hangisi?",
    ),
    dene: cev("İki satırın yerini değiştir: önce *p = 99; sonra p = &b;"),
    ders: "c.k06-adres-ve-isaretci",
    beklenen: "10 99",
    kod: `#include <stdio.h>

int main(void) {
    int a = 10;
    int b = 20;
    int *p = &a;
    p = &b;
    *p = 99;
    printf("%d %d\\n", a, b);
    return 0;
}`,
  },
  {
    ad: cev("Dizi elemanları neden yan yana?"),
    soru: cev("int 4 baytsa, notlar[2] dizinin başından kaç bayt sonradır?"),
    secenekler: ["2", "4", "8"],
    dogru: 2,
    neden: cev(
      "Dizi elemanları arada boşluk olmadan art arda durur. 2 numaralı elemandan önce iki int vardır: 2 × 4 = 8 bayt.",
    ),
    bak: cev(
      "notlar’ın hücrelerine sırayla tıkla: adresler 4’er 4’er artar. p++ işleminden sonra p’nin adresi de 4 artar.",
    ),
    dene: cev("int yerine double yaz. Adresler artık kaçar kaçar artıyor?"),
    ders: "c.k05-diziler",
    beklenen: "fark=8 deger=70",
    kod: `#include <stdio.h>

int main(void) {
    int notlar[4] = {50, 60, 70, 80};
    int *p = notlar;
    p++;
    p++;
    long fark = (long)((char *)p - (char *)notlar);
    printf("fark=%ld deger=%d\\n", fark, *p);
    return 0;
}`,
  },
  {
    ad: cev("İki boyutlu dizi bellekte"),
    soru: cev("Bellekte tablo[0][2]’den hemen sonra hangi eleman gelir?"),
    secenekler: ["tablo[0][3]", "tablo[1][0]", "tablo[1][2]"],
    dogru: 1,
    neden: cev(
      "C iki boyutlu diziyi satır satır saklar. İlk satırın son elemanından sonra ikinci satırın ilk elemanı gelir; tablo[0][3] diye bir eleman yoktur.",
    ),
    bak: cev(
      "İç döngü dolarken hücrelerin sırasına bak: soldan sağa, sonra bir sonraki satır.",
    ),
    dene: cev(
      "İki döngünün yerini değiştir. Sonuç aynı kalır, ama hücreler başka sırayla dolar.",
    ),
    ders: "c.k06-isaretci-ve-dizi",
    beklenen: "son=5",
    kod: `#include <stdio.h>

int main(void) {
    int tablo[2][3] = {0};
    int n = 0;
    for (int s = 0; s < 2; s++) {
        for (int k = 0; k < 3; k++) {
            tablo[s][k] = n;
            n++;
        }
    }
    printf("son=%d\\n", tablo[1][2]);
    return 0;
}`,
  },
  {
    ad: cev("Struct alanlarını inceleme"),
    soru: cev(
      "char 1, int 4, char 1 bayttır. Bu üç alanı taşıyan struct kaç bayttır?",
    ),
    secenekler: ["6", "8", "12"],
    dogru: 2,
    neden: cev(
      "Bu derleyicide int’in adresi 4’ün katı olmalıdır. Derleyici ilk char’dan sonra 3, sondakinden sonra 3 boş bayt bırakır: 1 + 3 + 4 + 1 + 3 = 12.",
    ),
    bak: cev(
      "Alanlara sırayla tıkla ve adresleri çıkar: aralarındaki fark, alanın boyundan büyüktür.",
    ),
    dene: cev(
      "İki char alanını yan yana yaz. Boy 8’e düşer; nedenini adreslerden göster.",
    ),
    ders: "c.k07-struct",
    beklenen: "boy=12",
    kod: `#include <stdio.h>

struct Kayit {
    char sinif;
    int numara;
    char sube;
};

int main(void) {
    struct Kayit k;
    k.sinif = '9';
    k.numara = 1453;
    k.sube = 'B';
    printf("boy=%d\\n", (int)sizeof k);
    return 0;
}`,
  },
  {
    ad: cev("Fonksiyon çağrı zinciri"),
    soru: cev("kare çalışırken stack’te kaç fonksiyon çerçevesi vardır?"),
    secenekler: ["1", "2", "3"],
    dogru: 2,
    neden: cev(
      "main, kareToplam’ı; kareToplam da kare’yi çağırmıştır. Hiçbiri bitmediği için üçünün de yerel değişkenleri bellekte durur.",
    ),
    bak: cev(
      "Çerçevelerin açılma ve kapanma sırasını izle: son açılan ilk kapanır.",
    ),
    dene: cev(
      "kareToplam’a yerel bir değişken ekle. Fonksiyon bitince onun da kaybolduğunu gör.",
    ),
    ders: "c.k04-fonksiyonlar",
    beklenen: "sonuc=25",
    kod: `#include <stdio.h>

int kare(int x) {
    int sonuc = x * x;
    return sonuc;
}

int kareToplam(int a, int b) {
    int ilk = kare(a);
    int ikinci = kare(b);
    return ilk + ikinci;
}

int main(void) {
    int s = kareToplam(3, 4);
    printf("sonuc=%d\\n", s);
    return 0;
}`,
  },
  {
    ad: cev("Özyineleme ve stack"),
    soru: cev("faktoriyel(4) için faktoriyel en çok kaç kez iç içe açılır?"),
    secenekler: ["1", "4", "24"],
    dogru: 1,
    neden: cev(
      "n = 4, 3, 2 ve 1 için birer çerçeve açılır. n 1 olunca yeni çağrı yapılmaz ve çerçeveler sondan başa kapanır.",
    ),
    bak: cev(
      "Her çerçevenin kendi n’si vardır. Aynı adı taşısalar da adresleri farklıdır.",
    ),
    dene: cev(
      "if satırını sil ve yalnız çalıştır. Çerçeveler kapanmadığı için stack dolar.",
    ),
    ders: "c.k04-ozyineleme",
    beklenen: "24",
    kod: `#include <stdio.h>

int faktoriyel(int n) {
    if (n <= 1) return 1;
    return n * faktoriyel(n - 1);
}

int main(void) {
    int s = faktoriyel(4);
    printf("%d\\n", s);
    return 0;
}`,
  },
  {
    ad: cev("Dinamik bellek ayırma"),
    soru: cev("dizi_yap bittiğinde malloc ile ayrılan dizi de kaybolur mu?"),
    secenekler: [
      cev("Evet, fonksiyonla birlikte"),
      cev("Hayır, free edilene kadar durur"),
      cev("Yalnız son elemanı kalır"),
    ],
    dogru: 1,
    neden: cev(
      "Fonksiyon bitince yalnız stack çerçevesi gider. Heap’teki yer programa aittir; onu bırakmak programcının işidir.",
    ),
    bak: cev(
      "dizi_yap kapanınca p kaybolur, heap kutusu durur. Adresi artık main’deki d tutar.",
    ),
    dene: cev(
      "malloc yerine int yerel[3]; kullanıp adresini döndürmeyi dene. Derleyici uyarır: o yer fonksiyonla birlikte gider.",
    ),
    ders: "c.k08-malloc-ve-free",
    beklenen: "20",
    kod: `#include <stdio.h>
#include <stdlib.h>

int *dizi_yap(int adet) {
    int *p = malloc(adet * sizeof *p);
    if (p == NULL) return NULL;
    for (int i = 0; i < adet; i++) p[i] = (i + 1) * 10;
    return p;
}

int main(void) {
    int *d = dizi_yap(3);
    if (d == NULL) return 1;
    printf("%d\\n", d[1]);
    free(d);
    return 0;
}`,
  },
  {
    ad: cev("Belleği serbest bırakma"),
    soru: cev("free(p) satırından sonra p’nin içinde ne vardır?"),
    secenekler: ["NULL", cev("Eski adres"), "0"],
    dogru: 1,
    neden: cev(
      "free yalnız heap’teki yeri geri verir; p’nin kendisine dokunmaz. Eski adresi tutan p artık kullanılamaz, bu yüzden NULL yapılır.",
    ),
    bak: cev(
      "free satırından sonra kutu kesik çizgili olur, ama ok hâlâ oradadır. p = NULL; satırı oku kaldırır.",
    ),
    dene: cev(
      "İkinci bir free(p); ekle. p NULL iken zararsızdır; p = NULL; satırını silersen izleyici hatayı gösterir.",
    ),
    ders: "c.k08-malloc-ve-free",
    beklenen: "bitti",
    kod: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *p = malloc(sizeof *p);
    if (p == NULL) return 1;
    *p = 42;
    free(p);
    p = NULL;
    printf("bitti\\n");
    return 0;
}`,
  },
];
const cpp: Ham[] = [
  {
    ad: cev("C++ referansı"),
    soru: cev("Program ne yazar?"),
    secenekler: ["10 25", "25 25", "10 10"],
    dogru: 1,
    neden: cev(
      "takma, puan’ın ikinci adıdır; yeni bir değişken değildir. takma’ya yazmak puan’a yazmaktır.",
    ),
    bak: cev(
      "takma’nın kendi değeri yerine puan’a giden bir ok görürsün. takma = 25; satırında değişen hücre puan’dır.",
    ),
    dene: cev(
      "int& yerine int yaz. takma artık ayrı bir hücredir; hangi satırdan sonra ayrıldıklarını izle.",
    ),
    ders: "cpp.c09-referanslar",
    beklenen: "25 25",
    kod: `#include <iostream>

int main() {
    int puan = 10;
    int& takma = puan;
    takma = 25;
    std::cout << puan << ' ' << takma << '\\n';
    return 0;
}`,
  },
  {
    ad: cev("vector büyürken bellek"),
    soru: cev("vector’e eleman eklenirken heap’teki yeri değişebilir mi?"),
    secenekler: [
      cev("Hayır, yeri hep aynıdır"),
      cev("Evet, yer yetmeyince taşınır"),
      cev("vector heap kullanmaz"),
    ],
    dogru: 1,
    neden: cev(
      "Ayrılan yer dolunca vector daha büyük bir yer ayırır, elemanları taşır ve eskisini bırakır. Bu yüzden elemanların eski adresleri ve işaretçileri geçersiz olabilir.",
    ),
    bak: cev(
      "Her push_back’ten sonra elemanların adresine bak. Adres değiştiyse vector taşınmıştır.",
    ),
    dene: cev("Döngüden önce v.reserve(4); ekle. Adres yine değişiyor mu?"),
    ders: "cpp.c16-vector",
    beklenen: "4 eleman",
    kod: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    for (int i = 1; i <= 4; i++) {
        v.push_back(i * 10);
    }
    std::cout << v.size() << " eleman\\n";
    return 0;
}`,
  },
];
export const BELLEK_GOREVLERI: BellekGorevi[] = [
  ...c.map((g) => ({ ...g, dil: "c" as const })),
  ...cpp.map((g) => ({ ...g, dil: "cpp" as const })),
].map((g, i) => ({
  ...g,
  no: i + 1,
  kod: `// ${cev("Bellek görevi {0}", i + 1)}: ${g.ad}\n${g.kod}\n`,
}));

/** Kodun ilk satırındaki işaretten görevi bulur; işaret iki dilde de tanınır. */
export function koddakiGorev(kod: string): BellekGorevi | null {
  const n = /^\/\/ (?:Bellek görevi|Memory task) (\d+):/.exec(kod)?.[1];
  return BELLEK_GOREVLERI.find((g) => g.no === Number(n)) ?? null;
}
