/** W12 Form denetimleri (0.9.6): metin, seçim, sayı ve tarih alanları; düğme ve gönderme. */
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
  ders("w12-metin-alanlari", {
    neden:
      "Alanın türünü doğru seçince telefonda uygun klavye açılır, tarayıcı yanlış yazımı yakalar ve kayıtlı bilgiyi kendiliğinden doldurabilir.",
    nerede: "Giriş, kayıt, iletişim ve arama formları.",
    hedefler: [
      "Bilgiye uygun type değerini seçer.",
      "placeholder ile label farkını söyler.",
    ],
    on: ["w02-formlar"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "Türler",
        "type değeri hem klavyeyi hem denetimi belirler. email ve url yazımı denetler; tel denetlemez, çünkü ülkelerin numara biçimleri farklıdır. password yazılanı gizler ama şifrelemez.",
        [
          '<p><label>E-posta <input type="email" name="eposta" autocomplete="email"></label></p>\n<p><label>Parola <input type="password" name="parola" autocomplete="current-password"></label></p>\n<p><label>Telefon <input type="tel" name="telefon" autocomplete="tel"></label></p>\n<p><label>Site <input type="url" name="site" placeholder="https://"></label></p>\n<p><label>Ara <input type="search" name="ara"></label></p>',
        ],
        [
          ["input", "say", 5],
          ["label > input", "say", 5],
        ],
      ),
      ornek(
        "Uzun metin",
        "Birden çok satır için textarea kullanılır. Bitiş etiketi zorunludur ve ilk değer etiketlerin arasına yazılır. maxlength yazılabilecek en çok karakteri sınırlar.",
        [
          '<label for="mesaj">Mesajın</label><br>\n<textarea id="mesaj" name="mesaj" rows="4" maxlength="500"></textarea>',
          "textarea {\n  box-sizing: border-box;\n  width: 300px;\n  height: 90px;\n}",
        ],
        [
          ["textarea", "g", 300],
          ["textarea", "h", 90],
        ],
      ),
      bolum(
        "placeholder etiket değildir",
        "placeholder, alan boşken görünen soluk örnektir. Yazmaya başlayınca kaybolur; kullanıcı ne yazması gerektiğini unutabilir. Alanın adı her zaman label ile yazılır, placeholder yalnız biçim örneği verir.",
      ),
    ],
    ayrinti: [
      bolum(
        "autocomplete",
        "Tarayıcı, kayıtlı adı ya da adresi doğru alana koymak için autocomplete değerine bakar. Bu, hareket güçlüğü olan kişiler için de büyük kolaylıktır.",
        tablo(
          ["Alan", "Değer"],
          ["Ad soyad", "name"],
          ["E-posta", "email"],
          ["Yeni parola", "new-password"],
          ["Var olan parola", "current-password"],
          ["Posta kodu", "postal-code"],
        ),
      ),
      ornek(
        "readonly ve disabled",
        "readonly alan değiştirilemez ama okunur, seçilir ve formla gönderilir. disabled alan etkisizdir: odak almaz ve gönderilmez.",
        [
          '<p><label>Müşteri no <input name="no" value="1042" readonly></label></p>\n<p><label>İndirim kodu <input name="kod" disabled></label></p>',
        ],
        [
          ["input:disabled", "say", 1],
          ["input:read-only:not(:disabled)", "say", 1],
        ],
      ),
    ],
    terimler: [
      ["alan türü", "input type", "Alanın ne tür bilgi beklediği."],
      ["örnek metin", "placeholder", "Alan boşken görünen soluk örnek."],
      ["çok satırlı alan", "textarea", "Uzun metin yazılan alan."],
    ],
    hatalar: [
      [
        "label yazmayıp yalnız placeholder koymak.",
        "Yazmaya başlayınca alanın adı kaybolur; ekran okuyucu desteği de zayıftır.",
        "Her alana görünen bir label ver.",
      ],
      [
        'Telefon için type="number" kullanmak.',
        "Baştaki 0 silinebilir; ok tuşları numarayı değiştirir.",
        'type="tel" kullan.',
      ],
    ],
    gercek: [
      "Giriş sayfasında autocomplete doğru yazılınca parola yöneticisi alanları tek dokunuşla doldurur.",
    ],
    kavram: [
      kv(
        "Posta kodu 01020 olabilir. Hangi tür uygundur?",
        'type="text" ve inputmode="numeric"',
        {
          'type="number"':
            "Sayı alanı baştaki sıfırı korumayabilir; kod bir miktar değildir.",
          'type="range"': "range kaydırıcıdır.",
          'type="date"': "date tarih seçer.",
        },
        "Üzerinde hesap yapılmayan rakamlar metindir; inputmode yalnız klavyeyi değiştirir.",
        "Posta kodunu toplar mısın?",
      ),
      kv(
        "Alan boşken görünen, yazınca kaybolan metin hangisidir?",
        "placeholder",
        {
          label: "label her zaman görünür.",
          value: "value gerçek değerdir ve gönderilir.",
          title: "title üzerine gelince çıkan nottur.",
        },
        "placeholder değer değildir ve gönderilmez.",
        "“Yer tutucu” sözünün İngilizcesi.",
      ),
      kv(
        "Hangi alanın değeri form gönderilince gitmez?",
        "disabled olan",
        {
          "readonly olan": "readonly alan gönderilir.",
          "password olan":
            "Parola da gönderilir; bu yüzden bağlantı https olmalıdır.",
          "placeholder taşıyan": "Kullanıcının yazdığı değer gönderilir.",
        },
        "disabled alan etkisizdir ve form verisine girmez.",
        "Hangisi tamamen etkisiz?",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 3);
        return {
          s: "Kaç alan kullanıcı tarafından değiştirilebilir?",
          html: `${Array.from({ length: a }, (_, i) => `<input name="a${i + 1}">`).join("\n")}\n${Array.from({ length: b }, (_, i) => `<input name="k${i + 1}" value="1" readonly>`).join("\n")}\n<input name="son" disabled>`,
          a: "Değiştirilebilen alan",
          o: ["input:not(:disabled, [readonly])", "say", a],
          n: `readonly ve disabled alanlar değiştirilemez; geriye ${a} alan kalır.`,
          i: "readonly ve disabled olanları çıkar.",
          t: [[a + b, "readonly alanın içine yazılamaz."]],
        };
      },
      (r) => {
        const g = int(r, 20, 45) * 10;
        const h = int(r, 6, 14) * 10;
        return {
          s: "Mesaj alanı kaç piksel yüksekliktedir? (rows değerine de bak.)",
          html: '<textarea rows="8"></textarea>',
          css: `textarea {\n  box-sizing: border-box;\n  width: ${g}px;\n  height: ${h}px;\n}`,
          a: "Yükseklik (piksel)",
          o: ["textarea", "h", h],
          n: `CSS'deki height, rows değerinin yerine geçer: ${h}.`,
          i: "HTML mi, CSS mi son sözü söyler?",
          t: [[g, "Bu genişlik."]],
        };
      },
      (r) => {
        const a = int(r, 2, 5);
        return {
          s: "Sayfa açıldığında kaç alanın yazımı geçersiz sayılır?",
          html: `${Array.from({ length: a }, (_, i) => `<input type="email" name="e${i + 1}">`).join("\n")}\n<input type="email" name="yanlis" value="ayse.ornek.com">`,
          a: "Geçersiz alan",
          o: ["input:invalid", "say", 1],
          n: "Boş e-posta alanı required değilse geçerlidir; yalnız @ işareti olmayan değer geçersizdir.",
          i: "Boş alan zorunlu mu?",
          t: [[a + 1, "Boş alanlar required olmadığı için geçerlidir."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Yazılan parola ekranda gizlensin.",
        '<label>Parola <input type="___"></label>',
        [["password"]],
        [['input[type="password"]', "say", 1]],
        "password yazılanı noktayla gösterir.",
        "“Parola” sözcüğünün İngilizcesi.",
        [[0, ["hidden"], "hidden alanı bütünüyle gizler."]],
      ),
      bh(
        "Uzun mesaj alanını tamamla.",
        '<label for="m">Mesaj</label>\n<___ id="m" rows="5"></___>',
        [["textarea"], ["textarea"]],
        [["textarea#m", "say", 1]],
        "textarea çok satırlı alandır ve bitiş etiketi ister.",
        "“Metin alanı” sözünün İngilizcesi, bitişik.",
        [[0, ["input"], "input tek satırlıdır ve bitiş etiketi yoktur."]],
      ),
      bh(
        "En çok 10 karakter yazılabilsin.",
        '<label>Kod <input ___="10"></label>',
        [["maxlength"]],
        [['input[maxlength="10"]', "say", 1]],
        "maxlength karakter sayısını sınırlar.",
        "“En çok” ve “uzunluk” sözcüklerinin İngilizcesi.",
        [[0, ["max"], "max sayının büyüklüğünü sınırlar, uzunluğunu değil."]],
      ),
    ],
    kaynaklar: [
      html("Elements/input", "input türleri"),
      html("Elements/textarea", "textarea öğesi"),
    ],
  }),
  ders("w12-secim-denetimleri", {
    neden:
      "Kullanıcının yazması yerine seçmesi hem hızlıdır hem yazım hatasını önler. Yanlış denetim seçilirse kullanıcı iki seçeneği birden işaretleyemez ya da seçimini geri alamaz.",
    nerede: "Ayarlar, sipariş seçenekleri, anket, süzgeç.",
    hedefler: [
      "Onay kutusu, radyo düğmesi ve açılır liste arasında seçim yapar.",
      "Seçenekleri fieldset ve legend ile gruplar.",
    ],
    on: ["w12-metin-alanlari"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "Tek seçim mi, çok seçim mi?",
        "Radyo düğmelerinden yalnız biri seçilir; bunun için hepsinin name değeri aynı olmalıdır. Onay kutuları birbirinden bağımsızdır. fieldset grubu, legend grubun sorusunu verir.",
        [
          '<fieldset>\n  <legend>Boy</legend>\n  <label><input type="radio" name="boy" value="k" checked> Küçük</label>\n  <label><input type="radio" name="boy" value="b"> Büyük</label>\n</fieldset>\n<fieldset>\n  <legend>Ek malzeme</legend>\n  <label><input type="checkbox" name="ek" value="peynir" checked> Peynir</label>\n  <label><input type="checkbox" name="ek" value="zeytin" checked> Zeytin</label>\n</fieldset>',
        ],
        [
          ['input[name="boy"]:checked', "say", 1],
          ['input[name="ek"]:checked', "say", 2],
        ],
      ),
      ornek(
        "Açılır liste",
        "Seçenek çoksa select yer kazandırır. İlk seçeneği “Seç” yapıp değerini boş bırakırsan required, kullanıcının gerçekten seçim yapmasını ister. optgroup seçenekleri başlıklar altında toplar.",
        [
          '<label for="il">Şehir</label>\n<select id="il" name="il" required>\n  <option value="">Seç</option>\n  <optgroup label="Ege">\n    <option value="izmir">İzmir</option>\n    <option value="mugla">Muğla</option>\n  </optgroup>\n  <optgroup label="Marmara">\n    <option value="bursa">Bursa</option>\n  </optgroup>\n</select>',
        ],
        [
          ["option", "say", 4],
          ["select:invalid", "say", 1],
        ],
      ),
      bolum(
        "Seçim rehberi",
        "Seçenek sayısına ve kaç tane seçilebileceğine bak.",
        tablo(
          ["Durum", "Denetim"],
          ["Evet ya da hayır", "Tek onay kutusu"],
          ["2-5 seçenekten biri", "Radyo düğmeleri"],
          ["Çok seçenekten biri", "select"],
          ["Birden çok seçim", "Onay kutuları"],
          ["Yazarken öneri", "input ve datalist"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Yazarken öneri vermek",
        "datalist, metin alanına öneri listesi bağlar. Kullanıcı listeden seçebilir ama başka bir şey de yazabilir; kesin liste gerekiyorsa select kullan.",
        [
          '<label for="meyve">Meyve</label>\n<input id="meyve" list="meyveler">\n<datalist id="meyveler">\n  <option value="Elma"></option>\n  <option value="Erik"></option>\n  <option value="Kiraz"></option>\n</datalist>',
        ],
        [
          ["datalist > option", "say", 3],
          ["datalist", "display", "none"],
        ],
      ),
      bolum(
        "İşaretlenmeyen kutu gönderilmez",
        "İşaretsiz onay kutusu form verisinde hiç yer almaz; “hayır” diye bir değer gitmez. value yazılmazsa işaretli kutunun değeri on olur.",
      ),
    ],
    terimler: [
      ["onay kutusu", "checkbox", "Bağımsız olarak açılıp kapanan seçenek."],
      [
        "radyo düğmesi",
        "radio button",
        "Aynı addaki grupta yalnız biri seçilebilen seçenek.",
      ],
      ["açılır liste", "select", "Seçenekleri açılınca gösteren denetim."],
      [
        "alan grubu",
        "fieldset",
        "İlgili alanları toplayan çerçeve; sorusu legend ile yazılır.",
      ],
    ],
    hatalar: [
      [
        "Radyo düğmelerine farklı name vermek.",
        "Her biri ayrı grup olur ve hepsi birden seçilebilir.",
        "Aynı sorunun düğmelerine aynı name'i ver.",
      ],
      [
        "Tek radyo düğmesi kullanmak.",
        "Seçildikten sonra geri alınamaz.",
        "Aç kapa işi için onay kutusu kullan.",
      ],
    ],
    gercek: [
      "Alışveriş sitelerinde beden tek seçimdir, renk süzgeci çok seçimdir; denetimler de buna göre değişir.",
    ],
    kavram: [
      kv(
        "“Kampanyalardan haberdar olmak istiyorum” seçeneği için hangisi uygundur?",
        "Onay kutusu",
        {
          "Tek radyo düğmesi": "Seçilince geri alınamaz.",
          "Üç seçenekli liste": "İki durum var: istiyor ya da istemiyor.",
          "Metin alanı": "Yazı beklenmiyor.",
        },
        "Aç kapa bir seçimdir.",
        "Kullanıcı fikrini değiştirebilmeli.",
      ),
      kv(
        "Radyo düğmelerinin tek seçimli olmasını ne sağlar?",
        "Aynı name değeri",
        {
          "Aynı id değeri": "id tek olmalıdır.",
          "Aynı fieldset içinde olmaları":
            "fieldset yalnız anlam ve görünüm grubudur.",
          "Aynı value değeri": "O zaman hangisinin seçildiği anlaşılmaz.",
        },
        "Tarayıcı grubu name ile kurar.",
        "Sunucuya giden ad hangisi?",
      ),
      kv(
        "Kullanıcı listede olmayan bir şehir de yazabilmeli. Hangisi?",
        "input ve datalist",
        {
          select: "Yalnız listedekiler seçilir.",
          "Radyo düğmeleri": "Yalnız yazılan seçenekler vardır.",
          "Onay kutuları": "Yazı girilmez.",
        },
        "datalist öneridir, zorlamaz.",
        "Hangisi hem yazmaya hem seçmeye izin verir?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 3, 6);
        const k = int(r, 2, n);
        return {
          s: `Bütün radyo düğmelerinin adı aynı ve ${k} tanesinde checked yazıyor. Kaçı seçili görünür?`,
          html: Array.from(
            { length: n },
            (_, i) =>
              `<label><input type="radio" name="gun" value="${i + 1}"${i < k ? " checked" : ""}> ${i + 1}. gün</label>`,
          ).join("\n"),
          a: "Seçili düğme",
          o: ["input:checked", "say", 1],
          n: "Aynı addaki grupta yalnız biri seçili kalır; sonuncu checked geçerlidir.",
          i: "Aynı name ne demekti?",
          t: [
            [k, "Aynı addaki radyo düğmelerinden yalnız biri seçili olabilir."],
          ],
        };
      },
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 4);
        return {
          s: "Form gönderilse kaç onay kutusunun değeri gider?",
          html: `${Array.from({ length: a }, (_, i) => `<label><input type="checkbox" name="s${i + 1}" checked> Seçili ${i + 1}</label>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `<label><input type="checkbox" name="b${i + 1}"> Boş ${i + 1}</label>`).join("\n")}`,
          a: "Gönderilen kutu",
          o: ["input:checked", "say", a],
          n: `Yalnız işaretli kutular gönderilir: ${a}.`,
          i: "İşaretsiz kutu veri gönderir mi?",
          t: [[a + b, "İşaretsiz kutular form verisine girmez."]],
        };
      },
      (r) => {
        const a = int(r, 2, 4);
        const b = int(r, 2, 4);
        return {
          s: "Açılır listede seçilebilecek kaç seçenek var?",
          html: `<select>\n  <optgroup label="Sıcak">\n${Array.from({ length: a }, (_, i) => `    <option>Sıcak ${i + 1}</option>`).join("\n")}\n  </optgroup>\n  <optgroup label="Soğuk">\n${Array.from({ length: b }, (_, i) => `    <option>Soğuk ${i + 1}</option>`).join("\n")}\n  </optgroup>\n</select>`,
          a: "Seçenek sayısı",
          o: ["option", "say", a + b],
          n: `Grup başlıkları seçilemez; ${a} + ${b} = ${a + b} seçenek var.`,
          i: "optgroup bir seçenek mi, başlık mı?",
          t: [[a + b + 2, "Grup başlıkları seçilemez."]],
        };
      },
    ],
    bosluk: [
      bh(
        "İki düğmeden yalnız biri seçilebilsin.",
        '<label><input type="radio" name="odeme" value="nakit"> Nakit</label>\n<label><input type="radio" ___="odeme" value="kart"> Kart</label>',
        [["name"]],
        [['input[name="odeme"]', "say", 2]],
        "Aynı name, düğmeleri tek seçimlik grup yapar.",
        "İlk düğmeye bak.",
        [[0, ["id"], "id grup kurmaz."]],
      ),
      bh(
        "Grubun sorusunu yaz.",
        '<fieldset>\n  <___>Teslimat günü</___>\n  <label><input type="radio" name="g"> Salı</label>\n</fieldset>',
        [["legend"], ["legend"]],
        [["fieldset > legend", "metin", "Teslimat günü"]],
        "legend, fieldset'in başlığıdır.",
        "Haritadaki işaret açıklamasının İngilizcesi.",
        [
          [0, ["label"], "label tek bir alanı adlandırır."],
          [0, ["caption"], "caption tablonundur."],
        ],
      ),
      bh(
        "Büyük boy baştan seçili gelsin.",
        "<select>\n  <option>Küçük</option>\n  <option ___>Büyük</option>\n</select>",
        [["selected"]],
        [["option[selected]", "metin", "Büyük"]],
        "Listede selected, kutu ve düğmede checked yazılır.",
        "“Seçilmiş” sözcüğünün İngilizcesi.",
        [[0, ["checked"], "checked onay kutusu ve radyo düğmesi içindir."]],
      ),
    ],
    kaynaklar: [
      ogren("Structuring_content/HTML_forms", "Formlar"),
      html("Elements/select", "select öğesi"),
    ],
  }),
  ders("w12-sayi-tarih-dosya", {
    neden:
      "Sayı ve tarih için hazır denetimler vardır; bunları metin alanıyla taklit etmek hem uğraştırır hem telefonda kötü çalışır.",
    nerede:
      "Rezervasyon, adet seçimi, ses ayarı, dosya yükleme, ilerleme çubuğu.",
    hedefler: [
      "min, max ve step ile izin verilen değerleri sınırlar.",
      "progress ile meter arasındaki farkı söyler.",
    ],
    on: ["w12-metin-alanlari"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "Sayı ve aralık",
        "number kesin sayı yazdırır, range yaklaşık bir değeri kaydırıcıyla seçtirir. step izin verilen adımdır: min 0 ve step 5 ise 0, 5, 10… geçerlidir. range değeri görünmediği için yanında output ile yazılır.",
        [
          '<p><label>Adet <input type="number" name="adet" min="1" max="10" value="2"></label></p>\n<p><label>Ses <input type="range" name="ses" min="0" max="100" step="5" value="40"></label> <output>40</output></p>',
        ],
        [
          ["input:in-range", "say", 2],
          ["output", "metin", "40"],
        ],
      ),
      ornek(
        "Tarih, saat, renk",
        "Takvimi tarayıcı gösterir. Değer ekranda ülkene göre yazılsa da her zaman yıl-ay-gün biçiminde saklanır; min ve max da böyle yazılır.",
        [
          '<p><label>Giriş <input type="date" name="giris" min="2026-06-01" max="2026-09-30" value="2026-07-15"></label></p>\n<p><label>Saat <input type="time" name="saat" value="09:30"></label></p>\n<p><label>Renk <input type="color" name="renk" value="#17531b"></label></p>',
        ],
        [
          ["input:valid", "say", 3],
          ['input[type="date"]:in-range', "say", 1],
        ],
      ),
      ornek(
        "Dosya seçmek",
        "accept hangi türlerin önerileceğini söyler; kullanıcı yine başka dosya seçebilir, bu yüzden sunucu da denetlemelidir. multiple birden çok dosyaya izin verir. Tarayıcı, sayfaya dosyanın bilgisayardaki tam yolunu vermez.",
        [
          '<label>Fotoğraflar <input type="file" name="foto" accept="image/*" multiple></label>',
        ],
        [['input[type="file"][multiple]', "say", 1]],
      ),
    ],
    ayrinti: [
      ornek(
        "progress ve meter",
        "progress bir işin ne kadarının bittiğini gösterir; value yazılmazsa “sürüyor” anlamına gelir. meter ise bilinen bir aralıktaki ölçüdür: disk doluluğu, sınav puanı.",
        [
          '<p><label>Yükleniyor <progress value="60" max="100">%60</progress></label></p>\n<p><label>Disk <meter value="0.8" low="0.5" high="0.75" optimum="0.2">%80</meter></label></p>',
        ],
        [
          ["progress", "say", 1],
          ["meter", "say", 1],
        ],
      ),
      bolum(
        "Gizli alan güvenli değildir",
        'type="hidden" ekranda görünmez ama kaynağı açan herkes değerini görüp değiştirebilir. Fiyat ya da yetki gibi bilgiyi buraya koyup güvenme.',
      ),
    ],
    terimler: [
      ["adım", "step", "Geçerli iki değer arasındaki fark."],
      ["kaydırıcı", "range input", "Değeri çubuk üzerinde seçtiren alan."],
      [
        "ilerleme göstergesi",
        "progress",
        "İşin ne kadarının bittiğini gösteren çubuk.",
      ],
    ],
    hatalar: [
      [
        'Tarihe value="15.07.2026" yazmak.',
        "Tarayıcı bu biçimi tanımaz ve alanı boş gösterir.",
        "2026-07-15 biçiminde yaz.",
      ],
      [
        "min değerini unutup step kullanmak.",
        "Adım min'den sayılır; min yoksa HTML'deki value'dan, o da yoksa 0'dan. Beklenmeyen değerler geçersiz olur.",
        "min ve step değerlerini birlikte düşün.",
      ],
    ],
    gercek: [
      "Otel sitesinde çıkış tarihinin min değeri, giriş tarihinden bir gün sonrası olarak ayarlanır.",
    ],
    kavram: [
      kv(
        'min="10" step="5" olan alanda hangi değer geçersizdir?',
        "18",
        {
          10: "İlk geçerli değerdir.",
          15: "10 + 5.",
          25: "10 + 3 × 5.",
        },
        "Geçerli değerler 10, 15, 20, 25… olur; 18 adıma uymaz.",
        "10'dan başlayıp 5'er say.",
      ),
      kv(
        "Sınav puanını 100 üzerinden gösteren çubuk için hangisi anlamlıdır?",
        "meter",
        {
          progress: "progress süren bir işin ilerlemesidir.",
          range: "range kullanıcının değiştirdiği bir alandır.",
          hr: "hr konu ayırıcıdır.",
        },
        "meter bilinen aralıktaki bir ölçüyü gösterir.",
        "Süren bir iş mi, ölçüm mü?",
      ),
      kv(
        'accept="image/*" yazdın. Sunucuda yine de dosya türü denetlenmeli mi?',
        "Evet; accept yalnız öneridir",
        {
          "Hayır; tarayıcı başkasını seçtirmez":
            "Kullanıcı “tüm dosyalar”ı açabilir.",
          "Hayır; HTML güvenlik sağlar": "Tarayıcıdaki her denetim aşılabilir.",
          "Yalnız telefonda": "Her cihazda gerekir.",
        },
        "Tarayıcıdaki kurallar kolaylıktır, güvenlik değildir.",
        "Kullanıcı tarayıcıdaki kuralı aşabilir mi?",
      ),
    ],
    olcu: [
      (r) => {
        const min = int(r, 0, 5) * 10;
        const step = pick(r, [5, 10]);
        const n = int(r, 2, 4);
        const iyi = Array.from({ length: n }, (_, i) => min + i * step);
        return {
          s: "Kaç alanın değeri geçersizdir?",
          html: [...iyi, min + step + 1, min + 3]
            .map(
              (v) =>
                `<input type="number" min="${min}" step="${step}" value="${v}">`,
            )
            .join("\n"),
          a: "Geçersiz alan",
          o: ["input:invalid", "say", 2],
          n: `İlk geçerli değer ${min}, adım ${step}. ${min + step + 1} ve ${min + 3} bu dizide bulunmaz.`,
          i: `${min}, ${min + step}, ${min + 2 * step}… diye say.`,
          t: [[0, "Değerleri adımlarla karşılaştır."]],
        };
      },
      (r) => {
        const max = int(r, 5, 12);
        const n = int(r, 2, 4);
        return {
          s: "Kaç alan izin verilen aralığın dışındadır?",
          html: `${Array.from({ length: n }, (_, i) => `<input type="number" min="1" max="${max}" value="${max + i + 1}">`).join("\n")}\n<input type="number" min="1" max="${max}" value="${max}">\n<input type="number" min="1" max="${max}" value="1">`,
          a: "Aralık dışı alan",
          o: ["input:out-of-range", "say", n],
          n: `max değerinin kendisi geçerlidir; daha büyük ${n} değer var.`,
          i: "Sınırın kendisi geçerli mi?",
          t: [[n + 1, `${max} izin verilen en büyük değerdir.`]],
        };
      },
      (r) => {
        const g = int(r, 15, 40) * 10;
        return {
          s: "İlerleme çubuğu kaç piksel genişliktedir?",
          html: `<progress value="${int(r, 10, 90)}" max="100"></progress>`,
          css: `progress {\n  width: ${g}px;\n}`,
          a: "Genişlik (piksel)",
          o: ["progress", "g", g],
          n: `value yalnız dolu bölümü değiştirir; çubuğun genişliği ${g} kalır.`,
          i: "value çubuğun boyunu mu, doluluğunu mu değiştirir?",
        };
      },
    ],
    bosluk: [
      bh(
        "Tarih alanı 1 Haziran 2026'dan öncesini kabul etmesin.",
        '<input type="date" min="___" value="2026-06-20">',
        [["2026-06-01"]],
        [["input:in-range", "say", 1]],
        "Tarih değeri yıl-ay-gün biçiminde yazılır.",
        "Yıl dört, ay ve gün iki basamak.",
        [
          [
            0,
            ["01.06.2026", "01-06-2026"],
            "HTML tarihi yıl-ay-gün sırasıyla ister.",
          ],
        ],
      ),
      bh(
        "Yalnız 10'un katları seçilebilsin.",
        '<input type="range" min="0" max="100" ___="10" value="50">',
        [["step"]],
        [['input[step="10"]', "say", 1]],
        "step, izin verilen değerler arasındaki adımdır.",
        "“Adım” sözcüğünün İngilizcesi.",
      ),
      bh(
        "Yüklemenin yarısının bittiğini göster.",
        '<___ value="50" max="100">%50</___>',
        [["progress"], ["progress"]],
        [["progress", "say", 1]],
        "progress süren işin ilerlemesidir.",
        "“İlerleme” sözcüğünün İngilizcesi.",
        [[0, ["meter"], "meter ölçüm içindir; burada süren bir iş var."]],
      ),
    ],
    kaynaklar: [
      html("Elements/input/number", "number alanı"),
      html("Elements/input/date", "date alanı"),
      html("Elements/progress", "progress öğesi"),
    ],
  }),
  ders("w12-dugme-ve-gonderme", {
    neden:
      "“Menüyü açan düğme formu gönderdi” hatası, düğmenin türü yazılmadığı için olur. Gönderilen verinin biçimini bilmek de sunucu tarafındaki sorunu ayırt ettirir.",
    nerede: "Her form ve her sayfa içi düğme.",
    hedefler: [
      "submit, button ve reset türlerini ayırır.",
      "GET ile POST arasında seçim yapar.",
    ],
    on: ["w02-form-denetimi"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "Üç tür düğme",
        'Form içindeki button, türü yazılmazsa submit sayılır ve formu gönderir. Başka iş yapan düğmeye type="button" yaz. reset alanları ilk hâline döndürür; yanlışlıkla basılınca yazılanlar gittiği için nadiren kullanılır.',
        [
          '<form>\n  <label>Ad <input name="ad"></label>\n  <button>Gönder</button>\n  <button type="button">Yardım</button>\n</form>',
        ],
        [
          ["button", "say", 2],
          ['button[type="button"]', "say", 1],
          ["button:default", "metin", "Gönder"],
        ],
      ),
      bolum(
        "Gönderilen veri",
        "Tarayıcı, name taşıyan her etkin alanı ad=değer çifti yapar. name yoksa alan hiç gönderilmez; id yeterli değildir.",
        tablo(
          ["Form öğesi", "Görevi"],
          [
            "action",
            "Verinin gideceği adres; yazılmazsa sayfanın kendi adresi",
          ],
          ["method", "Gönderme yolu: get ya da post"],
          ["name (alanda)", "Sunucunun değeri bulduğu ad"],
        ),
      ),
      bolum("GET mi, POST mu?", [
        "GET verileri adrese ekler: /ara?q=defter. Adres paylaşılabilir ve geçmişte kalır; arama ve süzme için uygundur.",
        "POST verileri isteğin gövdesinde taşır. Kayıt, sipariş ve parola için kullanılır. POST da tek başına gizlilik sağlamaz; veriyi yolda koruyan https bağlantısıdır.",
      ]),
    ],
    ayrinti: [
      bolum(
        "Sunucusuz form",
        "Bu uygulamada form gerçek bir sunucuya gitmez. Laboratuvarda gönderince, gönderilecek ad ve değerleri görürsün. JavaScript ile preventDefault çağırıp veriyi sayfada da işleyebilirsin.",
      ),
      ornek(
        "Formun dışındaki düğme",
        "form niteliği, düğmeyi kimliğiyle bir forma bağlar. Sabit alt çubuktaki “Kaydet” düğmesi böyle çalışır.",
        [
          '<form id="kayit">\n  <label>Not <input name="not"></label>\n</form>\n<footer>\n  <button form="kayit">Kaydet</button>\n</footer>',
        ],
        [["footer > button", "metin", "Kaydet"]],
      ),
    ],
    terimler: [
      ["gönderme düğmesi", "submit button", "Formu denetleyip gönderen düğme."],
      ["form verisi", "form data", "Gönderilen ad ve değer çiftleri."],
      [
        "gönderme yolu",
        "method",
        "Verinin adresle mi (get), gövdeyle mi (post) taşınacağı.",
      ],
    ],
    hatalar: [
      [
        'Parola formunu method="get" ile göndermek.',
        "Parola adres çubuğunda, geçmişte ve sunucu kayıtlarında görünür.",
        'method="post" ve https kullan.',
      ],
      [
        "Alana yalnız id verip name yazmamak.",
        "Değer gönderilmez; sunucuda alan boş görünür.",
        "Her alana name ver.",
      ],
    ],
    gercek: [
      "Arama sayfalarının adresini kopyalayıp arkadaşına gönderebilmenin nedeni GET kullanılmasıdır.",
    ],
    kavram: [
      kv(
        "Form içindeki “Parolayı göster” düğmesine basınca form gidiyor. Ne eksik?",
        'type="button"',
        {
          'type="submit"': "Zaten öyle davranıyor; sorun bu.",
          "name niteliği": "name düğmenin türünü değiştirmez.",
          'method="post"': "Gönderme yolu değil, gönderilmesi sorun.",
        },
        "Türü yazılmayan button formu gönderir.",
        "Hazır tür neydi?",
      ),
      kv(
        "Ürün arama formu için hangi yol uygundur?",
        "get",
        {
          post: "Sonuç adresi paylaşılamaz.",
          "Hangisi olsa fark etmez":
            "Adresin paylaşılması ve geri tuşu farklı davranır.",
          "Form kullanılmaz": "Arama tam olarak bir form işidir.",
        },
        "GET, aramayı adrese yazar; sayfa yeniden açılabilir ve paylaşılabilir.",
        "Sonucun adresi paylaşılmalı mı?",
      ),
      kv(
        "Sunucuya “eposta” adıyla ulaşacak alan hangisidir?",
        '<input type="email" name="eposta">',
        {
          '<input type="email" id="eposta">': "id gönderilmez.",
          '<input type="eposta">': "Böyle bir tür yok; ad da verilmemiş.",
          '<input class="eposta">': "Sınıf gönderilmez.",
        },
        "Gönderilen ad, name niteliğidir.",
        "Hangi nitelik sunucuya gider?",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 3);
        return {
          s: "Kaç alanın değeri gönderilir?",
          html: `<form>\n${Array.from({ length: a }, (_, i) => `  <input name="alan${i + 1}">`).join("\n")}\n${Array.from({ length: b }, (_, i) => `  <input id="kutu${i + 1}">`).join("\n")}\n</form>`,
          a: "Gönderilen alan",
          o: ["input[name]", "say", a],
          n: `name taşıyan ${a} alan gönderilir; yalnız id taşıyanlar gitmez.`,
          i: "name niteliğini ara.",
          t: [[a + b, "id gönderilmez."]],
        };
      },
      (r) => {
        const a = int(r, 1, 3);
        const b = int(r, 1, 4);
        return {
          s: "Kaç düğme formu gönderir?",
          html: `<form>\n${Array.from({ length: a }, (_, i) => `  <button>Kaydet ${i + 1}</button>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `  <button type="button">Araç ${i + 1}</button>`).join("\n")}\n</form>`,
          a: "Gönderen düğme",
          o: ['button:not([type="button"])', "say", a],
          n: `Türü yazılmayan ${a} düğme submit sayılır.`,
          i: "type yazılmayanı ne sayıyorduk?",
          t: [[0, "Türü yazılmayan düğme formu gönderir."]],
        };
      },
      (r) => {
        const p = int(r, 6, 16);
        const h = pick(r, [20, 24]);
        return {
          s: "Düğme kaç piksel yüksekliktedir?",
          html: "<button>Gönder</button>",
          css: `button {\n  padding: ${p}px 20px;\n  border: 0;\n  line-height: ${h}px;\n}`,
          a: "Yükseklik (piksel)",
          o: ["button", "h", 2 * p + h],
          n: `Satır ${h}, üst ve alt iç boşluğun her biri ${p}: ${h} + 2 × ${p} = ${2 * p + h}.`,
          i: "Satır yüksekliğine iki iç boşluğu ekle.",
          t: [[h + p, "İç boşluk hem üstte hem altta var."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Düğme formu göndermesin.",
        '<form>\n  <button type="___">Takvimi aç</button>\n</form>',
        [["button"]],
        [['button[type="button"]', "say", 1]],
        'type="button" düğmeyi gönderme işinden ayırır.',
        "Öğenin kendi adı.",
        [[0, ["submit"], "submit formu gönderir."]],
      ),
      bh(
        "Alanın değeri “sehir” adıyla gönderilsin.",
        '<form>\n  <label>Şehir <input ___="sehir"></label>\n</form>',
        [["name"]],
        [['input[name="sehir"]', "say", 1]],
        "Form verisindeki ad, name niteliğidir.",
        "“Ad” sözcüğünün İngilizcesi.",
        [[0, ["id", "class"], "Bu nitelik sunucuya gönderilmez."]],
      ),
      bh(
        "Kayıt formu veriyi isteğin gövdesinde taşısın.",
        '<form class="k" method="___">\n  <label>Ad <input name="ad"></label>\n</form>',
        [["post"]],
        [['form[method="post"] input', "kaynak", 1]],
        "post veriyi adrese yazmaz.",
        "get dışındaki yol.",
        [[0, ["get"], "get veriyi adrese ekler."]],
      ),
    ],
    kaynaklar: [
      html("Elements/button", "button öğesi"),
      mdn(
        "Learn_web_development/Extensions/Forms/Sending_and_retrieving_form_data",
        "Form verisini göndermek",
      ),
    ],
  }),
);
