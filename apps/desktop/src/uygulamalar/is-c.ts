/** Meslek görevleri (0.9.8): C ile gömülü yazılım işleri. Donanım yoktur; ölçümler klavyeden gelir, veriler uydurmadır. */
import { kod, type Uygulama } from "./tip.ts";

export const IS_C: Uygulama[] = [
  {
    id: "c.uygulama.is-olcum-tamponu",
    ad: "Beş ölçümden sonra bozulan sıcaklık",
    sure: "35–50 dakika",
    senaryo:
      "Bir serada sıcaklık kartının yazılımı ilk beş ölçümde doğru çalışıyor, altıncıdan sonra saçmalıyor. Kod, ölçümleri beş elemanlı bir diziye yazıyor ama dizinin dolduğuna hiç bakmıyor.",
    is: {
      rol: "Gömülü yazılım geliştiricisi",
      yer: "Yeşil Vadi Sera · Cihaz ekibi",
      kimden: "Saha sorumlusu",
      ileti:
        "Kart sabah açılınca iyi, yarım saat sonra ekrandaki ortalama donup kalıyor ya da olmayacak değerler yazıyor. Bize hep son beş ölçümün ortalaması lazım. Kartın belleği çok küçük, diziyi büyütemeyiz.",
      kabul: [
        "Ortalama her zaman en son beş ölçümden alınır; beşten az ölçüm varsa olanlardan.",
        "Dizi beş elemanlı kalır; sınırının dışına yazılmaz.",
        "Her ölçümden sonra ortalama bir basamakla yazılır.",
        "-999 ölçümlerin bittiğini gösterir.",
      ],
      teslim:
        "Ölçüm sayısı beşi geçince program dizinin dışına yazıyordu. Bu tanımsız davranıştır; bazen çalışıyor görünmesi şanstı. Artık yazma yeri beşe göre başa dönüyor ve en eski ölçümün üzerine yazılıyor. Dizi büyümedi.",
    },
    hedefler: [
      "Dizi sınırını aşan yazmayı bulmak",
      "Kalan işlemiyle başa dönen tampon kurmak",
      "Tampon dolmadan ortalamayı doğru almak",
    ],
    dersler: [
      ["c.k05-diziler", "Diziler"],
      ["c.k02-aritmetik", "İşlemler"],
      ["c.k03-while", "while ve do-while"],
      ["c.k10-tanimsiz-davranis", "Tanımsız davranış"],
    ],
    ornekler: [
      {
        ad: "Altı ölçüm",
        giris: "20 22 24 26 28 40 -999",
        cikis: "20.0\n21.0\n22.0\n23.0\n24.0\n28.0",
      },
      { ad: "Ölçüm yok", giris: "-999", cikis: "Ölçüm yok" },
    ],
    uclar: [
      ["-5 -999", "-5.0"],
      [
        "1 1 1 1 1 6 6 6 6 6 1 -999",
        "1.0\n1.0\n1.0\n1.0\n1.0\n2.0\n3.0\n4.0\n5.0\n6.0\n5.0",
      ],
      ["10 11 -999", "10.0\n10.5"],
    ],
    adimlar: [
      {
        ad: "Taşmayı bul",
        gorev:
          "Altıncı ölçümde hangi indise yazıldığını kâğıtta izle. Beş elemanlı dizinin son geçerli indisi kaçtır?",
        ipuclari: [
          "İndisler 0’dan başlar; beş elemanlı dizide son indis 4’tür.",
          "Sınır dışına yazmak derleme hatası vermez. Program çalışıyor görünebilir ama sonucu belirsizdir.",
        ],
      },
      {
        ad: "Başa dön",
        gorev: "Yazma yerini beşten sonra yeniden 0 olacak biçimde hesapla.",
        ipuclari: ["sayac % 5 işlemi 0, 1, 2, 3, 4, 0, 1 … sırasını verir."],
      },
      {
        ad: "Kaç ölçüm var?",
        gorev:
          "Ortalamayı dizinin boyuna değil, içindeki gerçek ölçüm sayısına böl.",
        ipuclari: [
          "Sayaç beşi geçince eleman sayısı beşte kalır.",
          "İki int bölünürse küsurat kaybolur; birini double yap.",
        ],
      },
    ],
    baslangic: kod(`
#include <stdio.h>

int main(void) {
    int olcum[5];
    int sayac = 0;
    int deger;

    while (scanf("%d", &deger) == 1 && deger != -999) {
        if (sayac < 5) {
            olcum[sayac] = deger;
        }
        sayac++;

        int toplam = 0;
        for (int i = 0; i < sayac && i < 5; i++) {
            toplam += olcum[i];
        }
        printf("%.1f\\n", (double)toplam / sayac);
    }
    return 0;
}`),
    hatalar: [
      {
        hata: "Ortalamayı her zaman beşe bölmek",
        neden:
          "İlk dört ölçümde dizide beşten az değer vardır; ortalama olduğundan düşük çıkar.",
      },
      {
        hata: "Yalnız taşmayı engellemek",
        neden:
          "Başlangıç kodundaki if, dizinin dışına yazmayı önler ama yeni ölçümleri de atar. Ortalama ilk beş ölçümde donar.",
      },
      {
        hata: "Döngü koşulunu i <= 5 yazmak",
        neden:
          "olcum[5] dizinin dışındadır. Orada ne okunacağı belirsizdir; her çalışmada farklı olabilir.",
      },
    ],
    sinirlar: ["Hiç ölçüm yok", "Eksi değer", "Beşin iki katından çok ölçüm"],
    yanlis: ["sayac % BOY", "0"],
    cozum: kod(`
#include <stdio.h>

#define BOY 5

int main(void) {
    int olcum[BOY];
    int sayac = 0;
    int deger;

    while (scanf("%d", &deger) == 1 && deger != -999) {
        olcum[sayac % BOY] = deger;
        sayac++;

        int adet = sayac < BOY ? sayac : BOY;
        int toplam = 0;
        for (int i = 0; i < adet; i++) {
            toplam += olcum[i];
        }
        printf("%.1f\\n", (double)toplam / adet);
    }
    if (sayac == 0) {
        printf("Ölçüm yok\\n");
    }
    return 0;
}`),
    alternatif: {
      ad: "Toplamı güncel tutmak",
      kod: kod(`
#include <stdio.h>

#define BOY 5

int main(void) {
    int olcum[BOY] = {0};
    int yer = 0, adet = 0, toplam = 0;
    int deger;

    while (scanf("%d", &deger) == 1 && deger != -999) {
        toplam += deger - olcum[yer];
        olcum[yer] = deger;
        yer = (yer + 1) % BOY;
        if (adet < BOY) adet++;
        printf("%.1f\\n", (double)toplam / adet);
    }
    if (adet == 0) {
        printf("Ölçüm yok\\n");
    }
    return 0;
}`),
      fark: "Her ölçümde diziyi baştan toplamaz; çıkan değeri düşüp yenisini ekler. Tampon büyüdükçe kazandırır, ayrıca sayaç durmadan büyümediği için taşmaz.",
    },
    oz: [
      "C dizinin sınırını senin yerine denetlemez.",
      "Kalan işlemi sabit boyda bir diziyi halka gibi kullandırır.",
      "Bazen çalışan program doğru program değildir; tanımsız davranış şansa bağlıdır.",
    ],
  },
  {
    id: "c.uygulama.is-paket-denetimi",
    ad: "Sağlam paketi bozuk sayan kart",
    sure: "40–60 dakika",
    senaryo:
      "Sensör, ölçümlerini kısa paketlerle gönderiyor; her paketin sonunda bir sağlama baytı var. Kart bazı sağlam paketleri bozuk sayıp atıyor. Denetim programındaki eksik kuralı bulup tamamlayacaksın.",
    is: {
      rol: "Test uzmanı",
      yer: "Nokta Elektronik · Ürün doğrulama",
      kimden: "Test ekibi lideri",
      ileti:
        "Küçük değerlerde her şey iyi. Baytların toplamı 255’i geçince karttaki denetim paketi reddediyor, oysa sensörün belgesinde toplamın yalnız alt 8 biti gönderilir yazıyor. Denetimi belgeye uydur; bozuk pakette de hangi değerin beklendiğini göster.",
      kabul: [
        "Her paket önce veri sayısı, sonra o kadar veri baytı, en sonda sağlama baytı olarak gelir.",
        "Sağlama, veri baytları toplamının 256’ya bölümünden kalandır.",
        "Uyuşan paket “tamam”, uyuşmayan “bozuk” yazılır; bozukta beklenen değer iki haneli onaltılık gösterilir.",
        "Sonda sağlam ve bozuk sayıları yazılır. 0 veri sayısı akışın bittiğini gösterir.",
      ],
      teslim:
        "Toplam 255’i geçince gönderilen baytla hiç eşleşmiyordu; artık yalnız alt 8 biti karşılaştırılıyor. Toplamı tam 256 olan paketi ve bilerek bozulmuş paketi denedim. Bu yöntem yer değiştiren iki baytı yakalamaz; daha güçlü denetim gerekirse CRC kullanılabilir.",
    },
    hedefler: [
      "Bir baytın alabileceği değer aralığını hesaba katmak",
      "& işlemiyle alt 8 biti ayırmak",
      "Belgedeki kuralı uç değerlerle sınamak",
    ],
    dersler: [
      ["c.k07-bitler", "Bitlerle çalışmak"],
      ["c.k01-bicim-belirtecleri", "printf ve biçim belirteçleri"],
      ["c.k03-for", "for döngüsü"],
    ],
    ornekler: [
      {
        ad: "Küçük, büyük ve bozuk paket",
        giris: "3 10 20 30 60\n2 200 100 44\n2 1 2 9\n0",
        cikis:
          "Paket 1: tamam\nPaket 2: tamam\nPaket 3: bozuk, beklenen 0x03\nSağlam 2, bozuk 1",
      },
      { ad: "Boş akış", giris: "0", cikis: "Sağlam 0, bozuk 0" },
    ],
    uclar: [
      ["2 255 1 0\n0", "Paket 1: tamam\nSağlam 1, bozuk 0"],
      ["1 255 255\n0", "Paket 1: tamam\nSağlam 1, bozuk 0"],
      [
        "4 255 255 255 255 0\n0",
        "Paket 1: bozuk, beklenen 0xFC\nSağlam 0, bozuk 1",
      ],
    ],
    adimlar: [
      {
        ad: "Belgeyi oku",
        gorev:
          "200 + 100 toplamının alt 8 bitini elle bul. Paketin sonunda neden 44 var?",
        ipuclari: ["300 − 256 = 44. Bir bayt en çok 255 tutar; üstü taşar."],
      },
      {
        ad: "Denetimi düzelt",
        gorev: "Karşılaştırmadan önce toplamın yalnız alt 8 bitini al.",
        ipuclari: [
          "0xFF onaltılık yazımda 255’tir ve alt 8 biti 1’dir.",
          "toplam & 0xFF ile toplam % 256, eksi olmayan sayılarda aynı sonucu verir.",
        ],
      },
      {
        ad: "Bozuk paketi açıkla",
        gorev: "Beklenen sağlamayı 0x03 biçiminde yaz ve sayıları topla.",
        ipuclari: [
          "%02X iki haneli büyük harfli onaltılık yazar. 0x kısmını sen eklersin.",
        ],
      },
    ],
    baslangic: kod(`
#include <stdio.h>

int main(void) {
    int n;
    int paket = 0;

    while (scanf("%d", &n) == 1 && n > 0) {
        int toplam = 0;
        for (int i = 0; i < n; i++) {
            int bayt;
            if (scanf("%d", &bayt) != 1) return 1;
            toplam += bayt;
        }
        int saglama;
        if (scanf("%d", &saglama) != 1) return 1;
        paket++;

        if (toplam == saglama) {
            printf("Paket %d: tamam\\n", paket);
        } else {
            printf("Paket %d: bozuk\\n", paket);
        }
    }
    return 0;
}`),
    hatalar: [
      {
        hata: "Bozuk pakette veriyi okumadan geçmek",
        neden:
          "Okunmayan baytlar sıradaki paketin başı sanılır; bundan sonraki bütün paketler kayar.",
      },
      {
        hata: "Toplam 255’i geçince 255 almak",
        neden:
          "Taşan bayt en büyük değerde durmaz, baştan başlar. 300 için 255 değil 44 gelir.",
      },
      {
        hata: "255’e bölümünden kalanı almak",
        neden:
          "Bir baytın 256 farklı değeri vardır (0–255). % 255 küçük toplamlarda doğru görünür, tam 255’te 0 verir.",
      },
    ],
    sinirlar: ["Hiç paket yok", "Toplam tam 256", "Toplam tam 255"],
    yanlis: ["toplam & 0xFF", "toplam % 255"],
    cozum: kod(`
#include <stdio.h>

int main(void) {
    int n;
    int paket = 0, saglam = 0;

    while (scanf("%d", &n) == 1 && n > 0) {
        unsigned int toplam = 0;
        for (int i = 0; i < n; i++) {
            unsigned int bayt;
            if (scanf("%u", &bayt) != 1) return 1;
            toplam += bayt;
        }
        unsigned int saglama;
        if (scanf("%u", &saglama) != 1) return 1;
        paket++;

        unsigned int beklenen = toplam & 0xFF;
        if (beklenen == saglama) {
            saglam++;
            printf("Paket %d: tamam\\n", paket);
        } else {
            printf("Paket %d: bozuk, beklenen 0x%02X\\n", paket, beklenen);
        }
    }
    printf("Sağlam %d, bozuk %d\\n", saglam, paket - saglam);
    return 0;
}`),
    alternatif: {
      ad: "uint8_t kendisi taşsın",
      kod: kod(`
#include <stdint.h>
#include <stdio.h>

int main(void) {
    int n;
    int paket = 0, saglam = 0;

    while (scanf("%d", &n) == 1 && n > 0) {
        uint8_t toplam = 0;
        int bayt;
        for (int i = 0; i < n; i++) {
            if (scanf("%d", &bayt) != 1) return 1;
            toplam = (uint8_t)(toplam + bayt);
        }
        if (scanf("%d", &bayt) != 1) return 1;
        paket++;
        if (toplam == bayt) {
            saglam++;
            printf("Paket %d: tamam\\n", paket);
        } else {
            printf("Paket %d: bozuk, beklenen 0x%02X\\n", paket, toplam);
        }
    }
    printf("Sağlam %d, bozuk %d\\n", saglam, paket - saglam);
    return 0;
}`),
      fark: "uint8_t tam 8 bittir; işaretsiz türe dönüşüm her zaman 256’ya göre kalan verir. Mikrodenetleyicilerde sık görülen yazım budur.",
    },
    oz: [
      "Bir bayt 0 ile 255 arasında 256 farklı değer tutar.",
      "& 0xFF sayının alt 8 bitini ayırır.",
      "Belgedeki kural uç değerlerle sınanmadan doğrulanmış sayılmaz.",
    ],
  },
];
