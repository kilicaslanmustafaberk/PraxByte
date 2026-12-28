/** W10 Web ve belge (0.9.6): sayfa nasıl gelir, head içinde ne yazılır, adres nasıl kurulur. */
import {
  bh,
  bolum,
  ders,
  dersler,
  html,
  int,
  kv,
  mdn,
  ogren,
  ornek,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("w10-web-nasil-calisir", {
    neden:
      "“Sayfa açılmıyor” dendiğinde sorunun adreste mi, sunucuda mı, yoksa HTML'de mi olduğunu ancak sayfanın yolculuğunu bilen kişi ayırır.",
    nerede:
      "Site yayımlarken, hata sayfalarını okurken ve sayfanın neden yavaş açıldığını ararken.",
    hedefler: [
      "Tarayıcı ile sunucunun işini ayırır.",
      "Bir web adresinin parçalarını gösterir.",
    ],
    on: ["w00-ilk-sayfa"],
    sure: 25,
    zorluk: 1,
    giris: [
      bolum(
        "Adresi yazınca ne olur?",
        [
          "Tarayıcı senin adına dosya isteyen bir programdır. Sunucu (server), istenen dosyayı gönderen bilgisayardır. İkisi HTTP adlı ortak kuralla konuşur: biri ister, öteki yanıtlar.",
          "Kendi bilgisayarındaki dosyayı açtığında sunucu yoktur; tarayıcı dosyayı doğrudan diskten okur. HTML ikisinde de aynıdır.",
        ],
        tablo(
          ["Sıra", "Ne olur?"],
          [
            "1",
            "Tarayıcı adresteki alan adının hangi bilgisayar olduğunu öğrenir (DNS).",
          ],
          ["2", "O bilgisayara “bu sayfayı ver” der (istek)."],
          ["3", "Sunucu bir durum kodu ve HTML metni gönderir (yanıt)."],
          [
            "4",
            "Tarayıcı HTML'yi okur; içinde adı geçen CSS, resim ve betikleri de ister.",
          ],
          ["5", "Hepsini birleştirip ekrana çizer."],
        ),
      ),
      ornek(
        "Tek sayfa, birden çok istek",
        "HTML içindeki her resim ayrı bir istektir. Aşağıdaki sayfa için tarayıcı HTML'yi ister, sonra iki resmi ayrıca ister: toplam üç istek.",
        [
          '<h1>Gezi</h1>\n<img src="deniz.svg" alt="Deniz ve yelkenli" width="160">\n<img src="dag.svg" alt="Karlı dağ" width="160">',
        ],
        [
          ["img", "say", 2],
          ["img", "g", 160],
        ],
      ),
      bolum(
        "Adresin parçaları",
        "https://ornek.com/urunler/cay.html?renk=yesil#fiyat adresini soldan sağa oku.",
        tablo(
          ["Parça", "Adı", "Görevi"],
          [
            "https",
            "şema (scheme)",
            "Hangi kuralla konuşulacağı; s harfi bağlantının şifreli olduğunu söyler.",
          ],
          ["ornek.com", "alan adı (domain)", "Hangi sunucu."],
          ["/urunler/cay.html", "yol (path)", "Sunucudaki hangi sayfa."],
          ["?renk=yesil", "sorgu (query)", "Sayfaya verilen ek bilgi."],
          [
            "#fiyat",
            "parça (fragment)",
            "Sayfanın içindeki yer; sunucuya gönderilmez.",
          ],
        ),
      ),
    ],
    ayrinti: [
      bolum(
        "Durum kodları",
        "Her yanıtın başında üç basamaklı bir sayı vardır. İlk basamak sonucu özetler: 2 başarılı, 3 başka adrese git, 4 istekte sorun, 5 sunucuda sorun.",
        tablo(
          ["Kod", "Anlamı"],
          ["200", "Sayfa bulundu ve gönderildi."],
          ["301", "Sayfa kalıcı olarak başka adrese taşındı."],
          [
            "404",
            "Bu adreste sayfa yok; çoğunlukla yazım hatası ya da silinmiş sayfa.",
          ],
          ["500", "Sunucudaki program hata verdi."],
        ),
      ),
      bolum("Ön yüz ve arka yüz", [
        "Tarayıcıda çalışan kısma ön yüz (frontend) denir: HTML, CSS ve JavaScript. Sunucuda çalışan, veritabanıyla konuşan kısma arka yüz (backend) denir.",
        "Bu eğitim ön yüzü anlatır. Yalnız dosyalardan oluşan bir siteye durağan (static) site denir ve arka yüz programı istemez.",
      ]),
    ],
    terimler: [
      [
        "tarayıcı",
        "browser",
        "Sayfayı isteyen, okuyan ve ekrana çizen program.",
      ],
      [
        "sunucu",
        "server",
        "İstenen dosyayı gönderen bilgisayar ya da program.",
      ],
      ["istek", "request", "Tarayıcının sunucudan bir şey istemesi."],
      [
        "alan adı",
        "domain name",
        "Sunucunun okunabilir adı, örneğin ornek.com.",
      ],
    ],
    hatalar: [
      [
        "404 görünce internetin kesildiğini sanmak.",
        "404'ü sunucu gönderir; yani bağlantı çalışıyordur, yalnız o adreste sayfa yoktur.",
        "Adresin yazımını ve dosyanın adını denetle.",
      ],
      [
        "Diskteki sayfayı başkasına C:\\... adresiyle göndermek.",
        "O yol yalnız senin bilgisayarında vardır.",
        "Sayfayı bir sunucuya koy ve https ile başlayan adresini paylaş.",
      ],
    ],
    gercek: [
      "Küçük bir işletmenin tanıtım sitesi çoğunlukla birkaç HTML dosyasından oluşur ve durağan site olarak yayımlanır.",
    ],
    kavram: [
      kv(
        "Tarayıcı “404” gösteriyor. Ne kesindir?",
        "Sunucuya ulaşıldı ama o adreste sayfa yok",
        {
          "İnternet bağlantısı yok":
            "Bağlantı olmasa sunucudan hiçbir kod gelmezdi.",
          "HTML'de yazım hatası var":
            "HTML hatası 404 üretmez; sayfa yine gelir.",
          "Sunucudaki program çöktü": "O durumun kodları 5 ile başlar.",
        },
        "4 ile başlayan kodlar istekle ilgilidir; 404 “bulunamadı” demektir.",
        "Kodu kim gönderdi?",
      ),
      kv(
        "https://ornek.com/menu.html#tatli adresinde sunucuya gönderilmeyen parça hangisidir?",
        "#tatli",
        {
          "/menu.html": "Sunucu hangi dosyayı vereceğini bundan anlar.",
          "ornek.com": "Hangi sunucuya gidileceğini söyler.",
          https: "Bağlantının kuralını belirler.",
        },
        "# ile başlayan parçayı tarayıcı kendi kullanır: sayfa gelince o bölüme kayar.",
        "Hangisi sayfanın içindeki bir yerdir?",
      ),
      kv(
        "HTML metnini ekrana çizen hangisidir?",
        "Tarayıcı",
        {
          Sunucu: "Sunucu yalnız dosyayı gönderir.",
          "Alan adı": "Alan adı bir addır, program değildir.",
          HTTP: "HTTP konuşma kuralıdır; çizim yapmaz.",
        },
        "Sunucu gönderir, tarayıcı okuyup çizer.",
        "Sayfayı gördüğün program hangisi?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 7);
        return {
          s: "Tarayıcı bu sayfa için HTML'den sonra kaç resim daha ister? (Resimlerin adları farklı sayılsın.)",
          html: `<h1>Albüm</h1>\n${Array.from({ length: n }, (_, i) => `<img src="r${i + 1}.jpg" alt="Fotoğraf ${i + 1}">`).join("\n")}`,
          a: "Resim isteği",
          o: ["img", "say", n],
          n: `${n} img öğesi var; her biri ayrı dosyadır.`,
          i: "img öğelerini say.",
          t: [[n + 1, "HTML'nin kendisi sorulmuyor; yalnız resimler."]],
        };
      },
      (r) => {
        const a = int(r, 2, 5);
        const b = int(r, 1, 4);
        return {
          s: "Kaç bağlantı bu sayfanın içindeki bir bölüme gider?",
          html: `${Array.from({ length: a }, (_, i) => `<a href="#b${i + 1}">Bölüm ${i + 1}</a>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `<a href="sayfa${i + 1}.html">Sayfa ${i + 1}</a>`).join("\n")}`,
          a: "Sayfa içi bağlantı",
          // Önizleme dosya bağlantılarını # yapar; sayfa içi olanlar ad taşır.
          o: ['a[href^="#b"]', "say", a],
          n: `# ile başlayan ${a} bağlantı sayfanın içindedir; ötekiler başka dosyaya gider.`,
          i: "Adresi # ile başlayanlara bak.",
          t: [[a + b, "Dosya adı yazan bağlantılar başka sayfaya gider."]],
        };
      },
      (r) => {
        const g = int(r, 10, 30) * 10;
        return {
          s: "Resmin dosyası 640 piksel genişliğinde. Ekranda kaç piksel genişlikte çizilir?",
          html: `<img src="deniz.svg" alt="Deniz" width="${g}">`,
          a: "Genişlik (piksel)",
          o: ["img", "g", g],
          n: `Tarayıcı dosyayı ister ama width niteliğine göre ${g} piksel çizer.`,
          i: "width niteliğini oku.",
          t: [[640, "Bu dosyanın kendi ölçüsü; width onu değiştirir."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Tarayıcı dağ resmini istesin ve göstersin.",
        '<img ___="dag.svg" alt="Karlı dağ" width="200">',
        [["src"]],
        [["img[src]", "say", 1]],
        "src, resmin adresidir; tarayıcı bu adresi ayrıca ister.",
        "“Kaynak” sözcüğünün İngilizcesinin kısaltması.",
        [[0, ["href"], "href bağlantılarda kullanılır."]],
      ),
      bh(
        "Bağlantı, sayfanın “fiyat” kimlikli bölümüne gitsin.",
        '<a href="___">Fiyat</a>\n<h2 id="fiyat">Fiyat</h2>',
        [["#fiyat"]],
        [['a[href="#fiyat"]', "say", 1]],
        "# işareti sayfanın içindeki kimliği gösterir.",
        "Kimliğin başına bir işaret gelir.",
        [
          [0, ["fiyat"], "İşaretsiz yazım, fiyat adlı bir dosya arar."],
          [0, [".fiyat"], "Nokta CSS'de sınıf içindir."],
        ],
      ),
      bh(
        "Resim yüklenemezse yerine açıklama çıksın.",
        '<img src="deniz.svg" ___="Yelkenli ve deniz">',
        [["alt"]],
        [['img[alt="Yelkenli ve deniz"]', "say", 1]],
        "alt metni, resim gelmezse gösterilir ve ekran okuyucuya okunur.",
        "“Alternatif” sözcüğünün ilk üç harfi.",
        [[0, ["title"], "title yalnız üzerine gelince çıkan nottur."]],
      ),
    ],
    kaynaklar: [
      mdn(
        "Learn_web_development/Getting_started/Web_standards/How_the_web_works",
        "Web nasıl çalışır",
      ),
      mdn("Web/HTTP/Reference/Status", "HTTP durum kodları"),
    ],
  }),
  ders("w10-belge-bilgileri", {
    neden:
      "Türkçe harfler bozuk çıkıyorsa ya da sayfa telefonda minicik görünüyorsa sorun çoğunlukla head içindeki iki satırdadır.",
    nerede: "Her HTML dosyasının ilk satırları.",
    hedefler: [
      "DOCTYPE, lang, charset ve viewport satırlarının görevini söyler.",
      "Sayfaya anlamlı bir başlık ve açıklama yazar.",
    ],
    on: ["w00-ilk-sayfa"],
    sure: 25,
    zorluk: 1,
    giris: [
      ornek(
        "Eksiksiz bir başlangıç",
        [
          "Bu iskeleti her yeni dosyada kullan. head içindekiler sayfada görünmez; tarayıcıya, arama motoruna ve ekran okuyucuya bilgi verir.",
          "Önizlemede yalnız body'nin içi görünür: bir başlık ve bir paragraf.",
        ],
        [
          '<!DOCTYPE html>\n<html lang="tr">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Fırın saatleri | Köşe Fırın</title>\n  <meta name="description" content="Köşe Fırın\'ın çalışma saatleri ve adresi.">\n</head>\n<body>\n  <h1>Fırın saatleri</h1>\n  <p>Her gün 06.00-20.00 arası açığız.</p>\n</body>\n</html>',
        ],
        [
          ["h1", "say", 1],
          ["title", "say", 0],
        ],
      ),
      bolum(
        "Her satır ne işe yarar?",
        "Biri eksik olduğunda ne bozulacağını bilmek, sorunu bulmanın en kısa yoludur.",
        tablo(
          ["Satır", "Görevi", "Yazılmazsa"],
          [
            "<!DOCTYPE html>",
            "Güncel kurallarla çiz.",
            "Tarayıcı eski siteler için olan uyumluluk kipine geçer; ölçüler şaşabilir.",
          ],
          [
            'lang="tr"',
            "Sayfanın dili.",
            "Ekran okuyucu Türkçeyi yanlış seslendirebilir.",
          ],
          [
            'charset="utf-8"',
            "Harflerin kodlanışı.",
            "ğ, ş, ı gibi harfler bozulabilir.",
          ],
          [
            "viewport",
            "Telefonda genişlik ekran kadar olsun.",
            "Telefon sayfayı masaüstü genişliğinde çizip küçültür.",
          ],
          [
            "title",
            "Sekmedeki ve arama sonucundaki ad.",
            "Sekmede dosya adı görünür.",
          ],
        ),
      ),
    ],
    ayrinti: [
      bolum(
        "UTF-8 nedir?",
        "Bilgisayar harfleri sayı olarak saklar. UTF-8, dünyadaki yazıların harflerine ortak sayılar veren kodlamadır. Dosyayı kaydederken de editörde UTF-8 seçili olmalı; charset yalnız “böyle oku” der, dosyayı dönüştürmez.",
      ),
      bolum("Sekme simgesi ve paylaşım bilgisi", [
        'Sekmedeki küçük resim <link rel="icon" href="simge.svg"> ile verilir.',
        "Bir bağlantı mesajlaşma uygulamasında paylaşılınca çıkan başlık ve resim, og:title ve og:image gibi meta satırlarından okunur. Bunlar sayfanın kendi görünümünü değiştirmez.",
      ]),
    ],
    terimler: [
      [
        "belge türü",
        "DOCTYPE",
        "Tarayıcıya güncel HTML kurallarını kullanmasını söyleyen ilk satır.",
      ],
      [
        "karakter kodlaması",
        "character encoding",
        "Harflerin hangi sayılarla saklandığı.",
      ],
      ["görünüm alanı", "viewport", "Sayfanın ekranda görünen bölümü."],
      ["üst bilgi", "metadata", "Sayfada görünmeyen, sayfayı anlatan bilgi."],
    ],
    hatalar: [
      [
        "Görünen başlığı title etiketine yazmak.",
        "title sekmede görünür, sayfanın içinde değil.",
        "Sayfadaki başlık için body içinde h1 kullan.",
      ],
      [
        "Bütün sayfalara aynı title'ı vermek.",
        "Açık sekmeler ve arama sonuçları birbirinden ayrılmaz.",
        "Önce sayfanın konusunu, sonra sitenin adını yaz.",
      ],
    ],
    gercek: [
      "“Telefonda her şey çok küçük” şikâyetinin ilk bakılacak yeri viewport satırıdır.",
    ],
    kavram: [
      kv(
        "Sayfada ş harfi yerine anlamsız işaretler çıkıyor. İlk hangi satıra bakılır?",
        '<meta charset="utf-8">',
        {
          "<title>": "Başlık yalnız sekmedeki adı belirler.",
          '<html lang="tr">':
            "Dil bildirimi harflerin kodlanışını değiştirmez.",
          "<!DOCTYPE html>": "Çizim kurallarını seçer, harfleri değil.",
        },
        "charset harflerin nasıl okunacağını söyler.",
        "Harflerin kodlanışını hangi satır söyler?",
      ),
      kv(
        "title öğesinin metni nerede görünür?",
        "Tarayıcı sekmesinde",
        {
          "Sayfanın en üstünde": "Orada görünmesi için h1 gerekir.",
          "Resmin üstüne gelince": "O, title niteliğidir; öğesi değil.",
          "Hiçbir yerde": "Sekmede ve arama sonuçlarında görünür.",
        },
        "head içindeki title sekme ve arama sonucu içindir.",
        "head sayfada görünür mü?",
      ),
      kv(
        "Ekran okuyucunun Türkçe seslendirmesi için ne yazılır?",
        'html öğesine lang="tr"',
        {
          'meta charset="tr"': "charset dil değil, harf kodlamasıdır.",
          "title içine “Türkçe”": "Bu yalnız sekmedeki adı değiştirir.",
          "Dosya adına tr": "Dosya adı dili bildirmez.",
        },
        "lang, içeriğin dilini bildirir; içindeki farklı dilde bir bölüm kendi lang değerini alabilir.",
        "“Dil” sözcüğünün İngilizcesiyle başlar.",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 5);
        return {
          s: "Ekranda kaç paragraf görünür?",
          html: `<!DOCTYPE html>\n<html lang="tr">\n<head>\n  <title>Duyurular</title>\n  <meta name="description" content="Son duyurular">\n</head>\n<body>\n${Array.from({ length: n }, (_, i) => `  <p>Duyuru ${i + 1}</p>`).join("\n")}\n</body>\n</html>`,
          a: "Paragraf sayısı",
          o: ["p", "say", n],
          n: `body içinde ${n} p öğesi var; head görünmez.`,
          i: "Yalnız body'nin içini say.",
          t: [[n + 1, "title ve description sayfada görünmez."]],
        };
      },
      (r) => {
        const n = int(r, 2, 6);
        return {
          s: "Sayfanın body bölümünde kaç başlık (h1 ve h2) vardır?",
          html: `<!DOCTYPE html>\n<title>Rehber</title>\n<h1>Rehber</h1>\n${Array.from({ length: n }, (_, i) => `<h2>Bölüm ${i + 1}</h2>`).join("\n")}`,
          a: "Başlık sayısı",
          o: ["h1, h2", "say", n + 1],
          n: `1 h1 ve ${n} h2: ${n + 1}. title head'e gider, başlık öğesi değildir.`,
          i: "title sayılmaz.",
          t: [
            [n + 2, "title sayfadaki bir başlık değildir."],
            [n, "h1'i de say."],
          ],
        };
      },
      (r) => {
        const h = int(r, 20, 60);
        return {
          s: "Paragraf, sayfanın üst kenarından kaç piksel aşağıda başlar? (body'nin 8 piksel dış boşluğu var.)",
          html: '<!DOCTYPE html>\n<title>Saatler</title>\n<meta charset="utf-8">\n<div>Açık</div>\n<p>06.00-20.00</p>',
          css: `div {\n  height: ${h}px;\n}\np {\n  margin: 0;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: ["p", "y", 8 + h],
          n: `head satırları yer kaplamaz: 8 + ${h} = ${8 + h}.`,
          i: "title ve meta yer kaplar mı?",
          t: [[h, "body'nin 8 piksel boşluğunu ekle."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Türkçe harfler doğru okunsun.",
        '<head>\n  <meta ___="utf-8">\n</head>\n<body>\n  <p>Işık, ağaç, şeker</p>\n</body>',
        [["charset"]],
        [
          ["p", "metin", "Işık, ağaç, şeker"],
          ['meta[charset="utf-8"]', "kaynak", 1],
        ],
        "charset, dosyanın harf kodlamasını bildirir.",
        "“Karakter kümesi” sözünün İngilizce kısaltması.",
        [[0, ["lang"], "lang içeriğin dilidir, kodlaması değil."]],
      ),
      bh(
        "Sayfanın sekmedeki adı “Menü” olsun.",
        "<head>\n  <___>Menü</title>\n</head>\n<body>\n  <h1>Bugünün menüsü</h1>\n</body>",
        [["title"]],
        [
          ["h1", "metin", "Bugünün menüsü"],
          ["h1", "y", 21.44],
        ],
        "title öğesi sekmedeki adı verir.",
        "Kapanış etiketine bak.",
      ),
      bh(
        "Telefonda sayfa genişliği ekran genişliği olsun.",
        '<head>\n  <meta name="___" content="width=device-width, initial-scale=1">\n</head>\n<body>\n  <p>Merhaba</p>\n</body>',
        [["viewport"]],
        [['meta[name="viewport"]', "kaynak", 1]],
        "viewport satırı, telefona sayfayı küçültmeden çizmesini söyler.",
        "“Görünüm alanı” teriminin İngilizcesi.",
        [[0, ["description"], "description sayfanın kısa açıklamasıdır."]],
      ),
    ],
    kaynaklar: [
      ogren("Structuring_content/Webpage_metadata", "head içinde ne var?"),
      html("Elements/meta", "meta öğesi"),
    ],
  }),
  ders("w10-adres-yollari", {
    neden:
      "“Resim bende görünüyor, sitede görünmüyor” sorununun en sık nedeni yanlış yazılmış dosya yoludur.",
    nerede: "Birden çok sayfası, resim ve CSS klasörü olan her site.",
    hedefler: [
      "Göreli yolu klasör yapısına bakarak yazar.",
      "Bağlantının türünü (sayfa, bölüm, e-posta, telefon) seçer.",
    ],
    on: ["w00-baglantilar-ve-resimler"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Klasöre göre yol yazmak",
        [
          "Göreli yol (relative path), bağlantıyı yazdığın dosyanın bulunduğu klasörden başlar. Alt klasöre inmek için klasörün adını, üst klasöre çıkmak için .. yazılır.",
          "Örnek site: ana klasörde index.html, hakkimizda.html, resimler/logo.svg ve blog/ilk-yazi.html var.",
        ],
        tablo(
          ["Yazdığın dosya", "Hedef", "Yol"],
          ["index.html", "hakkimizda.html", "hakkimizda.html"],
          ["index.html", "resimler/logo.svg", "resimler/logo.svg"],
          ["blog/ilk-yazi.html", "index.html", "../index.html"],
          ["blog/ilk-yazi.html", "resimler/logo.svg", "../resimler/logo.svg"],
        ),
      ),
      ornek(
        "Dört tür bağlantı",
        "a öğesinin href değeri yalnız sayfa göstermez. tel: telefonda arama ekranını, mailto: e-posta programını açar. Önizleme dışarı çıkmadığı için bu bağlantılar burada bir yere gitmez.",
        [
          '<nav>\n  <a href="hakkimizda.html">Hakkımızda</a>\n  <a href="#adres">Adres</a>\n  <a href="tel:+902120000000">Ara</a>\n  <a href="mailto:bilgi@ornek.com">E-posta yaz</a>\n</nav>\n<h2 id="adres">Adres</h2>\n<p>Çarşı içi, No 4</p>',
        ],
        [
          ["nav > a", "say", 4],
          ['a[href="#adres"]', "say", 1],
        ],
      ),
      bolum("Yeni sekmede açmak", [
        'target="_blank" bağlantıyı yeni sekmede açar. Kullanıcı bunu beklemiyorsa geri tuşu çalışmaz ve yolunu kaybeder; yalnız gerçekten gerekince kullan ve metinde söyle.',
        'Güncel tarayıcılar yeni sekmenin senin sayfanı değiştirmesini kendiliğinden engeller. Eski tarayıcılar için rel="noopener" eklenir.',
      ]),
    ],
    ayrinti: [
      bolum(
        "Tam adres ne zaman?",
        "Başka bir siteye giderken https:// ile başlayan tam adres (absolute URL) gerekir. Kendi sayfaların için göreli yol kullan; site başka alan adına taşınınca bağlantılar bozulmaz. / ile başlayan yol, sitenin kökünden başlar ve diskten açılan dosyada çalışmaz.",
      ),
      bolum(
        "Dosya adı kuralları",
        "Dosya adında boşluk, Türkçe harf ve büyük harf kullanma: hakkimizda.html. Windows büyük küçük harf ayırmaz ama birçok sunucu ayırır; Logo.svg ile logo.svg orada iki ayrı dosyadır.",
      ),
      ornek(
        "Dosya indirten bağlantı",
        "download niteliği, hedefi açmak yerine indirmeyi önerir. Bağlantı metninde dosyanın türünü ve boyutunu yazmak iyi bir alışkanlıktır.",
        ['<p><a href="menu.pdf" download>Menüyü indir (PDF, 240 KB)</a></p>'],
        [["a", "metin", "Menüyü indir (PDF, 240 KB)"]],
      ),
    ],
    terimler: [
      [
        "göreli yol",
        "relative path",
        "Bulunduğun dosyanın klasöründen başlayan adres.",
      ],
      [
        "tam adres",
        "absolute URL",
        "https:// ile başlayan, her yerden geçerli adres.",
      ],
      [
        "üst klasör",
        "parent directory",
        ".. ile gösterilen, bir yukarıdaki klasör.",
      ],
    ],
    hatalar: [
      [
        "Yola C:\\Resimler\\logo.svg yazmak.",
        "Bu yol yalnız senin bilgisayarında vardır.",
        "Resmi sitenin klasörüne koy ve göreli yol yaz.",
      ],
      [
        "Klasör ayırıcısı olarak \\ kullanmak.",
        "Web adreslerinde ayırıcı / işaretidir.",
        "resimler/logo.svg yaz.",
      ],
      [
        "Bağlantıya “buraya tıkla” yazmak.",
        "Ekran okuyucu bağlantıları liste olarak okur; metin tek başına anlaşılmaz.",
        "Gidilecek yeri yaz: “Çalışma saatlerini gör”.",
      ],
    ],
    gercek: [
      "Sitede dosyalar sayfalar, resimler, stiller gibi klasörlere ayrılır; yolu doğru yazan kişi dosyaları rahatça taşır.",
    ],
    kavram: [
      kv(
        "blog/yazi.html dosyasından ana klasördeki index.html sayfasına hangi yol gider?",
        "../index.html",
        {
          "index.html": "Bu, blog klasörünün içinde arar.",
          "blog/index.html": "Bu, blog/blog/index.html dosyasını arar.",
          "..\\index.html": "Web adreslerinde / kullanılır.",
        },
        ".. bir üst klasöre çıkar.",
        "Önce blog klasöründen çıkman gerekir.",
      ),
      kv(
        "Telefonla arama başlatan bağlantı hangisidir?",
        'href="tel:+902120000000"',
        {
          'href="phone:02120000000"': "Böyle bir şema yoktur.",
          'href="#tel"': "Sayfa içindeki tel kimlikli yere gider.",
          'href="mailto:02120000000"': "mailto e-posta içindir.",
        },
        "tel: şeması numarayı arama uygulamasına verir.",
        "“Telefon” sözcüğünün ilk üç harfi.",
      ),
      kv(
        "Sayfan bilgisayarında çalışıyor, sunucuda Logo.png görünmüyor. Dosyanın adı logo.png. Neden?",
        "Sunucu büyük ve küçük harfi ayırıyor",
        {
          "Sunucular png göstermez": "png her tarayıcıda gösterilir.",
          "Resim çok büyük": "Büyüklük dosyanın bulunmasını engellemez.",
          "alt metni yok": "alt yokluğu resmi gizlemez.",
        },
        "Windows harf ayırmadığı için hata orada görünmez. Adları hep küçük harfle yaz.",
        "İki yazımı harf harf karşılaştır.",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 2, 5);
        return {
          s: "Kaç bağlantı dosya indirmeyi önerir?",
          html: `${Array.from({ length: b }, (_, i) => `<a href="sayfa${i + 1}.html">Sayfa ${i + 1}</a>`).join("\n")}\n${Array.from({ length: a }, (_, i) => `<a class="belge" href="belge${i + 1}.pdf" download>Belge ${i + 1}</a>`).join("\n")}`,
          a: "İndirme bağlantısı",
          o: ["a.belge", "say", a],
          n: `download niteliği taşıyan ${a} bağlantı var.`,
          i: "download niteliğini ara.",
          t: [[a + b, "Nitelik yazılmayan bağlantı sayfayı açar."]],
        };
      },
      (r) => {
        const n = int(r, 2, 6);
        return {
          s: "Kaç bağlantının hedefi bu sayfada gerçekten vardır?",
          html: `${Array.from({ length: n }, (_, i) => `<a href="#b${i + 1}">Bölüm ${i + 1}</a>`).join("\n")}\n<a href="#ek">Ek</a>\n${Array.from({ length: n }, (_, i) => `<h2 id="b${i + 1}">Bölüm ${i + 1}</h2>`).join("\n")}`,
          a: "Çalışan bağlantı",
          o: ["h2[id]", "say", n],
          n: `#ek için id="ek" taşıyan öğe yok; kalan ${n} bağlantı çalışır.`,
          i: "Her # adresi için aynı id'yi ara.",
          t: [[n + 1, "ek kimlikli bir öğe var mı?"]],
        };
      },
      (r) => {
        const n = int(r, 2, 6);
        return {
          s: "Menüde kaç bağlantı vardır?",
          html: `<nav>\n${Array.from({ length: n }, (_, i) => `  <a href="s${i + 1}.html">Sayfa ${i + 1}</a>`).join("\n")}\n</nav>\n<p><a href="mailto:bilgi@ornek.com">Bize yaz</a></p>`,
          a: "Menü bağlantısı",
          o: ["nav > a", "say", n],
          n: `nav içinde ${n} bağlantı var; e-posta bağlantısı menünün dışındadır.`,
          i: "nav bitiş etiketine kadar say.",
          t: [[n + 1, "Son bağlantı nav'ın dışındadır."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Bağlantı sayfadaki iletişim bölümüne gitsin.",
        '<a href="#iletisim">İletişim</a>\n<h2 ___="iletisim">İletişim</h2>',
        [["id"]],
        [["h2#iletisim", "say", 1]],
        "Sayfa içi bağlantı, hedefin id değeriyle eşleşir.",
        "“Kimlik” sözcüğünün kısaltması.",
        [
          [0, ["class"], "Bağlantı sınıfı değil kimliği arar."],
          [
            0,
            ["name"],
            "Eski sayfalarda a öğesinde kullanılırdı; başlıkta çalışmaz.",
          ],
        ],
      ),
      bh(
        "Bağlantı bir e-posta yazma ekranı açsın.",
        '<a class="e" href="___:bilgi@ornek.com">bilgi@ornek.com</a>',
        [["mailto"]],
        [['a[href="mailto:bilgi@ornek.com"]', "kaynak", 1]],
        "mailto: şeması e-posta programını açar.",
        "“Posta” ve “-e” sözcüklerinin İngilizcesi, bitişik.",
        [[0, ["mail", "email"], "Şemanın adı mailto'dur."]],
      ),
      bh(
        "Bağlantı hedefi açmak yerine indirmeyi önersin.",
        '<a href="liste.pdf" ___>Listeyi indir</a>',
        [["download"]],
        [["a[download]", "kaynak", 1]],
        "download değer almadan da yazılabilir.",
        "“İndir” sözcüğünün İngilizcesi.",
        [[0, ["target"], "target nerede açılacağını seçer."]],
      ),
    ],
    kaynaklar: [
      ogren("Structuring_content/Creating_links", "Bağlantı kurmak"),
      html("Elements/a", "a öğesi"),
    ],
  }),
);
