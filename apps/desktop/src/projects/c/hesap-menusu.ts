/** Bitirme projesi C 1 · Menülü hesap makinesi · Kolay (0.9.8). */
import { basvuru, cert, r } from "../../lessons/c/ortak.ts";
import { dersler, durum, metin, ornekTablosu, satirlar } from "../kosu/kur.ts";
import type { ProjectContent } from "../types.ts";

const senaryolar = [
  durum(
    "dort-islem",
    "Dört işlem",
    "normal",
    false,
    ["1 5 3", "2 5 8", "3 4 2.5", "4 7 2", "0"],
    [
      "Sonuç: 8.00",
      "Sonuç: -3.00",
      "Sonuç: 10.00",
      "Sonuç: 3.50",
      "Yapılan işlem: 4",
    ],
    ["g1", "g4"],
    [
      "fgets ile satırı al, sscanf ile seçimi ve sayıları ayır.",
      "Sonuç için %.2f kullan.",
    ],
  ),
  durum(
    "hatali-girisler",
    "Hatalı girişler",
    "geçersiz",
    false,
    ["4 8 0", "9 1 2", "1 beş 2", "1 5", "1 2 2", "0"],
    [
      "Sıfıra bölünemez.",
      "Geçersiz seçim: 9",
      "Eksik ya da hatalı sayı.",
      "Eksik ya da hatalı sayı.",
      "Sonuç: 4.00",
      "Yapılan işlem: 1",
    ],
    ["g2", "g3"],
    ["sscanf kaç değer okuyabildiğini döndürür. Bu sayıyı denetle."],
  ),
  durum(
    "kalan",
    "Kalan işlemi",
    "sınır",
    false,
    ["5 17 5", "5 -7 3", "5 4 0", "5 7.5 2", "0"],
    [
      "Sonuç: 2.00",
      "Sonuç: -1.00",
      "Sıfıra bölünemez.",
      "Kalan için tam sayı gerekir.",
      "Yapılan işlem: 2",
    ],
    ["g2", "g5"],
    [
      "% yalnız tam sayılarla çalışır. x == (long long)x, x’in tam sayı olup olmadığını söyler.",
    ],
  ),
  durum(
    "girdi-sonu",
    "0 yazılmadan girdi biter",
    "eksik",
    true,
    ["1 1 1", "", "abc"],
    ["Sonuç: 2.00", "Geçersiz seçim.", "Yapılan işlem: 1"],
    ["g3", "g4"],
    ["fgets girdi bitince NULL döndürür. Boş satırı sessizce geç."],
  ),
  durum(
    "kucuk-ve-buyuk",
    "Ondalıklı ve büyük sayılar",
    "sınır",
    true,
    ["3 100000 100000", "2 0.1 0.3", "4 -9 2", "0"],
    [
      "Sonuç: 10000000000.00",
      "Sonuç: -0.20",
      "Sonuç: -4.50",
      "Yapılan işlem: 3",
    ],
    ["g1"],
    ["Çarpımı int değişkende tutarsan taşar; double kullan."],
  ),
];

export const PROJECT: ProjectContent = {
  id: "c.proje.hesap-menusu",
  version: 1,
  language: "c",
  duration: "60–90 dakika",
  scenario:
    "Bir atölyede eski bir bilgisayar yalnız komut satırıyla açılıyor. Ustalar basit hesaplar için küçük bir program istiyor. Numarayla işlem seçecekler; yanlış tuşa basınca program kapanmamalı, neyin yanlış olduğunu söylemeli.",
  problem: [
    "Her satırda bir seçim ve iki sayı var: 1 topla, 2 çıkar, 3 çarp, 4 böl, 5 kalan. 0 programı bitirir.",
    "Sonucu iki ondalıkla yaz. Yapılamayan işlemi nedeniyle bildir ve sıradaki satırla sür.",
    "Biterken başarıyla yapılan işlem sayısını yaz.",
  ],
  goals: [
    "Satırı güvenle okuyup parçalamak",
    "switch ile seçim yapmak",
    "Sıfıra bölmeyi ve hatalı girişi önlemek",
  ],
  io: {
    inputs: ["Her satır: seçim sayı1 sayı2", "Son satır: 0"],
    outputs: ["Sonuç: … ya da bir uyarı satırı", "Sonda Yapılan işlem: N"],
  },
  layoutTitle: "Uyarılar",
  layout: {
    head: ["Durum", "Yazılacak satır"],
    rows: [
      ["4 ya da 5 seçildi, ikinci sayı 0", "Sıfıra bölünemez."],
      ["5 seçildi, sayılardan biri ondalıklı", "Kalan için tam sayı gerekir."],
      ["Seçim 0–5 dışında bir sayı", "Geçersiz seçim: 9"],
      ["Satır sayıyla başlamıyor", "Geçersiz seçim."],
      ["Sayılardan biri yok ya da okunamıyor", "Eksik ya da hatalı sayı."],
    ],
  },
  allowed: [
    "Menüyü ekrana yazma; çıktıda yalnız sonuç ve uyarı satırları olmalı.",
    "Boş satır sessizce geçilir.",
  ],
  finish:
    "0 okunduğunda ya da girdi bittiğinde işlem sayısı yazılır ve program 0 ile biter.",
  starter: satirlar(r`
#include <stdio.h>

int main(void) {
    char satir[100];
    int islem = 0;

    while (fgets(satir, sizeof satir, stdin) != NULL) {
        int secim;
        double a, b;
        int okunan = sscanf(satir, "%d %lf %lf", &secim, &a, &b);
        if (okunan >= 1 && secim == 0) break;
        // 1. okunan değerini denetle: seçim var mı, iki sayı var mı?
        // 2. switch ile işlemi yap ve sonucu yaz.
        // 3. Başarılı işlemi say.
    }
    printf("Yapılan işlem: %d\n", islem);
    return 0;
}
`),
  requirements: [
    {
      id: "g1",
      text: "Toplama, çıkarma, çarpma ve bölme iki ondalıkla doğru yazılır.",
    },
    { id: "g2", text: "Sıfıra bölme hiç yapılmaz; uyarı yazılır." },
    {
      id: "g3",
      text: "Eksik, harfli ya da tanınmayan satırlar programı durdurmaz ve işlem sayılmaz.",
    },
    {
      id: "g4",
      text: "Program 0 ile de girdi sonuyla da düzgün biter ve işlem sayısını yazar.",
    },
    { id: "g5", text: "Kalan işlemi yalnız tam sayılarla yapılır." },
  ],
  milestones: [
    {
      title: "1. Toplama",
      text: "Bir satırı oku, toplamayı yap.",
      requirements: ["g4"],
    },
    {
      title: "2. Bütün işlemler",
      text: "switch ile öteki seçimleri ekle.",
      requirements: ["g1", "g5"],
    },
    {
      title: "3. Denetim",
      text: "Hatalı satırları ve sıfıra bölmeyi yakala.",
      requirements: ["g2", "g3"],
    },
  ],
  examples: senaryolar.filter((s) => !s.gizli).map(ornekTablosu),
  related: dersler(
    ["c.k02-scanf", "Klavyeden okuma"],
    ["c.k03-switch", "switch"],
    ["c.k03-while", "while ve do while"],
    ["c.k04-fonksiyonlar", "Fonksiyon yazmak"],
    ["c.k05-satir-okuma", "Satır okuma"],
  ),
  mistakes: [
    {
      wrong: r`scanf("%d", &secim) ile döngü kurmak`,
      why: "Kullanıcı harf yazınca scanf onu okuyamaz ve tamponda bırakır; döngü aynı harfte sonsuza dek döner. Satırı fgets ile al.",
    },
    {
      wrong: "case 1: printf(…); case 2: …",
      why: "break yoksa program bir sonraki case’e geçer ve iki işlem birden yapar.",
    },
    {
      wrong: r`printf("%d", a / b)`,
      why: "a ile b double iken %d yanlış değer yazar. Biçim belirteci türle aynı olmalı: %.2f.",
    },
    {
      wrong: "int sonuc = a * b;",
      why: "100000 × 100000 int’e sığmaz. Sonucu double tut.",
    },
  ],
  help: {
    hint: "Önce yalnız toplama yapan ve 0 ile biten programı çalıştır. Öteki case’ler onun kopyası olacak.",
    concept: [
      "sscanf metinden okur ve kaç değer okuyabildiğini döndürür: 3 ise seçim ile iki sayı tamam, 1 ise yalnız seçim var.",
      "Girdi bitince fgets NULL döndürür; döngü bu yüzden kendiliğinden biter.",
    ],
    lessonsNote:
      "Okuma için satır okuma dersine, seçim için switch dersine bak.",
    algorithm: [
      "Satırı fgets ile oku; okunamazsa döngüden çık.",
      "Boş satırı geç.",
      "sscanf ile seçimi ve iki sayıyı al.",
      "Seçim yoksa, 0 ise, aralık dışındaysa ya da sayılar eksikse sırayla ele al.",
      "4 ve 5 için ikinci sayının sıfır olup olmadığına bak.",
      "Sonucu yaz, sayacı artır.",
    ],
    pseudocode: [
      "satır okundukça:",
      "  boşsa geç",
      "  okunan = sscanf(seçim, a, b)",
      "  okunan < 1: Geçersiz seçim.",
      "  seçim 0: çık",
      "  seçim 1–5 dışında: Geçersiz seçim: N",
      "  okunan < 3: Eksik ya da hatalı sayı.",
      "  (4 ya da 5) ve b == 0: Sıfıra bölünemez.",
      "  5 ve a ya da b ondalıklı: Kalan için tam sayı gerekir.",
      "  hesapla, yaz, say",
    ],
    solution: satirlar(r`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

static bool tam_mi(double x) {
    return x == (double)(long long)x;
}

/* İşlemi yapar. Yapılamazsa nedenini yazar ve false döndürür. */
static bool hesapla(int secim, double a, double b, double *sonuc) {
    if ((secim == 4 || secim == 5) && b == 0) {
        printf("Sıfıra bölünemez.\n");
        return false;
    }
    switch (secim) {
    case 1: *sonuc = a + b; return true;
    case 2: *sonuc = a - b; return true;
    case 3: *sonuc = a * b; return true;
    case 4: *sonuc = a / b; return true;
    case 5:
        if (!tam_mi(a) || !tam_mi(b)) {
            printf("Kalan için tam sayı gerekir.\n");
            return false;
        }
        *sonuc = (double)((long long)a % (long long)b);
        return true;
    default:
        printf("Geçersiz seçim: %d\n", secim);
        return false;
    }
}

int main(void) {
    char satir[100];
    int islem = 0;

    while (fgets(satir, sizeof satir, stdin) != NULL) {
        int secim;
        double a = 0, b = 0, sonuc;
        satir[strcspn(satir, "\n")] = '\0';
        if (satir[0] == '\0') continue;

        int okunan = sscanf(satir, "%d %lf %lf", &secim, &a, &b);
        if (okunan < 1) {
            printf("Geçersiz seçim.\n");
            continue;
        }
        if (secim == 0) break;
        if (secim >= 1 && secim <= 5 && okunan < 3) {
            printf("Eksik ya da hatalı sayı.\n");
            continue;
        }
        if (hesapla(secim, a, b, &sonuc)) {
            printf("Sonuç: %.2f\n", sonuc);
            islem++;
        }
    }
    printf("Yapılan işlem: %d\n", islem);
    return 0;
}
`),
    explained: [
      {
        line: 6,
        text: "Sayı tam sayıya çevrilip geri çevrilir. Kesir varsa değer değişir ve eşitlik bozulur.",
      },
      {
        line: 10,
        text: "Sonuç adresle geri verilir; dönen bool işin yapılıp yapılmadığını söyler.",
      },
      { line: 11, text: "Bölme ve kalan için ortak denetim, bölmeden önce." },
      {
        line: 25,
        text: "% yalnız tam sayılarla çalışır. -7 % 3, C’de -1’dir: kalan ilk sayının işaretini taşır.",
      },
      {
        line: 40,
        text: "strcspn satır sonunun yerini bulur; orası metnin sonu yapılır.",
      },
      {
        line: 43,
        text: "Dönen sayı kaç değerin okunabildiğidir. “beş” okunamaz, sayım 1’de kalır.",
      },
      {
        line: 49,
        text: "Tanınmayan seçimde sayı eksikliği söylenmez; asıl sorun seçimdir.",
      },
    ],
  },
  sources: [
    basvuru("io/fscanf", "sscanf"),
    basvuru("io/fgets", "fgets"),
    basvuru("language/switch", "switch"),
    cert("INT33-C", "Sıfıra bölmeyi önle"),
  ],
  evaluation: metin(senaryolar),
};
