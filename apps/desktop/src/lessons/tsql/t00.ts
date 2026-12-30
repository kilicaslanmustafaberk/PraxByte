/** T00: Veritabanına başlangıç. Daha önce hiç veritabanı kullanmamış öğrenci için. */
import { int, type LessonContent, pick } from "../types.ts";
import { boslukSor, dersler, kk, ms, satirSor, secSor } from "./ortak.ts";
import { uygulama } from "./pekistirme.ts";
import { type Deger, hucre, type Tablo } from "./tablo.ts";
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

const DORT = [Urun, Ogrenci, Kitap, Calisan];
const deger = (t: Tablo, satir: Deger[], ad: string) => {
  const n = t.sutunlar.findIndex((s) => s.ad === ad);
  return hucre(satir[n] ?? null, t.sutunlar[n]?.tur ?? "");
};

/** Bir satırı tanımlayan iki sütundan üçüncüsünü okutur. */
const hucreOku = (ad: string) => ({
  name: ad,
  make: (r: () => number) => {
    const t = pick(r, DORT);
    const satir = pick(r, t.satirlar);
    const pk = t.sutunlar[0]?.ad as string;
    const s = pick(
      r,
      t.sutunlar
        .slice(1)
        .filter(
          (x) => x.tur === "int" || x.tur === "tinyint" || x.tur === "smallint",
        ),
    );
    const n = t.sutunlar.indexOf(s);
    // NULL yazılamayacağı için dolu bir hücre seçilir.
    const dolu =
      satir[n] === null
        ? (t.satirlar.find((x) => x[n] !== null) as Deger[])
        : satir;
    return {
      kind: "predict" as const,
      title: ad,
      prompt: `${pk} değeri ${dolu[0]} olan satırı bul. Bu satırın ${s.ad} sütununda ne yazıyor?`,
      code: [],
      tablo: t,
      fields: [{ key: "deger", label: s.ad, answer: Number(dolu[n]) }],
      hints: ["Önce satırı bul, sonra o satırda sütun başlığının altına bak."],
      solution: [
        `${pk} = ${dolu[0]} olan satır tablonun ${t.satirlar.indexOf(dolu) + 1}. satırıdır.`,
        `Bu satırla ${s.ad} sütununun kesiştiği hücrede ${dolu[n]} yazar.`,
      ],
    };
  },
});

const sayimSor = (ad: string) => ({
  name: ad,
  make: (r: () => number) => {
    const t = pick(r, [...DORT, Kategori, Bolum, Uye, Departman]);
    return {
      kind: "predict" as const,
      title: ad,
      prompt: `${t.ad} tablosunda kaç kayıt ve kaç sütun var?`,
      code: [],
      tablo: t,
      fields: [
        {
          key: "satir",
          label: "Kayıt (satır) sayısı",
          answer: t.satirlar.length,
        },
        { key: "sutun", label: "Sütun sayısı", answer: t.sutunlar.length },
      ],
      traps: [
        {
          values: { satir: t.satirlar.length + 1 },
          message:
            "Başlık satırı kayıt değildir; yalnız altındaki satırları say.",
        },
        {
          values: { satir: t.sutunlar.length, sutun: t.satirlar.length },
          message: "Satır ile sütunu karıştırdın: satır yatay, sütun dikeydir.",
        },
      ],
      hints: ["Başlıkların olduğu satır kayıt sayılmaz."],
      solution: [
        `Başlığın altında ${t.satirlar.length} satır var; her biri bir kayıttır.`,
        `Sütunlar: ${t.sutunlar.map((s) => s.ad).join(", ")}. Toplam ${t.sutunlar.length}.`,
      ],
    };
  },
});

const LISTE: LessonContent[] = [
  {
    id: "tsql.t00-veri-ve-veritabani",
    topic: "tsql.T00.veri-ve-veritabani",
    why: "Bir marketin ürünlerini, satışlarını ve müşterilerini tek dosyada tutmaya başladığında kısa sürede aynı bilgiyi birçok yerde düzeltmek zorunda kalırsın. Veritabanı bu sorunu çözmek için vardır.",
    use: "Okul kayıt sistemi, banka hesabı, kargo takibi, internet mağazası: bilgiyi saklayan ve birçok kişiye aynı anda sunan hemen her uygulama bir veritabanı kullanır.",
    terms: [
      {
        tr: "Veri",
        en: "data",
        meaning: "Kaydedilen ham bilgi: bir ad, bir fiyat, bir tarih.",
      },
      {
        tr: "Veritabanı",
        en: "database",
        meaning: "Birbiriyle ilgili verilerin düzenli olarak saklandığı yer.",
      },
      {
        tr: "Veritabanı yönetim sistemi",
        en: "database management system, DBMS",
        meaning:
          "Veritabanını oluşturan, koruyan ve sorgulara cevap veren yazılım. SQL Server ve MySQL birer DBMS yazılımıdır.",
      },
      {
        tr: "Sorgu",
        en: "query",
        meaning: "Veritabanına yazılan soru ya da istek.",
      },
    ],
    intro: [
      {
        heading: "Veri ile veritabanı arasındaki fark",
        paragraphs: [
          "“12.50” tek başına yalnız bir sayıdır. “Ayran, 12.50, stokta 40 tane” dediğimizde bu veriler bir ürünü anlatır. Veritabanı böyle kayıtları düzenli tutar; hangi sayının fiyat, hangisinin stok olduğu bellidir.",
          "Aşağıda bir marketin ürün tablosu var. Bu derslerde aynı marketi, bir üniversiteyi, bir kütüphaneyi ve bir şirketin personel kayıtlarını kullanacağız.",
        ],
        sql: { tablolar: [Urun] },
      },
      {
        heading: "Veritabanı ile onu yöneten program aynı şey değildir",
        paragraphs: [
          "Veritabanı saklanan bilgidir. Onu yöneten yazılıma DBMS denir. Kütüphane örneğiyle düşün: kitaplar ve kayıtlar veritabanıdır; isteğini alıp doğru kitabı bulan, kuralları uygulayan görevli ise DBMS yazılımıdır.",
          "Sen dosyayı kendin açıp aramazsın. “Stoku biten ürünleri göster” diye bir sorgu gönderirsin, DBMS sonucu bulup döndürür.",
        ],
        table: {
          head: ["Kavram", "Market örneğinde karşılığı"],
          rows: [
            ["Veri", "12.50"],
            ["Kayıt", "Ayran, 12.50, stok 40"],
            ["Veritabanı", "Bütün ürünler, kategoriler ve satışlar"],
            ["DBMS", "SQL Server"],
            ["Sorgu", "Stoku 0 olan ürünler hangileri?"],
          ],
        },
      },
    ],
    details: [
      {
        heading: "Neden bir hesap tablosu yetmez?",
        paragraphs: [
          "Küçük bir liste için hesap tablosu yeterlidir. İş büyüyünce üç sorun çıkar: aynı anda birçok kişi yazmak ister, yanlış türde veri girilir (fiyat yerine “pahalı” gibi) ve aynı bilgi birçok yerde tekrarlanır.",
          "DBMS aynı anda gelen istekleri düzenler, tanımlanan kurallara uymayan kaydı reddeder ve kimin neyi görebileceğini yönetir. Kurallar kendiliğinden oluşmaz; tabloyu tasarlayan kişi onları tanımlar.",
        ],
      },
      {
        heading: "Sunucu ve istemci",
        paragraphs: [
          "SQL Server çoğunlukla sunucu (server) olarak çalışır: isteği bekler ve cevap verir. İsteği gönderen program istemcidir (client). İkisi aynı bilgisayarda da olabilir, farklı bilgisayarlarda da.",
        ],
      },
    ],
    realWorld: [
      "Kasada barkod okutulduğunda kasa programı veritabanına “bu barkodun fiyatı ne?” diye sorar. Fiyat merkezde bir kez değiştirilir, bütün kasalar yeni fiyatı görür.",
      "Okulun öğrenci işleri bir adresi düzelttiğinde kütüphane de yeni adresi görür; çünkü ikisi aynı kayda bakar.",
    ],
    mistakes: [
      {
        mistake: "SQL Server yazılımına “veritabanı” demek",
        why: "Günlük konuşmada ikisi karışır.",
        fix: "SQL Server yönetim sistemidir. Aynı SQL Server içinde market ve okul gibi birden çok veritabanı bulunabilir.",
      },
      {
        mistake:
          "Veritabanının yanlış veriyi kendiliğinden anlayacağını sanmak",
        why: "DBMS yalnız kendisine tanımlanan kuralları denetler. Fiyatın 125 yerine 12.50 olması gerektiğini bilemez.",
        fix: "Tür, zorunluluk ve anahtar kurallarını tabloyu tasarlarken yaz.",
      },
    ],
    exercises: uygulama(
      "veri",
      [
        secSor("Kavramı bul", "Saklanan bilgi mi, onu yöneten yazılım mı?", [
          {
            soru: "SQL Server aşağıdakilerden hangisidir?",
            dogru: "Veritabanı yönetim sistemi (DBMS)",
            yanlis: {
              "Tek bir tablo": "Tablo, veritabanının içindeki bir parçadır.",
              "Bir sorgu": "Sorgu, SQL Server yazılımına gönderdiğin istektir.",
            },
            neden:
              "SQL Server veritabanlarını oluşturur, korur ve sorguları cevaplar.",
          },
          {
            soru: "Bir marketin bütün ürün, kategori ve satış kayıtlarının düzenli tutulduğu yere ne denir?",
            dogru: "Veritabanı",
            yanlis: {
              Veri: "Veri tek tek bilgilerdir; düzenli bütününe veritabanı denir.",
              İstemci: "İstemci, istek gönderen programdır.",
            },
            neden: "Birbiriyle ilgili kayıtların düzenli bütünü veritabanıdır.",
          },
          {
            soru: "“Stoku biten ürünleri göster” isteğine ne denir?",
            dogru: "Sorgu",
            yanlis: {
              Kayıt: "Kayıt, tek bir ürünün satırıdır.",
              DBMS: "DBMS bu isteği cevaplayan yazılımdır.",
            },
            neden: "Veritabanına yöneltilen soru ya da istek sorgudur.",
          },
        ]),
        secSor("Doğru mu?", "Kuralı kimin tanımladığını düşün.", [
          {
            soru: "Aynı SQL Server içinde hem market hem okul veritabanı bulunabilir mi?",
            dogru: "Evet, bir SQL Server birden çok veritabanını yönetebilir.",
            yanlis: {
              "Hayır, her veritabanı için ayrı SQL Server kurulur.":
                "Bir SQL Server örneği birden çok veritabanı barındırabilir.",
            },
            neden:
              "DBMS ile veritabanı farklı şeylerdir; biri diğerlerini yönetir.",
          },
          {
            soru: "Kasiyer ayranın fiyatını yanlışlıkla 125 yazdı. Fiyat sütunu sayı kabul ediyor, başka kural yok. Ne olur?",
            dogru: "Kayıt kabul edilir; 125 geçerli bir sayıdır.",
            yanlis: {
              "SQL Server fiyatın yanlış olduğunu anlar ve reddeder.":
                "DBMS yalnız tanımlanan kuralları denetler.",
            },
            neden:
              "Kural yoksa mantık hatası yakalanmaz. İleride CHECK kuralıyla üst sınır koymayı göreceksin.",
          },
        ]),
      ],
      [sayimSor("Kayıt ve sütun say"), hucreOku("Tablodan bilgi bul")],
      [
        secSor(
          "Hangisi daha uygun?",
          "Kaç kişi yazıyor, kurallar gerekli mi, bilgi tekrar ediyor mu?",
          [
            {
              soru: "On kasalı bir market, fiyatları ortak kullanacak ve bütün kasalar aynı anda satış yazacak. Hangisi uygundur?",
              dogru: "Ortak bir veritabanı",
              yanlis: {
                "Her kasada ayrı bir hesap tablosu dosyası":
                  "Fiyat değişince on dosyayı da düzeltmek gerekir; satışlar da ayrı kalır.",
                "Tek bir metin dosyası":
                  "Aynı anda yazma ve kural denetimi için uygun değildir.",
              },
              neden:
                "Aynı anda yazma, tek fiyat bilgisi ve kural denetimi birlikte gerekiyor.",
            },
            {
              soru: "Tek başına kullanacağın, yedi kalemlik bir alışveriş listesi tutacaksın. Hangisi yeterlidir?",
              dogru: "Basit bir liste ya da hesap tablosu",
              yanlis: {
                "SQL Server kurup tablo tasarlamak":
                  "Çalışır, ama ihtiyaçtan çok daha büyük bir çözümdür.",
              },
              neden:
                "Paylaşım, kural ve büyük veri yoksa veritabanı gereksiz iş çıkarır.",
            },
          ],
        ),
        secSor(
          "İsteği kim yapıyor?",
          "İstek gönderen istemci, cevap veren sunucudur.",
          [
            {
              soru: "Kasa programı SQL Server yazılımına ürün fiyatını soruyor. Bu durumda kasa programı nedir?",
              dogru: "İstemci (client)",
              yanlis: {
                "Sunucu (server)":
                  "Sunucu, isteği cevaplayan taraftır; burada SQL Server.",
                Veritabanı: "Veritabanı saklanan bilgidir, istek göndermez.",
              },
              neden: "İsteği gönderen taraf istemcidir.",
            },
            {
              soru: "SQL Server ile sorgu yazdığın program aynı bilgisayarda. Yine de sunucu ve istemciden söz edilebilir mi?",
              dogru: "Evet, bunlar bilgisayar değil görev adlarıdır.",
              yanlis: {
                "Hayır, sunucu mutlaka ayrı bir bilgisayardır.":
                  "Aynı bilgisayarda iki program da bu görevleri üstlenebilir.",
              },
              neden:
                "Bekleyip cevap veren sunucu, istek gönderen istemcidir; yerleri önemli değildir.",
            },
          ],
        ),
      ],
    ),
    sources: [
      ms(
        "sql-server/what-is-sql-server",
        "What is SQL Server?",
        "SQL Server ve Database Engine tanımı",
      ),
      ms(
        "relational-databases/databases/databases",
        "Databases",
        "Veritabanı ve örnek (instance)",
      ),
    ],
  },
  {
    id: "tsql.t00-tablo-satir-sutun",
    topic: "tsql.T00.tablo-satir-sutun",
    why: "Sorgu yazarken her zaman “hangi tablo, hangi sütun, hangi satırlar?” diye düşüneceksin. Bu üç sözcük bütün derslerin temelidir.",
    use: "Bir ürün listesini okurken, bir formun hangi bilgileri isteyeceğine karar verirken ya da başkasının hazırladığı bir veritabanını tanırken.",
    terms: [
      {
        tr: "Tablo",
        en: "table",
        meaning: "Aynı türden kayıtların tutulduğu satır ve sütun düzeni.",
      },
      {
        tr: "Satır",
        en: "row",
        meaning: "Tek bir kayıt: bir ürün, bir öğrenci.",
      },
      {
        tr: "Sütun",
        en: "column",
        meaning: "Her kayıtta bulunan bir özellik: fiyat, ad, tarih.",
      },
      {
        tr: "İlişkisel veritabanı",
        en: "relational database",
        meaning:
          "Veriyi tablolarda tutan ve tabloları ortak değerlerle birbirine bağlayan veritabanı.",
      },
    ],
    intro: [
      {
        heading: "Satır bir kayıt, sütun bir özelliktir",
        paragraphs: [
          "Öğrenci tablosunda her satır bir öğrencidir. Ad, Soyad ve Sinif ise bütün öğrencilerde bulunan özelliklerdir; bunlar sütundur. Bir satır ile bir sütunun kesiştiği yerde tek bir değer bulunur.",
          "En üstteki başlıklar kayıt değildir, sütunların adıdır. Bu tabloda 7 öğrenci vardır.",
        ],
        sql: { tablolar: [Ogrenci] },
      },
      {
        heading: "Her tablo tek bir konuyu anlatır",
        paragraphs: [
          "Öğrenciler Ogrenci tablosunda, bölümler Bolum tablosunda durur. Ogrenci tablosunda bölümün uzun adı değil, yalnız numarası (BolumId) yazar. Bölümün adı değişirse tek satırı düzeltmek yeter.",
        ],
        sql: { tablolar: [Bolum] },
      },
    ],
    details: [
      {
        heading: "Satırların bir sırası yoktur",
        paragraphs: [
          "Tabloyu ekranda alt alta görürsün, ama “üçüncü satır” diye kalıcı bir yer yoktur. SQL Server sonuçları belli bir sırayla vermeye ancak sen istersen söz verir. Bir satırı sırasıyla değil, OgrenciNo gibi onu tanıtan değerle ararız.",
        ],
      },
      {
        heading: "Adlandırma",
        paragraphs: [
          "Bu derslerde tablo ve sütun adları Urun, OgrenciNo gibi Türkçe harf ve boşluk içermeden yazılır. SQL Server Türkçe harfli adları da kabul eder; ancak boşluk içeren bir ad kullanmak istersen her yazdığında köşeli parantez gerekir: [Son Kullanma]. Parantez gerektirmeyen adlar daha rahattır.",
        ],
      },
    ],
    realWorld: [
      "Bir başvuru formundaki her kutu çoğunlukla bir sütuna, gönderilen her form ise bir satıra dönüşür.",
      "Kargo takibinde her gönderi bir satırdır; durum, şehir ve tarih sütunlardır.",
    ],
    mistakes: [
      {
        mistake: "Her öğrenci için yeni bir sütun açmak",
        why: "Kâğıt listelerde yan yana yazmak doğal gelir.",
        fix: "Yeni kayıt her zaman yeni satırdır. Sütunlar bütün kayıtlarda ortak olan özelliklerdir.",
      },
      {
        mistake: "Tek hücreye birden çok değer yazmak (“Ankara, İzmir”)",
        why: "Başta kısa yol gibi görünür.",
        fix: "Bir hücrede bir değer tut. Birden çok şehir gerekiyorsa bunun için ayrı satırlar ya da ayrı bir tablo kullanılır.",
      },
    ],
    exercises: uygulama(
      "tablo",
      [hucreOku("Hücreyi oku"), sayimSor("Satır ve sütun say")],
      [
        satirSor(
          "Koşula uyan satırları bul",
          "Yalnız sorulan sütuna bak; diğer sütunlar seni şaşırtmasın.",
          (r) => {
            const t = pick(r, [Ogrenci, Urun, Calisan]);
            const [s, d] =
              t === Ogrenci
                ? ["Sinif", int(r, 1, 3)]
                : t === Urun
                  ? ["Stok", 0]
                  : ["DepartmanId", int(r, 1, 2)];
            return {
              tablo: t,
              sutunlar: "*",
              kosul: kk(s as string, "=", d as number),
            };
          },
        ),
        secSor(
          "Satır mı, sütun mu?",
          "Yeni bir kayıt mı ekleniyor, yoksa her kayda yeni bir özellik mi?",
          [
            {
              soru: "Okula yeni bir öğrenci kaydoldu. Ogrenci tablosunda ne değişir?",
              dogru: "Yeni bir satır eklenir.",
              yanlis: {
                "Yeni bir sütun eklenir.":
                  "Sütun, bütün öğrencilerde bulunan bir özelliktir.",
                "Yeni bir tablo oluşturulur.":
                  "Aynı türden kayıtlar aynı tabloda durur.",
              },
              neden: "Her öğrenci bir kayıttır, her kayıt bir satırdır.",
              tablo: Ogrenci,
            },
            {
              soru: "Artık bütün ürünlerin ağırlığı da tutulacak. Urun tablosunda ne değişir?",
              dogru: "Yeni bir sütun eklenir.",
              yanlis: {
                "Her ürün için yeni bir satır eklenir.":
                  "Ürün sayısı değişmedi; her ürünün yeni bir özelliği var.",
                "Ağırlık, Ad sütununa yazılır.":
                  "Bir hücrede tek bir bilgi tutulur.",
              },
              neden: "Ağırlık her üründe bulunan yeni bir özelliktir.",
              tablo: Urun,
            },
          ],
        ),
      ],
      [
        secSor(
          "Tasarımı düzelt",
          "Bir hücrede tek değer, bir tabloda tek konu olmalı.",
          [
            {
              soru: "Kitap tablosuna ödünç alan üyenin adı, telefonu ve adresi de yazılmak isteniyor. Aynı üye beş kitap alırsa ne olur?",
              dogru:
                "Üyenin bilgileri beş satırda tekrarlanır; ayrı bir Uye tablosu daha uygundur.",
              yanlis: {
                "Sorun olmaz, bütün bilgiler bir arada durur.":
                  "Telefon değişince beş satırı da düzeltmek gerekir; biri unutulursa bilgiler çelişir.",
              },
              neden:
                "Üye ayrı bir konudur. Kitap satırında yalnız üyenin numarası (OduncAlan) tutulur.",
              tablo: Kitap,
            },
            {
              soru: "Bir çalışanın iki telefonu “0500…, 0501…” biçiminde tek hücreye yazıldı. En önemli sorun nedir?",
              dogru: "Tek bir telefonu aramak ve düzeltmek zorlaşır.",
              yanlis: {
                "SQL Server virgül içeren metni kabul etmez.":
                  "Metin sütunu virgülü kabul eder; sorun teknik değil, tasarımdadır.",
                "Tablodaki satır sayısı ikiye katlanır.":
                  "Satır sayısı değişmez.",
              },
              neden:
                "Hücrede tek değer olursa arama, sıralama ve düzeltme doğrudan yapılır.",
              tablo: Calisan,
            },
          ],
        ),
        secSor("Satır sırası", "Tablonun kalıcı bir satır sırası var mı?", [
          {
            soru: "“Üçüncü satırdaki öğrenciyi getir” isteği neden güvenilir değildir?",
            dogru: "Tablodaki satırların kalıcı bir sırası yoktur.",
            yanlis: {
              "SQL Server en çok iki satır gösterebilir.":
                "Böyle bir sınır yoktur.",
              "Üçüncü satır her zaman silinmiş olabilir.":
                "Asıl neden silinmesi değil, sıranın tanımlı olmamasıdır.",
            },
            neden: "Satır, onu tanıtan değerle aranır: OgrenciNo = 103 gibi.",
            tablo: Ogrenci,
          },
          {
            soru: "Elif Kaya adlı öğrenciyi güvenle bulmak için hangi değer kullanılmalıdır?",
            dogru: "OgrenciNo = 103",
            yanlis: {
              "Tablodaki 3. satır": "Satır sırası kalıcı değildir.",
              "Sinif = 3": "Üçüncü sınıfta başka öğrenciler de var.",
            },
            neden:
              "OgrenciNo her öğrencide farklıdır, bu yüzden tek kişiyi gösterir.",
            tablo: Ogrenci,
          },
        ]),
      ],
    ),
    sources: [
      ms(
        "relational-databases/tables/tables",
        "Tables",
        "Satır ve sütun düzeni",
      ),
      ms(
        "relational-databases/databases/database-identifiers",
        "Database Identifiers",
        "Ad kuralları ve köşeli parantez",
      ),
    ],
  },
  {
    id: "tsql.t00-veri-turleri",
    topic: "tsql.T00.veri-turleri",
    why: "Sütunun türü, oraya ne yazılabileceğini belirler. Yanlış tür seçilirse para kuruş kaybeder, Türkçe harf bozulur ya da tarih doğru sıralanmaz.",
    use: "Yeni tablo tasarlarken, bir sütuna neden değer yazılamadığını anlamaya çalışırken ve karşılaştırma yazarken.",
    terms: [
      {
        tr: "Veri türü",
        en: "data type",
        meaning: "Bir sütunun hangi değerleri kabul ettiğini belirten kural.",
      },
      {
        tr: "Ölçek",
        en: "scale",
        meaning: "decimal türünde noktadan sonraki basamak sayısı.",
      },
      {
        tr: "Duyarlık",
        en: "precision",
        meaning: "decimal türünde toplam basamak sayısı.",
      },
      {
        tr: "Sabit değer",
        en: "literal",
        meaning: "Sorguya doğrudan yazılan değer: 25, N'Süt', '2027-01-15'.",
      },
    ],
    intro: [
      {
        heading: "Her sütunun bir türü vardır",
        paragraphs: [
          "Aşağıda her sütun adının altında türü ve boş kalıp kalamayacağı yazıyor. Fiyat için decimal(10,2) seçilmiş: toplam 10 basamak, bunun 2 tanesi noktadan sonra. Bu yüzden 30 değeri 30.00 olarak görünür.",
        ],
        sql: { tablolar: [Urun], turler: true },
      },
      {
        heading: "Başlangıçta yetecek türler",
        paragraphs: [
          "SQL Server içinde çok sayıda tür vardır. Temel derslerde bunları kullanacağız:",
        ],
        table: {
          head: ["Tür", "Ne için?", "Örnek yazım"],
          rows: [
            ["int", "Tam sayı: numara, adet", "40"],
            ["decimal(10,2)", "Kesin ondalıklı sayı: para", "12.50"],
            [
              "nvarchar(40)",
              "En çok 40 birimlik metin; Türkçe harfler korunur",
              "N'Çamaşır suyu'",
            ],
            ["date", "Yalnız tarih", "'2027-01-15'"],
            ["bit", "0, 1 ya da NULL: var mı, yok mu?", "1"],
          ],
        },
      },
    ],
    details: [
      {
        heading: "Metinlerin başındaki N harfi",
        paragraphs: [
          "N'Şişe' yazımındaki N, metnin Unicode olduğunu söyler. N yazmazsan metin önce veritabanının kod sayfasına çevrilir; bu kod sayfasında olmayan harfler değişebilir. nvarchar sütunla çalışırken N yazmayı alışkanlık edin.",
          "Metin tek tırnakla yazılır. Metnin içinde kesme işareti varsa iki kez yazılır: N'Ali''nin defteri'.",
        ],
      },
      {
        heading: "Para için neden float değil?",
        paragraphs: [
          "float yaklaşık değer tutar; 0.1 gibi bir sayıyı tam olarak saklayamayabilir. decimal ise belirtilen basamakları kesin saklar. Para, puan ortalaması ve oran gibi kesin olması gereken değerlerde decimal kullanılır.",
        ],
      },
      {
        heading: "Tam sayı türlerinin sınırları",
        paragraphs: [
          "Küçük tür daha az yer kaplar, ama aralığı da dardır. Emin değilsen int iyi bir başlangıçtır.",
        ],
        table: {
          head: ["Tür", "Aralık"],
          rows: [
            ["tinyint", "0 ile 255"],
            ["smallint", "-32.768 ile 32.767"],
            ["int", "yaklaşık -2,1 milyar ile 2,1 milyar"],
          ],
        },
      },
    ],
    realWorld: [
      "Telefon numarası rakamlardan oluşur ama metin olarak saklanır: baştaki 0 sayıda kaybolur ve telefonla toplama yapılmaz.",
      "Doğum günü metin olarak tutulursa “3.12.2004” ile “14.1.2003” tarihe göre değil, harf harf sıralanır. date türünde bu sorun yoktur.",
    ],
    mistakes: [
      {
        mistake: "Tarihi tırnaksız yazmak: 2027-01-15",
        why: "SQL Server bunu iki çıkarma işlemi sayar: 2027 eksi 1 eksi 15.",
        fix: "Tarih sabitini tek tırnak içinde yıl-ay-gün sırasıyla yaz: '2027-01-15'.",
      },
      {
        mistake: "Para sütununu int yapmak",
        why: "Tam sayı türü kuruşu saklayamaz.",
        fix: "decimal(10,2) gibi ondalık basamağı belli bir tür seç.",
      },
      {
        mistake: "Ondalık ayırıcı olarak virgül kullanmak: 12,50",
        why: "Türkçede virgül kullanırız, ama T-SQL içinde virgül değerleri birbirinden ayırır.",
        fix: "Sorguda her zaman nokta kullan: 12.50.",
      },
    ],
    exercises: uygulama(
      "turler",
      [
        secSor(
          "Uygun türü seç",
          "Bu değerle hesap yapılacak mı, küsurat var mı, Türkçe harf olabilir mi?",
          [
            {
              soru: "Ürün fiyatı (kuruşlu) için hangi tür uygundur?",
              dogru: "decimal(10,2)",
              yanlis: {
                int: "Tam sayı türü kuruşu saklayamaz.",
                "nvarchar(10)":
                  "Metinle toplama yapılmaz, sıralama da harf harf olur.",
              },
              neden: "Para kesin saklanmalıdır; iki ondalık basamak yeter.",
            },
            {
              soru: "Türkçe harf içerebilen kitap adı için hangi tür uygundur?",
              dogru: "nvarchar(80)",
              yanlis: {
                "decimal(80,2)": "Kitap adı sayı değildir.",
                date: "Kitap adı tarih değildir.",
              },
              neden: "nvarchar değişken uzunlukta Unicode metin saklar.",
            },
            {
              soru: "Çalışanın işe giriş günü için hangi tür uygundur?",
              dogru: "date",
              yanlis: {
                "nvarchar(10)":
                  "Metin, tarih sırasına göre dizilmez ve 31 Şubat gibi değerleri reddetmez.",
                int: "Tek sayı olarak saklamak tarih hesabını zorlaştırır.",
              },
              neden: "date geçersiz tarihleri reddeder ve doğru sıralanır.",
            },
            {
              soru: "Başında 0 olan telefon numarası için hangi tür uygundur?",
              dogru: "nvarchar(20)",
              yanlis: {
                int: "Baştaki 0 kaybolur ve numara int aralığına sığmayabilir.",
                "decimal(20,2)":
                  "Telefonla hesap yapılmaz; .00 da anlamsızdır.",
              },
              neden: "Rakamlardan oluşsa da telefon bir metindir.",
            },
          ],
        ),
        secSor(
          "Doğru yazılmış sabit",
          "Metin ve tarih tırnak ister, ondalık ayırıcı noktadır.",
          [
            {
              soru: "12 lira 50 kuruş T-SQL içinde nasıl yazılır?",
              dogru: "12.50",
              yanlis: {
                "12,50": "Virgül iki ayrı değeri ayırır.",
                "'12 lira 50'": "Bu bir metindir, sayı değil.",
              },
              neden: "Ondalık ayırıcı noktadır.",
            },
            {
              soru: "15 Ocak 2027 tarihi nasıl yazılır?",
              dogru: "'2027-01-15'",
              yanlis: {
                "2027-01-15": "Tırnaksız yazım çıkarma işlemi olur.",
                "15.01.2027":
                  "Tırnak yok; bu yazım geçerli bir sabit değildir.",
              },
              neden: "Tarih tek tırnak içinde yıl-ay-gün sırasıyla yazılır.",
            },
            {
              soru: "“Şeker” metni nvarchar sütun için nasıl yazılır?",
              dogru: "N'Şeker'",
              yanlis: {
                '"Şeker"':
                  "Çift tırnak varsayılan ayarda metin değil, ad belirtir.",
                Şeker: "Tırnaksız sözcük sütun adı sanılır.",
              },
              neden: "Unicode metin N ve tek tırnakla yazılır.",
            },
          ],
        ),
      ],
      [
        secSor(
          "Kayıt kabul edilir mi?",
          "Değeri türün sınırlarıyla karşılaştır.",
          [
            {
              soru: "Sinif sütunu tinyint. Hangi değer yazılamaz?",
              dogru: "300",
              yanlis: {
                "0": "tinyint 0 ile 255 arasını kabul eder.",
                "4": "4 bu aralıktadır.",
              },
              neden: "tinyint en çok 255 olabilir.",
              tablo: Ogrenci,
            },
            {
              soru: "SonKullanma sütunu date. Hangi değer yazılamaz?",
              dogru: "'2027-02-30'",
              yanlis: {
                "'2027-02-28'": "Bu geçerli bir tarihtir.",
                "'2028-02-29'": "2028 artık yıldır, 29 Şubat vardır.",
              },
              neden:
                "Şubat 30 gün çekmez; date türü böyle bir günü kabul etmez.",
              tablo: Urun,
            },
            {
              soru: "Stok sütunu int. Hangi değer sayıya çevrilemez?",
              dogru: "N'bitti'",
              yanlis: {
                "0": "0 bir tam sayıdır.",
                "-5": "int eksi sayı da kabul eder; bunu engellemek için ayrı bir kural gerekir.",
              },
              neden: "Harflerden oluşan metin int türüne çevrilemez.",
              tablo: Urun,
            },
          ],
        ),
        secSor(
          "Nasıl görünür?",
          "decimal içindeki ikinci sayı, noktadan sonraki basamak sayısıdır.",
          [
            {
              soru: "decimal(10,2) sütuna 48 yazıldı. Sonuçta nasıl görünür?",
              dogru: "48.00",
              yanlis: {
                "48": "Sütunun ölçeği 2 olduğu için iki basamak gösterilir.",
                "0.48": "Değer değişmez, yalnız basamak eklenir.",
              },
              neden: "Ölçek 2 olduğu için noktadan sonra iki basamak tutulur.",
            },
            {
              soru: "decimal(3,2) sütunda yazılabilecek en büyük değer nedir?",
              dogru: "9.99",
              yanlis: {
                "999.99": "Toplam basamak sayısı 3 olmalıdır.",
                "99.9":
                  "İki basamak noktadan sonraya ayrılmıştır; geriye tek basamak kalır.",
              },
              neden:
                "Toplam 3 basamağın 2 tanesi noktadan sonradır; önünde 1 basamak kalır.",
            },
          ],
        ),
      ],
      [
        secSor("Tasarım kararı", "Bu değerle ileride ne yapılacağını düşün.", [
          {
            soru: "Ortalama sütunu 0.00 ile 4.00 arasında kesin değer tutacak. Hangi tür en uygundur?",
            dogru: "decimal(3,2)",
            yanlis: {
              float: "float yaklaşık saklar; kesin değer isteniyor.",
              tinyint: "Küsurat kaybolur; 3.40 yazılamaz.",
              "decimal(2,2)": "Noktadan önce basamak kalmaz; 3.40 sığmaz.",
            },
            neden: "Bir tam ve iki ondalık basamak: toplam 3 basamak, ölçek 2.",
            tablo: Ogrenci,
          },
          {
            soru: "“Ürün satışta mı?” bilgisi tutulacak. Boş bırakılamayacak. Hangi tasarım en uygundur?",
            dogru: "bit NOT NULL",
            yanlis: {
              "nvarchar(10) NOT NULL":
                "“evet”, “Evet”, “var” gibi farklı yazımlar oluşur.",
              "bit NULL":
                "NULL izni verilirse üçüncü bir durum (bilinmiyor) oluşur.",
            },
            neden: "bit yalnız 0 ve 1 tutar; NOT NULL belirsizliği kapatır.",
          },
        ]),
        secSor(
          "Hatanın nedenini bul",
          "Sorgudaki değerin nasıl okunacağına bak.",
          [
            {
              soru: "SonKullanma > 2027-01-15 yazıldı, tırnak unutuldu. SQL Server sağ tarafı nasıl okur?",
              dogru: "2027 - 1 - 15 işlemi olarak: 2011",
              yanlis: {
                "15 Ocak 2027 tarihi olarak":
                  "Tarih olması için tırnak içinde yazılmalıdır.",
                "Metin olarak": "Metin de tırnak ister.",
              },
              neden:
                "Tırnak yoksa tireler çıkarma işaretidir. Sayı ile date karşılaştırması da hata verir.",
            },
            {
              soru: "nvarchar sütunda 9, 10 ve 100 metin olarak duruyor. Küçükten büyüğe sıralanınca ne olur?",
              dogru:
                "10, 100, 9 olur; metin karakter karakter karşılaştırılır.",
              yanlis: {
                "9, 10, 100 olur.":
                  "Bu sayı sıralamasıdır; sütun metin tutuyor.",
              },
              neden:
                "“1” karakteri “9” karakterinden önce gelir. Sayılar sayı türünde saklanmalıdır.",
            },
          ],
        ),
      ],
    ),
    sources: [
      ms(
        "t-sql/data-types/data-types-transact-sql",
        "Data types",
        "Tür grupları",
      ),
      ms(
        "t-sql/data-types/decimal-and-numeric-transact-sql",
        "decimal and numeric",
        "Duyarlık ve ölçek",
      ),
      ms(
        "t-sql/data-types/nchar-and-nvarchar-transact-sql",
        "nchar and nvarchar",
        "Unicode metin ve N öneki",
      ),
      ms(
        "t-sql/data-types/int-bigint-smallint-and-tinyint-transact-sql",
        "int, bigint, smallint, and tinyint",
        "Aralıklar",
      ),
      ms("t-sql/data-types/date-transact-sql", "date", "Tarih yazımı"),
    ],
  },
  {
    id: "tsql.t00-birincil-anahtar",
    topic: "tsql.T00.birincil-anahtar",
    why: "Aynı adda iki öğrenci olabilir. Birinin notunu düzeltirken diğerini bozmamak için her satırı tek başına gösteren bir değere ihtiyacın var.",
    use: "Öğrenci numarası, sipariş numarası ve ürün kodu birincil anahtar görevi görür. Güncelleme, silme ve tabloları bağlama bu değere dayanır.",
    terms: [
      {
        tr: "Birincil anahtar",
        en: "primary key, PK",
        meaning:
          "Tablodaki her satırı tek başına tanıtan sütun ya da sütunlar. Tekrarlanamaz ve NULL olamaz.",
      },
      {
        tr: "Benzersiz",
        en: "unique",
        meaning: "Aynı değerin ikinci kez bulunmaması.",
      },
      {
        tr: "Bileşik anahtar",
        en: "composite key",
        meaning: "Birden çok sütunun birlikte oluşturduğu anahtar.",
      },
    ],
    intro: [
      {
        heading: "Hangi Ayşe?",
        paragraphs: [
          "Tabloda adı Ayşe olan iki öğrenci var. Ad sütunu bu yüzden bir öğrenciyi tek başına gösteremez. OgrenciNo ise her satırda farklıdır; 106 dediğimizde yalnız Ayşe Koç kastedilir.",
          "PK etiketi, OgrenciNo sütununun birincil anahtar olduğunu gösterir.",
        ],
        sql: { tablolar: [Ogrenci] },
      },
      {
        heading: "Birincil anahtarın iki kuralı",
        paragraphs: [
          "Birincil anahtarın değeri tekrarlanamaz ve NULL olamaz. Kuralı SQL Server uygular: 103 numaralı ikinci bir öğrenci eklemeye çalışırsan kayıt reddedilir.",
          "Bir tabloda yalnız bir birincil anahtar bulunur. Bu anahtar tek bir sütundan da, birlikte benzersiz olan birkaç sütundan da oluşabilir.",
        ],
      },
    ],
    details: [
      {
        heading: "Birden çok sütundan oluşan anahtar",
        paragraphs: [
          "Sipariş satırlarını düşün: aynı siparişte birçok ürün, aynı üründen birçok sipariş vardır. SiparisId tek başına tekrarlanır, UrunId de tekrarlanır. İkisi birlikte (SiparisId, UrunId) tekrarlanmaz. Bu iki sütun birlikte birincil anahtar olabilir.",
        ],
        table: {
          head: ["SiparisId (PK)", "UrunId (PK)", "Adet"],
          rows: [
            ["1", "3", "2"],
            ["1", "7", "1"],
            ["2", "3", "5"],
          ],
        },
      },
      {
        heading: "Numara mı, gerçek bir özellik mi?",
        paragraphs: [
          "Çoğu tabloda anlamı olmayan bir numara (UrunId gibi) kullanılır. E-posta ya da telefon da benzersiz olabilir, ama değişebilir. Birincil anahtar başka tablolarda da yazıldığı için değişmeyen bir değer seçmek işi kolaylaştırır.",
          "Birincil anahtar tanımlanınca SQL Server bu sütunlar için benzersiz bir dizin (index) de oluşturur. Bu yüzden anahtarla aramak hızlıdır.",
        ],
      },
    ],
    realWorld: [
      "Kargo takip numarası tek bir gönderiyi gösterir; alıcının adı göstermez, çünkü aynı kişiye birçok kargo gelebilir.",
      "Müşteri hizmetleri adını değil sipariş numaranı sorar; aradığı tek satırı böyle bulur.",
    ],
    mistakes: [
      {
        mistake:
          "Bugünkü veride tekrar olmadığı için Ad sütununu anahtar seçmek",
        why: "Kural bugünkü satırlara göre değil, ileride eklenebilecek bütün satırlara göre seçilir.",
        fix: "Yarın aynı adla ikinci bir kayıt gelebilir mi, diye sor. Gelebilirse o sütun anahtar olamaz.",
      },
      {
        mistake: "Silinen numarayı yeni kayda vermek",
        why: "Numaraların boşluksuz sıralanması gerektiği sanılır.",
        fix: "Boşluk sorun değildir. Eski numara başka kayıtlarda ya da raporlarda geçiyor olabilir.",
      },
    ],
    exercises: uygulama(
      "pk",
      [
        secSor(
          "Birincil anahtarı bul",
          "Hangi sütunun değeri hiçbir zaman tekrarlanamaz?",
          [
            {
              soru: "Ogrenci tablosunda bir öğrenciyi tek başına tanıtan sütun hangisidir?",
              dogru: "OgrenciNo",
              yanlis: {
                Ad: "İki Ayşe var.",
                Sinif: "Aynı sınıfta birçok öğrenci var.",
              },
              neden: "OgrenciNo her satırda farklıdır ve boş olamaz.",
              tablo: Ogrenci,
            },
            {
              soru: "Kitap tablosunda birincil anahtar hangisi olmalıdır?",
              dogru: "KitapId",
              yanlis: {
                Yazar: "Bir yazarın birden çok kitabı var.",
                Yil: "Aynı yıl basılmış iki kitap var.",
              },
              neden: "KitapId her kitapta farklıdır.",
              tablo: Kitap,
            },
            {
              soru: "Calisan tablosunda birincil anahtar hangisidir?",
              dogru: "CalisanId",
              yanlis: {
                DepartmanId:
                  "Aynı departmanda birden çok çalışan var; üstelik boş kalabiliyor.",
                Maas: "İki çalışanın maaşı aynı.",
              },
              neden: "CalisanId tekrarlanmaz ve boş kalmaz.",
              tablo: Calisan,
            },
          ],
        ),
        secSor("Kural nedir?", "Tekrar ve NULL durumunu düşün.", [
          {
            soru: "Birincil anahtar sütununa NULL yazılabilir mi?",
            dogru: "Hayır, NULL olamaz.",
            yanlis: {
              "Evet, bir satırda olabilir.":
                "Birincil anahtarın bütün sütunları NOT NULL olmak zorundadır.",
            },
            neden: "Değeri bilinmeyen bir satır tanıtılamaz.",
          },
          {
            soru: "Bir tabloda kaç birincil anahtar bulunabilir?",
            dogru: "En çok bir; ama birden çok sütundan oluşabilir.",
            yanlis: {
              "Her sütun için bir tane.":
                "Birincil anahtar tablonun tamamı için bir tanedir.",
            },
            neden:
              "Bileşik anahtarda birden çok sütun tek bir anahtar oluşturur.",
          },
        ]),
      ],
      [
        secSor(
          "Kayıt eklenir mi?",
          "Yeni satırın anahtarını tablodakilerle karşılaştır.",
          [
            {
              soru: "OgrenciNo = 103, Ad = Ece olan yeni bir öğrenci ekleniyor. Ne olur?",
              dogru: "Reddedilir; 103 zaten var.",
              yanlis: {
                "Eklenir; adı farklı.":
                  "Birincil anahtar yalnız OgrenciNo sütunudur, ada bakılmaz.",
                "Elif Kaya silinir, yerine Ece yazılır.":
                  "Ekleme işlemi var olan satırı değiştirmez.",
              },
              neden: "Birincil anahtar tekrarlanamaz.",
              tablo: Ogrenci,
            },
            {
              soru: "OgrenciNo = 108, Ad = Ayşe olan yeni bir öğrenci ekleniyor. Ne olur?",
              dogru: "Eklenir; 108 yok, ad tekrarlanabilir.",
              yanlis: {
                "Reddedilir; Ayşe zaten iki kez var.":
                  "Ad sütununda tekrar yasağı yoktur.",
              },
              neden: "Yalnız birincil anahtar benzersiz olmak zorundadır.",
              tablo: Ogrenci,
            },
            {
              soru: "UrunId = 20 olan bir ürün ekleniyor. Tabloda en büyük numara 8. Ne olur?",
              dogru: "Eklenir; numaraların ardışık olması gerekmez.",
              yanlis: {
                "Reddedilir; sıradaki numara 9 olmalı.":
                  "Birincil anahtar sıra değil, benzersizlik kuralıdır.",
              },
              neden: "20 tabloda yok ve NULL değil.",
              tablo: Urun,
            },
          ],
        ),
        satirSor(
          "Anahtarla tek satır",
          "Birincil anahtar koşulu en çok bir satır döndürür.",
          (r) => {
            const t = pick(r, DORT);
            return {
              tablo: t,
              sutunlar: "*",
              kosul: kk(
                t.sutunlar[0]?.ad as string,
                "=",
                pick(r, t.satirlar)[0] as number,
              ),
            };
          },
        ),
      ],
      [
        secSor("Bileşik anahtar", "Tek tek değil, birlikte tekrarlanıyor mu?", [
          {
            soru: "DersKaydi tablosunda OgrenciNo, DersKodu ve Not var. Bir öğrenci bir dersi yalnız bir kez alıyor. Birincil anahtar ne olmalı?",
            dogru: "OgrenciNo ve DersKodu birlikte",
            yanlis: {
              "Yalnız OgrenciNo":
                "Bir öğrenci birçok ders alır; numarası tekrarlanır.",
              "Yalnız DersKodu": "Bir dersi birçok öğrenci alır.",
              "OgrenciNo ve Not birlikte":
                "Öğrenci iki dersten aynı notu alabilir.",
            },
            neden:
              "İkisi birlikte tekrarlanmaz: bir öğrenci, bir ders, bir satır.",
          },
          {
            soru: "Yoklama tablosunda OgrenciNo, Tarih ve Durum var. Her öğrenci için günde bir kayıt tutuluyor. Birincil anahtar ne olmalı?",
            dogru: "OgrenciNo ve Tarih birlikte",
            yanlis: {
              "Yalnız Tarih": "Aynı gün bütün öğrenciler için kayıt var.",
              "Tarih ve Durum birlikte":
                "Aynı gün birçok öğrenci “geldi” durumundadır.",
            },
            neden: "Bir öğrencinin bir güne ait tek kaydı vardır.",
          },
        ]),
        secSor(
          "Anahtar seçimi",
          "Değer değişebilir mi, boş kalabilir mi, tekrarlanabilir mi?",
          [
            {
              soru: "Üye tablosunda birincil anahtar olarak e-posta kullanmanın sakıncası nedir?",
              dogru: "E-posta değişebilir ve bazı üyelerde boş.",
              yanlis: {
                "Metin sütunu birincil anahtar olamaz.":
                  "Olabilir; sorun değerin değişmesi ve boş kalabilmesidir.",
                "E-posta her zaman tekrarlanır.":
                  "Çoğunlukla benzersizdir, ama tek ölçüt bu değildir.",
              },
              neden:
                "Birincil anahtar boş olamaz; değiştiğinde ona bağlı bütün tablolar da etkilenir.",
              tablo: Uye,
            },
            {
              soru: "Tablodaki 6 kitabın adları bugün birbirinden farklı. Ad sütunu birincil anahtar olabilir mi?",
              dogru: "Uygun değildir; aynı adla başka bir kitap gelebilir.",
              yanlis: {
                "Olur; tabloda tekrar yok.":
                  "Kural yalnız bugünkü satırlara göre seçilmez.",
              },
              neden: "Farklı yazarların aynı adlı kitapları olabilir.",
              tablo: Kitap,
            },
          ],
        ),
      ],
    ),
    sources: [
      ms(
        "relational-databases/tables/primary-and-foreign-key-constraints",
        "Primary and foreign key constraints",
        "Primary key constraints",
      ),
    ],
  },
  {
    id: "tsql.t00-yabanci-anahtar",
    topic: "tsql.T00.yabanci-anahtar",
    why: "Öğrencinin bölümü Ogrenci tablosunda yalnız bir numara olarak yazar. O numaranın gerçekten var olan bir bölümü göstermesini yabancı anahtar sağlar.",
    use: "Sipariş ile müşteri, ürün ile kategori, kitap ile ödünç alan üye arasındaki bağlarda.",
    terms: [
      {
        tr: "Yabancı anahtar",
        en: "foreign key, FK",
        meaning: "Başka bir tablodaki anahtarı gösteren sütun.",
      },
      {
        tr: "İlişki",
        en: "relationship",
        meaning: "İki tablonun ortak bir değerle birbirine bağlanması.",
      },
      {
        tr: "Bire çok ilişki",
        en: "one-to-many",
        meaning:
          "Bir tablodaki tek satıra diğer tabloda birçok satırın bağlanabilmesi.",
      },
    ],
    intro: [
      {
        heading: "Numarayı izle",
        paragraphs: [
          "Ogrenci tablosundaki BolumId bir yabancı anahtardır. Değeri, Bolum tablosundaki BolumId sütununda aranır. “Sonraki satır” düğmesiyle öğrencileri gez ve sağda hangi bölümün gösterildiğine bak.",
        ],
        sql: { iliski: { cocuk: Ogrenci, fk: "BolumId", ana: Bolum } },
      },
      {
        heading: "Bir bölüm, birçok öğrenci",
        paragraphs: [
          "Bilgisayar Mühendisliği bir satırdır, ama onu gösteren üç öğrenci vardır. Buna bire çok ilişki denir. Felsefe bölümünü ise henüz hiçbir öğrenci göstermiyor; bu da geçerli bir durumdur.",
          "Yabancı anahtar, “çok” tarafındaki tabloda durur: her öğrenci satırına tek bir bölüm numarası sığar.",
        ],
      },
    ],
    details: [
      {
        heading: "SQL Server neyi denetler?",
        paragraphs: [
          "Yabancı anahtar kuralı tanımlanmışsa BolumId = 9 olan bir öğrenci eklenemez; çünkü 9 numaralı bölüm yok. Varsayılan ayarda, öğrencisi olan bir bölüm de silinemez.",
          "Yabancı anahtar sütunu NULL kabul ediyorsa boş bırakılabilir. Urun tablosunda “Bez çanta” satırının KategoriId değeri NULL: ürün var, ama kategorisi belirlenmemiş.",
        ],
        sql: { iliski: { cocuk: Urun, fk: "KategoriId", ana: Kategori } },
      },
      {
        heading: "Çoka çok ilişki",
        paragraphs: [
          "Bir öğrenci birçok ders alır, bir dersi de birçok öğrenci alır. Bu ilişki iki tabloyla kurulamaz; araya her satırı “bu öğrenci bu dersi alıyor” diyen üçüncü bir tablo eklenir. Bu tabloda iki yabancı anahtar bulunur.",
        ],
        table: {
          head: ["OgrenciNo (FK)", "DersKodu (FK)"],
          rows: [
            ["101", "MAT101"],
            ["101", "BIL102"],
            ["103", "MAT101"],
          ],
        },
      },
    ],
    realWorld: [
      "İnternet mağazasında sipariş satırı müşterinin adını değil numarasını tutar. Müşteri soyadını değiştirince eski siparişler de yeni adı gösterir.",
      "Kütüphane, üzerinde ödünç kitap olan üyeyi silmeye çalıştığında hata alır; böylece kimde olduğu bilinmeyen kitap kalmaz.",
    ],
    mistakes: [
      {
        mistake: "Yabancı anahtarın tekrarlanamayacağını sanmak",
        why: "Birincil anahtarın kuralıyla karıştırılır.",
        fix: "Birincil anahtar kendi tablosunda benzersizdir. Yabancı anahtar tekrarlanabilir: üç öğrencinin bölümü aynıdır.",
      },
      {
        mistake: "Bölüm adını her öğrenci satırına yeniden yazmak",
        why: "Okuması kolay görünür.",
        fix: "Numarayı tut, adı Bolum tablosunda bırak. İki tablonun bilgisini birlikte göstermeyi JOIN konusunda göreceksin.",
      },
    ],
    exercises: uygulama(
      "fk",
      [
        {
          name: "Bağı izle",
          make: (r) => {
            const [cocuk, fk, ana] = pick(r, [
              [Ogrenci, "BolumId", Bolum],
              [Urun, "KategoriId", Kategori],
              [Kitap, "OduncAlan", Uye],
              [Calisan, "DepartmanId", Departman],
            ] as [Tablo, string, Tablo][]);
            const satir = pick(
              r,
              cocuk.satirlar.filter(
                (s) => s[cocuk.sutunlar.findIndex((x) => x.ad === fk)] !== null,
              ),
            );
            const no = deger(cocuk, satir, fk);
            const ad = (s: Deger[]) => String(s[1]);
            const dogru = ad(
              ana.satirlar.find((s) => String(s[0]) === no) as Deger[],
            );
            const yanlis = Object.fromEntries(
              ana.satirlar
                .map(ad)
                .filter((x) => x !== dogru)
                .slice(0, 3)
                .map((x) => [
                  x,
                  `${fk} değeri ${no}; bu satırın numarası farklı.`,
                ]),
            );
            const liste = ana.satirlar
              .map((s) => `${s[0]} = ${ad(s)}`)
              .join(", ");
            return {
              kind: "choice" as const,
              title: "Bağı izle",
              prompt: `${ana.ad} tablosunda şunlar var: ${liste}. ${cocuk.ad} tablosunda ${cocuk.sutunlar[0]?.ad} = ${satir[0]} olan satır hangisine bağlı?`,
              code: [],
              tablo: cocuk,
              questions: [
                {
                  id: ana.ad,
                  label: `${ana.ad} kaydı`,
                  options: [dogru, ...Object.keys(yanlis)].sort((a, b) =>
                    a.localeCompare(b, "tr"),
                  ),
                  answer: dogru,
                  why: yanlis,
                },
              ],
              hints: [`Önce satırın ${fk} değerini oku.`],
              solution: [
                `Bu satırda ${fk} = ${no}.`,
                `${ana.ad} tablosunda ${no} numaralı kayıt: ${dogru}.`,
              ],
            };
          },
        },
        secSor(
          "PK mı, FK mı?",
          "Kendi satırını mı tanıtıyor, başka tabloyu mu gösteriyor?",
          [
            {
              soru: "Kitap tablosundaki OduncAlan sütunu nedir?",
              dogru: "Uye tablosunu gösteren yabancı anahtar",
              yanlis: {
                "Kitap tablosunun birincil anahtarı":
                  "Kitabı KitapId tanıtır; OduncAlan tekrarlanıyor ve boş kalabiliyor.",
              },
              neden: "Değeri bir üyenin UyeId değeridir.",
              tablo: Kitap,
            },
            {
              soru: "Bolum tablosundaki BolumId sütunu nedir?",
              dogru: "Bolum tablosunun birincil anahtarı",
              yanlis: {
                "Ogrenci tablosunu gösteren yabancı anahtar":
                  "Yön terstir: Ogrenci tablosu Bolum tablosunu gösterir.",
              },
              neden: "Her bölümü tek başına tanıtır.",
              tablo: Bolum,
            },
          ],
        ),
      ],
      [
        satirSor(
          "Aynı kayda bağlı satırlar",
          "Yabancı anahtar sütununda aynı numarayı ara.",
          (r) => {
            const [t, s, d] = pick(r, [
              [Ogrenci, "BolumId", int(r, 1, 3)],
              [Urun, "KategoriId", int(r, 1, 3)],
              [Kitap, "OduncAlan", int(r, 1, 2)],
              [Calisan, "DepartmanId", int(r, 1, 3)],
            ] as [Tablo, string, number][]);
            return { tablo: t, sutunlar: "*", kosul: kk(s, "=", d) };
          },
        ),
        secSor(
          "Kural ne yapar?",
          "Gösterilen kayıt var mı, sütun NULL kabul ediyor mu?",
          [
            {
              soru: "Bölüm numaraları 1, 2, 3 ve 4. BolumId = 9 olan bir öğrenci ekleniyor ve yabancı anahtar kuralı tanımlı. Ne olur?",
              dogru: "Reddedilir; 9 numaralı bölüm yok.",
              yanlis: {
                "Eklenir ve 9 numaralı bölüm oluşturulur.":
                  "Yabancı anahtar eksik kaydı oluşturmaz.",
                "Eklenir, BolumId NULL olur.":
                  "SQL Server değeri kendiliğinden değiştirmez.",
              },
              neden:
                "NULL dışındaki değer gösterilen sütunda bulunmak zorundadır.",
              tablo: Ogrenci,
            },
            {
              soru: "Kategorisi belli olmayan yeni bir ürün eklenecek. KategoriId sütunu NULL kabul ediyor. Ne yazılmalı?",
              dogru: "NULL",
              yanlis: {
                "0": "0 numaralı kategori yok; yabancı anahtar kuralı reddeder.",
                "Herhangi bir kategori": "Yanlış bilgi yazmış olursun.",
              },
              neden:
                "NULL, bilginin henüz bilinmediğini söyler ve kural buna izin verir.",
              tablo: Urun,
            },
            {
              soru: "1 numaralı bölümün üç öğrencisi var. Varsayılan ayarda bu bölümü silmeye çalışırsan ne olur?",
              dogru: "Silme reddedilir; onu gösteren öğrenciler var.",
              yanlis: {
                "Bölüm ve öğrenciler birlikte silinir.":
                  "Bu yalnız kural CASCADE seçeneğiyle tanımlanmışsa olur.",
                "Bölüm silinir, öğrenciler 1 değerini tutmaya devam eder.":
                  "Var olmayan bir kaydı gösteren satır kalırdı; kural bunu engeller.",
              },
              neden:
                "Varsayılan davranış NO ACTION: bağlı satır varsa işlem hata verir.",
              tablo: Ogrenci,
            },
          ],
        ),
      ],
      [
        secSor(
          "İlişkiyi tasarla",
          "Tek bir satıra diğer taraftan kaç kayıt bağlanıyor?",
          [
            {
              soru: "Bir müşterinin çok siparişi olur, her sipariş tek müşteriye aittir. Yabancı anahtar nerede durur?",
              dogru: "Siparis tablosunda MusteriId sütununda",
              yanlis: {
                "Musteri tablosunda SiparisId sütununda":
                  "Müşteri satırına tek sipariş numarası sığar; oysa çok siparişi var.",
                "İki tabloda da":
                  "Aynı bilgi iki yerde tutulur ve çelişebilir.",
              },
              neden: "Yabancı anahtar “çok” tarafında durur.",
            },
            {
              soru: "Bir film birçok türe, bir tür birçok filme ait olabiliyor. Kaç tablo gerekir?",
              dogru: "Üç: Film, Tur ve ikisini bağlayan FilmTur",
              yanlis: {
                "İki: Film tablosunda TurId yeterli":
                  "Bir film satırına tek tür sığar.",
                "Bir: türler virgülle ayrılır":
                  "Tek hücrede birden çok değer aramayı zorlaştırır.",
              },
              neden:
                "Çoka çok ilişki bir ara tabloyla kurulur; ara tabloda iki yabancı anahtar bulunur.",
            },
            {
              soru: "Bir çalışanın yöneticisi de aynı Calisan tablosunda kayıtlı. YoneticiId hangi tabloyu gösterir?",
              dogru: "Yine Calisan tablosunu",
              yanlis: {
                "Ayrı bir Yonetici tablosunu":
                  "Yönetici de bir çalışandır; ayrı tablo aynı kişiyi iki kez yazdırır.",
              },
              neden:
                "Yabancı anahtar kendi tablosundaki birincil anahtarı da gösterebilir.",
            },
          ],
        ),
        secSor("Tabloyu oku", "Tekrar ve NULL yabancı anahtarda ne anlatır?", [
          {
            soru: "OduncAlan sütununda 2 değeri iki kez geçiyor. Bu ne anlama gelir?",
            dogru: "2 numaralı üyede iki kitap var.",
            yanlis: {
              "Veri hatalı; yabancı anahtar tekrarlanamaz.":
                "Tekrarlanma yasağı birincil anahtar içindir.",
              "Kitap 2 iki kez ödünç verilmiş.":
                "Değer kitabın değil üyenin numarasıdır.",
            },
            neden: "Bir üye birçok kitap alabilir: bire çok ilişki.",
            tablo: Kitap,
          },
          {
            soru: "OduncAlan değeri NULL olan kitap için ne söylenebilir?",
            dogru: "Kitap şu anda bir üyeye bağlı değil.",
            yanlis: {
              "Kitap 0 numaralı üyede.": "NULL ile 0 aynı şey değildir.",
              "Kitap kaybolmuş.":
                "Tablo bunu söylemez; yalnız bağlı üye olmadığını gösterir.",
            },
            neden: "NULL, bu sütunda bir değer olmadığını gösterir.",
            tablo: Kitap,
          },
        ]),
      ],
    ),
    sources: [
      ms(
        "relational-databases/tables/primary-and-foreign-key-constraints",
        "Primary and foreign key constraints",
        "Foreign key constraints ve referential integrity",
      ),
      ms(
        "relational-databases/tables/create-foreign-key-relationships",
        "Create foreign key relationships",
        "NULL ve denetim kuralı",
      ),
    ],
  },
  {
    id: "tsql.t00-null",
    topic: "tsql.T00.null",
    why: "Boş bir hücre “sıfır” ya da “yok” demek değildir. Bunu bilmeyen kişi notu girilmemiş öğrenciyi sıfır almış sanabilir.",
    use: "Girilmemiş not, bilinmeyen adres, henüz teslim edilmemiş siparişin teslim tarihi gibi durumlarda.",
    terms: [
      {
        tr: "NULL",
        en: "null",
        meaning: "Değerin olmadığını ya da bilinmediğini belirten işaret.",
      },
      {
        tr: "NOT NULL",
        en: "not null",
        meaning: "Sütunun boş bırakılamayacağı kuralı.",
      },
      {
        tr: "Bilinmiyor",
        en: "UNKNOWN",
        meaning:
          "NULL ile yapılan karşılaştırmanın sonucu; ne doğru ne yanlıştır.",
      },
    ],
    intro: [
      {
        heading: "NULL bir değer değil, eksiklik işaretidir",
        paragraphs: [
          "Mehmet Demir satırında Ortalama NULL yazıyor. Bu, ortalamasının 0.00 olduğu anlamına gelmez; henüz not girilmemiştir. Zeynep Şahin satırında da Sehir bilinmiyor.",
          "0 bir sayıdır, N'' boş ama bilinen bir metindir. NULL ise “burada değer yok” der. Üçü birbirinden farklıdır.",
        ],
        sql: { tablolar: [Ogrenci] },
      },
      {
        heading: "Karşılaştırınca ne olur?",
        paragraphs: [
          "“Bilinmeyen sayı 3 değerinden büyük mü?” sorusunun cevabı evet de değildir, hayır da: bilinmiyor. SQL bu üçüncü sonuca UNKNOWN der. Sorguda satır seçen koşul WHERE sözcüğüyle yazılır (T02 konusu). WHERE yalnız cevabı “doğru” olan satırları aldığı için NULL olan satır elenir.",
          "İki NULL bile eşit sayılmaz: iki öğrencinin de ortalaması bilinmiyorsa “ortalamaları aynı” diyemeyiz.",
        ],
        table: {
          head: ["Karşılaştırma", "Sonuç"],
          rows: [
            ["3.40 > 3", "doğru"],
            ["2.10 > 3", "yanlış"],
            ["NULL > 3", "bilinmiyor"],
            ["NULL = NULL", "bilinmiyor"],
          ],
        },
      },
    ],
    sahne: {
      tablo: Ogrenci,
      sutunlar: ["OgrenciNo", "Ad", "Ortalama"],
      kosul: kk("Ortalama", ">", 3),
    },
    details: [
      {
        heading: "NULL hesaba girerse",
        paragraphs: [
          "NULL ile yapılan toplama, çıkarma ve çarpmanın sonucu da NULL olur. Fiyatı bilinmeyen bir ürünün KDV dâhil fiyatı da bilinmez.",
        ],
        table: {
          head: ["İşlem", "Sonuç"],
          rows: [
            ["100 + 20", "120"],
            ["NULL + 20", "NULL"],
            ["NULL * 0", "NULL"],
          ],
        },
      },
      {
        heading: "Sütunda NULL olsun mu?",
        paragraphs: [
          "Tabloyu tasarlarken her sütun için “bu bilgi kayıt sırasında her zaman biliniyor mu?” diye sor. Ürünün adı mutlaka bilinir: NOT NULL. Son kullanma tarihi bez çantada anlamsızdır: NULL olabilir.",
          "Gereksiz yere NULL izni vermek sorguları zorlaştırır, bilinmeyen bilgiyi 0 ya da “yok” diye yazmak ise yanlış bilgi üretir.",
        ],
        sql: { tablolar: [Urun], turler: true },
      },
    ],
    realWorld: [
      "Kargonun teslim tarihi, teslim edilene kadar NULL kalır. “Teslim edilmeyenler” listesi bu sütuna bakılarak hazırlanır.",
      "Bir ankette “cevap vermedi” ile “0 verdi” aynı sayılırsa ortalama yanlış çıkar.",
    ],
    mistakes: [
      {
        mistake: "NULL yerine 0 yazmak",
        why: "Boş bırakmak hata gibi görünür.",
        fix: "Değer bilinmiyorsa NULL bırak. 0 yazarsan ortalamaya sıfır olarak girer.",
      },
      {
        mistake: "Sehir = NULL yazmak",
        why: "Eşitlik doğal gelir.",
        fix: "NULL ile eşitlik hiçbir zaman “doğru” vermez. IS NULL kullanılır; bunun ayrı bir dersi var.",
      },
    ],
    exercises: uygulama(
      "null",
      [
        secSor("NULL ne demek?", "Değer biliniyor mu, bilinmiyor mu?", [
          {
            soru: "Mehmet Demir satırında Ortalama NULL. Bu ne anlatır?",
            dogru: "Ortalama bilinmiyor ya da henüz yok.",
            yanlis: {
              "Ortalama 0.00.": "0.00 bilinen bir değerdir; NULL değildir.",
              "Mehmet Demir silinmiş.":
                "Satır tabloda duruyor; yalnız bir değeri eksik.",
            },
            neden: "NULL eksik ya da bilinmeyen değeri gösterir.",
            tablo: Ogrenci,
          },
          {
            soru: "Sıvı sabun satırında SonKullanma NULL. Hangisi söylenebilir?",
            dogru: "Bu ürün için tarih girilmemiş.",
            yanlis: {
              "Ürünün tarihi geçmiş.":
                "Tablo tarih vermiyor; geçtiğini söyleyemeyiz.",
              "Ürünün tarihi bugün.": "NULL bugünün tarihi değildir.",
            },
            neden: "NULL yalnız değerin olmadığını söyler; nedenini söylemez.",
            tablo: Urun,
          },
        ]),
        secSor("Karşılaştır", "Taraflardan biri NULL ise cevap ne olur?", [
          {
            soru: "NULL = 0 karşılaştırmasının sonucu nedir?",
            dogru: "Bilinmiyor (UNKNOWN)",
            yanlis: {
              Doğru: "NULL sıfır değildir.",
              Yanlış: "Bilinmeyen değer 0 da olabilir; kesin “yanlış” denemez.",
            },
            neden: "NULL ile yapılan karşılaştırma UNKNOWN verir.",
          },
          {
            soru: "NULL + 5 işleminin sonucu nedir?",
            dogru: "NULL",
            yanlis: {
              "5": "NULL sıfır gibi davranmaz.",
              Hata: "İşlem hata vermez, sonuç NULL olur.",
            },
            neden: "Bilinmeyen bir sayıya 5 eklersen sonuç yine bilinmez.",
          },
          {
            soru: "NULL = NULL karşılaştırmasının sonucu nedir?",
            dogru: "Bilinmiyor (UNKNOWN)",
            yanlis: {
              Doğru: "İki bilinmeyenin aynı olduğunu söyleyemeyiz.",
              Yanlış: "Farklı olduklarını da söyleyemeyiz.",
            },
            neden: "Hiçbir iki NULL eşit kabul edilmez.",
          },
        ]),
      ],
      [
        satirSor(
          "NULL olan satır döner mi?",
          "Karşılaştırılan sütunda NULL varsa sonuç “bilinmiyor” olur.",
          (r) => {
            const [t, s, op, d] = pick(r, [
              [Ogrenci, "Ortalama", ">=", 3.05],
              [Ogrenci, "Ortalama", "<", 3],
              [Ogrenci, "Sehir", "<>", "Ankara"],
              [Urun, "KategoriId", "<>", 1],
              [Urun, "SonKullanma", "<", "2027-08-01"],
              [Kitap, "OduncAlan", "<>", 2],
              [Calisan, "DepartmanId", "<>", 2],
            ] as [Tablo, string, "<>" | "<" | ">=", Deger][]);
            return { tablo: t, sutunlar: "*", kosul: kk(s, op, d) };
          },
        ),
        secSor(
          "NULL izni verilsin mi?",
          "Bu bilgi kayıt sırasında her zaman biliniyor mu?",
          [
            {
              soru: "Siparis tablosunda TeslimTarihi sütunu nasıl tanımlanmalı?",
              dogru:
                "NULL kabul etmeli; sipariş verildiğinde tarih belli değildir.",
              yanlis: {
                "NOT NULL olmalı; boşluk hatadır.":
                  "Teslim edilmemiş siparişe uydurma tarih yazmak gerekirdi.",
              },
              neden: "Bilgi daha sonra oluşuyor.",
            },
            {
              soru: "Siparis tablosunda SiparisTarihi sütunu nasıl tanımlanmalı?",
              dogru: "NOT NULL; sipariş verildiği an tarih bellidir.",
              yanlis: {
                "NULL kabul etmeli; esnek olur.":
                  "Tarihi olmayan sipariş raporlarda kaybolur.",
              },
              neden: "Her zaman bilinen bilgi zorunlu tutulmalıdır.",
            },
          ],
        ),
      ],
      [
        {
          name: "NULL ile ters koşul",
          make: (r) => {
            const [t, s, d] = pick(r, [
              [Ogrenci, "Sehir", "Ankara"],
              [Ogrenci, "Sehir", "İzmir"],
              [Urun, "KategoriId", 3],
              [Kitap, "OduncAlan", 2],
              [Calisan, "DepartmanId", 1],
            ] as [Tablo, string, Deger][]);
            const n = t.sutunlar.findIndex((x) => x.ad === s);
            const esit = t.satirlar.filter((x) => x[n] === d).length;
            const nul = t.satirlar.filter((x) => x[n] === null).length;
            const top = t.satirlar.length;
            const yaz = typeof d === "number" ? d : `N'${d}'`;
            return {
              kind: "predict" as const,
              title: "NULL ile ters koşul",
              prompt: `Önce WHERE ${s} = ${yaz}, sonra WHERE ${s} <> ${yaz} koşulu deneniyor. Her birinde kaç satır döner?`,
              code: [],
              tablo: t,
              fields: [
                { key: "esit", label: `${s} = ${yaz}`, answer: esit },
                {
                  key: "farkli",
                  label: `${s} <> ${yaz}`,
                  answer: top - esit - nul,
                },
              ],
              traps: [
                {
                  values: { farkli: top - esit },
                  message:
                    "İki koşulun toplamı bütün satırları vermez: NULL olan satır ikisinde de elenir.",
                },
              ],
              hints: ["NULL olan satırı iki koşulda da ayrı düşün."],
              solution: [
                `${esit} satırda değer ${yaz}.`,
                `${nul} satırda ${s} NULL; bu satır iki koşulda da “bilinmiyor” verir ve dönmez.`,
                `Geriye ${top} - ${esit} - ${nul} = ${top - esit - nul} satır kalır.`,
              ],
            };
          },
        },
        secSor("Rapordaki hata", "NULL ile 0 aynı şey mi?", [
          {
            soru: "Not girilmemiş iki öğrencinin ortalaması NULL yerine 0.00 yazılıyor. Sınıf ortalaması nasıl etkilenir?",
            dogru: "Olduğundan düşük çıkar; iki sıfır da hesaba katılır.",
            yanlis: {
              "Değişmez; 0 toplamı etkilemez.":
                "Toplam değişmez, ama bölünen öğrenci sayısı artar.",
              "Hata verir.":
                "0.00 geçerli bir sayıdır; hata oluşmaz, sonuç yanlış olur.",
            },
            neden:
              "Ortalama, toplamın kişi sayısına bölümüdür. Bilinmeyeni 0 saymak kişi sayısını artırır.",
            tablo: Ogrenci,
          },
          {
            soru: "“Ankara dışında yaşayanlar” raporu Sehir <> N'Ankara' koşuluyla hazırlandı. Zeynep Şahin neden listede yok?",
            dogru: "Şehri NULL; karşılaştırma bilinmiyor sonucunu verdi.",
            yanlis: {
              "Zeynep Ankara’da yaşıyor.": "Tabloda şehir yazmıyor.",
              "Sınıfı 4 olduğu için.": "Koşul sınıfa bakmıyor.",
            },
            neden:
              "Şehri bilinmeyenleri de listelemek için ayrıca IS NULL koşulu gerekir.",
            tablo: Ogrenci,
          },
        ]),
      ],
    ),
    sources: [
      ms(
        "t-sql/language-elements/null-and-unknown-transact-sql",
        "NULL and UNKNOWN",
        "NULL ve üç değerli mantık",
      ),
    ],
  },
  {
    id: "tsql.t00-sql-ve-araclar",
    topic: "tsql.T00.sql-ve-araclar",
    why: "SQL, T-SQL, SQL Server, SSMS ve MySQL adları sık karışır. Hangisinin dil, hangisinin program olduğunu bilirsen doğru belgeye bakar ve doğru yazımı kullanırsın.",
    use: "İnternette bulduğun bir sorgunun neden çalışmadığını anlarken, bir iş ilanını okurken ya da kurulum yaparken.",
    terms: [
      {
        tr: "SQL",
        en: "Structured Query Language",
        meaning:
          "İlişkisel veritabanlarına sorgu yazmak için kullanılan standart dil.",
      },
      {
        tr: "T-SQL",
        en: "Transact-SQL",
        meaning:
          "Microsoft ürünlerinde kullanılan SQL lehçesi; standarda ek özellikler içerir.",
      },
      {
        tr: "SSMS",
        en: "SQL Server Management Studio",
        meaning:
          "SQL Server yazılımına bağlanıp sorgu yazmaya ve yönetim yapmaya yarayan program.",
      },
      {
        tr: "Lehçe",
        en: "dialect",
        meaning: "Aynı dilin bir ürüne özgü biçimi.",
      },
    ],
    intro: [
      {
        heading: "Dil, sunucu ve araç",
        paragraphs: [
          "SQL bir dildir. T-SQL, SQL Server yazılımının anladığı SQL biçimidir. SQL Server sorguyu çalıştıran sunucudur. SSMS ise sorguyu yazdığın ve sonucu gördüğün penceredir.",
          "Bir benzetme: SSMS telefon, T-SQL konuştuğun dil, SQL Server karşı taraftaki görevlidir. Telefonu değiştirsen de görevli ve dil aynı kalır.",
        ],
        table: {
          head: ["Ad", "Nedir?", "Ne yapar?"],
          rows: [
            ["SQL", "Standart dil", "Sorgunun genel kurallarını belirler"],
            ["T-SQL", "Microsoft lehçesi", "Bu derslerde yazacağın dil"],
            [
              "SQL Server",
              "Veritabanı yönetim sistemi",
              "Veriyi saklar, sorguyu çalıştırır",
            ],
            [
              "SSMS",
              "Araç",
              "Sunucuya bağlanır, sorgu gönderir, sonucu gösterir",
            ],
            [
              "MySQL",
              "Başka bir yönetim sistemi",
              "Kendi SQL lehçesini kullanır",
            ],
          ],
        },
      },
      {
        heading: "İlk sorgu",
        paragraphs: [
          "Aşağıda bir T-SQL sorgusu ve beklenen sonucu var. “Kategori tablosundan Ad sütununu göster” diye okunur. Yazımını sonraki modülde parça parça öğreneceksin.",
        ],
        sql: { sorgu: { tablo: Kategori, sutunlar: ["Ad"] } },
      },
    ],
    details: [
      {
        heading: "MySQL ile SQL Server arasında sık görülen farklar",
        paragraphs: [
          "Temel yazım ikisinde de aynıdır: SELECT istenen sütunları, FROM tabloyu, WHERE satır koşulunu, ORDER BY sıralamayı söyler. Bunları şimdi ezberlemen gerekmiyor; hepsinin kendi dersi var. Farklar daha çok yardımcı yazımlardadır. İnternette bulduğun sorguda LIMIT ya da ters tırnak (`) görürsen büyük olasılıkla MySQL için yazılmıştır.",
        ],
        table: {
          head: ["İş", "SQL Server (T-SQL)", "MySQL"],
          rows: [
            [
              "İlk 3 satırı almak",
              "SELECT TOP (3) Ad …",
              "SELECT Ad … LIMIT 3",
            ],
            ["Boşluklu ad yazmak", "[Son Kullanma]", "`Son Kullanma`"],
            ["Resmî belge", "Microsoft Learn", "MySQL Reference Manual"],
          ],
        },
      },
      {
        heading: "PraxByte ne yapıyor?",
        paragraphs: [
          "Derslerdeki tablolar ve sonuçlar ders için hazırlandı. SQL laboratuvarı SQLite kullanır ve T-SQL’den ayrıldığı yerleri belirtir. Bilgisayarında SQL Server LocalDB kuruluysa sorgularını gerçek SQL Server’da da deneyebilirsin; PraxByte onu kendisi kurmaz.",
        ],
      },
    ],
    realWorld: [
      "Bir şirkette muhasebe programı da, raporlama aracı da aynı SQL Server yazılımına bağlanabilir. Araçlar değişir, veri aynı yerde kalır.",
      "“T-SQL bilen” ilanı, SQL Server kullanan bir ekip anlamına gelir. SQL temelin aynıdır; lehçe farklarını öğrenmen kısa sürer.",
    ],
    mistakes: [
      {
        mistake: "SSMS kurunca SQL Server kurulduğunu sanmak",
        why: "Adları çok benzer.",
        fix: "SSMS yalnız bağlanan araçtır. Bağlanacağı bir SQL Server gerekir.",
      },
      {
        mistake: "MySQL için yazılmış sorguyu SQL Server içinde çalıştırmak",
        why: "İkisine de kısaca “SQL” denir.",
        fix: "LIMIT yerine TOP, ters tırnak yerine köşeli parantez kullan. Emin değilsen ürünün kendi belgesine bak.",
      },
    ],
    exercises: uygulama(
      "araclar",
      [
        secSor("Hangisi?", "Dil mi, sunucu mu, araç mı?", [
          {
            soru: "Sorguyu çalıştırıp veriyi saklayan hangisidir?",
            dogru: "SQL Server",
            yanlis: {
              SSMS: "SSMS sorguyu gönderir, kendisi çalıştırmaz.",
              "T-SQL": "T-SQL bir dildir.",
            },
            neden: "SQL Server veritabanı yönetim sistemidir.",
          },
          {
            soru: "Sorgu yazmak için açtığın pencere hangisidir?",
            dogru: "SSMS",
            yanlis: {
              "SQL Server": "Sunucudur; arka planda çalışır.",
              SQL: "SQL bir dildir.",
            },
            neden: "SSMS sunucuya bağlanan araçtır.",
          },
          {
            soru: "SQL Server için yazılan sorguların dili hangisidir?",
            dogru: "T-SQL",
            yanlis: {
              SSMS: "SSMS bir programdır.",
              MySQL: "MySQL başka bir veritabanı yönetim sistemidir.",
            },
            neden: "T-SQL, Microsoft ürünlerinin SQL lehçesidir.",
          },
        ]),
        secSor("Doğru cümle", "Aracın ve sunucunun görevini ayır.", [
          {
            soru: "SSMS kapatılırsa veritabanındaki kayıtlara ne olur?",
            dogru: "Hiçbir şey; kayıtlar SQL Server tarafında durur.",
            yanlis: {
              "Silinir.": "Araç kapanınca veri silinmez.",
              "SSMS açılana kadar kimse erişemez.":
                "Başka programlar da sunucuya bağlanabilir.",
            },
            neden: "Veriyi araç değil, sunucu saklar.",
          },
          {
            soru: "SQL Server ve MySQL için hangisi doğrudur?",
            dogru:
              "İkisi de veritabanı yönetim sistemidir, lehçeleri farklıdır.",
            yanlis: {
              "Aynı programın iki adıdır.": "Farklı ürünlerdir.",
              "MySQL, SQL Server için bir araçtır.":
                "MySQL kendi başına bir sunucudur.",
            },
            neden: "Temel SQL ortaktır, ayrıntılar ürüne göre değişir.",
          },
        ]),
      ],
      [
        secSor(
          "Hangi ürün için?",
          "LIMIT, TOP, ters tırnak ve köşeli parantez ipucudur.",
          [
            {
              soru: "Bu sorgu hangi ürün için yazılmıştır?",
              dogru: "SQL Server",
              yanlis: { MySQL: "MySQL bu iş için LIMIT kullanır." },
              neden: "TOP, T-SQL yazımıdır.",
              kod: ["SELECT TOP (3) Ad", "FROM Urun", "ORDER BY Fiyat DESC;"],
            },
            {
              soru: "Bu sorgu hangi ürün için yazılmıştır?",
              dogru: "MySQL",
              yanlis: { "SQL Server": "T-SQL içinde LIMIT yoktur." },
              neden: "LIMIT, MySQL yazımıdır.",
              kod: [
                "SELECT Ad",
                "FROM Urun",
                "ORDER BY Fiyat DESC",
                "LIMIT 3;",
              ],
            },
            {
              soru: "Bu sorgu hangi ürün için yazılmıştır?",
              dogru: "SQL Server",
              yanlis: { MySQL: "MySQL adları ters tırnakla çevreler." },
              neden: "Köşeli parantez T-SQL yazımıdır.",
              kod: ["SELECT [Son Kullanma]", "FROM Urun;"],
            },
          ],
        ),
        secSor("Bağlantıyı düşün", "Araç nereye bağlanıyor?", [
          {
            soru: "Bilgisayara yalnız SSMS kuruldu. Yerel bir veritabanı oluşturulabilir mi?",
            dogru: "Hayır; bağlanılacak bir SQL Server gerekir.",
            yanlis: {
              "Evet; SSMS veritabanını kendisi yönetir.":
                "SSMS yalnız istemcidir.",
            },
            neden: "Araç, sorguyu bir sunucuya gönderir.",
          },
          {
            soru: "İki kişi farklı araçlarla aynı SQL Server veritabanına bağlandı. Aynı tabloyu görürler mi?",
            dogru: "Evet, izinleri varsa aynı veriyi görürler.",
            yanlis: {
              "Hayır, her aracın kendi kopyası olur.":
                "Veri sunucuda tek yerde durur.",
            },
            neden: "Araçlar yalnız sunucudaki veriyi gösterir.",
          },
        ]),
      ],
      [
        boslukSor(
          "MySQL sorgusunu T-SQL yap",
          "Satır sınırını LIMIT değil, SELECT sözcüğünden sonra gelen bir sözcük belirler.",
          (r) => {
            const n = int(r, 2, 6);
            const t = pick(r, [Kategori, Bolum, Departman, Kitap]);
            return {
              soru: `MySQL için yazılmış sorgu şu: SELECT Ad FROM ${t.ad} ORDER BY Ad LIMIT ${n}; Aynı işi yapan T-SQL sorgusunu tamamla.`,
              tablo: t,
              kod: ["SELECT ___ Ad", `FROM ${t.ad}`, "ORDER BY Ad;"],
              kabul: [[`TOP (${n})`, `TOP(${n})`, `TOP ${n}`]],
              tuzak: [
                {
                  blank: 0,
                  values: [`LIMIT ${n}`, `LIMIT(${n})`],
                  message:
                    "LIMIT, MySQL yazımıdır; T-SQL başka bir sözcük kullanır.",
                },
              ],
              neden:
                "T-SQL satır sayısını TOP ile sınırlar. Parantezli yazım önerilen biçimdir.",
            };
          },
        ),
        boslukSor(
          "Boşluklu adı yaz",
          "T-SQL boşluklu adı hangi işaretlerle çevreler?",
          (r) => {
            const [ad, t] = pick(r, [
              ["Son Kullanma", Urun],
              ["Ders Notu", Ogrenci],
              ["Raf No", Kitap],
              ["Izin Gunu", Calisan],
            ] as [string, Tablo][]);
            return {
              soru: `${t.ad} tablosuna adı ${ad} olan (boşluklu) bir sütun eklendiğini düşün. Bu sütunu seçen T-SQL sorgusunu tamamla.`,
              tablo: t,
              kod: ["SELECT ___", `FROM ${t.ad};`],
              kabul: [[`[${ad}]`, `"${ad}"`]],
              tuzak: [
                {
                  blank: 0,
                  values: [`\`${ad}\``],
                  message: "Ters tırnak MySQL yazımıdır.",
                },
                {
                  blank: 0,
                  values: [ad],
                  message:
                    "Çevreleyen işaret olmazsa SQL Server adı iki ayrı sözcük olarak okur.",
                },
                {
                  blank: 0,
                  values: [`'${ad}'`, `N'${ad}'`],
                  message:
                    "Tek tırnak metin yazar; her satırda sütunun değeri değil bu metin görünür.",
                },
              ],
              neden:
                "Köşeli parantez T-SQL içinde boşluklu ya da özel adları çevreler. Çift tırnak da varsayılan ayarda kabul edilir.",
            };
          },
        ),
      ],
    ),
    sources: [
      ms(
        "sql-server/what-is-sql-server",
        "What is SQL Server?",
        "SQL Server, T-SQL ve istemciler",
      ),
      {
        title: "Microsoft Learn: What is SQL Server Management Studio?",
        where: "SSMS tanımı",
        url: "https://learn.microsoft.com/en-us/ssms/sql-server-management-studio-ssms",
      },
      ms(
        "relational-databases/databases/database-identifiers",
        "Database Identifiers",
        "Köşeli parantez",
      ),
      {
        title: "MySQL Reference Manual: SELECT Statement",
        where: "LIMIT",
        url: "https://dev.mysql.com/doc/refman/8.4/en/select.html",
      },
      {
        title: "MySQL Reference Manual: Schema Object Names",
        where: "Ters tırnak",
        url: "https://dev.mysql.com/doc/refman/9.7/en/identifiers.html",
      },
    ],
  },
];

export const LESSONS = dersler(LISTE);
