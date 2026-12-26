/**
 * C laboratuvarının hazır programları (0.9.7). Hepsi tools/egitim/c-dogrula.mjs ile gerçek C derleyicisinde
 * derlenip çalıştırılır; `beklenen`, çıktının içinde bulunması gereken satırdır.
 */
import { cev } from "../dil/index.ts";

export interface CLabOrnegi {
  ad: string;
  kod: string;
  girdi: string;
  beklenen: string;
}
const o = (
  ad: string,
  beklenen: string,
  kod: string,
  girdi = "",
): CLabOrnegi => ({ ad, kod: `${kod.trim()}\n`, girdi, beklenen });

export const C_ORNEKLERI: CLabOrnegi[] = [
  o(
    cev("Not ortalaması"),
    "Ortalama: 76.7",
    `
#include <stdio.h>

double ortalama(const int notlar[], int adet) {
    int toplam = 0;
    for (int i = 0; i < adet; i++) {
        toplam += notlar[i];
    }
    return (double)toplam / adet;
}

int main(void) {
    int notlar[] = {85, 90, 55};
    int adet = sizeof notlar / sizeof notlar[0];

    double ort = ortalama(notlar, adet);
    printf("Ortalama: %.1f\\n", ort);
    printf("%s\\n", ort >= 60 ? "Geçti" : "Kaldı");
    return 0;
}
`,
  ),
  o(
    cev("Klavyeden sayı okuma"),
    "7 x 6 = 42",
    `
#include <stdio.h>

int main(void) {
    int a, b;

    printf("Birinci sayı: ");
    if (scanf("%d", &a) != 1) {
        printf("Sayı bekliyordum.\\n");
        return 1;
    }
    printf("İkinci sayı: ");
    if (scanf("%d", &b) != 1) {
        printf("Sayı bekliyordum.\\n");
        return 1;
    }
    printf("%d x %d = %d\\n", a, b, a * b);
    return 0;
}
`,
    "7\n6",
  ),
  o(
    cev("Adres ve işaretçi"),
    "Değiş tokuştan sonra: 9 4",
    `
#include <stdio.h>

/* Fonksiyon değerlerin kendisini değil, adreslerini alır. */
void degistir(int *a, int *b) {
    int gecici = *a;
    *a = *b;
    *b = gecici;
}

int main(void) {
    int x = 4, y = 9;
    printf("Önce: %d %d\\n", x, y);
    degistir(&x, &y);
    printf("Değiş tokuştan sonra: %d %d\\n", x, y);
    return 0;
}
`,
  ),
  o(
    cev("Metin işlemleri"),
    "4 sesli harf",
    `
#include <ctype.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    char metin[] = "Program dili C";
    int sesli = 0;

    for (size_t i = 0; metin[i] != '\\0'; i++) {
        char h = (char)tolower((unsigned char)metin[i]);
        if (strchr("aeiou", h) != NULL) {
            sesli++;
        }
    }
    printf("%zu karakter, %d sesli harf\\n", strlen(metin), sesli);
    return 0;
}
`,
  ),
  o(
    cev("Stok takibi (struct)"),
    "Toplam değer: 740.00 TL",
    `
#include <stdio.h>

struct Urun {
    char ad[20];
    int adet;
    double fiyat;
};

int main(void) {
    struct Urun stok[] = {
        {"defter", 12, 45.0},
        {"kalem", 8, 25.0},
        {"silgi", 0, 10.0},
    };
    int n = sizeof stok / sizeof stok[0];
    double toplam = 0;

    for (int i = 0; i < n; i++) {
        const struct Urun *u = &stok[i];
        printf("%-10s%4d adet%8.2f TL%s\\n", u->ad, u->adet, u->fiyat,
               u->adet == 0 ? "  (bitti)" : "");
        toplam += u->adet * u->fiyat;
    }
    printf("Toplam değer: %.2f TL\\n", toplam);
    return 0;
}
`,
  ),
  o(
    cev("Büyüyen dizi (malloc)"),
    "5 sayı, toplam 50",
    `
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *sayilar = NULL;
    size_t adet = 0, sigan = 0;
    int x;

    /* scanf 1 döndürdükçe sayı gelmiştir; girdi bitince döngü durur. */
    while (scanf("%d", &x) == 1) {
        if (adet == sigan) {
            sigan = sigan ? sigan * 2 : 2;
            int *yeni = realloc(sayilar, sigan * sizeof *yeni);
            if (yeni == NULL) {
                free(sayilar);
                return 1;
            }
            sayilar = yeni;
        }
        sayilar[adet++] = x;
    }

    long toplam = 0;
    for (size_t i = 0; i < adet; i++) {
        toplam += sayilar[i];
    }
    printf("%zu sayı, toplam %ld\\n", adet, toplam);
    free(sayilar);
    return 0;
}
`,
    "4 8 15 16 7 son",
  ),
  o(
    cev("Bağlı liste"),
    "30 -> 20 -> 10 -> son",
    `
#include <stdio.h>
#include <stdlib.h>

struct Dugum {
    int deger;
    struct Dugum *sonraki;
};

struct Dugum *basa_ekle(struct Dugum *bas, int deger) {
    struct Dugum *yeni = malloc(sizeof *yeni);
    if (yeni == NULL) {
        return bas;
    }
    yeni->deger = deger;
    yeni->sonraki = bas;
    return yeni;
}

int main(void) {
    struct Dugum *bas = NULL;
    for (int i = 1; i <= 3; i++) {
        bas = basa_ekle(bas, i * 10);
    }

    for (struct Dugum *d = bas; d != NULL; d = d->sonraki) {
        printf("%d -> ", d->deger);
    }
    printf("son\\n");

    while (bas != NULL) {
        struct Dugum *silinecek = bas;
        bas = bas->sonraki;
        free(silinecek);
    }
    return 0;
}
`,
  ),
  o(
    cev("Dosyaya yaz ve oku"),
    "2. satır: ikinci",
    `
#include <stdio.h>

int main(void) {
    FILE *dosya = fopen("notlar.txt", "w");
    if (dosya == NULL) {
        printf("Dosya açılamadı.\\n");
        return 1;
    }
    fprintf(dosya, "birinci\\nikinci\\n");
    fclose(dosya);

    dosya = fopen("notlar.txt", "r");
    if (dosya == NULL) {
        return 1;
    }
    char satir[80];
    int no = 1;
    while (fgets(satir, sizeof satir, dosya) != NULL) {
        printf("%d. satır: %s", no++, satir);
    }
    fclose(dosya);
    return 0;
}
`,
  ),
  o(
    cev("Bitlerle ayar saklama"),
    "Ayarlar: 5",
    `
#include <stdio.h>

enum { SES = 1 << 0, TITRESIM = 1 << 1, ISIK = 1 << 2 };

int main(void) {
    unsigned ayar = 0;

    ayar |= SES;          /* aç */
    ayar |= TITRESIM;
    ayar |= ISIK;
    ayar &= ~(unsigned)TITRESIM;    /* kapat */

    printf("Ayarlar: %u\\n", ayar);
    printf("Ses %s\\n", (ayar & SES) ? "açık" : "kapalı");
    printf("Titreşim %s\\n", (ayar & TITRESIM) ? "açık" : "kapalı");
    return 0;
}
`,
  ),
];
