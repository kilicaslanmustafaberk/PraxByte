/** Bitirme projesi C 3 · Dinamik bellekle kütüphane sistemi · Zor (0.9.8). */
import { basvuru, cert, r } from "../../lessons/c/ortak.ts";
import { dersler, durum, metin, ornekTablosu, satirlar } from "../kosu/kur.ts";
import type { ProjectContent } from "../types.ts";

const UZUN = "Çok uzun bir kitap adı ".repeat(8).trim();
const cok = Array.from({ length: 60 }, (_, i) => `ekle ${100 + i} Kitap ${i}`);

const senaryolar = [
  durum(
    "odunc-iade",
    "Ödünç verme ve iade",
    "normal",
    false,
    [
      "ekle 10 Kürk Mantolu Madonna",
      "ekle 20 Tutunamayanlar",
      "odunc 10 Ada Yılmaz",
      "odunc 10 Bora",
      "listele",
      "iade 10",
      "listele",
      "bitti",
    ],
    [
      "Eklendi: Kürk Mantolu Madonna",
      "Eklendi: Tutunamayanlar",
      "Ödünç verildi: Kürk Mantolu Madonna - Ada Yılmaz",
      "Kitap ödünçte: Ada Yılmaz",
      "10 Kürk Mantolu Madonna [Ada Yılmaz]",
      "20 Tutunamayanlar [rafta]",
      "İade alındı: Kürk Mantolu Madonna",
      "10 Kürk Mantolu Madonna [rafta]",
      "20 Tutunamayanlar [rafta]",
      "Geri verilen: 2 kitap, 4 blok",
    ],
    ["g1", "g2", "g5"],
    [
      "Kitap adını okuduğun kadar yer ayırarak kopyala: strlen(ad) + 1 bayt.",
      "Kişi NULL ise kitap raftadır.",
    ],
  ),
  durum(
    "silme",
    "Baştan, ortadan ve sondan silme",
    "normal",
    false,
    [
      "ekle 1 A",
      "ekle 2 B",
      "ekle 3 C",
      "ekle 4 D",
      "sil 1",
      "sil 3",
      "sil 4",
      "listele",
      "sil 2",
      "listele",
      "bitti",
    ],
    [
      "Eklendi: A",
      "Eklendi: B",
      "Eklendi: C",
      "Eklendi: D",
      "Silindi: A",
      "Silindi: C",
      "Silindi: D",
      "2 B [rafta]",
      "Silindi: B",
      "Kütüphane boş.",
      "Geri verilen: 0 kitap, 0 blok",
    ],
    ["g3", "g5"],
    [
      "Silinen düğümün öncekisi sonrakine bağlanmalı. İlk düğümde önceki yoktur; başı değiştir.",
    ],
  ),
  durum(
    "reddedilenler",
    "Yapılamayan işler",
    "geçersiz",
    false,
    [
      "ekle 1 A",
      "ekle 1 B",
      "ekle 2",
      "odunc 9 Ada",
      "iade 1",
      "odunc 1 Ada",
      "sil 1",
      "uc",
      "bitti",
    ],
    [
      "Eklendi: A",
      "Kod kullanılıyor: 1",
      "Eksik bilgi.",
      "Kitap yok: 9",
      "Kitap zaten rafta: 1",
      "Ödünç verildi: A - Ada",
      "Ödünçteki kitap silinemez: 1",
      "Bilinmeyen komut: uc",
      "Geri verilen: 1 kitap, 3 blok",
    ],
    ["g4", "g5"],
    [
      "Önce denetle, sonra yer ayır. Reddedilen kayıt için ayrılmış bellek kalmamalı.",
    ],
  ),
  durum(
    "uzun-ad",
    "Uzun kitap adı",
    "sınır",
    true,
    [`ekle 5 ${UZUN}`, "listele", "bitti"],
    [`Eklendi: ${UZUN}`, `5 ${UZUN} [rafta]`, "Geri verilen: 1 kitap, 2 blok"],
    ["g1", "g6"],
    [
      "Sabit boyutlu ad dizisi yerine gerektiği kadar yer ayır. Satır için 300 bayt yeter.",
    ],
  ),
  durum(
    "cok-kitap",
    "60 kitap",
    "sınır",
    true,
    [...cok, "odunc 130 Ece", "sil 100", "bitti"],
    [
      ...cok.map((_, i) => `Eklendi: Kitap ${i}`),
      "Ödünç verildi: Kitap 30 - Ece",
      "Silindi: Kitap 0",
      "Geri verilen: 59 kitap, 119 blok",
    ],
    ["g5", "g6"],
    ["Kitap sayısına sınır koyma; her kitap kendi belleğini alır."],
  ),
  durum(
    "yeniden-odunc",
    "Aynı kitabı yeniden ödünç verme",
    "sınır",
    true,
    ["ekle 1 A", "odunc 1 Ada", "iade 1", "odunc 1 Bora", "listele"],
    [
      "Eklendi: A",
      "Ödünç verildi: A - Ada",
      "İade alındı: A",
      "Ödünç verildi: A - Bora",
      "1 A [Bora]",
      "Geri verilen: 1 kitap, 3 blok",
    ],
    ["g2", "g5"],
    ["İadede kişi adını free ile geri ver ve işaretçiyi NULL yap."],
  ),
];

export const PROJECT: ProjectContent = {
  id: "c.proje.kutuphane",
  version: 1,
  language: "c",
  duration: "4–6 saat",
  scenario:
    "Bir okul kütüphanesinde kaç kitap olduğu her yıl değişiyor. Eski program 50 kitaplık sabit bir diziyle yazılmış; 51. kitapta çöküyor, uzun adları da yarım kesiyor. Senden kitap sayısına ve ad uzunluğuna sınır koymayan, aldığı belleğin tamamını geri veren yeni bir program istiyorlar.",
  problem: [
    "Her kitap ayrı bir bellek bloğunda dursun; adı ve ödünç alan kişi için de tam gerektiği kadar yer ayrılsın.",
    "Komutlar: ekle KOD AD, odunc KOD KİŞİ, iade KOD, sil KOD, listele, bitti. AD ve KİŞİ boşluk içerebilir.",
    "Program biterken bütün belleği geri verir ve kaç kitap ile kaç blok verdiğini yazar. Her kitap bir blok, adı bir blok, ödünç alan kişi varsa bir blok sayılır.",
  ],
  goals: [
    "malloc ile free’yi eşleştirmek",
    "Bağlı listeye ekleme ve listeden silme",
    "Sahipliği açık tutmak: kim ayırdıysa kim geri verir",
  ],
  io: {
    inputs: ["Her satırda bir komut; satır en çok 299 bayttır."],
    outputs: [
      "Komutun sonucu ya da nedeni",
      "listele: KOD AD [KİŞİ] ya da [rafta], ekleme sırasıyla",
      "Sonda Geri verilen: N kitap, M blok",
    ],
  },
  layoutTitle: "Bildirimler",
  layout: {
    head: ["Durum", "Yazılacak satır"],
    rows: [
      ["Kod zaten var", "Kod kullanılıyor: 1"],
      ["Kod ya da ad yazılmamış", "Eksik bilgi."],
      ["Kod bulunamadı", "Kitap yok: 9"],
      ["Ödünçteki kitap isteniyor", "Kitap ödünçte: Ada Yılmaz"],
      ["Raftaki kitap iade ediliyor", "Kitap zaten rafta: 1"],
      ["Ödünçteki kitap siliniyor", "Ödünçteki kitap silinemez: 1"],
      ["Kitap kalmadı", "Kütüphane boş."],
    ],
  },
  allowed: [
    "Bağlı liste ya da büyüyen işaretçi dizisi kullanabilirsin; kitaplar ekleme sırasını korumalıdır.",
    "malloc NULL döndürürse program bir ileti yazıp 1 ile bitmelidir.",
  ],
  finish:
    "bitti okunduğunda ya da girdi bittiğinde bütün bloklar geri verilir, sayıları yazılır ve program 0 ile biter.",
  starter: satirlar(r`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct Kitap {
    int kod;
    char *ad;             /* ayrı blok */
    char *kisi;           /* ödünçteyse ayrı blok, raftaysa NULL */
    struct Kitap *sonraki;
};

/* Metnin tam boyunda bir kopyasını ayırır. Geri verme işi çağıranındır. */
char *kopyala(const char *metin) {
    return NULL;
}

int main(void) {
    struct Kitap *bas = NULL;
    char satir[300];

    while (fgets(satir, sizeof satir, stdin) != NULL) {
        satir[strcspn(satir, "\n")] = '\0';
        if (strcmp(satir, "bitti") == 0) break;
        // Komutu, kodu ve kalan metni ayır; komutu uygula.
    }
    // Bütün kitapları gez ve belleği geri ver.
    return 0;
}
`),
  requirements: [
    {
      id: "g1",
      text: "Kitap eklenir ve adı, boşlukları ve uzunluğuyla eksiksiz saklanır.",
    },
    {
      id: "g2",
      text: "Ödünç verme ve iade kitabın durumunu doğru değiştirir.",
    },
    {
      id: "g3",
      text: "Silme baştan, ortadan ve sondan çalışır; öteki kitaplar kaybolmaz.",
    },
    { id: "g4", text: "Yapılamayan işler nedeniyle bildirilir." },
    {
      id: "g5",
      text: "Ayrılan her blok bir kez geri verilir; yazılan sayılar doğrudur.",
    },
    {
      id: "g6",
      text: "Kitap sayısına ve ad uzunluğuna programda sabit bir sınır yoktur.",
    },
  ],
  milestones: [
    {
      title: "1. Ekle ve listele",
      text: "kopyala fonksiyonunu yaz, kitabı listenin sonuna ekle.",
      requirements: ["g1", "g6"],
    },
    {
      title: "2. Ödünç ve iade",
      text: "Kişi bloğunu ayır ve geri ver.",
      requirements: ["g2", "g4"],
    },
    {
      title: "3. Silme ve temizlik",
      text: "Düğümü listeden çıkar; sonda her şeyi geri ver.",
      requirements: ["g3", "g5"],
    },
  ],
  examples: senaryolar.filter((s) => !s.gizli).map(ornekTablosu),
  related: dersler(
    ["c.k08-malloc-ve-free", "malloc ve free"],
    ["c.k08-bagli-liste", "Bağlı liste"],
    ["c.k06-isaretci-parametre", "Fonksiyona adres vermek"],
    ["c.k07-struct", "struct"],
    ["c.k10-hata-yonetimi", "Hatayı bildirmek"],
  ),
  mistakes: [
    {
      wrong: "k->ad = satir;",
      why: "Adres kopyalanır, metin değil. Sonraki satır okununca bütün kitapların adı değişir. Metni kendi bloğuna kopyala.",
    },
    {
      wrong: "malloc(strlen(ad))",
      why: "Metnin sonundaki sıfıra yer kalmaz; strcpy bir bayt taşar. strlen(ad) + 1 ayır.",
    },
    {
      wrong: "free(k); k = k->sonraki;",
      why: "Geri verilmiş belleği okur. Sonraki adresi free’den önce sakla.",
    },
    {
      wrong: "free(k) deyip k->ad’ı unutmak",
      why: "Adın bloğuna ulaşan tek işaretçi kaybolur ve bellek sızar. Önce içtekileri geri ver.",
    },
  ],
  help: {
    hint: "Kâğıda üç kutu çiz ve okları silerek ortadakini çıkar. Kod, çizdiğin okların aynısıdır.",
    concept: [
      "İşaretçiye işaretçi (struct Kitap **) listenin başını ve ortasını aynı kodla değiştirir: *yer, bir sonraki düğümü gösteren kutudur.",
      "Her malloc için tek bir sahip belirle. Kitap, adının ve kişinin sahibidir; kitabı geri veren fonksiyon üçünü de verir.",
    ],
    lessonsNote:
      "Kopyalama için malloc dersine, çıkarma için bağlı liste dersine bak.",
    algorithm: [
      "kopyala: strlen + 1 bayt ayır, NULL’ı denetle, metni kopyala.",
      "Satırı komut, kod ve kalan metin olarak ayır.",
      "ara: kodu tutan düğümü gösteren kutunun adresini döndür.",
      "ekle: denetimlerden sonra düğümü doldurup sondaki kutuya bağla.",
      "sil: düğümü sakla, kutuya sonrakini yaz, düğümü geri ver.",
      "Sonda her düğümü baştan çıkarıp geri ver ve blokları say.",
    ],
    pseudocode: [
      "ara(&bas, kod): yer = &bas; *yer var ve kodu farklıyken yer = &(*yer)->sonraki; yer döndür",
      "ekle: yer = ara; *yer doluysa Kod kullanılıyor; *yer = yeni kitap",
      "odunc: *yer yoksa Kitap yok; kisi doluysa Kitap ödünçte; kisi = kopyala",
      "iade: kisi boşsa zaten rafta; free(kisi); kisi = NULL",
      "sil: k = *yer; *yer = k->sonraki; birak(k)",
      "birak(k): blok say; free(kisi), free(ad), free(k)",
    ],
    solution: satirlar(r`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct Kitap {
    int kod;
    char *ad;             /* ayrı blok */
    char *kisi;           /* ödünçteyse ayrı blok, raftaysa NULL */
    struct Kitap *sonraki;
};

static void *ayir(size_t boy) {
    void *p = malloc(boy);
    if (p == NULL) {
        printf("Bellek yetmedi.\n");
        exit(1);
    }
    return p;
}

/* Metnin tam boyunda bir kopyasını ayırır. Geri verme işi çağıranındır. */
static char *kopyala(const char *metin) {
    size_t boy = strlen(metin) + 1;
    return memcpy(ayir(boy), metin, boy);
}

/* Kitabı ve sahip olduğu metinleri geri verir; verilen blok sayısını döndürür. */
static int birak(struct Kitap *k) {
    int blok = k->kisi != NULL ? 3 : 2;
    free(k->kisi);
    free(k->ad);
    free(k);
    return blok;
}

/* Kodu tutan düğümü gösteren kutu; bulunmazsa listenin sonundaki boş kutu. */
static struct Kitap **ara(struct Kitap **yer, int kod) {
    while (*yer != NULL && (*yer)->kod != kod) yer = &(*yer)->sonraki;
    return yer;
}

static void ekle(struct Kitap **yer, int kod, const char *ad) {
    if (*yer != NULL) {
        printf("Kod kullanılıyor: %d\n", kod);
        return;
    }
    struct Kitap *k = ayir(sizeof *k);
    *k = (struct Kitap){.kod = kod, .ad = kopyala(ad)};
    *yer = k;
    printf("Eklendi: %s\n", k->ad);
}

static void odunc(struct Kitap *k, const char *kisi) {
    if (k->kisi != NULL) {
        printf("Kitap ödünçte: %s\n", k->kisi);
        return;
    }
    k->kisi = kopyala(kisi);
    printf("Ödünç verildi: %s - %s\n", k->ad, k->kisi);
}

static void iade(struct Kitap *k) {
    if (k->kisi == NULL) {
        printf("Kitap zaten rafta: %d\n", k->kod);
        return;
    }
    free(k->kisi);
    k->kisi = NULL;
    printf("İade alındı: %s\n", k->ad);
}

static void sil(struct Kitap **yer) {
    struct Kitap *k = *yer;
    if (k->kisi != NULL) {
        printf("Ödünçteki kitap silinemez: %d\n", k->kod);
        return;
    }
    printf("Silindi: %s\n", k->ad);
    *yer = k->sonraki;
    birak(k);
}

static void listele(const struct Kitap *k) {
    if (k == NULL) printf("Kütüphane boş.\n");
    for (; k != NULL; k = k->sonraki)
        printf("%d %s [%s]\n", k->kod, k->ad, k->kisi != NULL ? k->kisi : "rafta");
}

static void uygula(struct Kitap **bas, const char *satir) {
    char komut[16] = "";
    int kod = 0, yer = 0;
    if (sscanf(satir, "%15s", komut) != 1) return;
    if (strcmp(komut, "listele") == 0) {
        listele(*bas);
        return;
    }
    int ekle_mi = strcmp(komut, "ekle") == 0, odunc_mu = strcmp(komut, "odunc") == 0;
    int iade_mi = strcmp(komut, "iade") == 0, sil_mi = strcmp(komut, "sil") == 0;
    if (!ekle_mi && !odunc_mu && !iade_mi && !sil_mi) {
        printf("Bilinmeyen komut: %s\n", komut);
        return;
    }
    int okunan = sscanf(satir, "%*s %d %n", &kod, &yer);
    const char *metin = satir + yer;
    if (okunan != 1 || ((ekle_mi || odunc_mu) && *metin == '\0')) {
        printf("Eksik bilgi.\n");
        return;
    }
    struct Kitap **k = ara(bas, kod);
    if (ekle_mi) ekle(k, kod, metin);
    else if (*k == NULL) printf("Kitap yok: %d\n", kod);
    else if (odunc_mu) odunc(*k, metin);
    else if (iade_mi) iade(*k);
    else sil(k);
}

int main(void) {
    struct Kitap *bas = NULL;
    char satir[300];

    while (fgets(satir, sizeof satir, stdin) != NULL) {
        satir[strcspn(satir, "\n")] = '\0';
        if (strcmp(satir, "bitti") == 0) break;
        uygula(&bas, satir);
    }
    int kitap = 0, blok = 0;
    while (bas != NULL) {
        struct Kitap *sonraki = bas->sonraki;
        blok += birak(bas);
        kitap++;
        bas = sonraki;
    }
    printf("Geri verilen: %d kitap, %d blok\n", kitap, blok);
    return 0;
}
`),
    explained: [
      {
        line: 13,
        text: "Bütün ayırmalar buradan geçer; NULL denetimi bir kez yazılır.",
      },
      { line: 23, text: "Sondaki sıfır da kopyalanır, bu yüzden + 1." },
      {
        line: 29,
        text: "Kişi bloğu yalnız ödünçteki kitapta vardır. free(NULL) zararsızdır.",
      },
      {
        line: 38,
        text: "yer, bir düğümü değil, o düğümü gösteren kutuyu izler. Baş ve orta aynı kodla değişir.",
      },
      {
        line: 48,
        text: "Yazılmayan alanlar sıfırlanır: kisi ile sonraki NULL olur.",
      },
      {
        line: 68,
        text: "İşaretçi NULL yapılmazsa geri verilmiş adresi göstermeyi sürdürür.",
      },
      { line: 79, text: "Zincir önce onarılır, sonra düğüm geri verilir." },
      {
        line: 103,
        text: "%n, buraya kadar okunan bayt sayısını yazar; kalan metin oradan başlar ve boşlukları korunur.",
      },
      {
        line: 128,
        text: "Sonraki adres birak’tan önce saklanır; geri verilen düğüm bir daha okunmaz.",
      },
    ],
  },
  sources: [
    basvuru("memory/malloc", "malloc"),
    basvuru("memory/free", "free"),
    basvuru("io/fscanf", "sscanf ve %n"),
    cert("MEM30-C", "Geri verilen belleği kullanma"),
  ],
  evaluation: metin(senaryolar, [
    [
      "g5",
      "Yazılan sayı tek başına kanıt değildir. Her malloc için bir free olduğunu kodunu okuyarak denetle.",
    ],
  ]),
};
