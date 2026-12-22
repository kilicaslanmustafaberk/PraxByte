/**
 * T00–T03 alıştırmalarının üçüncü ailesi (0.8.0C) ve ders alıştırmalarını kuran `uygulama`.
 * Her aile, dersin ilk iki ailesinden farklı bir düşünme biçimi ister: sınıflandırma, sonuçtan sorguya
 * gitme, iki sorguyu karşılaştırma, bozuk sorguyu düzeltme ya da tasarımın sonucunu hesaplama.
 */

import {
  type Exercise,
  type ExerciseGenerator,
  type Family,
  generator,
  int,
  pick,
  pickDistinct,
} from "../types.ts";
import { onBilgiEkle } from "./onbilgi.ts";
import {
  adetSor,
  adSutunlari,
  bos,
  boslukSor,
  choice,
  ikiSorgu,
  kk,
  satirMantigi,
  siniflaSor,
  sonucaSorgu,
  ve,
  veya,
} from "./ortak.ts";
import {
  benzerMi,
  type Deger,
  hucre,
  type Kosul,
  type Sorgu,
  sabit,
  sorguMetni,
  sorguSonucu,
  type Tablo,
} from "./tablo.ts";
import {
  Bolum,
  Calisan,
  Departman,
  Kategori,
  Kitap,
  Ogrenci,
  Urun,
  Uye,
} from "./veri.ts";

type R = () => number;
const no = (t: Tablo, s: string) => t.sutunlar.findIndex((x) => x.ad === s);
const tur = (t: Tablo, s: string) => t.sutunlar[no(t, s)]?.tur ?? "";
const adNo = (t: Tablo) => t.sutunlar.findIndex((s) => /^Ad/.test(s.ad));

/** Sayısal ve tarih sütunlarından bir sıralama ölçütü. */
const SIRALANAN: [Tablo, string][] = [
  [Urun, "Stok"],
  [Kitap, "Sayfa"],
  [Kitap, "Yil"],
  [Calisan, "Maas"],
  [Calisan, "IseGiris"],
  [Urun, "Fiyat"],
];
const NULLU: [Tablo, string][] = [
  [Ogrenci, "Ortalama"],
  [Ogrenci, "Sehir"],
  [Urun, "KategoriId"],
  [Kitap, "OduncAlan"],
  [Calisan, "DepartmanId"],
];
const FK: [Tablo, string, Tablo][] = [
  [Urun, "KategoriId", Kategori],
  [Ogrenci, "BolumId", Bolum],
  [Kitap, "OduncAlan", Uye],
  [Calisan, "DepartmanId", Departman],
];
/** NULL olmayan rastgele bir değer. */
const dolu = (r: R, t: Tablo, s: string) =>
  pick(
    r,
    t.satirlar.map((x) => x[no(t, s)] ?? null).filter((x) => x !== null),
  ) as string | number;

const sec = (
  ad: string,
  ipucu: string,
  uret: (r: R) => {
    soru: string;
    dogru: string;
    yanlis: Record<string, string>;
    neden: string;
    tablo?: Tablo;
    kod?: string[];
  },
): Family => ({
  name: ad,
  make: (r) => {
    const u = uret(r);
    return {
      kind: "choice",
      title: ad,
      prompt: u.soru,
      code: u.kod ?? [],
      tablo: u.tablo,
      questions: [choice(r, "Cevabın", u.dogru, u.yanlis)],
      hints: [ipucu],
      solution: [`Doğru cevap: ${u.dogru}`, u.neden],
    };
  },
});

const PEKISTIRME: Record<string, [Family, Family, Family?]> = {
  veri: [
    siniflaSor(
      "Kim, ne iş yapıyor?",
      "Her tanımı doğru parçayla eşleştir.",
      "Saklanan bilgi, onu yöneten program ve sorguyu gönderen program ayrı şeylerdir.",
      () => ({
        siniflar: ["Veri", "Veritabanı", "Sunucu", "İstemci"],
        durumlar: [
          [
            "“Ayran 12,50 lira” bilgisi",
            "Veri",
            "Tek başına saklanan bir bilgidir.",
          ],
          [
            "Bir markete ait ilişkili tabloların tamamı",
            "Veritabanı",
            "Düzenli biçimde bir arada tutulan veridir.",
          ],
          [
            "İstekleri alıp tabloları okuyan ve yazan SQL Server",
            "Sunucu",
            "İsteği karşılayan taraftır.",
          ],
          [
            "Kasiyerin kullandığı ve sorgu gönderen kasa programı",
            "İstemci",
            "İsteği gönderen taraftır.",
          ],
          [
            "Rapor sorgusunu yazdığın pencere",
            "İstemci",
            "Sorguyu gönderir; tabloları kendisi saklamaz.",
          ],
          [
            "Bir öğrencinin doğum tarihi",
            "Veri",
            "Tek bir özelliğin değeridir.",
          ],
        ],
      }),
    ),
    sec(
      "Tablo bu soruyu yanıtlar mı?",
      "Cevap için gereken bilgi sütunlarda duruyor mu, tek tek bak.",
      (r) => {
        const [t, evet, hayir] = pick(r, [
          [
            Urun,
            [
              "Stoku biten ürünler hangileri?",
              "En pahalı ürün hangisi?",
              "Son kullanma tarihi girilmemiş ürün var mı?",
            ],
            [
              "Dün kaç ayran satıldı?",
              "Pirinci hangi müşteri aldı?",
              "Sütün geçen ayki fiyatı kaçtı?",
            ],
          ],
          [
            Kitap,
            [
              "Hangi kitaplar şu an ödünçte?",
              "En kalın kitap hangisi?",
              "2019’da basılan kitaplar hangileri?",
            ],
            [
              "Kitap ne zaman geri getirilecek?",
              "Geçen yıl en çok hangi kitap okundu?",
              "Kitabın rafı nerede?",
            ],
          ],
          [
            Calisan,
            [
              "En eski çalışan kim?",
              "Departmanı belli olmayan çalışan var mı?",
              "Kimlerin maaşı 50.000 liranın altında?",
            ],
            [
              "Kim bu hafta izinli?",
              "Geçen yıl kime zam yapıldı?",
              "Kim hangi projede çalışıyor?",
            ],
          ],
        ] as [Tablo, string[], string[]][]);
        const tersine = r() < 0.5;
        const dogru = pick(r, tersine ? hayir : evet);
        return {
          soru: `Yalnız ${t.ad} tablosu var. Aşağıdaki sorulardan hangisi bu tabloyla ${tersine ? "yanıtlanamaz" : "yanıtlanabilir"}?`,
          dogru,
          yanlis: Object.fromEntries(
            pickDistinct(r, tersine ? evet : hayir, 3).map((x) => [
              x,
              tersine
                ? "Bu sorunun cevabı tablodaki sütunlardan okunabilir."
                : "Bunun için gereken bilgi hiçbir sütunda yok.",
            ]),
          ),
          neden: tersine
            ? "Gereken bilgi hiçbir sütunda tutulmuyor; veritabanı saklanmayan bilgiyi bulamaz."
            : `Gereken bilgi ${t.ad} tablosunun sütunlarında duruyor.`,
          tablo: t,
        };
      },
    ),
    siniflaSor(
      "Arıza nerede?",
      "Belirtiye bakıp ilk incelenecek yeri seç.",
      "Sorun tek kullanıcıda mı, herkeste mi? Sorgu çalışıyor da değer mi yanlış?",
      () => ({
        siniflar: [
          "O bilgisayardaki istemci",
          "Sunucu ya da ağ",
          "Tablodaki veri",
        ],
        durumlar: [
          [
            "Yalnız 3 numaralı kasa bağlanamıyor; diğer kasalar satış yapıyor.",
            "O bilgisayardaki istemci",
            "Diğerleri çalıştığına göre sunucu ayaktadır.",
          ],
          [
            "Bütün kasalar aynı anda “bağlanılamadı” iletisi veriyor.",
            "Sunucu ya da ağ",
            "Ortak olan nokta sunucu ve ona giden ağdır.",
          ],
          [
            "Her kasada süt 342,50 lira görünüyor; doğrusu 34,25.",
            "Tablodaki veri",
            "Hepsi aynı yanlış değeri okuduğuna göre yanlış olan saklanan değerdir.",
          ],
          [
            "Rapor çalışıyor ama bir ürünün kategorisi yanlış yazılmış.",
            "Tablodaki veri",
            "Sorgu çalışıyor; yanlış olan kayıttır.",
          ],
          [
            "Bir kullanıcı programı yeniden kurunca sorun geçti, başkaları hiç etkilenmedi.",
            "O bilgisayardaki istemci",
            "Yalnız o bilgisayardaki program etkilenmiştir.",
          ],
          [
            "Sunucunun elektriği kesildi; hiçbir program veri okuyamıyor.",
            "Sunucu ya da ağ",
            "Veriyi yöneten program çalışmıyor.",
          ],
        ],
      }),
    ),
  ],
  tablo: [
    siniflaSor(
      "Satır, sütun, hücre",
      "Tablodan alınan her parçanın adını seç.",
      "Satır bir kaydın tamamıdır, sütun bir özelliğin bütün değerleridir, hücre ikisinin kesişimidir.",
      (r) => {
        const t = pick(r, [Urun, Ogrenci, Kitap, Calisan]);
        const satir = pick(r, t.satirlar);
        const [s1, s2] = pickDistinct(r, t.sutunlar.slice(1), 2);
        const yaz = (i: number) =>
          hucre(satir[i] ?? null, t.sutunlar[i]?.tur ?? "");
        const n = t.sutunlar.indexOf(s2 as (typeof t.sutunlar)[0]);
        return {
          tablo: t,
          siniflar: ["Satır", "Sütun", "Hücre"],
          durumlar: [
            [
              `${t.sutunlar[0]?.ad} = ${satir[0]} olan kaydın bütün bilgileri`,
              "Satır",
              "Tek bir kaydın tamamıdır.",
            ],
            [
              `Bütün kayıtların ${s1?.ad} değerleri`,
              "Sütun",
              "Aynı özelliğin bütün değerleridir.",
            ],
            [
              `${t.sutunlar[0]?.ad} = ${satir[0]} kaydının ${s2?.ad} değeri (${yaz(n)})`,
              "Hücre",
              "Bir satır ile bir sütunun kesiştiği yerdir.",
            ],
          ],
        };
      },
    ),
    siniflaSor(
      "Bilgi hangi tabloda durur?",
      "Yeni bilgiyi tutacak en uygun tabloyu seç.",
      "Bilgi neyin özelliği? Onu, o konuyu anlatan tabloya koy.",
      () => ({
        siniflar: ["Urun", "Kategori", "Ogrenci", "Bolum"],
        durumlar: [
          [
            "Ürünün barkodu",
            "Urun",
            "Barkod her üründe farklıdır; ürünün özelliğidir.",
          ],
          [
            "Kategorinin raf renginin adı",
            "Kategori",
            "Renk kategoriye aittir; her üründe tekrar yazılmamalıdır.",
          ],
          [
            "Öğrencinin doğum tarihi",
            "Ogrenci",
            "Her öğrencinin kendi özelliğidir.",
          ],
          [
            "Bölüm başkanının adı",
            "Bolum",
            "Bölüme aittir; her öğrencide tekrar yazılmamalıdır.",
          ],
          ["Ürünün ağırlığı", "Urun", "Ürünün özelliğidir."],
          [
            "Bölümün telefon numarası",
            "Bolum",
            "Bölüm başına tek numara vardır.",
          ],
        ],
      }),
    ),
    {
      name: "Değişiklik kaç yere yazılır?",
      make: (r) => {
        const [t, fk, ana] = pick(r, FK);
        const n = no(t, fk);
        const id = dolu(r, t, fk);
        const adet = t.satirlar.filter((x) => x[n] === id).length;
        const ad = ana.satirlar.find((x) => x[0] === id)?.[1];
        return {
          kind: "predict",
          title: "Değişiklik kaç yere yazılır?",
          prompt: `“${ad}” adı değişecek. Birinci tasarımda ad, ${t.ad} tablosunun her satırına metin olarak yazılmış. İkinci tasarımda ad yalnız ${ana.ad} tablosunda duruyor, ${t.ad} tablosu aşağıdaki gibi numarasını (${id}) tutuyor. Her tasarımda kaç hücre değişmelidir?`,
          code: [],
          tablo: t,
          fields: [
            { key: "a", label: "Ad her satırda yazılıysa", answer: adet },
            { key: "b", label: `Ad yalnız ${ana.ad} tablosundaysa`, answer: 1 },
          ],
          traps: [
            {
              values: { a: t.satirlar.length },
              message: `Yalnız ${fk} = ${id} olan satırlar etkilenir; bütün tablo değil.`,
            },
            {
              values: { b: adet },
              message:
                "İkinci tasarımda numara değişmez; ad tek yerde durduğu için tek hücre yeter.",
            },
          ],
          hints: [`${fk} = ${id} olan satırları say.`],
          solution: [
            `${fk} = ${id} olan ${adet} satır var; birinci tasarımda hepsi tek tek düzeltilir.`,
            `İkinci tasarımda ${ana.ad} tablosunda 1 hücre değişir ve bağlı satırların hepsi yeni adı gösterir.`,
          ],
        };
      },
    },
  ],
  turler: [
    siniflaSor(
      "Sabiti türüyle eşleştir",
      "Sorguda yazılan her sabitin yazımına uygun türü seç.",
      "Tırnak var mı, N var mı, ondalık nokta var mı?",
      () => ({
        siniflar: ["int", "decimal", "nvarchar", "date"],
        durumlar: [
          ["40", "int", "Tırnaksız ve noktasız tam sayıdır."],
          ["12.50", "decimal", "Ondalık noktalı kesin sayıdır."],
          ["N'Çamaşır suyu'", "nvarchar", "N ile başlayan metin sabitidir."],
          [
            "N'2027'",
            "nvarchar",
            "Rakamlardan oluşsa da tırnak içinde olduğu için metindir.",
          ],
          [
            "Son kullanma sütununa yazılan '2027-01-15'",
            "date",
            "Yıl-ay-gün biçiminde bir tarihtir.",
          ],
          ["0.05", "decimal", "Ondalık noktalı kesin sayıdır."],
          ["0", "int", "Sıfır da bir tam sayıdır; tırnağı ve noktası yoktur."],
        ],
      }),
      4,
    ),
    {
      name: "decimal sınırını hesapla",
      make: (r) => {
        const s = int(r, 1, 3);
        const p = int(r, s + 1, s + 4);
        const tam = p - s;
        return {
          kind: "predict",
          title: "decimal sınırını hesapla",
          prompt: `Bir sütun decimal(${p},${s}) türünde. Noktadan önce en çok kaç basamak yazılabilir ve sütuna sığan en büyük değer nedir?`,
          code: [],
          fields: [
            { key: "tam", label: "Noktadan önceki basamak", answer: tam },
            {
              key: "buyuk",
              label: "En büyük değer",
              answer: Number(`${"9".repeat(tam)}.${"9".repeat(s)}`),
              format: "real",
            },
          ],
          traps: [
            {
              values: { tam: p },
              message: `${p} toplam basamak sayısıdır; ${s} basamak noktadan sonraya ayrılır.`,
            },
          ],
          hints: [
            "İlk sayı toplam basamağı, ikinci sayı noktadan sonraki basamağı söyler. Farkını al.",
          ],
          solution: [
            `${p} - ${s} = ${tam} basamak noktadan öncedir.`,
            `En büyük değer bütün basamakların 9 olduğu değerdir: ${"9".repeat(tam)}.${"9".repeat(s)}.`,
          ],
        };
      },
    },
    {
      name: "Sütuna sığmayan basamak",
      make: (r) => {
        const taban = int(r, 1, 90);
        const binde = pick(r, [121, 128, 234, 237, 341, 349, 456, 562, 678]);
        const deger = `${taban}.${binde}`;
        const sonuc = Math.round(taban * 100 + binde / 10) / 100;
        const kesik = Math.floor(taban * 100 + binde / 10) / 100;
        return {
          kind: "predict",
          title: "Sütuna sığmayan basamak",
          prompt: `Fiyat sütunu decimal(10,2). ${deger} değeri yazılırsa sütunda hangi değer durur?`,
          code: [],
          fields: [
            {
              key: "deger",
              label: "Saklanan değer",
              answer: sonuc,
              format: "real",
            },
          ],
          traps: [
            {
              values: { deger: Number(deger) },
              message: "Sütunun ölçeği 2; üçüncü ondalık basamak saklanamaz.",
            },
            ...(kesik !== sonuc
              ? [
                  {
                    values: { deger: kesik },
                    message:
                      "Fazla basamak atılmaz; SQL Server varsayılan olarak yuvarlar.",
                  },
                ]
              : []),
          ],
          hints: [
            "Ölçek 2 ise değer en yakın yüzde bire yuvarlanır. Üçüncü basamağa bak.",
          ],
          solution: [
            `Üçüncü ondalık basamak ${binde % 10}. ${binde % 10 >= 5 ? "5 ya da büyük olduğu için ikinci basamak bir artar" : "5’ten küçük olduğu için ikinci basamak değişmez"}: ${sonuc.toFixed(2)}.`,
          ],
        };
      },
    },
  ],
  pk: [
    siniflaSor(
      "Bu sütun anahtar olabilir mi?",
      "Yalnız tablodaki değerlere bakarak her sütunu değerlendir.",
      "Birincil anahtarda tekrar da NULL da olamaz.",
      (r) => {
        const t = pick(r, [Ogrenci, Urun, Kitap, Calisan]);
        return {
          tablo: t,
          siniflar: [
            "Değerler tekrarsız ve dolu",
            "Tekrar eden değer var",
            "NULL var",
          ],
          durumlar: t.sutunlar.flatMap((s, i): [string, string, string][] => {
            const d = t.satirlar.map((x) => x[i] ?? null);
            const varNull = d.includes(null);
            const doluD = d.filter((x) => x !== null);
            const tekrar = new Set(doluD).size < doluD.length;
            // Hem NULL hem tekrar olan sütunun tek doğru sınıfı yoktur.
            if (varNull && tekrar) return [];
            return [
              [
                s.ad,
                varNull
                  ? "NULL var"
                  : tekrar
                    ? "Tekrar eden değer var"
                    : "Değerler tekrarsız ve dolu",
                varNull
                  ? "En az bir hücre NULL; anahtar olamaz."
                  : tekrar
                    ? `Aynı değer birden çok satırda: ${doluD.find((x, k) => doluD.indexOf(x) !== k)}.`
                    : "Bu veride her değer bir kez geçiyor. Yarın da öyle kalacağı ayrıca düşünülmelidir.",
              ],
            ];
          }),
        };
      },
    ),
    {
      name: "Ad mı, numara mı?",
      make: (r) => {
        const [t, s, d] = pick(r, [
          [Ogrenci, "Ad", "Ayşe"],
          [Kitap, "Yazar", "Selin Acar"],
          [Kitap, "Yazar", "Orhan Tek"],
          [Calisan, "Maas", 54000],
          [Urun, "Fiyat", 64.9],
        ] as [Tablo, string, Deger][]);
        const pk = t.sutunlar[0]?.ad as string;
        const id = pick(r, t.satirlar)[0] as number;
        const n = t.satirlar.filter((x) => x[no(t, s)] === d).length;
        return {
          kind: "predict",
          title: "Ad mı, numara mı?",
          prompt: `Önce WHERE ${s} = ${sabit(d, tur(t, s))}, sonra WHERE ${pk} = ${id} koşulu deneniyor. Her birinde kaç satır döner?`,
          code: [],
          tablo: t,
          fields: [
            { key: "a", label: `${s} ile`, answer: n },
            { key: "b", label: `${pk} ile`, answer: 1 },
          ],
          hints: [
            "Birincil anahtar aynı değeri iki satırda tutamaz; diğer sütunlar tutabilir.",
          ],
          solution: [
            `${s} = ${hucre(d, tur(t, s))} olan ${n} satır var; bu sütun kaydı tek başına tanıtmaz.`,
            `${pk} birincil anahtar olduğu için en çok bir satır bulur.`,
          ],
        };
      },
    },
    sec(
      "Hangi kayıt reddedilir?",
      "Anahtar iki sütunun birlikte değeridir; ikisi birden aynı olan satır var mı?",
      (r) => {
        const ders = ["MAT101", "FIZ102", "BIL103"];
        const ogr = pickDistinct(r, [101, 102, 103, 104, 105], 3);
        const [o1, o2, o3] = ogr as [number, number, number];
        const [d1, d2, d3] = pickDistinct(r, ders, 3) as [
          string,
          string,
          string,
        ];
        const t: Tablo = {
          ad: "DersKaydi",
          sutunlar: [
            { ad: "OgrenciNo", tur: "int", anahtar: "PK" },
            { ad: "DersKodu", tur: "nvarchar(10)", anahtar: "PK" },
            { ad: "Vize", tur: "int", bos: true },
          ],
          satirlar: [
            [o1, d1, 70],
            [o1, d2, null],
            [o2, d1, 85],
            [o3, d3, 60],
          ],
        };
        const yaz = (o: number, d: string, v: string) =>
          `OgrenciNo = ${o}, DersKodu = ${d}, Vize = ${v}`;
        return {
          soru: "Birincil anahtar OgrenciNo ile DersKodu sütunlarının birlikte değeridir. Hangi yeni kayıt reddedilir?",
          dogru: yaz(o1, d2, "90"),
          yanlis: {
            [yaz(o2, d2, "90")]:
              "Öğrenci de ders de tabloda var, ama ikisi aynı satırda birlikte geçmiyor.",
            [yaz(o1, d3, "70")]:
              "Aynı öğrenci başka bir derse yazılabilir; ikili yeni.",
            [yaz(o3, d1, "NULL")]:
              "Vize anahtarın parçası değildir ve NULL olabilir.",
          },
          neden: `${o1} ve ${d2} ikilisi zaten var. Vize değerinin farklı olması anahtarı değiştirmez.`,
          tablo: t,
        };
      },
    ),
  ],
  fk: [
    {
      name: "Kaç kayıt bağlı?",
      make: (r) => {
        const [t, fk, ana] = pick(r, FK);
        const satir = pick(r, ana.satirlar);
        const n = t.satirlar.filter((x) => x[no(t, fk)] === satir[0]).length;
        return {
          kind: "predict",
          title: "Kaç kayıt bağlı?",
          prompt: `${ana.ad} tablosunda ${ana.sutunlar[0]?.ad} = ${satir[0]} olan kayıt “${satir[1]}”. ${t.ad} tablosunda bu kayda bağlı kaç satır var?`,
          code: [],
          tablo: t,
          fields: [{ key: "n", label: "Bağlı satır sayısı", answer: n }],
          hints: [
            `${fk} sütununda ${satir[0]} yazan satırları say. NULL hiçbir kayda bağlı değildir.`,
          ],
          solution: [
            n
              ? `${fk} = ${satir[0]} olan ${n} satır var.`
              : `Hiçbir satırda ${fk} = ${satir[0]} yok. Ana tabloda bağlı kaydı olmayan satır bulunabilir.`,
          ],
        };
      },
    },
    sec(
      "Hangi değer reddedilir?",
      "Yabancı anahtar ya diğer tabloda bulunan bir değer ya da (izin varsa) NULL olur.",
      (r) => {
        const [t, fk, ana] = pick(r, FK);
        const idler = ana.satirlar.map((x) => x[0] as number);
        const yok = Math.max(...idler) + int(r, 1, 5);
        const [a, b] = pickDistinct(r, idler, 2) as [number, number];
        const bosOlur = t.sutunlar[no(t, fk)]?.bos;
        return {
          soru: `${t.ad} tablosuna yeni bir satır ekleniyor. ${ana.ad} tablosunda ${ana.sutunlar[0]?.ad} değerleri ${idler.join(", ")}. ${fk} için hangi değer reddedilir?`,
          dogru: String(yok),
          yanlis: {
            [String(a)]: `${ana.ad} tablosunda ${a} var; bağ kurulabilir.`,
            [String(b)]: `${ana.ad} tablosunda ${b} var; bağ kurulabilir.`,
            ...(bosOlur
              ? {
                  NULL: `${fk} NULL kabul ediyor; satır hiçbir kayda bağlanmadan eklenir.`,
                }
              : {}),
          },
          neden: `${ana.ad} tablosunda ${yok} yok. Yabancı anahtar kısıtı, karşılığı olmayan değeri reddeder.`,
          tablo: t,
        };
      },
    ),
    sec(
      "Hangi kayıt silinebilir?",
      "Silinecek numara diğer tabloda hâlâ kullanılıyor mu?",
      (r) => {
        const [t, fk, ana] = pick(r, [FK[0], FK[1], FK[2]] as [
          Tablo,
          string,
          Tablo,
        ][]);
        const kullanilan = (id: Deger) =>
          t.satirlar.filter((x) => x[no(t, fk)] === id).length;
        const bosta = ana.satirlar.filter((x) => !kullanilan(x[0] ?? null));
        const ad = (x: Deger[]) => `${x[0]} (${x[1]})`;
        const d = pick(r, bosta);
        return {
          soru: `Yabancı anahtar kısıtı varsayılan ayarda. Yalnız bu tabloya bakarak: ${ana.ad} tablosundaki hangi kayıt hata almadan silinebilir?`,
          dogru: ad(d),
          yanlis: Object.fromEntries(
            ana.satirlar
              .filter((x) => kullanilan(x[0] ?? null))
              .map((x) => [
                ad(x),
                `${t.ad} tablosunda bu numarayı kullanan ${kullanilan(x[0] ?? null)} satır var; silme reddedilir.`,
              ]),
          ),
          neden: `${fk} sütununda ${d[0]} hiç geçmiyor; bu kaydı gösteren satır yok.`,
          tablo: t,
        };
      },
    ),
  ],
  null: [
    siniflaSor(
      "Sıfır, boş metin, NULL",
      "Her durumda hücreye ne yazılmalıdır?",
      "Değer biliniyor mu? Biliniyorsa sıfır ya da boş olabilir; bilinmiyorsa NULL kullanılır.",
      () => ({
        siniflar: ["0", "N'' (boş metin)", "NULL"],
        durumlar: [
          ["Rafta hiç ürün kalmadı: Stok", "0", "Stok biliniyor ve sıfır."],
          [
            "Sayım henüz yapılmadı: Stok",
            "NULL",
            "Değer bilinmiyor; sıfır yazmak “kalmadı” demek olur.",
          ],
          [
            "Sınava girmeyen öğrencinin notu henüz belli değil: Ortalama",
            "NULL",
            "Bilinmeyen not sıfır sayılmaz.",
          ],
          [
            "Üyenin e-posta adresi sorulmadı: Eposta",
            "NULL",
            "Adres bilinmiyor.",
          ],
          [
            "Müşteri not alanını bilerek boş bıraktı ve bunu onayladı: SiparisNotu",
            "N'' (boş metin)",
            "Notun boş olduğu biliniyor.",
          ],
          ["Kampanyalı ürün bedava: Fiyat", "0", "Fiyat biliniyor ve sıfır."],
        ],
      }),
    ),
    {
      name: "Hesapta kaç NULL çıkar?",
      make: (r) => {
        const [t, s, op] = pick(r, [
          [Ogrenci, "Ortalama", "+ 1"],
          [Ogrenci, "Ortalama", "* 25"],
          [Kitap, "OduncAlan", "+ 100"],
          [Calisan, "DepartmanId", "* 10"],
          [Urun, "KategoriId", "+ 1"],
        ] as [Tablo, string, string][]);
        const n = t.satirlar.filter((x) => x[no(t, s)] === null).length;
        const h = t.satirlar.length;
        return {
          kind: "predict",
          title: "Hesapta kaç NULL çıkar?",
          prompt:
            "Sorgunun sonucunda kaç satır olur ve kaçında Yeni sütunu NULL olur?",
          code: [`SELECT ${s} ${op} AS Yeni`, `FROM ${t.ad};`],
          tablo: t,
          fields: [
            { key: "satir", label: "Sonuçtaki satır sayısı", answer: h },
            { key: "bos", label: "Yeni değeri NULL olan satır", answer: n },
          ],
          traps: [
            {
              values: { satir: h - n },
              message:
                "NULL çıkan hesap satırı silmez. WHERE olmadığı için bütün satırlar döner.",
            },
            {
              values: { bos: 0 },
              message: "NULL ile yapılan hesabın sonucu da NULL olur.",
            },
          ],
          hints: [`${s} sütununda kaç hücre NULL?`],
          solution: [
            `WHERE yok; ${h} satırın hepsi döner.`,
            `${s} değeri NULL olan ${n} satırda hesap da NULL verir.`,
          ],
        };
      },
    },
    satirMantigi(
      "Doğru, yanlış, bilinmiyor",
      "NULL ile yapılan karşılaştırmanın sonucu ne doğru ne yanlıştır.",
      (r) => {
        const [t, s] = pick(r, NULLU);
        return {
          tablo: { ...t, satirlar: karma(r, t, s) },
          kosul: kk(s, pick(r, ["=", "<>"] as const), dolu(r, t, s)),
        };
      },
    ),
  ],
  araclar: [
    siniflaSor(
      "Hangi üründe geçerli?",
      "Her parçanın hangi üründe geçerli olduğunu seç.",
      "TOP ve köşeli parantez SQL Server’a, LIMIT ve ters tırnak MySQL’e aittir.",
      () => ({
        siniflar: ["Yalnız SQL Server", "Yalnız MySQL", "İkisinde de"],
        durumlar: [
          [
            "SELECT TOP (5) Ad FROM Urun",
            "Yalnız SQL Server",
            "TOP, T-SQL yazımıdır.",
          ],
          [
            "SELECT Ad FROM Urun LIMIT 5",
            "Yalnız MySQL",
            "LIMIT, MySQL yazımıdır; SQL Server kabul etmez.",
          ],
          ["SELECT Ad, Fiyat FROM Urun", "İkisinde de", "Ortak SQL yazımıdır."],
          [
            "SELECT [Raf No] FROM Kitap",
            "Yalnız SQL Server",
            "Köşeli parantez T-SQL’de ad ayırıcıdır.",
          ],
          [
            "SELECT `Raf No` FROM Kitap",
            "Yalnız MySQL",
            "Ters tırnak MySQL’in ad ayırıcısıdır.",
          ],
          [
            "SELECT Ad FROM Urun WHERE Stok = 0",
            "İkisinde de",
            "WHERE ve = iki üründe de aynıdır.",
          ],
        ],
      }),
      4,
    ),
    siniflaSor(
      "Dil mi, sunucu mu, araç mı?",
      "Her cümlenin anlattığı şeyi seç.",
      "Dil yazılır, sunucu çalıştırır, araç yazmana yardım eder.",
      () => ({
        siniflar: ["T-SQL", "SQL Server", "SSMS"],
        durumlar: [
          [
            "Sorgunun yazıldığı dildir.",
            "T-SQL",
            "Dildir; tek başına bir program değildir.",
          ],
          [
            "Tabloları diskte saklar ve sorguyu yürütür.",
            "SQL Server",
            "Veriyi yöneten programdır.",
          ],
          [
            "Kapatılsa bile veritabanı çalışmaya devam eder; yalnız pencere kapanır.",
            "SSMS",
            "SSMS istemci araçtır.",
          ],
          [
            "Durdurulursa bağlı hiçbir program veri okuyamaz.",
            "SQL Server",
            "İstekleri karşılayan taraf odur.",
          ],
          [
            "TOP, DECLARE ve TRY…CATCH gibi yazımları tanımlar.",
            "T-SQL",
            "Bunlar dilin parçalarıdır.",
          ],
          [
            "Sorgu yazmak ve sonucu tabloda görmek için açılan yönetim programıdır.",
            "SSMS",
            "Sorguyu sunucuya gönderen araçtır.",
          ],
        ],
      }),
    ),
    sec(
      "Sorguyu eksiksiz taşı",
      "Satır sınırı SELECT’in yanına gelir; sıralama yerinde kalmalıdır.",
      (r) => {
        const [t, s] = pick(r, SIRALANAN);
        const n = int(r, 2, 5);
        const ad = t.sutunlar[adNo(t)]?.ad;
        const yon = pick(r, ["", " DESC"]);
        const g = `FROM ${t.ad} ORDER BY ${s}${yon}`;
        return {
          soru: "Bu sorgu MySQL için yazılmış. SQL Server’da aynı satırları getiren sorgu hangisidir?",
          kod: [
            `SELECT ${ad}`,
            `FROM ${t.ad}`,
            `ORDER BY ${s}${yon}`,
            `LIMIT ${n};`,
          ],
          dogru: `SELECT TOP (${n}) ${ad} ${g};`,
          yanlis: {
            [`SELECT ${ad} ${g} TOP (${n});`]:
              "TOP sorgunun sonuna değil, SELECT sözcüğünün yanına yazılır.",
            [`SELECT TOP (${n}) ${ad} FROM ${t.ad};`]:
              "Sıralama kaybolmuş; hangi satırların geleceği belli değildir.",
            [`SELECT TOP (${n}) ${ad} FROM ${t.ad} ORDER BY ${s}${yon ? "" : " DESC"};`]:
              "Sıralama yönü ters dönmüş; listenin öbür ucu gelir.",
          },
          neden: `LIMIT ${n} yerine SELECT’in yanına TOP (${n}) yazılır; ORDER BY aynen kalır.`,
          tablo: t,
        };
      },
    ),
  ],
  select: [
    sonucaSorgu(
      "Sonuçtan sorguyu bul",
      "Sütunların hangi sırayla göründüğüne bak.",
      (r) => {
        const t = pick(r, [Urun, Ogrenci, Kitap, Calisan]);
        const [a, b, c] = pickDistinct(
          r,
          t.sutunlar.map((s) => s.ad),
          3,
        ) as [string, string, string];
        return {
          dogru: { tablo: t, sutunlar: [a, b] },
          yanlis: [
            [
              { tablo: t, sutunlar: [b, a] },
              "Sütunlar SELECT’te yazdığın sırayla gelir; burada ters.",
            ],
            [
              { tablo: t, sutunlar: [a, c] },
              `Sonuçta ${c} değil, ${b} sütunu var.`,
            ],
            [{ tablo: t, sutunlar: "*" }, "Yıldız bütün sütunları getirir."],
          ],
        };
      },
    ),
    {
      name: "Sonuç kaç hücre?",
      make: (r) => {
        const t = pick(r, [Urun, Ogrenci, Kitap, Calisan, Uye]);
        const hepsi = r() < 0.4;
        const s = hepsi
          ? t.sutunlar.map((x) => x.ad)
          : pickDistinct(
              r,
              t.sutunlar.map((x) => x.ad),
              int(r, 1, t.sutunlar.length - 1),
            );
        const n = t.satirlar.length;
        return {
          kind: "predict",
          title: "Sonuç kaç hücre?",
          prompt:
            "Sorgu çalıştıktan sonra sonuçta kaç hücre olur, tabloda kaç satır kalır?",
          code: sorguMetni({ tablo: t, sutunlar: hepsi ? "*" : s }),
          tablo: t,
          fields: [
            {
              key: "hucre",
              label: "Sonuçtaki hücre sayısı (NULL dâhil)",
              answer: n * s.length,
            },
            { key: "kalan", label: `${t.ad} tablosundaki satır`, answer: n },
          ],
          traps: [
            {
              values: { kalan: 0 },
              message: "SELECT yalnız okur; tablodan satır eksiltmez.",
            },
          ],
          hints: ["Satır sayısı ile seçilen sütun sayısını çarp."],
          solution: [
            `${n} satır × ${s.length} sütun = ${n * s.length} hücre.`,
            "SELECT tabloyu değiştirmez; satır sayısı aynı kalır.",
          ],
        };
      },
    },
    sec(
      "Unutulan virgül",
      "İki ad arasında virgül yoksa ikincisi ne sayılır?",
      (r) => {
        const [t, a, b] = pick(r, [
          [Urun, "Ad", "Fiyat"],
          [Urun, "Ad", "Stok"],
          [Kitap, "Ad", "Yazar"],
          [Kitap, "Yazar", "Yil"],
          [Ogrenci, "Ad", "Soyad"],
          [Calisan, "AdSoyad", "Maas"],
        ] as [Tablo, string, string][]);
        return {
          soru: `${a} ve ${b} sütunları istenmişti. Araya virgül konmadı. Sonuç nasıl görünür?`,
          kod: [`SELECT ${a} ${b}`, `FROM ${t.ad};`],
          dogru: `Tek sütun gelir: başlığı ${b}, içindeki değerler ${a} değerleridir.`,
          yanlis: {
            [`İki sütun gelir: ${a} ve ${b}.`]:
              "Sütunları ayıran virgüldür; virgül yoksa iki ayrı sütun seçilmiş olmaz.",
            "Sorgu hata verir.":
              "Bu yazım geçerlidir; hata çıkmaması sorunu fark etmeyi zorlaştırır.",
            [`Tek sütun gelir: başlığı ${a}, içindeki değerler ${b} değerleridir.`]:
              "Tam tersi: ilk ad sütundur, ikincisi ona verilen addır.",
          },
          neden: `Virgül olmayınca ${b}, ${a} sütununa verilen takma ad (alias) sayılır; “${a} AS ${b}” yazmakla aynıdır.`,
          tablo: t,
        };
      },
    ),
  ],
  hesap: [
    sonucaSorgu(
      "Hesabı sonuçtan bul",
      "İlk satırdaki değeri tablodaki değerle karşılaştır: artmış mı, azalmış mı, katlanmış mı?",
      (r) => {
        const [t, sol, ad] = pick(r, [
          [Urun, "Stok", "Ad"],
          [Kitap, "Sayfa", "Ad"],
        ] as [Tablo, string, string][]);
        const n = int(r, 2, 9);
        const q = (op: "+" | "-" | "*", sag: number): Sorgu => ({
          tablo: t,
          sutunlar: [ad, { sol, op, sag: String(sag), ad: "Yeni" }],
        });
        const [a, b, c] = pickDistinct(r, ["+", "-", "*"] as const, 3) as [
          "+",
          "-",
          "*",
        ];
        const ISIM = { "+": "eklenmiş", "-": "çıkarılmış", "*": "çarpılmış" };
        return {
          dogru: q(a, n),
          yanlis: [
            [q(b, n), `Bu sorguda ${n} ${ISIM[b]} olurdu.`],
            [q(c, n), `Bu sorguda ${n} ${ISIM[c]} olurdu.`],
            [q(a, n + 1), "İşlem doğru, sayı farklı."],
          ],
        };
      },
    ),
    {
      name: "Tablodaki değer, sonuçtaki değer",
      make: (r) => {
        const satir = pick(r, Urun.satirlar);
        const stok = satir[4] as number;
        const n = pick(r, [5, 10, 20, 50]);
        const kez = int(r, 2, 3);
        return {
          kind: "predict",
          title: "Tablodaki değer, sonuçtaki değer",
          prompt: `Bu sorgu art arda ${kez} kez çalıştırılıyor. Son çalıştırmada YeniStok kaç görünür? Ardından tabloda Stok kaçtır?`,
          code: [
            `SELECT Ad, Stok + ${n} AS YeniStok`,
            "FROM Urun",
            `WHERE UrunId = ${satir[0]};`,
          ],
          tablo: Urun,
          fields: [
            { key: "yeni", label: "Sonuçtaki YeniStok", answer: stok + n },
            { key: "eski", label: "Tablodaki Stok", answer: stok },
          ],
          traps: [
            {
              values: { yeni: stok + n * kez },
              message:
                "Hesap her seferinde tablodaki aynı değerden başlar; sonuçlar birikmez.",
            },
            {
              values: { eski: stok + n },
              message: "SELECT içindeki hesap tabloyu değiştirmez.",
            },
          ],
          hints: ["SELECT tabloya yazar mı?"],
          solution: [
            `Her çalıştırmada ${stok} + ${n} = ${stok + n} hesaplanır.`,
            `Tablodaki Stok değişmez: ${stok}.`,
          ],
        };
      },
    },
    {
      name: "Tam sayı bölmesi",
      make: (r) => {
        const b = pick(r, [2, 4, 5]);
        const a = b * int(r, 1, 9) + int(r, 1, b - 1);
        return {
          kind: "predict",
          title: "Tam sayı bölmesi",
          prompt: "Bu sorgudaki iki sütunun değeri nedir?",
          code: [`SELECT ${a} / ${b} AS Birinci, ${a} / ${b}.0 AS Ikinci;`],
          fields: [
            {
              key: "a",
              label: "Birinci",
              answer: Math.floor(a / b),
              format: "real",
            },
            { key: "b", label: "Ikinci", answer: a / b, format: "real" },
          ],
          traps: [
            {
              values: { a: a / b },
              message: "İki taraf da tam sayı; küsurat atılır.",
            },
            {
              values: { b: Math.floor(a / b) },
              message: `${b}.0 ondalıklı bir sayıdır; küsurat korunur.`,
            },
          ],
          hints: ["İki tam sayının bölümü yine tam sayıdır."],
          solution: [
            `${a} / ${b}: iki tam sayı bölünür, küsurat atılır: ${Math.floor(a / b)}.`,
            `${a} / ${b}.0: bir taraf ondalıklı olduğu için sonuç ${a / b}. Sondaki sıfırların sayısı farklı görünebilir.`,
          ],
        };
      },
    },
  ],
  distinct: [
    {
      name: "DISTINCT ile ve DISTINCT olmadan",
      make: (r) => {
        const [t, s] = pick(r, [
          [Ogrenci, "Sehir"],
          [Ogrenci, "BolumId"],
          [Ogrenci, "Sinif"],
          [Urun, "KategoriId"],
          [Kitap, "Yazar"],
          [Kitap, "Yil"],
          [Calisan, "DepartmanId"],
        ] as [Tablo, string][]);
        const farkli = new Set(t.satirlar.map((x) => x[no(t, s)])).size;
        const bosVar = t.satirlar.some((x) => x[no(t, s)] === null);
        return {
          kind: "predict",
          title: "DISTINCT ile ve DISTINCT olmadan",
          prompt: `Aşağıdaki sorgu bir kez olduğu gibi, bir kez de DISTINCT silinerek çalıştırılıyor. Kaçar satır gelir?`,
          code: [`SELECT DISTINCT ${s}`, `FROM ${t.ad};`],
          tablo: t,
          fields: [
            { key: "d", label: "DISTINCT ile", answer: farkli },
            {
              key: "h",
              label: "DISTINCT olmadan",
              answer: t.satirlar.length,
            },
          ],
          traps: bosVar
            ? [
                {
                  values: { d: farkli - 1 },
                  message: "NULL da sonuçta bir satır olarak yer alır.",
                },
              ]
            : [],
          hints: [
            "Farklı değerleri tek tek yaz; NULL varsa onu da bir kez say.",
          ],
          solution: [
            `Farklı değerler: ${[...new Set(t.satirlar.map((x) => hucre(x[no(t, s)] ?? null, tur(t, s))))].join(", ")}. Toplam ${farkli}.`,
            `DISTINCT olmadan her satır gelir: ${t.satirlar.length}.`,
          ],
        };
      },
    },
    sonucaSorgu(
      "Tekrar nereden geliyor?",
      "Sonuçta kaç sütun var ve aynı değer yineleniyor mu?",
      (r) => {
        const [t, a, b] = pick(r, [
          [Kitap, "Yazar", "Yil"],
          [Kitap, "Yil", "Yazar"],
          [Ogrenci, "BolumId", "Sinif"],
          [Ogrenci, "Ad", "Sinif"],
          [Urun, "KategoriId", "Stok"],
        ] as [Tablo, string, string][]);
        const tek: Sorgu = { tablo: t, sutunlar: [a], farkli: true };
        const cift: Sorgu = { tablo: t, sutunlar: [a, b], farkli: true };
        const duz: Sorgu = { tablo: t, sutunlar: [a] };
        const d = pick(r, [tek, duz]);
        return {
          dogru: d,
          yanlis: (
            [
              [tek, "DISTINCT aynı değeri teke indirirdi; sonuçta tekrar var."],
              [duz, "DISTINCT olmadan aynı değerler yinelenirdi."],
              [
                cift,
                `Bu sorgu iki sütun döndürür ve ${a} ile ${b} ikilisinin tekrarına bakar.`,
              ],
              [
                { tablo: t, sutunlar: [b], farkli: true },
                `Sonuçta ${b} değil, ${a} değerleri var.`,
              ],
            ] as [Sorgu, string][]
          ).filter(([q]) => q !== d),
        };
      },
    ),
    siniflaSor(
      "DISTINCT doğru araç mı?",
      "Her istekte DISTINCT kullanımını değerlendir.",
      "Tekrarın kendisi bilgi mi taşıyor, yoksa yalnız kalabalık mı ediyor?",
      () => ({
        siniflar: ["Gerekli", "Etkisiz", "Yanlış sonuç verir"],
        durumlar: [
          [
            "Öğrencilerin geldiği şehirler, her şehir bir kez",
            "Gerekli",
            "Aynı şehir birden çok öğrencide geçer.",
          ],
          [
            "Bütün öğrenci numaraları (OgrenciNo birincil anahtar)",
            "Etkisiz",
            "Birincil anahtar zaten tekrar etmez.",
          ],
          [
            "Yoklama listesi: SELECT Ad ile her öğrenci için bir satır, adaşlar dâhil",
            "Yanlış sonuç verir",
            "Aynı adlı iki öğrenci tek satıra iner; biri listeden kaybolur.",
          ],
          [
            "Kitaplığa eser vermiş yazarların listesi",
            "Gerekli",
            "Bir yazarın birden çok kitabı olabilir.",
          ],
          [
            "Maaş toplamını elle çıkarmak için bütün maaşlar",
            "Yanlış sonuç verir",
            "Aynı maaşı alan iki kişiden biri kaybolur ve toplam eksik çıkar.",
          ],
          [
            "UrunId ve Ad sütunları birlikte",
            "Etkisiz",
            "UrunId her satırda farklı olduğu için ikili hiç tekrar etmez.",
          ],
        ],
      }),
    ),
  ],
  where: [
    sonucaSorgu(
      "Koşulu sonuçtan bul",
      "Sonuçta sınırdaki değer var mı?",
      (r) => {
        const [t, s] = pick(r, SIRALANAN);
        const d = dolu(r, t, s);
        const q = (op: ">" | ">=" | "<" | "<="): Sorgu => ({
          tablo: t,
          sutunlar: [...adSutunlari(t), s],
          kosul: kk(s, op, d),
        });
        const [a, sinirsiz, ters] = pick(r, [
          [">=", ">", "<="],
          ["<=", "<", ">="],
          [">", ">=", "<"],
          ["<", "<=", ">"],
        ] as const);
        return {
          dogru: q(a),
          yanlis: [
            [
              q(sinirsiz),
              `Sınırdaki ${sabit(d, tur(t, s))} değerinin sonuçta olup olmadığına bak.`,
            ],
            [q(ters), "Karşılaştırma yönü ters."],
            [
              { tablo: t, sutunlar: [...adSutunlari(t), s] },
              "Koşul olmadan bütün satırlar gelirdi.",
            ],
          ],
        };
      },
    ),
    ikiSorgu(
      "Sınır fark eder mi?",
      "Tabloda değeri tam sınıra eşit olan satır var mı?",
      (r) => {
        const [t, s] = pick(r, SIRALANAN);
        const varOlan = r() < 0.6;
        const d = dolu(r, t, s);
        const sinir = varOlan || typeof d === "string" ? d : Math.floor(d) + 1;
        const [x, y] = pick(r, [
          [">", ">="],
          [">=", ">"],
          ["<", "<="],
          ["<=", "<"],
        ] as const);
        const q = (op: typeof x): Sorgu => ({
          tablo: t,
          sutunlar: adSutunlari(t),
          kosul: kk(s, op, sinir),
        });
        return {
          a: q(x),
          b: q(y),
          neden: `${s} değeri tam ${sabit(sinir, tur(t, s))} olan satır varsa yalnız eşitliği içeren işaret onu alır; yoksa iki sorgu aynı sonucu verir.`,
        };
      },
    ),
    sec(
      "Kaybolan satırı geri getir",
      "Eksik satırdaki değer sınıra eşit mi, sınırın öbür yanında mı?",
      (r) => {
        const [t, s] = pick(r, SIRALANAN);
        const satir = pick(r, t.satirlar);
        const d = satir[no(t, s)] as Deger;
        const op = pick(r, [">", "<"] as const);
        const y = sabit(d, tur(t, s));
        const ters = op === ">" ? "<" : ">";
        return {
          soru: `“${satir[adNo(t)]}” satırının da sonuçta görünmesi gerekiyordu. En küçük düzeltme hangisidir?`,
          kod: [
            `SELECT ${adSutunlari(t).join(", ")}`,
            `FROM ${t.ad}`,
            `WHERE ${s} ${op} ${y};`,
          ],
          dogru: `WHERE ${s} ${op}= ${y}`,
          yanlis: {
            [`WHERE ${s} ${ters} ${y}`]:
              "Yön ters döner; sınıra eşit satır yine gelmez.",
            [`WHERE ${s} <> ${y}`]:
              "Bu koşul tam da istenen satırı dışarıda bırakır.",
            "WHERE satırını silmek":
              "Satır gelir, ama istenmeyen bütün satırlar da gelir.",
          },
          neden: `Satırın ${s} değeri tam ${y}. ${op} sınırı almaz; ${op}= alır ve diğer satırlar değişmez.`,
          tablo: t,
        };
      },
    ),
  ],
  mantik: [
    satirMantigi(
      "Koşulu satır satır değerlendir",
      "Önce iki koşulu ayrı ayrı yaz, sonra AND ya da OR ile birleştir.",
      (r) => {
        const [t, a, b] = pick(r, [
          [Ogrenci, kk("Ortalama", ">", 3), kk("Sinif", "<=", 2)],
          [Ogrenci, kk("Sehir", "=", "Ankara"), kk("BolumId", "=", 1)],
          [Kitap, kk("OduncAlan", "=", 2), kk("Sayfa", ">", 200)],
          [Calisan, kk("DepartmanId", "=", 1), kk("Maas", ">", 50000)],
          [Urun, kk("KategoriId", "=", 1), kk("Stok", ">", 0)],
        ] as [Tablo, Kosul, Kosul][]);
        return { tablo: t, kosul: pick(r, [ve, veya])(a, b) };
      },
    ),
    ikiSorgu(
      "AND ile OR arasındaki fark",
      "AND iki koşulu da ister; OR birini yeterli bulur.",
      (r) => {
        const [t, a, b] = pick(r, [
          [Ogrenci, kk("Sinif", ">=", 2), kk("BolumId", "=", 1)],
          [Urun, kk("Fiyat", ">", 30), kk("Stok", ">", 20)],
          [Kitap, kk("Yil", ">", 2010), kk("Sayfa", "<", 200)],
          [Calisan, kk("Maas", ">", 50000), kk("DepartmanId", "=", 2)],
        ] as [Tablo, Kosul, Kosul][]);
        const q = (kosul: Kosul): Sorgu => ({
          tablo: t,
          sutunlar: adSutunlari(t),
          kosul,
        });
        const [x, y] = pick(r, [
          [ve(a, b), veya(a, b)],
          [veya(a, b), ve(a, b)],
          [ve(a, b), ve(b, a)],
          [a, ve(a, b)],
          [veya(a, b), a],
        ] as [Kosul, Kosul][]);
        return {
          a: q(x),
          b: q(y),
          neden:
            "AND eklemek satırları azaltabilir, OR eklemek çoğaltabilir; aynı bağlaçta koşulların sırası sonucu değiştirmez.",
        };
      },
    ),
  ],
  in: [
    ikiSorgu(
      "Aynı anlama mı geliyor?",
      "BETWEEN iki ucu da içerir; IN, eşitliklerin OR ile bağlanmasıdır.",
      (r) => {
        const [t, s] = pick(r, SIRALANAN);
        const d = [
          ...new Set(t.satirlar.map((x) => x[no(t, s)] as Deger)),
        ].sort((x, y) => ((x as number) < (y as number) ? -1 : 1));
        const i = int(r, 0, d.length - 3);
        const alt = d[i] as Deger;
        const ust = d[int(r, i + 2, d.length - 1)] as Deger;
        const q = (kosul: Kosul): Sorgu => ({
          tablo: t,
          sutunlar: adSutunlari(t),
          kosul,
        });
        const arasi: Kosul = { t: "arasi", s, alt, ust };
        const b = pick(r, [
          ve(kk(s, ">=", alt), kk(s, "<=", ust)),
          ve(kk(s, ">", alt), kk(s, "<", ust)),
          ve(kk(s, ">", alt), kk(s, "<=", ust)),
          { t: "icinde", s, liste: [alt, ust] } as Kosul,
        ]);
        return {
          a: q(arasi),
          b: q(b),
          neden: `BETWEEN, ${s} >= alt sınır AND ${s} <= üst sınır demektir. IN yalnız listedeki değerleri alır, aradakileri almaz.`,
        };
      },
    ),
    adetSor(
      "NOT IN kaç satır bırakır?",
      "Sütundaki NULL ve listedeki NULL için sonucu ayrıca düşün.",
      (r) => {
        const [t, s] = pick(r, NULLU);
        const liste: Deger[] = pickDistinct(
          r,
          [...new Set(t.satirlar.map((x) => x[no(t, s)] ?? null))].filter(
            (x) => x !== null,
          ),
          int(r, 1, 2),
        );
        if (r() < 0.3) liste.push(null);
        return {
          tablo: t,
          sutunlar: adSutunlari(t),
          kosul: { t: "icinde", s, liste, degil: true },
        };
      },
      (q) => {
        const k = q.kosul;
        if (k?.t !== "icinde") return null;
        const n = q.tablo.satirlar.filter(
          (x) => !k.liste.includes(x[no(q.tablo, k.s)] ?? null),
        ).length;
        return {
          n,
          ileti: k.liste.includes(null)
            ? "Listede NULL var; hiçbir satır için “listede yok” kesin olarak söylenemez."
            : "Sütunu NULL olan satırda sonuç “bilinmiyor” olur; o satır dönmez.",
        };
      },
    ),
    sonucaSorgu(
      "Aralık mı, liste mi?",
      "Sonuçtaki en küçük ve en büyük değere, sonra aradaki eksiklere bak.",
      (r) => {
        const [t, s] = pick(r, [
          [Urun, "Stok"],
          [Kitap, "Sayfa"],
          [Calisan, "Maas"],
        ] as [Tablo, string][]);
        const d = [
          ...new Set(t.satirlar.map((x) => x[no(t, s)] as number)),
        ].sort((x, y) => x - y);
        const i = int(r, 0, d.length - 3);
        const [alt, orta, ust] = d.slice(i, i + 3) as [number, number, number];
        const q = (kosul: Kosul): Sorgu => ({
          tablo: t,
          sutunlar: [...adSutunlari(t), s],
          kosul,
        });
        const h: [Sorgu, string][] = [
          [
            q({ t: "arasi", s, alt, ust }),
            "BETWEEN iki uç arasındaki bütün değerleri de alırdı.",
          ],
          [
            q({ t: "icinde", s, liste: [alt, ust] }),
            "IN yalnız listedeki iki değeri alırdı.",
          ],
          [
            q({ t: "arasi", s, alt, ust, degil: true }),
            "NOT BETWEEN aralığın dışını getirirdi.",
          ],
          [
            q({ t: "arasi", s, alt: orta, ust }),
            "Alt sınır farklı olurdu; en küçük değere bak.",
          ],
        ];
        const k = int(r, 0, 3);
        return {
          dogru: (h[k] as [Sorgu, string])[0],
          yanlis: h.filter((_, j) => j !== k),
        };
      },
    ),
  ],
  like: [
    sonucaSorgu(
      "Deseni sonuçtan bul",
      "Harf başta mı, sonda mı, herhangi bir yerde mi?",
      (r) => {
        const [t, s, p] = pick(r, [
          [Urun, "Ad", "S"],
          [Urun, "Ad", "a"],
          [Urun, "Ad", "M"],
          [Kitap, "Ad", "deniz"],
          [Kitap, "Ad", "K"],
          [Ogrenci, "Ad", "e"],
          [Ogrenci, "Soyad", "K"],
          [Calisan, "AdSoyad", "L"],
        ] as [Tablo, string, string][]);
        const q = (desen: string): Sorgu => ({
          tablo: t,
          sutunlar: t === Ogrenci ? ["OgrenciNo", s] : [s],
          kosul: { t: "benzer", s, desen },
        });
        const h: [Sorgu, string][] = [
          [q(`${p}%`), `Bu desen “${p}” ile başlayanları arar.`],
          [q(`%${p}`), `Bu desen “${p}” ile bitenleri arar.`],
          [q(`%${p}%`), `Bu desen içinde “${p}” geçenlerin hepsini arar.`],
          [q(`_${p}%`), `Bu desende “${p}” ikinci karakterden başlamalıdır.`],
        ];
        const k = int(r, 0, 3);
        return {
          dogru: (h[k] as [Sorgu, string])[0],
          yanlis: h.filter((_, j) => j !== k),
        };
      },
    ),
    ikiSorgu(
      "Desen daralırsa",
      "Bir desene uyan her metin diğerine de uyuyor mu?",
      (r) => {
        const [t, s, x, y] = pick(r, [
          [Urun, "Ad", "S%", "%S%"],
          [Urun, "Ad", "%suyu%", "%suyu"],
          [Urun, "Ad", "M%", "Ma%"],
          [Urun, "Ad", "S_t", "S%"],
          [Kitap, "Ad", "Deniz%", "Deniz %"],
          [Kitap, "Yazar", "%Tek", "%e%"],
          [Ogrenci, "Soyad", "K%", "%a%"],
          [Ogrenci, "Ad", "%e", "%e%"],
        ] as [Tablo, string, string, string][]);
        const [p1, p2] = r() < 0.5 ? [x, y] : [y, x];
        const q = (desen: string): Sorgu => ({
          tablo: t,
          sutunlar: t === Ogrenci ? ["OgrenciNo", s] : [s],
          kosul: { t: "benzer", s, desen },
        });
        return {
          a: q(p1),
          b: q(p2),
          neden:
            "% sıfır karaktere de uyar. Bu yüzden %S% deseni S ile başlayanları da bulur; tersi doğru değildir.",
        };
      },
    ),
    siniflaSor(
      "Metin desene uyar mı?",
      "Her metnin desene uyup uymadığını seç.",
      "_ tam bir karakter ister. [..] listedeki bir karakteri, [^..] listede olmayan bir karakteri kabul eder.",
      (r) => {
        const [desen, okunus, metinler] = pick(r, [
          [
            "S_t",
            "S, ardından tam bir karakter, sonra t; başka hiçbir şey yok",
            ["Süt", "Set", "Suat", "St", "Sütlaç"],
          ],
          [
            "[KM]a%",
            "ilk harf K ya da M, ikinci harf a, sonrası serbest",
            ["Makarna", "Kaya", "Mert", "Ka", "akar"],
          ],
          [
            "_a%",
            "herhangi bir karakter, ardından a, sonrası serbest",
            ["Kaya", "Can", "Ada", "a", "Ayran"],
          ],
          [
            "%[0-9]",
            "başı serbest, son karakter bir rakam",
            ["Raf 3", "Raf A", "3. raf", "2027", "Raf"],
          ],
          [
            "[^A]%",
            "ilk karakter A dışında bir karakter, sonrası serbest",
            ["Bora", "Ayşe", "Zeynep", "Ali", "Elif"],
          ],
          [
            "K__%",
            "K, ardından en az iki karakter",
            ["Koç", "Kaya", "Ko", "K", "Kılıç"],
          ],
        ] as [string, string, string[]][]);
        return {
          soru: `LIKE N'${desen}' deseni bu metinlere uyar mı?`,
          kod: [`WHERE Metin LIKE N'${desen}'`],
          siniflar: ["Uyar", "Uymaz"],
          durumlar: metinler.map((m) => {
            const uyar = benzerMi(m, desen);
            return [
              m,
              uyar ? "Uyar" : "Uymaz",
              `Desenin anlamı: ${okunus}. “${m}” bu tarife ${uyar ? "uyuyor" : "uymuyor"}.`,
            ];
          }),
        };
      },
      4,
    ),
  ],
  isnull: [
    satirMantigi(
      "= NULL ile IS NULL",
      "Eşitlik NULL ile hiçbir zaman “doğru” vermez; IS NULL doğru ya da yanlış verir.",
      (r) => {
        const [t, s] = pick(r, NULLU);
        return {
          tablo: { ...t, satirlar: karma(r, t, s) },
          kosul: pick(r, [kk(s, "=", null), bos(s), bos(s, true)]),
        };
      },
    ),
    ikiSorgu(
      "NULL satırları hangi sorguda?",
      "NULL satırı <> koşulundan geçemez.",
      (r) => {
        const [t, s] = pick(r, NULLU);
        const d = dolu(r, t, s);
        const q = (kosul: Kosul): Sorgu => ({
          tablo: t,
          sutunlar: adSutunlari(t),
          kosul,
        });
        const [a, b] = pick(r, [
          [kk(s, "<>", d), veya(kk(s, "<>", d), bos(s))],
          [veya(kk(s, "=", d), bos(s)), kk(s, "=", d)],
          [kk(s, "<>", d), { t: "degil", a: kk(s, "=", d) }],
          [bos(s, true), kk(s, "<>", d)],
          [bos(s), kk(s, "=", d)],
        ] as [Kosul, Kosul][]);
        return {
          a: q(a),
          b: q(b),
          neden: `${s} değeri NULL olan satır, =, <> ve NOT ile kurulan koşullardan geçmez. Onu yalnız IS NULL getirir.`,
        };
      },
    ),
    sec(
      "Boş gelen listeyi düzelt",
      "Karşılaştırma işareti yerine NULL için ayrılmış yazımı kullan.",
      (r) => {
        const [t, s] = pick(r, NULLU);
        const eksik = r() < 0.5;
        const n = t.satirlar.filter(
          (x) => (x[no(t, s)] === null) === eksik,
        ).length;
        return {
          soru: `${s} değeri ${eksik ? "olmayan" : "dolu olan"} ${n} satır bekleniyordu, sonuç boş geldi. Koşul nasıl düzeltilir?`,
          kod: [
            `SELECT ${adSutunlari(t).join(", ")}`,
            `FROM ${t.ad}`,
            `WHERE ${s} ${eksik ? "=" : "<>"} NULL;`,
          ],
          dogru: `WHERE ${s} IS ${eksik ? "" : "NOT "}NULL`,
          yanlis: {
            [`WHERE ${s} = N'NULL'`]:
              "Bu, NULL sözcüğünü metin olarak arar; eksik değeri bulmaz.",
            [`WHERE NOT ${s} = NULL`]:
              "Bilinmiyor sonucunun tersi de bilinmiyordur; sonuç yine boştur.",
            [`WHERE ${s} IS ${eksik ? "NOT " : ""}NULL`]:
              "Bu, istenenin tam tersini getirir.",
          },
          neden:
            "=, <> ve NOT, NULL ile “bilinmiyor” verir. IS NULL ve IS NOT NULL ise her satırda doğru ya da yanlış verir.",
          tablo: t,
        };
      },
    ),
  ],
  order: [
    sonucaSorgu(
      "Sıralamayı sonuçtan bul",
      "İlk iki satırdaki değerlere bak: artıyor mu, azalıyor mu, hangi sütunda?",
      (r) => {
        const [t, a, b] = pick(r, [
          [Urun, "Stok", "UrunId"],
          [Kitap, "Sayfa", "KitapId"],
          [Calisan, "IseGiris", "CalisanId"],
        ] as [Tablo, string, string][]);
        const q = (sutun: string, azalan: boolean): Sorgu => ({
          tablo: t,
          sutunlar: [b, a],
          // Eşit değerlerde sıra kimlikle kesinleşir.
          sirala:
            sutun === b
              ? [{ sutun, azalan }]
              : [{ sutun, azalan }, { sutun: b }],
        });
        const h: [Sorgu, string][] = [
          [q(a, true), `Bu sorguda ${a} büyükten küçüğe giderdi.`],
          [q(a, false), `Bu sorguda ${a} küçükten büyüğe giderdi.`],
          [q(b, true), `Bu sorgu ${b} sütununa göre sıralar.`],
        ];
        const k = int(r, 0, 2);
        return {
          dogru: (h[k] as [Sorgu, string])[0],
          yanlis: h.filter((_, j) => j !== k),
        };
      },
    ),
    {
      name: "Kaçıncı sırada?",
      make: (r) => {
        const [t, s] = pick(r, [
          [Urun, "Stok"],
          [Kitap, "Sayfa"],
          [Calisan, "IseGiris"],
          [Calisan, "Maas"],
          [Ogrenci, "Ortalama"],
        ] as [Tablo, string][]);
        const azalan = r() < 0.5;
        const pk = t.sutunlar[0]?.ad as string;
        const q: Sorgu = {
          tablo: t,
          sutunlar: [...new Set([pk, ...adSutunlari(t), s])],
          sirala: [{ sutun: s, azalan }, { sutun: pk }],
        };
        const kaynak = sorguSonucu(q).kaynak;
        const i = int(r, 0, kaynak.length - 1);
        const satir = t.satirlar[kaynak[i] as number] as Deger[];
        return {
          kind: "predict",
          title: "Kaçıncı sırada?",
          prompt: `Sonuçta “${satir[adNo(t)]}” (${pk} = ${satir[0]}) kaçıncı satırda olur?`,
          code: sorguMetni(q),
          tablo: t,
          fields: [{ key: "sira", label: "Satır numarası", answer: i + 1 }],
          traps: [
            {
              values: { sira: kaynak.length - i },
              message: azalan
                ? "DESC büyükten küçüğe dizer; ters yönde saydın."
                : "Yön yazılmamışsa küçükten büyüğe dizilir; ters yönde saydın.",
            },
          ],
          hints: [
            `Bu satırdan önce gelecek satırları say. ${s} eşitse ${pk} sırayı belirler; NULL en küçük sayılır.`,
          ],
          solution: [
            `Sıra: ${kaynak.map((k) => `${(t.satirlar[k] as Deger[])[adNo(t)]} (${hucre(t.satirlar[k]?.[no(t, s)] ?? null, tur(t, s))})`).join(", ")}.`,
          ],
        };
      },
    },
    siniflaSor(
      "Satır sırası kesin mi?",
      "Yalnız bu veriye bakarak her sorgudaki satır sırasını değerlendir.",
      "ORDER BY yoksa hiçbir sıra garanti değildir. Varsa, eşit değerli satırların kendi arasındaki sıraya bak.",
      (r) => {
        const t = pick(r, [Urun, Kitap, Calisan, Ogrenci]);
        const pk = t.sutunlar[0]?.ad as string;
        const tekrar = (s: string) =>
          new Set(t.satirlar.map((x) => x[no(t, s)])).size < t.satirlar.length;
        const T: [string, string] = [
          "Sıra kesin",
          "Eşitlerin kendi arasındaki sırası belirsiz",
        ];
        const s = pick(
          r,
          t.sutunlar.filter((x) => tekrar(x.ad)).map((x) => x.ad),
        );
        const s2 = pick(
          r,
          t.sutunlar.slice(1).map((x) => x.ad),
        );
        return {
          tablo: t,
          siniflar: [...T, "Hiçbir sıra garanti değil"],
          durumlar: [
            [
              `SELECT * FROM ${t.ad}`,
              "Hiçbir sıra garanti değil",
              "ORDER BY yok.",
            ],
            [
              `SELECT * FROM ${t.ad} ORDER BY ${s}`,
              T[1],
              `${s} sütununda aynı değeri taşıyan satırlar var.`,
            ],
            [
              `SELECT * FROM ${t.ad} ORDER BY ${s2} DESC, ${pk}`,
              T[0],
              `${pk} her satırda farklı olduğu için eşitlik kalmaz.`,
            ],
          ],
        };
      },
    ),
  ],
  top: [
    sonucaSorgu(
      "TOP sorgusunu sonuçtan bul",
      "Kaç satır var ve listenin hangi ucundan alınmış?",
      (r) => {
        const [t, s] = pick(r, [
          [Urun, "Stok"],
          [Kitap, "Sayfa"],
          [Calisan, "IseGiris"],
        ] as [Tablo, string][]);
        const n = int(r, 2, 3);
        const azalan = r() < 0.5;
        const pk = t.sutunlar[0]?.ad as string;
        const q = (k: number, y: boolean, sutun = s): Sorgu => ({
          tablo: t,
          sutunlar: [pk, s],
          ust: { n: k },
          sirala:
            sutun === pk
              ? [{ sutun, azalan: y }]
              : [{ sutun, azalan: y }, { sutun: pk }],
        });
        return {
          dogru: q(n, azalan),
          yanlis: [
            [q(n, !azalan), "Bu sorgu listenin öbür ucundan alır."],
            [q(n + 1, azalan), `Bu sorgu ${n + 1} satır getirir.`],
            [q(n, azalan, pk), `Bu sorgu ${s} yerine ${pk} sırasını kullanır.`],
          ],
        };
      },
    ),
    ikiSorgu(
      "WITH TIES fark yaratır mı?",
      "Son alınan satırla aynı değeri taşıyan başka satır dışarıda kaldı mı?",
      (r) => {
        const [t, s] = pick(r, [
          [Calisan, "Maas"],
          [Urun, "Fiyat"],
          [Kitap, "Yil"],
          [Ogrenci, "Sinif"],
        ] as [Tablo, string][]);
        const n = int(r, 1, 4);
        const azalan = r() < 0.6;
        const pk = t.sutunlar[0]?.ad as string;
        const q = (esitlerle: boolean): Sorgu => ({
          tablo: t,
          sutunlar: [pk, s],
          ust: { n, esitlerle },
          sirala: [{ sutun: s, azalan }],
        });
        return {
          a: q(false),
          b: q(true),
          neden: `Düz TOP tam ${n} satırda keser; eşitlerden hangisinin alınacağı garanti değildir. WITH TIES, ${n}. satırla aynı ${s} değerini taşıyanların hepsini ekler.`,
        };
      },
    ),
    boslukSor(
      "Eşitlikte kimse kaybolmasın",
      "Satır sayısını yaz, sonra eşitleri de isteyen iki sözcüğü ekle.",
      (r) => {
        const [t, s, en] = pick(r, [
          [Calisan, "Maas", "en yüksek maaşlı"],
          [Urun, "Fiyat", "en pahalı"],
          [Kitap, "Yil", "en yeni"],
        ] as [Tablo, string, string][]);
        const n = int(r, 2, 5);
        return {
          soru: `İstek: ${en} ${n} kayıt; ${n}. kayıtla eşit olanlar da listede kalsın. Boşluğu tamamla.`,
          tablo: t,
          kod: [
            `SELECT ___ ${t.sutunlar[adNo(t)]?.ad}, ${s}`,
            `FROM ${t.ad}`,
            `ORDER BY ${s} DESC;`,
          ],
          kabul: [[`TOP (${n}) WITH TIES`, `TOP ${n} WITH TIES`]],
          neden: `WITH TIES, ORDER BY sütununda ${n}. satırla aynı değeri taşıyan satırları da ekler. Bu yüzden ORDER BY zorunludur.`,
          tuzak: [
            {
              blank: 0,
              values: [`TOP (${n})`, `TOP ${n}`],
              message:
                "Bu yazım tam bu sayıda satır alır; eşit olanlardan biri dışarıda kalabilir.",
            },
          ],
        };
      },
    ),
  ],
};

/** NULL satırlarından en çok ikisi, geri kalanı dolu: sınıflandırma sorusunda her iki durum da çıksın. */
function karma(r: R, t: Tablo, s: string): Deger[][] {
  const n = no(t, s);
  const bosu = pickDistinct(
    r,
    t.satirlar.filter((x) => x[n] === null),
    2,
  );
  const dolusu = pickDistinct(
    r,
    t.satirlar.filter((x) => x[n] !== null),
    3,
  );
  return t.satirlar.filter((x) => bosu.includes(x) || dolusu.includes(x));
}

/** Dersin üç düzeyi; pekiştirme ailesi varsa sona eklenir ve üreteç sürümü 2 olur. */
export const uygulama = (
  id: string,
  kolay: Family[],
  orta: Family[],
  zor: Family[],
): ExerciseGenerator[] =>
  (
    [
      ["kolay", "Kolay", kolay],
      ["orta", "Orta", orta],
      ["zor", "Zor", zor],
    ] as [string, Exercise["level"], Family[]][]
  ).map(([on, duzey, aile], i) => {
    const ek = PEKISTIRME[id]?.[i];
    return generator(
      `${on}-${id}`,
      ek ? 2 : 1,
      duzey,
      onBilgiEkle(id, ek ? [...aile, ek] : aile),
    );
  });
