/** Bitirme projesi C 2 · struct ile öğrenci kaydı · Orta (0.9.8). */
import { basvuru, cert, r } from "../../lessons/c/ortak.ts";
import { dersler, durum, metin, ornekTablosu, satirlar } from "../kosu/kur.ts";
import type { ProjectContent } from "../types.ts";

const dolu = Array.from(
  { length: 20 },
  (_, i) => `ekle ${i + 1} Ogrenci${i + 1} 50`,
);

const senaryolar = [
  durum(
    "ekle-listele",
    "Ekleme, sıralı liste ve ortalama",
    "normal",
    false,
    [
      "ekle 205 Bora 60",
      "ekle 101 Ada 85",
      "ekle 150 Cem 40",
      "listele",
      "ortalama",
      "bitti",
    ],
    [
      "Eklendi: Bora",
      "Eklendi: Ada",
      "Eklendi: Cem",
      "101 Ada 85",
      "150 Cem 40",
      "205 Bora 60",
      "Ortalama: 61.67",
    ],
    ["g1", "g2", "g4"],
    [
      "Araya ekleme: yeni yer açılana kadar büyük numaraları birer sağa kaydır.",
      "Ortalamada bölmeden önce double’a çevir.",
    ],
  ),
  durum(
    "bul-guncelle-sil",
    "Bulma, güncelleme ve silme",
    "normal",
    false,
    [
      "ekle 1 Ada 50",
      "ekle 2 Bora 60",
      "not 1 75",
      "bul 1",
      "sil 1",
      "bul 1",
      "listele",
      "bitti",
    ],
    [
      "Eklendi: Ada",
      "Eklendi: Bora",
      "Güncellendi: Ada 75",
      "1 Ada 75",
      "Silindi: Ada",
      "Kayıt yok: 1",
      "2 Bora 60",
    ],
    ["g3"],
    ["Silerken sonraki kayıtları birer sola kaydır; sayacı azaltmayı unutma."],
  ),
  durum(
    "reddedilenler",
    "Reddedilen kayıtlar",
    "geçersiz",
    false,
    [
      "ekle 7 Ada 90",
      "ekle 7 Bora 50",
      "ekle 8 Cem 101",
      "ekle 9",
      "sil 3",
      "yaz",
      "listele",
      "bitti",
    ],
    [
      "Eklendi: Ada",
      "Numara kullanılıyor: 7",
      "Geçersiz not: 101",
      "Eksik bilgi.",
      "Kayıt yok: 3",
      "Bilinmeyen komut: yaz",
      "7 Ada 90",
    ],
    ["g5"],
    ["Eklemeden önce aynı numarayı ara. Reddedilen kayıt diziye yazılmamalı."],
  ),
  durum(
    "bos-liste",
    "Boş liste",
    "eksik",
    true,
    ["listele", "ortalama", "sil 1", "bitti"],
    ["Liste boş.", "Liste boş.", "Kayıt yok: 1"],
    ["g2", "g4"],
    ["Kayıt yokken ortalama sıfıra böler. Önce sayıya bak."],
  ),
  durum(
    "dolu-dizi",
    "20 kayıttan sonrası",
    "sınır",
    true,
    [
      ...dolu,
      "ekle 99 Fazla 10",
      "sil 20",
      "ekle 99 Yeni 100",
      "bul 99",
      "bitti",
    ],
    [
      ...dolu.map((_, i) => `Eklendi: Ogrenci${i + 1}`),
      "Liste dolu.",
      "Silindi: Ogrenci20",
      "Eklendi: Yeni",
      "99 Yeni 100",
    ],
    ["g6"],
    ["Dizinin 20 yeri var; 21. kaydı yazmak bellek hatasıdır."],
  ),
  durum(
    "uzun-ad",
    "Uzun ad taşmaz",
    "sınır",
    true,
    ["ekle 1 Abdurrahmanoglugillerden 70", "ekle 2 Can 80", "listele"],
    [
      "Eklendi: Abdurrahmanoglugille",
      "Eklendi: Can",
      "1 Abdurrahmanoglugille 70",
      "2 Can 80",
    ],
    ["g6"],
    [
      "ad dizisi 20 harf ve sondaki sıfır için 21 bayttır. Okurken %20s ile sınırla ya da snprintf kullan.",
    ],
  ),
];

export const PROJECT: ProjectContent = {
  id: "c.proje.ogrenci-kayit",
  version: 1,
  language: "c",
  duration: "2–3 saat",
  scenario:
    "Bir kurs merkezi, sınıf listesini elle tuttuğu için aynı numarayı iki öğrenciye verebiliyor. Senden en çok 20 kişilik bir sınıfın kayıtlarını bellekte tutan küçük bir program istiyorlar. Kayıtlar her zaman numaraya göre sıralı kalmalı.",
  problem: [
    "Her öğrenci için numara, ad ve not tut. Bunları bir struct içinde topla.",
    "Komutlar: ekle NO AD NOT, not NO NOT, bul NO, sil NO, listele, ortalama, bitti.",
    "Sınıf 20 kişiliktir ve ad en çok 20 bayttır. Fazlası belleği bozmamalı.",
  ],
  goals: [
    "struct dizisiyle çalışmak",
    "Fonksiyonlara işaretçi vermek",
    "Dizi ve metin sınırlarını korumak",
  ],
  io: {
    inputs: [
      "Her satırda bir komut",
      "Ad tek sözcüktür; Türkçe harf iki bayt tutar.",
    ],
    outputs: [
      "Her komutun sonucu ya da nedeni",
      "listele: NO AD NOT satırları, numaraya göre artan",
    ],
  },
  layoutTitle: "Kayıt ve bildirimler",
  layout: {
    head: ["Alan ya da durum", "Kural"],
    rows: [
      ["numara", "int, 1 ve üstü, tekrar etmez"],
      ["ad", "char[21], en çok 20 bayt"],
      ["not", "int, 0–100"],
      ["Aynı numara", "Numara kullanılıyor: 7"],
      ["Aralık dışı not", "Geçersiz not: 101"],
      ["Eksik alan", "Eksik bilgi."],
      ["Yer kalmadı", "Liste dolu."],
    ],
  },
  allowed: [
    "Program tek dosyadır; yalnız standart C kitaplığı kullanılır.",
    "Denetim sırası: eksik bilgi, geçersiz not, kullanılan numara, dolu liste.",
  ],
  finish: "bitti okunduğunda ya da girdi bittiğinde program 0 ile biter.",
  starter: satirlar(r`
#include <stdio.h>
#include <string.h>

#define EN_COK 20
#define AD_BOYU 21

struct Ogrenci {
    int numara;
    char ad[AD_BOYU];
    int puan;
};

struct Sinif {
    struct Ogrenci kayitlar[EN_COK];
    int sayi;
};

/* Numaranın dizideki yerini döndürür; yoksa -1. */
int bul(const struct Sinif *s, int numara) {
    return -1;
}

int main(void) {
    struct Sinif sinif = {0};
    char satir[200];

    while (fgets(satir, sizeof satir, stdin) != NULL) {
        char komut[16] = "", ad[AD_BOYU] = "";
        int numara = 0, puan = 0;
        if (sscanf(satir, "%15s", komut) != 1) continue;
        if (strcmp(komut, "bitti") == 0) break;
        // Komutları burada işle.
    }
    return 0;
}
`),
  requirements: [
    { id: "g1", text: "ekle, kaydı numara sırasını bozmadan yerleştirir." },
    {
      id: "g2",
      text: "listele bütün kayıtları sıralı yazar; liste boşsa bunu söyler.",
    },
    {
      id: "g3",
      text: "not, bul ve sil doğru kayda uygulanır; silinen yerde boşluk kalmaz.",
    },
    { id: "g4", text: "Ortalama iki ondalıkla doğru yazılır." },
    { id: "g5", text: "Hatalı ve yinelenen kayıtlar nedeniyle reddedilir." },
    { id: "g6", text: "Dizi ve ad sınırı hiçbir girdide aşılmaz." },
  ],
  milestones: [
    {
      title: "1. Yapı",
      text: "struct dizisine kayıt ekle ve listele.",
      requirements: ["g1", "g2"],
    },
    {
      title: "2. İşlemler",
      text: "Bul, güncelle, sil ve ortalama.",
      requirements: ["g3", "g4"],
    },
    {
      title: "3. Sınırlar",
      text: "Hatalı komutları ve dolu listeyi yönet.",
      requirements: ["g5", "g6"],
    },
  ],
  examples: senaryolar.filter((s) => !s.gizli).map(ornekTablosu),
  related: dersler(
    ["c.k07-struct", "struct"],
    ["c.k06-isaretci-parametre", "Fonksiyona adres vermek"],
    ["c.k05-diziler", "Diziler"],
    ["c.k10-guvenli-metin", "Taşmayan metin"],
    ["c.k05-string-h", "Metin fonksiyonları"],
  ),
  mistakes: [
    {
      wrong: "void ekle(struct Sinif s, …)",
      why: "Yapı değerle geçer: fonksiyon kopyayı değiştirir, asıl sınıf boş kalır. struct Sinif * al.",
    },
    {
      wrong: 'if (ad == "Ada")',
      why: 'Metinlerin adresini karşılaştırır, içeriğini değil. strcmp(ad, "Ada") == 0 yaz.',
    },
    {
      wrong: r`sscanf(satir, "%s", ad)`,
      why: "Uzun ad dizinin dışına taşar ve komşu alanı bozar. %20s ile sınırla.",
    },
    {
      wrong: "toplam / sayi (ikisi de int)",
      why: "Tam sayı bölmesi kesri atar: 185 / 3 = 61. Önce (double) ile çevir.",
    },
  ],
  help: {
    hint: "Önce bul fonksiyonunu yaz; ekle, not, bul ve sil hepsi onu kullanır.",
    concept: [
      "Sıralı ekleme: sondan başla, numarası büyük olan kayıtları birer sağa taşı, açılan yere yaz. Sonra ayrıca sıralama gerekmez.",
      "s->sayi, (*s).sayi ile aynıdır: işaretçinin gösterdiği yapının alanı.",
    ],
    lessonsNote:
      "Yapı için struct, değişikliği kalıcı yapmak için fonksiyona adres verme, ad için taşmayan metin dersine bak.",
    algorithm: [
      "Satırdan komutu al. bitti ise çık.",
      "ekle: alanları oku; eksik, geçersiz, yinelenen ve dolu durumlarını bu sırayla denetle.",
      "Sondan başlayıp büyük numaraları sağa kaydır, kaydı yaz, sayacı artır.",
      "sil: kaydın yerini bul, sonrakileri sola kaydır, sayacı azalt.",
      "listele ve ortalama: önce sayaca bak.",
    ],
    pseudocode: [
      "bul(s, no): i = 0..sayi-1; numara eşitse i; yoksa -1",
      "ekle(s, o):",
      "  i = s.sayi",
      "  i > 0 ve kayit[i-1].numara > o.numara iken:",
      "    kayit[i] = kayit[i-1]; i -= 1",
      "  kayit[i] = o; s.sayi += 1",
      "sil(s, i):",
      "  j = i..sayi-2: kayit[j] = kayit[j+1]",
      "  s.sayi -= 1",
    ],
    solution: satirlar(r`
#include <stdio.h>
#include <string.h>

#define EN_COK 20
#define AD_BOYU 21

struct Ogrenci {
    int numara;
    char ad[AD_BOYU];
    int puan;
};

struct Sinif {
    struct Ogrenci kayitlar[EN_COK];
    int sayi;
};

/* Numaranın dizideki yerini döndürür; yoksa -1. */
static int bul(const struct Sinif *s, int numara) {
    for (int i = 0; i < s->sayi; i++)
        if (s->kayitlar[i].numara == numara) return i;
    return -1;
}

static void yaz(const struct Ogrenci *o) {
    printf("%d %s %d\n", o->numara, o->ad, o->puan);
}

/* Kaydı numara sırasını bozmadan yerleştirir. Yer olduğu çağıranca denetlenmiştir. */
static void yerlestir(struct Sinif *s, struct Ogrenci o) {
    int i = s->sayi;
    while (i > 0 && s->kayitlar[i - 1].numara > o.numara) {
        s->kayitlar[i] = s->kayitlar[i - 1];
        i--;
    }
    s->kayitlar[i] = o;
    s->sayi++;
}

static void cikar(struct Sinif *s, int i) {
    for (int j = i; j < s->sayi - 1; j++)
        s->kayitlar[j] = s->kayitlar[j + 1];
    s->sayi--;
}

static void ekle(struct Sinif *s, const char *satir) {
    struct Ogrenci o = {0};
    if (sscanf(satir, "%*s %d %20s", &o.numara, o.ad) != 2 ||
        sscanf(satir, "%*s %*d %*s %d", &o.puan) != 1 || o.numara < 1)
        printf("Eksik bilgi.\n");
    else if (o.puan < 0 || o.puan > 100)
        printf("Geçersiz not: %d\n", o.puan);
    else if (bul(s, o.numara) >= 0)
        printf("Numara kullanılıyor: %d\n", o.numara);
    else if (s->sayi == EN_COK)
        printf("Liste dolu.\n");
    else {
        yerlestir(s, o);
        printf("Eklendi: %s\n", o.ad);
    }
}

static void ortalama(const struct Sinif *s) {
    int toplam = 0;
    for (int i = 0; i < s->sayi; i++) toplam += s->kayitlar[i].puan;
    printf("Ortalama: %.2f\n", (double)toplam / s->sayi);
}

/* not, bul ve sil: numarası verilen tek kayda uygulanır. */
static void tek_kayit(struct Sinif *s, const char *komut, const char *satir) {
    int numara, puan = 0;
    int okunan = sscanf(satir, "%*s %d %d", &numara, &puan);
    int notu = strcmp(komut, "not") == 0;
    if (okunan < (notu ? 2 : 1)) {
        printf("Eksik bilgi.\n");
        return;
    }
    if (notu && (puan < 0 || puan > 100)) {
        printf("Geçersiz not: %d\n", puan);
        return;
    }
    int i = bul(s, numara);
    if (i < 0) {
        printf("Kayıt yok: %d\n", numara);
    } else if (notu) {
        s->kayitlar[i].puan = puan;
        printf("Güncellendi: %s %d\n", s->kayitlar[i].ad, puan);
    } else if (strcmp(komut, "sil") == 0) {
        printf("Silindi: %s\n", s->kayitlar[i].ad);
        cikar(s, i);
    } else {
        yaz(&s->kayitlar[i]);
    }
}

int main(void) {
    struct Sinif sinif = {0};
    char satir[200];

    while (fgets(satir, sizeof satir, stdin) != NULL) {
        char komut[16] = "";
        if (sscanf(satir, "%15s", komut) != 1) continue;
        if (strcmp(komut, "bitti") == 0) break;
        if (strcmp(komut, "ekle") == 0) {
            ekle(&sinif, satir);
        } else if (strcmp(komut, "not") == 0 || strcmp(komut, "bul") == 0 ||
                   strcmp(komut, "sil") == 0) {
            tek_kayit(&sinif, komut, satir);
        } else if (strcmp(komut, "listele") == 0 || strcmp(komut, "ortalama") == 0) {
            if (sinif.sayi == 0) printf("Liste boş.\n");
            else if (komut[0] == 'o') ortalama(&sinif);
            else for (int i = 0; i < sinif.sayi; i++) yaz(&sinif.kayitlar[i]);
        } else {
            printf("Bilinmeyen komut: %s\n", komut);
        }
    }
    return 0;
}
`),
    explained: [
      {
        line: 5,
        text: "20 harf ve metnin sonunu gösteren sıfır için 21 bayt.",
      },
      {
        line: 19,
        text: "const, fonksiyonun sınıfı değiştirmeyeceğine söz verir; işaretçi ise büyük yapının kopyalanmasını önler.",
      },
      {
        line: 32,
        text: "i > 0 denetimi önce gelir; yoksa ilk sırada kayitlar[-1] okunurdu.",
      },
      {
        line: 41,
        text: "Son kaydı kaydırmaya gerek yoktur; döngü sayi - 1’den önce durur.",
      },
      {
        line: 48,
        text: "%20s en çok 20 bayt okur. Uzun adın kalanı atlanıp notu ikinci sscanf ile alınır.",
      },
      { line: 49, text: "%*s ve %*d, okuyup atla demektir; sayıma girmez." },
      {
        line: 66,
        text: "(double) bölmeyi ondalıklı yapar. Boş liste main içinde önce elenir.",
      },
      { line: 97, text: "= {0} bütün alanları sıfırlar: sayi 0, adlar boş." },
    ],
  },
  sources: [
    basvuru("language/struct", "struct"),
    basvuru("io/fscanf", "sscanf ve alan genişliği"),
    basvuru("string/byte/strcmp", "strcmp"),
    cert("STR31-C", "Metin için yeterli yer ayır"),
  ],
  evaluation: metin(senaryolar),
};
