/** W13 Etkileşim ve medya (0.9.6): details, dialog, ses ve video, SVG, canvas, uyarlanan resimler. */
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
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("w13-ayrinti-ve-pencere", {
    neden:
      "Açılıp kapanan bölüm ve pencere için uzun JavaScript yazmana gerek yok; HTML'nin hazır öğeleri klavyeyi ve ekran okuyucuyu da düşünür.",
    nerede: "Sık sorulan sorular, gelişmiş ayarlar, silme onayı.",
    hedefler: [
      "details ve summary ile açılır bölüm kurar.",
      "dialog öğesini açar, kapatır ve sonucunu okur.",
    ],
    on: ["w12-dugme-ve-gonderme"],
    sure: 30,
    zorluk: 3,
    giris: [
      ornek(
        "Açılır bölüm",
        "summary her zaman görünen başlıktır; tıklayınca ya da Enter'a basınca kalan içerik açılır. open niteliği bölümü baştan açık getirir. JavaScript gerekmez.",
        [
          "<details>\n  <summary>Kargo ücreti var mı?</summary>\n  <p>500 TL üzeri siparişte ücretsizdir.</p>\n</details>\n<details open>\n  <summary>İade süresi ne kadar?</summary>\n  <p>14 gün.</p>\n</details>",
        ],
        [
          ["details", "say", 2],
          ["details[open]", "say", 1],
          ["details[open] > p", "metin", "14 gün."],
        ],
      ),
      ornek(
        "Pencere",
        [
          "dialog kapalıyken görünmez. showModal() onu sayfanın üstünde açar: arkadaki sayfa etkisizleşir, odak pencereye geçer ve Esc pencereyi kapatır.",
          'İçindeki method="dialog" formu, sunucuya gitmeden pencereyi kapatır ve basılan düğmenin value değerini returnValue olarak bırakır.',
        ],
        [
          '<button id="sil">Notu sil</button>\n<dialog id="onay" aria-labelledby="soru">\n  <h2 id="soru">Not silinsin mi?</h2>\n  <button id="vazgec">Vazgeç</button>\n  <button id="evet">Sil</button>\n</dialog>\n<p id="sonuc" role="status"></p>',
          "dialog::backdrop {\n  background: rgb(0 0 0 / 50%);\n}",
          "const pencere = document.querySelector('#onay');\nconst sonuc = document.querySelector('#sonuc');\ndocument.querySelector('#sil').addEventListener('click', () => pencere.showModal());\ndocument.querySelector('#vazgec').addEventListener('click', () => pencere.close('hayir'));\ndocument.querySelector('#evet').addEventListener('click', () => pencere.close('evet'));\npencere.addEventListener('close', () => {\n  sonuc.textContent = pencere.returnValue === 'evet' ? 'Not silindi.' : 'Not duruyor.';\n});",
        ],
        [
          ["dialog[open]", "say", 0],
          ["#sonuc", "metin", "Not silindi."],
        ],
        { olaylar: ["tikla #sil", "tikla #evet"] },
      ),
    ],
    ayrinti: [
      bolum(
        "show ile showModal farkı",
        "Onay gibi yanıt bekleyen işlerde showModal, sayfayla birlikte kullanılacak küçük panelde show uygundur.",
        tablo(
          ["", "show()", "showModal()"],
          ["Arkadaki sayfa", "Kullanılabilir", "Etkisiz"],
          ["Esc ile kapanma", "Yok", "Var"],
          ["::backdrop perdesi", "Yok", "Var"],
        ),
      ),
      bolum(
        "Aynı anda bir bölüm açık kalsın",
        "details öğelerine aynı name değeri verilirse tarayıcı birini açınca ötekini kapatır. Kullanıcı iki yanıtı karşılaştırmak isteyebileceği için bunu yalnız gerçekten gerekince kullan. Laboratuvarın önizlemesi bu gruplamayı destekler.",
      ),
    ],
    terimler: [
      [
        "açılır bölüm",
        "disclosure widget",
        "Başlığına basınca açılan içerik (details).",
      ],
      [
        "kip penceresi",
        "modal dialog",
        "Kapanmadan arkadaki sayfanın kullanılamadığı pencere.",
      ],
      ["perde", "backdrop", "Kip penceresinin arkasındaki örtü."],
    ],
    hatalar: [
      [
        "Önemli uyarıyı kapalı details içine koymak.",
        "Kullanıcı açmazsa hiç görmez.",
        "Önemli bilgiyi açıkta yaz; ek ayrıntıyı details'e koy.",
      ],
      [
        "Pencereyi yalnız dışına tıklayarak kapatmak.",
        "Klavye kullanan kişi kapatamaz.",
        "Görünen bir kapatma düğmesi koy; Esc'i engelleme.",
      ],
    ],
    gercek: [
      "Yardım sayfalarındaki soru ve yanıtlar details ile, geri alınamaz silme onayı dialog ile kurulur.",
    ],
    kavram: [
      kv(
        "Kapalı bir details öğesinde ne görünür?",
        "Yalnız summary",
        {
          "Hiçbir şey": "summary her zaman görünür.",
          "Bütün içerik": "open yoksa içerik gizlidir.",
          "Yalnız ilk paragraf": "Görünen parça summary'dir.",
        },
        "summary başlık görevini görür.",
        "Tıklanan parça hangisi?",
      ),
      kv(
        "Silme onayı açıkken arkadaki sayfa kullanılamasın. Hangisi?",
        "pencere.showModal()",
        {
          "pencere.show()": "Arkadaki sayfa kullanılabilir kalır.",
          "details open": "details sayfayı engellemez.",
          "pencere.close()": "Bu pencereyi kapatır.",
        },
        "showModal odağı pencerede tutar ve sayfayı etkisizleştirir.",
        "Adında “kip” anlamındaki sözcük geçer.",
      ),
      kv(
        "dialog öğesine open yazılmadı ve JavaScript yok. Pencere görünür mü?",
        "Hayır",
        {
          "Evet, sayfanın ortasında": "Açılmadıkça görünmez.",
          "Evet, sayfanın sonunda": "Kapalı dialog yer kaplamaz.",
          "Yalnız telefonda": "Cihaz fark etmez.",
        },
        "dialog kapalıyken display değeri none'dur.",
        "Kapalı pencere yer kaplar mı?",
      ),
    ],
    olcu: [
      (r) => {
        const h = int(r, 20, 60);
        const p = int(r, 40, 90);
        return {
          s: "summary satırı ve paragrafın yükseklikleri verildi. Bölüm açıkken details kaç piksel yüksektir?",
          html: "<details open>\n  <summary>Soru</summary>\n  <p>Yanıt</p>\n</details>",
          css: `summary {\n  height: ${h}px;\n}\np {\n  height: ${p}px;\n  margin: 0;\n}`,
          a: "Yükseklik (piksel)",
          o: ["details", "h", h + p],
          n: `Açık bölümde ikisi de yer kaplar: ${h} + ${p} = ${h + p}.`,
          i: "open niteliği var mı?",
          t: [[h, "Bu, bölüm kapalıyken olan yüksekliktir."]],
        };
      },
      (r) => {
        const h = int(r, 20, 60);
        const p = int(r, 40, 90);
        return {
          s: "Bölüm kapalı. details kaç piksel yüksektir?",
          html: "<details>\n  <summary>Soru</summary>\n  <p>Yanıt</p>\n</details>",
          css: `summary {\n  height: ${h}px;\n}\np {\n  height: ${p}px;\n  margin: 0;\n}`,
          a: "Yükseklik (piksel)",
          o: ["details", "h", h],
          n: `Kapalıyken yalnız summary yer kaplar: ${h}.`,
          i: "Paragraf görünüyor mu?",
          t: [[h + p, "open yazılmadığı için paragraf gizli."]],
        };
      },
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 4);
        return {
          s: "Sayfa açıldığında kaç yanıt görünür?",
          html: `${Array.from({ length: a }, (_, i) => `<details open><summary>Soru ${i + 1}</summary>Yanıt</details>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `<details><summary>Soru ${a + i + 1}</summary>Yanıt</details>`).join("\n")}`,
          a: "Görünen yanıt",
          o: ["details[open]", "say", a],
          n: `open yazan ${a} bölüm açık gelir.`,
          i: "open niteliğini say.",
          t: [[a + b, "open yazılmayanlar kapalıdır."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Açılır bölümün başlığını yaz.",
        "<details>\n  <___>Ölçü tablosu</___>\n  <p>S, M, L</p>\n</details>",
        [["summary"], ["summary"]],
        [["details > summary", "metin", "Ölçü tablosu"]],
        "summary bölümün tıklanan başlığıdır.",
        "“Özet” sözcüğünün İngilizcesi.",
        [[0, ["legend", "caption"], "Bu öğe başka bir yapının başlığıdır."]],
      ),
      bh(
        "Bölüm baştan açık gelsin.",
        "<details ___>\n  <summary>Adres</summary>\n  <p>Çarşı içi, No 4</p>\n</details>",
        [["open"]],
        [["details[open]", "say", 1]],
        "open niteliği değer almadan yazılır.",
        "“Açık” sözcüğünün İngilizcesi.",
        [
          [
            0,
            ["show", "visible"],
            "details öğesinin böyle bir niteliği yoktur.",
          ],
        ],
      ),
      bh(
        "Pencere öğesini tamamla.",
        "<___ open>\n  <p>Kaydedildi.</p>\n</___>",
        [["dialog"], ["dialog"]],
        [["dialog[open] > p", "metin", "Kaydedildi."]],
        "dialog pencere öğesidir.",
        "“Karşılıklı konuşma” sözcüğünün İngilizcesi (Amerikan yazımı).",
        [[0, ["modal", "window"], "HTML'de böyle bir öğe yoktur."]],
      ),
    ],
    kaynaklar: [
      html("Elements/details", "details öğesi"),
      html("Elements/dialog", "dialog öğesi"),
    ],
  }),
  ders("w13-ses-ve-video", {
    neden:
      "Video eklemek tek satırdır; ama altyazısı olmayan, kendiliğinden sesle başlayan video kullanıcıların bir bölümünü dışarıda bırakır.",
    nerede: "Ders videosu, ürün tanıtımı, podcast.",
    hedefler: [
      "audio ve video öğelerini denetimleriyle ekler.",
      "Altyazı, afiş resmi ve yedek biçim kullanır.",
    ],
    on: ["w10-adres-yollari"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "Oynatıcı eklemek",
        [
          "controls yazılmazsa oynatma düğmeleri görünmez ve kullanıcı videoyu başlatamaz. width ve height yazmak, video yüklenirken sayfanın zıplamasını önler.",
          "Önizleme dışarıdan dosya yüklemediği için aşağıda oynatıcının yalnız boş kutusunu görürsün.",
        ],
        [
          '<video controls width="320" height="180">\n  <source src="ders.mp4" type="video/mp4">\n  Tarayıcın videoyu göstermiyor. <a href="ders.mp4">Videoyu indir</a>.\n</video>',
        ],
        [
          ["video[controls]", "say", 1],
          ["video", "g", 320],
          ["video", "h", 180],
        ],
      ),
      bolum(
        "Nitelikler",
        "Hepsi isteğe bağlıdır; controls dışındakileri yalnız gerekince ekle.",
        tablo(
          ["Nitelik", "Görevi"],
          ["controls", "Oynat, ses ve ilerleme düğmeleri"],
          ["poster", "Başlamadan önce görünen resim (yalnız video)"],
          ["muted", "Sessiz başlar"],
          ["loop", "Bitince başa döner"],
          ['preload="none"', "Kullanıcı başlatana kadar indirmez"],
        ),
      ),
      bolum("Altyazı", [
        'Videonun içine <track kind="captions" src="ders.vtt" srclang="tr" label="Türkçe" default> yazılır. VTT dosyası her sözün başlangıç ve bitiş saatini taşıyan düz metindir.',
        "Altyazı yalnız duymayanlar için değildir: gürültülü yerde ya da sessizde izleyen herkes kullanır. Ses kaydı için de yazılı metin koy.",
      ]),
    ],
    ayrinti: [
      bolum(
        "Kendiliğinden oynatma",
        "Tarayıcılar sesli videonun kendiliğinden başlamasını çoğunlukla engeller; muted ile sessiz başlayabilir. Yine de hareket dikkat dağıtır ve veri harcar. Kullanıcının başlatmasını beklemek neredeyse her zaman daha iyidir.",
      ),
      ornek(
        "Birden çok biçim",
        "Tarayıcı source öğelerini sırayla dener ve oynatabildiği ilkini kullanır. type yazılırsa desteklemediği dosyayı hiç indirmez.",
        [
          '<audio controls>\n  <source src="bolum-1.ogg" type="audio/ogg">\n  <source src="bolum-1.mp3" type="audio/mpeg">\n</audio>',
        ],
        [["audio > source", "say", 2]],
      ),
    ],
    terimler: [
      ["oynatma denetimleri", "controls", "Oynat, duraklat ve ses düğmeleri."],
      ["afiş", "poster", "Video başlamadan görünen resim."],
      ["altyazı", "captions", "Konuşmayı ve önemli sesleri yazan metin."],
    ],
    hatalar: [
      [
        "controls yazmayı unutmak.",
        "audio hiç görünmez, video ise başlatılamaz.",
        "controls ekle ya da kendi düğmelerini yaz.",
      ],
      [
        "Konuşmalı videoya altyazı koymamak.",
        "Duymayan ve sesi kapalı izleyen kişi içeriği kaçırır.",
        "track ile altyazı ekle.",
      ],
    ],
    gercek: [
      "Haber sitelerinde videolar sessiz ve altyazılı açılır; okuyanların çoğu sesi hiç açmaz.",
    ],
    kavram: [
      kv(
        "Sayfada audio öğesi var ama hiçbir şey görünmüyor. En olası neden?",
        "controls yazılmamış",
        {
          "Ses dosyası çok uzun": "Uzunluk oynatıcıyı gizlemez.",
          "loop yazılmamış": "loop yalnız yinelemedir.",
          "alt metni yok": "audio öğesinde alt kullanılmaz.",
        },
        "controls olmadan audio görünmez.",
        "Düğmeleri hangi nitelik getirir?",
      ),
      kv(
        "İki source yazdın. Tarayıcı hangisini oynatır?",
        "Destekleyebildiği ilkini",
        {
          "Her zaman sonuncuyu": "Sırayla dener, uyan ilkinde durur.",
          "İkisini birden": "Yalnız biri oynatılır.",
          "En büyük dosyayı": "Dosya boyutuna bakmaz.",
        },
        "Bu yüzden tercih ettiğin biçimi başa yaz.",
        "Sıra önemli mi?",
      ),
      kv(
        "Duymayan bir izleyici için hangisi gereklidir?",
        "captions türünde track",
        {
          poster: "Yalnız başlangıç resmidir.",
          "muted niteliği": "Sesi kapatır, konuşmayı yazıya dökmez.",
          "loop niteliği": "Yalnız yineler.",
        },
        "Altyazı konuşmayı metin olarak verir.",
        "Konuşma yazıya nasıl dökülür?",
      ),
    ],
    olcu: [
      (r) => {
        const g = int(r, 20, 50) * 10;
        const h = int(r, 10, 25) * 10;
        return {
          s: "Video dosyası henüz yüklenmedi. Oynatıcı kaç piksel yükseklik ayırır?",
          html: `<video controls width="${g}" height="${h}"></video>`,
          a: "Yükseklik (piksel)",
          o: ["video", "h", h],
          n: `height yazıldığı için yer baştan ayrılır: ${h}.`,
          i: "height niteliğini oku.",
          t: [[g, "Bu genişlik."]],
        };
      },
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 3);
        return {
          s: "Kaç oynatıcının düğmeleri görünür?",
          html: `${Array.from({ length: a }, () => "<audio controls></audio>").join("\n")}\n${Array.from({ length: b }, () => "<audio></audio>").join("\n")}`,
          a: "Düğmesi olan oynatıcı",
          o: ["audio[controls]", "say", a],
          n: `controls yazan ${a} oynatıcı görünür.`,
          i: "controls niteliğini say.",
          t: [[a + b, "controls olmayanlar hiç görünmez."]],
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Tarayıcının deneyebileceği kaç dosya yazılmış?",
          html: `<video controls width="320" height="180">\n${[
            "mp4",
            "webm",
            "ogv",
            "mov",
          ]
            .slice(0, n)
            .map((x) => `  <source src="tanitim.${x}">`)
            .join("\n")}\n  <a href="tanitim.mp4">Videoyu indir</a>\n</video>`,
          a: "Dosya sayısı",
          o: ["video > source", "say", n],
          n: `${n} source var; bağlantı yalnız videoyu göstermeyen tarayıcı içindir.`,
          i: "source öğelerini say.",
          t: [[n + 1, "Bağlantı bir kaynak değildir, yedektir."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Oynatma düğmeleri görünsün.",
        '<video ___ width="320" height="180"></video>',
        [["controls"]],
        [["video[controls]", "say", 1]],
        "controls hazır düğmeleri gösterir.",
        "“Denetimler” sözcüğünün İngilizcesi.",
        [[0, ["control", "buttons"], "Niteliğin adı çoğul yazılır: controls."]],
      ),
      bh(
        "Dosyayı ayrı öğeyle ver.",
        '<audio controls>\n  <___ src="kayit.mp3" type="audio/mpeg">\n</audio>',
        [["source"]],
        [["audio > source", "say", 1]],
        "source, oynatıcının deneyeceği dosyayı gösterir; bitiş etiketi yoktur.",
        "“Kaynak” sözcüğünün İngilizcesi.",
        [[0, ["track"], "track altyazı içindir."]],
      ),
      bh(
        "Video sessiz başlasın.",
        '<video controls ___ width="320" height="180"></video>',
        [["muted"]],
        [["video[muted]", "say", 1]],
        "muted sesi kapalı başlatır; kullanıcı açabilir.",
        "“Sesi kısılmış” sözünün İngilizcesi.",
        [[0, ["loop"], "loop videoyu yineler."]],
      ),
    ],
    kaynaklar: [
      ogren("Structuring_content/HTML_video_and_audio", "Video ve ses"),
      html("Elements/video", "video öğesi"),
    ],
  }),
  ders("w13-svg", {
    neden:
      "Logo ve simge fotoğraf olarak kaydedilince büyüyünce bulanıklaşır. SVG şekli formülüyle saklar; her boyutta keskindir ve rengi CSS ile değişir.",
    nerede: "Simge, logo, grafik, harita.",
    hedefler: [
      "viewBox ile ekran boyutu arasındaki farkı açıklar.",
      "Dikdörtgen, daire, çizgi ve yol çizer.",
    ],
    on: ["w00-baglantilar-ve-resimler"],
    sure: 35,
    zorluk: 3,
    giris: [
      ornek(
        "İlk çizim",
        "SVG'nin koordinatları sol üst köşeden başlar: x sağa, y aşağı artar. Sonra yazılan şekil öncekinin üstüne çizilir. fill iç rengi, stroke çizgi rengidir.",
        [
          '<svg width="200" height="100" viewBox="0 0 200 100" role="img" aria-label="Yeşil kutu ve sarı daire">\n  <rect x="10" y="20" width="80" height="60" fill="#17531b"/>\n  <circle cx="150" cy="50" r="30" fill="#f6c945" stroke="#7a5b00" stroke-width="4"/>\n  <line x1="90" y1="50" x2="120" y2="50" stroke="#333" stroke-width="3"/>\n</svg>',
        ],
        [
          ["svg", "g", 200],
          ["rect", "x", 18],
          ["rect", "g", 80],
          ["circle", "g", 60],
        ],
      ),
      ornek(
        "viewBox: çizimin kendi birimi",
        'viewBox="0 0 24 24" çizimin 24×24 birimlik bir kâğıda yapıldığını söyler. width ve height bu kâğıdın ekranda ne kadar yer kaplayacağıdır. Aynı çizim iki boyutta da keskindir.',
        [
          '<svg class="k" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">\n  <path d="M4 12 L10 18 L20 6" fill="none" stroke="#17531b" stroke-width="3"/>\n</svg>\n<svg class="b" viewBox="0 0 24 24" width="96" height="96" aria-hidden="true">\n  <path d="M4 12 L10 18 L20 6" fill="none" stroke="#17531b" stroke-width="3"/>\n</svg>',
        ],
        [
          [".k", "g", 24],
          [".b", "g", 96],
        ],
      ),
      bolum(
        "Yol komutları",
        "path öğesinin d değeri kalemi yönetir. Büyük harf kâğıttaki yeri, küçük harf bulunduğun yerden uzaklığı verir.",
        tablo(
          ["Komut", "Ne yapar?"],
          ["M 4 12", "Kalemi kaldırıp 4,12 noktasına götürür."],
          ["L 10 18", "O noktaya düz çizgi çeker."],
          ["H 20, V 6", "Yatay ya da dikey çizgi."],
          ["Q ve C", "Eğri çizer."],
          ["Z", "Başlangıç noktasına dönüp şekli kapatır."],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Renk CSS'den gelsin",
        'fill="currentColor" şeklin rengini bulunduğu öğenin yazı renginden alır. Düğmenin rengi değişince simge de değişir; koyu tema için ayrı dosya gerekmez.',
        [
          '<button class="d">\n  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z"/></svg>\n  Ekle\n</button>',
          ".d {\n  color: #1a5aa8;\n}",
        ],
        [["path", "fill", "rgb(26, 90, 168)"]],
      ),
      bolum(
        "Erişilebilir adı",
        'Anlam taşıyan SVG\'ye role="img" ve aria-label ver. Yanında yazı bulunan süs simgesine aria-hidden="true" yaz; yoksa ekran okuyucu aynı şeyi iki kez söyler. SVG dosyasını img ile de ekleyebilirsin; o zaman alt metni yazılır ama rengi CSS\'den değişmez.',
      ),
    ],
    terimler: [
      [
        "vektör çizim",
        "vector graphics",
        "Noktalarla değil şekil tanımlarıyla saklanan çizim.",
      ],
      [
        "çizim alanı",
        "viewBox",
        "Çizimin kendi birimleriyle başlangıcı ve boyutu.",
      ],
      ["dolgu", "fill", "Şeklin iç rengi."],
      ["çizgi", "stroke", "Şeklin kenar çizgisi."],
    ],
    hatalar: [
      [
        "viewBox yazmadan yalnız width'i büyütmek.",
        "Kâğıt büyür, çizim aynı kalır.",
        "viewBox'ı çizimin gerçek boyutuyla yaz.",
      ],
      [
        "Fotoğrafı SVG yapmaya çalışmak.",
        "Binlerce renk şekillerle anlatılamaz; dosya çok büyür.",
        "Fotoğraf için JPEG, WebP ya da AVIF kullan.",
      ],
    ],
    gercek: [
      "Uygulamalardaki düğme simgelerinin çoğu 24×24 viewBox'lı, tek renkli SVG'lerdir.",
    ],
    kavram: [
      kv(
        'viewBox="0 0 10 10" olan SVG width="200" ile gösteriliyor. Bir birim kaç piksel olur?',
        "20",
        {
          10: "200 pikseli 10 birime böl.",
          200: "Bu, bütün genişliktir.",
          1: "viewBox ile genişlik eşit olsaydı 1 olurdu.",
        },
        "200 ÷ 10 = 20 piksel.",
        "Genişliği birim sayısına böl.",
      ),
      kv(
        "Yanında “Sil” yazan çöp kutusu simgesi için hangisi doğrudur?",
        'aria-hidden="true"',
        {
          'aria-label="Sil"': "Ekran okuyucu “Sil Sil” der.",
          'alt="Sil"': "svg öğesinde alt kullanılmaz.",
          'title="simge"': "Gereksiz bilgi ekler.",
        },
        "Yazı zaten adı veriyor; simge süstür.",
        "Aynı ad iki kez okunsun mu?",
      ),
      kv(
        "Aynı SVG içinde önce daire, sonra kare yazıldı ve üst üste geliyorlar. Hangisi önde görünür?",
        "Kare",
        {
          Daire: "Sonra yazılan üstte çizilir.",
          "Büyük olan": "Boyut sırayı değiştirmez.",
          "Koyu renkli olan": "Renk sırayı değiştirmez.",
        },
        "SVG'de çizim sırası yazım sırasıdır.",
        "Kâğıda en son ne çizdin?",
      ),
    ],
    olcu: [
      (r) => {
        const v = pick(r, [10, 20, 50]);
        const k = int(r, 2, 8);
        const w = int(r, 2, v / 2);
        return {
          s: "Dikdörtgen ekranda kaç piksel genişliktedir?",
          html: `<svg viewBox="0 0 ${v} ${v}" width="${v * k}" height="${v * k}">\n  <rect x="1" y="1" width="${w}" height="2" fill="green"/>\n</svg>`,
          a: "Genişlik (piksel)",
          o: ["rect", "g", w * k],
          n: `Bir birim ${v * k} ÷ ${v} = ${k} piksel; ${w} × ${k} = ${w * k}.`,
          i: "Önce bir birimin kaç piksel olduğunu bul.",
          t: [[w, "Bu birim sayısı; piksel değil."]],
        };
      },
      (r) => {
        const c = int(r, 20, 45);
        return {
          s: "Daire ekranda kaç piksel genişlik kaplar? (viewBox ile boyut aynı.)",
          html: `<svg viewBox="0 0 100 100" width="100" height="100">\n  <circle cx="50" cy="50" r="${c}" fill="orange"/>\n</svg>`,
          a: "Genişlik (piksel)",
          o: ["circle", "g", 2 * c],
          n: `r yarıçaptır; genişlik çaptır: 2 × ${c} = ${2 * c}.`,
          i: "r neyin ölçüsü?",
          t: [[c, "Bu yarıçap; çap iki katıdır."]],
        };
      },
      (r) => {
        const x = int(r, 5, 60);
        return {
          s: "Karenin sol kenarı sayfanın solundan kaç piksel uzaktadır? (body'nin 8 piksel dış boşluğu var; viewBox ile boyut aynı.)",
          html: `<svg viewBox="0 0 120 60" width="120" height="60">\n  <rect x="${x}" y="10" width="30" height="30" fill="navy"/>\n</svg>`,
          a: "Soldan uzaklık (piksel)",
          o: ["rect", "x", 8 + x],
          n: `8 + ${x} = ${8 + x}.`,
          i: "SVG sayfada 8. pikselde başlar.",
          t: [[x, "body'nin boşluğunu ekle."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Çizim 24×24 birimlik kâğıda yapıldı; bunu bildir.",
        '<svg ___="0 0 24 24" width="48" height="48">\n  <rect x="0" y="0" width="12" height="24" fill="green"/>\n</svg>',
        [["viewBox"]],
        [["rect", "g", 24]],
        "viewBox çizimin kendi birimlerini tanımlar; burada bir birim iki piksel olur.",
        "“Görünüm” ve “kutu” sözcüklerinin İngilizcesi; ikinci sözcük büyük harfle başlar.",
        [[0, ["size", "box"], "SVG'de böyle bir nitelik yoktur."]],
      ),
      bh(
        "Yarıçapı 20 olan daireyi tamamla.",
        '<svg viewBox="0 0 100 100" width="100" height="100">\n  <circle cx="50" cy="50" ___="20" fill="tomato"/>\n</svg>',
        [["r"]],
        [["circle", "g", 40]],
        "r yarıçaptır; daire 40 piksel genişlik kaplar.",
        "“Yarıçap” (radius) sözcüğünün ilk harfi.",
        [[0, ["d", "width"], "Dairenin boyutu yarıçapla verilir."]],
      ),
      bh(
        "Simgenin rengi yazı renginden gelsin.",
        '<p>\n  <svg viewBox="0 0 10 10" width="10" height="10"><rect width="10" height="10" fill="___"/></svg>\n  Tamam\n</p>',
        [["currentColor", "currentcolor"]],
        [["rect", "fill", "rgb(163, 32, 32)"]],
        "currentColor, öğenin geçerli color değeridir.",
        "“Şimdiki” ve “renk” sözcüklerinin İngilizcesi, bitişik.",
        [
          [
            0,
            ["inherit"],
            "inherit üst öğenin fill değerini alır; o da siyahtır.",
          ],
        ],
        "p {\n  color: rgb(163, 32, 32);\n}",
      ),
    ],
    kaynaklar: [
      ogren(
        "Structuring_content/Including_vector_graphics_in_HTML",
        "SVG eklemek",
      ),
      mdn("Web/SVG/Reference/Attribute/viewBox", "viewBox"),
    ],
  }),
  ders("w13-canvas", {
    neden:
      "Oyun, çizim uygulaması ve sürekli değişen grafikte binlerce şekil vardır. canvas bunları tek bir yüzeye boyar; her biri için ayrı öğe gerekmez.",
    nerede: "Oyun, imza alanı, canlı grafik, resim düzenleme.",
    hedefler: [
      "2d bağlamıyla dikdörtgen, çizgi, daire ve yazı çizer.",
      "SVG ile canvas arasında seçim yapar.",
    ],
    on: ["w13-svg"],
    sure: 35,
    zorluk: 3,
    giris: [
      ornek(
        "Boya ve fırça",
        [
          "canvas boş bir yüzeydir; çizim JavaScript ile yapılır. getContext('2d') sana fırçayı verir. Önce rengi seç, sonra çiz: fillRect(x, y, genişlik, yükseklik).",
          "Koordinatlar sol üst köşeden başlar. Çizilen şey boyadır; sonradan “şu kareyi oynat” diyemezsin, yüzeyi silip yeniden çizersin.",
        ],
        [
          '<canvas id="tuval" width="240" height="120" role="img" aria-label="Yeşil ve sarı iki kutu"></canvas>',
          "canvas {\n  border: 1px solid #767f76;\n}",
          "const c = document.querySelector('#tuval').getContext('2d');\nc.fillStyle = '#17531b';\nc.fillRect(20, 20, 80, 60);\nc.fillStyle = '#f6c945';\nc.fillRect(80, 50, 80, 50);",
        ],
        [
          ["canvas", "g", 242],
          ["canvas", "piksel 30 30", "23 83 27 255"],
          ["canvas", "piksel 90 60", "246 201 69 255"],
          ["canvas", "piksel 5 5", "0 0 0 0"],
        ],
      ),
      ornek(
        "Çizgi, daire ve yazı",
        "Serbest şekiller bir yolla çizilir: beginPath yeni yol açar, moveTo kalemi götürür, lineTo ve arc şekli ekler, stroke çizgiyi, fill içini boyar. Açılar radyandır; tam daire 0'dan Math.PI * 2'ye gider.",
        [
          '<canvas id="tuval" width="240" height="120" role="img" aria-label="Güneş, ufuk çizgisi ve İyi sabahlar yazısı"></canvas>',
          "",
          "const c = document.querySelector('#tuval').getContext('2d');\nc.beginPath();\nc.arc(60, 50, 30, 0, Math.PI * 2);\nc.fillStyle = '#f6c945';\nc.fill();\nc.beginPath();\nc.moveTo(0, 100);\nc.lineTo(240, 100);\nc.lineWidth = 6;\nc.strokeStyle = '#1a5aa8';\nc.stroke();\nc.fillStyle = '#222222';\nc.font = '16px sans-serif';\nc.fillText('İyi sabahlar', 110, 60);",
        ],
        [
          ["canvas", "piksel 60 50", "246 201 69 255"],
          ["canvas", "piksel 120 100", "26 90 168 255"],
        ],
      ),
    ],
    ayrinti: [
      ornek(
        "Silip yeniden çizmek",
        "Hareketin sırrı budur: clearRect yüzeyi siler, yer değişir, şekil yeniden çizilir. Sürekli harekette bu iş requestAnimationFrame ile ekranın hızında yinelenir.",
        [
          '<canvas id="tuval" width="240" height="60"></canvas>\n<p><button id="ileri">İleri</button></p>',
          "",
          "const tuval = document.querySelector('#tuval');\nconst c = tuval.getContext('2d');\nlet x = 0;\nfunction ciz() {\n  c.clearRect(0, 0, tuval.width, tuval.height);\n  c.fillStyle = '#a32020';\n  c.fillRect(x, 10, 40, 40);\n}\ndocument.querySelector('#ileri').addEventListener('click', () => {\n  x += 50;\n  ciz();\n});\nciz();",
        ],
        [
          ["canvas", "piksel 110 30", "163 32 32 255"],
          ["canvas", "piksel 10 30", "0 0 0 0"],
        ],
        { olaylar: ["tikla #ileri", "tikla #ileri"] },
      ),
      bolum(
        "SVG mi, canvas mı?",
        "Az sayıda, tıklanan ve büyüyen şekil için SVG; çok sayıda ve sürekli değişen şekil için canvas.",
        tablo(
          ["", "SVG", "canvas"],
          ["Şekiller", "Ayrı öğeler; CSS ve olay alır", "Boyanmış pikseller"],
          ["Büyüyünce", "Keskin kalır", "Bulanıklaşır"],
          ["Çok sayıda şekil", "Yavaşlar", "Hızlıdır"],
          [
            "Ekran okuyucu",
            "Şekle ad verilebilir",
            "İçerik ayrıca yazıyla verilmelidir",
          ],
        ),
      ),
      bolum(
        "Laboratuvarda desteklenenler",
        "Önizleme temel çizim komutlarını çalıştırır: dikdörtgen, yol, çizgi, daire, yazı, renk, saydamlık, taşıma ve döndürme. Resim yapıştırma (drawImage), renk geçişi ve piksel okuma (getImageData) burada yoktur; gerçek tarayıcıda vardır.",
      ),
    ],
    terimler: [
      ["çizim yüzeyi", "canvas", "JavaScript ile boyanan öğe."],
      [
        "çizim bağlamı",
        "2D context",
        "Renk ve çizim komutlarını taşıyan nesne.",
      ],
      ["yol", "path", "Çizilmeden önce kurulan çizgi ve eğriler."],
    ],
    hatalar: [
      [
        "Boyutu yalnız CSS ile büyütmek.",
        "Yüzeyin piksel sayısı aynı kalır; resim gerilir ve bulanıklaşır.",
        "width ve height niteliklerini de ayarla.",
      ],
      [
        "beginPath yazmayı unutmak.",
        "Eski yol da yeniden çizilir; çizgiler kalınlaşır ya da renk değiştirir.",
        "Her yeni şekilden önce beginPath çağır.",
      ],
    ],
    gercek: [
      "Teslimat uygulamalarındaki imza kutusu bir canvas'tır; parmağın gittiği noktalar lineTo ile birleştirilir.",
    ],
    kavram: [
      kv(
        "canvas'a bir kare çizdin ve onu sağa kaydırmak istiyorsun. Ne yaparsın?",
        "Yüzeyi silip kareyi yeni yerine çizerim",
        {
          "Karenin x özelliğini değiştiririm":
            "Çizilen kare bir nesne değildir.",
          "CSS ile kareyi seçerim": "Kare bir öğe değildir; seçici bulamaz.",
          "fillRect'i geri alırım": "Böyle bir komut yoktur.",
        },
        "canvas yalnız boyanmış pikselleri tutar.",
        "Kâğıttaki boya oynar mı?",
      ),
      kv(
        "On simgeli, tıklanan bir harita için hangisi daha uygundur?",
        "SVG",
        {
          canvas: "Hangi simgeye tıklandığını kendin hesaplaman gerekir.",
          "Tek büyük fotoğraf": "Simgeler tıklanamaz ve büyüyünce bozulur.",
          table: "Harita satır ve sütun verisi değildir.",
        },
        "Şekiller öğe olduğu için olay ve ad alabilir.",
        "Hangisinde her şekil ayrı bir öğe?",
      ),
      kv(
        "fillStyle satırı fillRect'ten sonra yazılırsa ne olur?",
        "O kare eski renkle çizilir",
        {
          "Kare sonradan boyanır": "Çizim çağrıldığı anda yapılır.",
          "Hata oluşur": "Kod çalışır; yalnız renk beklediğin olmaz.",
          "Kare görünmez": "Hazır renk siyahtır, kare görünür.",
        },
        "Renk önce seçilir, sonra çizilir.",
        "Fırçayı boyaya ne zaman batırırsın?",
      ),
    ],
    olcu: [
      (r) => {
        const w = int(r, 10, 40) * 10;
        const b = int(r, 1, 6);
        return {
          s: "canvas kenarlığıyla birlikte ekranda kaç piksel genişlik kaplar?",
          html: `<canvas width="${w}" height="100"></canvas>`,
          css: `canvas {\n  border: ${b}px solid gray;\n}`,
          a: "Genişlik (piksel)",
          o: ["canvas", "g", w + 2 * b],
          n: `${w} + 2 × ${b} = ${w + 2 * b}.`,
          i: "Kenarlık iki yanda da vardır.",
          t: [[w, "Kenarlığı da ekle."]],
        };
      },
      (r) => {
        const h = int(r, 60, 180);
        return {
          s: "width ve height yazılmamış ikinci canvas kaç piksel yüksekliktedir? (Hazır ölçü 300 × 150.)",
          html: `<canvas width="200" height="${h}"></canvas>\n<canvas class="bos"></canvas>`,
          a: "Yükseklik (piksel)",
          o: [".bos", "h", 150],
          n: "Ölçü yazılmazsa canvas 300 piksel genişlik ve 150 piksel yükseklik alır.",
          i: "Hazır ölçüler soruda yazıyor.",
          t: [
            [h, "Bu ilk canvas'ın yüksekliği."],
            [300, "Bu hazır genişlik."],
          ],
        };
      },
      (r) => {
        const w = int(r, 5, 20) * 20;
        return {
          s: "CSS canvas'ı iki katına geriyor. Ekranda kaç piksel genişlik kaplar?",
          html: `<canvas width="${w}" height="80"></canvas>`,
          css: `canvas {\n  width: ${2 * w}px;\n}`,
          a: "Genişlik (piksel)",
          o: ["canvas", "g", 2 * w],
          n: `Ekrandaki genişlik ${2 * w}; yüzeyde yine ${w} piksel vardır, bu yüzden çizim bulanıklaşır.`,
          i: "Ekrandaki ölçüyü CSS belirler.",
          t: [[w, "Bu yüzeyin piksel sayısı."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Yüzeyin piksel genişliği 320 olsun.",
        '<canvas ___="320" height="100"></canvas>',
        [["width"]],
        [["canvas", "g", 320]],
        "width niteliği yüzeyin piksel sayısını belirler.",
        "“Genişlik” sözcüğünün İngilizcesi.",
        [[0, ["size"], "canvas öğesinde böyle bir nitelik yoktur."]],
      ),
      bh(
        "Çizim yüzeyi öğesini tamamla.",
        '<___ width="100" height="50"></___>',
        [["canvas"], ["canvas"]],
        [["canvas", "h", 50]],
        "canvas bitiş etiketi ister.",
        "“Tuval” sözcüğünün İngilizcesi.",
        [
          [
            0,
            ["svg", "draw"],
            "JavaScript ile boyanan yüzeyin öğesi bu değildir.",
          ],
        ],
      ),
      bh(
        "Çizimin ne gösterdiğini ekran okuyucuya söyle.",
        '<canvas width="200" height="80" role="img" ___="Satış grafiği: mart ayı en yüksek"></canvas>',
        [["aria-label"]],
        [["canvas[aria-label]", "say", 1]],
        "Piksellerin adı yoktur; aria-label çizimin özetini verir.",
        "aria- ile başlar, “etiket” sözcüğünün İngilizcesiyle biter.",
        [[0, ["alt"], "alt niteliği img öğesine aittir."]],
      ),
    ],
    kaynaklar: [
      html("Elements/canvas", "canvas öğesi"),
      mdn("Web/API/Canvas_API/Tutorial/Drawing_shapes", "Şekil çizmek"),
    ],
  }),
  ders("w13-duyarli-resimler", {
    neden:
      "Telefona 3000 piksellik fotoğraf göndermek kullanıcının kotasını ve zamanını harcar. srcset, aynı resmin uygun boyutunu tarayıcıya seçtirir.",
    nerede: "Haber fotoğrafı, ürün resmi, sayfanın üstündeki büyük görsel.",
    hedefler: [
      "srcset ve sizes değerlerini birlikte okur.",
      "picture ile ekrana göre farklı kırpılmış resim verir.",
    ],
    on: ["w13-svg", "w10-belge-bilgileri"],
    sure: 35,
    zorluk: 4,
    giris: [
      ornek(
        "Seçenekleri listele, tarayıcı seçsin",
        [
          "srcset içindeki 480w, “bu dosya 480 piksel genişliğinde” demektir. sizes ise resmin sayfada ne kadar yer kaplayacağını söyler. Tarayıcı ikisini ve ekranın piksel yoğunluğunu bilerek yeterli olan dosyayı indirir.",
          "src her zaman yazılır; srcset tanımayan tarayıcı onu kullanır.",
        ],
        [
          '<img src="deniz.svg"\n  srcset="deniz.svg 640w, deniz-buyuk.svg 1280w"\n  sizes="(max-width: 600px) 100vw, 300px"\n  alt="Yelkenli ve deniz">',
          "img {\n  width: 300px;\n  height: 180px;\n}",
        ],
        [
          ["img[srcset][sizes]", "say", 1],
          ["img", "g", 300],
        ],
      ),
      ornek(
        "picture ile başka resim",
        "Dar ekranda geniş manzara küçücük kalır; yakından çekilmiş kare resim daha iyidir. picture içindeki source koşulu uyarsa onun resmi, uymazsa img'nin resmi gösterilir. img zorunludur: alt metni ve biçimi o taşır.",
        [
          '<picture>\n  <source media="(max-width: 500px)" srcset="kahve.svg">\n  <img src="deniz.svg" alt="Sahildeki kahvemiz" width="640" height="400">\n</picture>',
          "img {\n  width: 200px;\n  height: auto;\n}",
        ],
        [
          ["picture > img", "say", 1],
          ["img", "g", 200],
        ],
      ),
    ],
    ayrinti: [
      bolum(
        "Hangi biçim?",
        "Doğru dosya türü çoğu zaman küçültmekten daha çok kazandırır.",
        tablo(
          ["Biçim", "Uygun olduğu iş"],
          ["SVG", "Logo, simge, çizim"],
          ["WebP, AVIF", "Fotoğraf; aynı görünümde daha küçük dosya"],
          ["JPEG", "Fotoğraf; her yerde açılır"],
          ["PNG", "Saydam bölgesi olan ekran görüntüsü"],
        ),
      ),
      ornek(
        "Tembel yükleme",
        'loading="lazy" ekranda görünmeyen resmi, kullanıcı yaklaşınca indirir. Sayfanın en üstündeki resme yazma; onu geciktirir. width ve height yazmak, resim gelince metnin aşağı kaymasını önler.',
        [
          '<img src="dag.svg" alt="Karlı dağlar" width="320" height="200" loading="lazy">',
        ],
        [
          ["img", "g", 320],
          ["img", "h", 200],
        ],
      ),
    ],
    terimler: [
      ["kaynak kümesi", "srcset", "Aynı resmin farklı boyuttaki dosyaları."],
      [
        "genişlik tanımı",
        "width descriptor",
        "480w gibi, dosyanın gerçek piksel genişliği.",
      ],
      [
        "tembel yükleme",
        "lazy loading",
        "Resmi ancak ekrana yaklaşınca indirmek.",
      ],
    ],
    hatalar: [
      [
        "srcset'te w yazıp sizes'ı unutmak.",
        "Tarayıcı resmin bütün ekran genişliğinde olacağını varsayar ve gereğinden büyük dosyayı indirir.",
        "Resmin sayfadaki genişliğini sizes ile yaz.",
      ],
      [
        "picture içine img koymamak.",
        "Hiçbir resim görünmez; source tek başına çizilmez.",
        "Son çocuk olarak img yaz.",
      ],
    ],
    gercek: [
      "Haber siteleri her fotoğrafı dört beş genişlikte üretir; telefon küçüğünü, geniş ekran büyüğünü indirir.",
    ],
    kavram: [
      kv(
        "srcset içindeki 800w ne anlatır?",
        "Dosyanın 800 piksel genişliğinde olduğunu",
        {
          "Resmin ekranda 800 piksel çizileceğini":
            "Ekrandaki genişliği CSS ve sizes anlatır.",
          "800 pikselden geniş ekranda kullanılacağını":
            "Bu, media koşulunun işidir.",
          "Dosyanın 800 KB olduğunu": "Dosya boyutu yazılmaz.",
        },
        "w, dosyanın kendi genişliğidir; seçimi tarayıcı yapar.",
        "Bilgi dosya hakkında mı, ekran hakkında mı?",
      ),
      kv(
        "Dar ekranda aynı fotoğrafın değil, farklı kırpılmış birinin çıkmasını istiyorsun. Hangisi?",
        "picture ve source media",
        {
          "Yalnız srcset":
            "srcset aynı resmin boyutları içindir; hangisinin geleceğini tarayıcı seçer.",
          'loading="lazy"': "Yalnız indirme zamanını değiştirir.",
          "alt metnini değiştirmek": "Resmi değiştirmez.",
        },
        "media koşulu kesin karardır; tarayıcı ona uyar.",
        "Kesin koşul nerede yazılır?",
      ),
      kv(
        'Sayfanın en üstündeki büyük resme loading="lazy" yazmak neden iyi değildir?',
        "Kullanıcının ilk gördüğü resmi geciktirir",
        {
          "Resim hiç yüklenmez": "Yüklenir, yalnız geç.",
          "alt metni silinir": "alt etkilenmez.",
          "Resim bulanıklaşır": "Kalite değişmez.",
        },
        "Hemen görünen resim hemen istenmelidir.",
        "O resim ne zaman gerekli?",
      ),
    ],
    olcu: [
      (r) => {
        const w = int(r, 6, 25) * 16;
        return {
          s: "Resim kaç piksel yükseklikte çizilir? (Dosya 640 × 400.)",
          html: '<img src="deniz.svg" alt="Deniz" width="640" height="400">',
          css: `img {\n  width: ${w}px;\n  height: auto;\n}`,
          a: "Yükseklik (piksel)",
          o: ["img", "h", (w * 400) / 640],
          n: `Oran korunur: ${w} × 400 ÷ 640 = ${(w * 400) / 640}.`,
          i: "height: auto oranı korur.",
          t: [[400, "Genişlik değişti; yükseklik de orantılı değişir."]],
        };
      },
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Bu picture ekranda kaç resim gösterir?",
          html: `<picture>\n${[
            "(max-width: 400px)",
            "(max-width: 700px)",
            "(max-width: 1000px)",
          ]
            .slice(0, n)
            .map((m) => `  <source media="${m}" srcset="kahve.svg">`)
            .join(
              "\n",
            )}\n  <img src="deniz.svg" alt="Deniz" width="200" height="125">\n</picture>`,
          a: "Görünen resim",
          o: ["picture > img", "say", 1],
          n: "source öğeleri yalnız seçenektir; ekranda tek img çizilir.",
          i: "Çizilen öğe hangisi?",
          t: [[n + 1, "source ekrana ayrıca resim çizmez."]],
        };
      },
      (r) => {
        const h = int(r, 10, 30) * 10;
        return {
          s: "Resim henüz inmedi. Altındaki paragraf sayfanın üstünden kaç piksel aşağıda başlar? (body'nin 8 piksel dış boşluğu var.)",
          html: `<img src="yok.jpg" alt="" width="300" height="${h}">\n<p>Metin</p>`,
          css: "img {\n  display: block;\n}\np {\n  margin: 0;\n}",
          a: "Üstten uzaklık (piksel)",
          o: ["p", "y", 8 + h],
          n: `width ve height yeri baştan ayırır: 8 + ${h} = ${8 + h}. Resim gelince metin kaymaz.`,
          i: "height niteliği yer ayırır.",
          t: [[8, "Ölçüler yazılmasaydı böyle olurdu."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Dar ekranda kahve resmi seçilsin.",
        '<picture>\n  <source ___="(max-width: 500px)" srcset="kahve.svg">\n  <img src="deniz.svg" alt="Sahil" width="200" height="125">\n</picture>',
        [["media"]],
        [["source[media]", "say", 1]],
        "media, kaynağın hangi koşulda kullanılacağını söyler.",
        "@media kuralıyla aynı sözcük.",
        [[0, ["sizes"], "sizes resmin sayfadaki genişliğini anlatır."]],
      ),
      bh(
        "Ekranda görünmeyen resim sonra indirilsin.",
        '<img src="dag.svg" alt="Dağ" width="320" height="200" loading="___">',
        [["lazy"]],
        [['img[loading="lazy"]', "say", 1]],
        "lazy resmi görünmeye yaklaşınca indirir.",
        "“Tembel” sözcüğünün İngilizcesi.",
        [[0, ["eager"], "eager hemen indirir."]],
      ),
      bh(
        "Aynı resmin iki boyutunu tarayıcıya bildir.",
        '<img src="deniz.svg" ___="deniz.svg 640w, deniz-buyuk.svg 1280w" sizes="300px" alt="Deniz">',
        [["srcset"]],
        [["img[srcset]", "say", 1]],
        "srcset seçenek listesidir; src yedek olarak kalır.",
        "src ile “küme” (set) sözcüğü.",
        [[0, ["src"], "src tek adres alır ve zaten yazılı."]],
      ),
    ],
    kaynaklar: [
      ogren("Structuring_content/HTML_images", "Resimler"),
      html("Elements/picture", "picture öğesi"),
      mdn("Web/HTML/Guides/Responsive_images", "Uyarlanan resimler"),
    ],
  }),
);
