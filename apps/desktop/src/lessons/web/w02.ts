/** W02 Formlar: alan, etiket, tür ve tarayıcının denetimi. */
import {
  bolum,
  ders,
  dersler,
  html,
  int,
  ogren,
  pick,
  sayfa,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("w02-formlar", {
    neden:
      "Kullanıcıdan bilgi almanın yolu formdur. Etiketi olmayan bir alan, ne yazılacağı söylenmeyen bir kâğıt gibidir.",
    nerede: "Üyelik, arama, sipariş, geri bildirim ekranları.",
    hedefler: [
      "Her alanı bir etikete bağlar.",
      "Bilgiye uygun alan türünü seçer.",
    ],
    on: ["w01-anlamli-yapi"],
    sure: 35,
    zorluk: 2,
    giris: [
      sayfa(
        "Etiket ve alan",
        [
          "label alanın adıdır. for değeri, alanın id değeriyle aynı olunca ikisi bağlanır: etikete basınca alan seçilir, ekran okuyucu alanın adını söyler.",
          "name, bilginin hangi adla gönderileceğini belirler. name yoksa alan gönderilmez. Formu doldurup Gönder'e bas; altta neyin gideceği yazılır.",
        ],
        {
          html: '<form>\n  <p>\n    <label for="ad">Adın</label>\n    <input id="ad" name="ad">\n  </p>\n  <p>\n    <label for="sehir">Şehrin</label>\n    <input id="sehir" name="sehir">\n  </p>\n  <button>Gönder</button>\n</form>',
        },
        [
          ["label", "say", 2],
          ["input[name]", "say", 2],
        ],
      ),
      sayfa(
        "Alan türleri",
        "Doğru tür, telefonda doğru klavyeyi açar ve yanlış yazımı baştan önler.",
        {
          html: '<form>\n  <p><label>E-posta <input type="email" name="eposta"></label></p>\n  <p><label>Kişi sayısı <input type="number" name="kisi" min="1" max="8" value="2"></label></p>\n  <p><label>Tarih <input type="date" name="tarih"></label></p>\n  <p><label>Not <textarea name="not" rows="3"></textarea></label></p>\n</form>',
        },
        [
          ["input", "say", 3],
          ["textarea", "say", 1],
        ],
      ),
      sayfa(
        "Seçmek: onay kutusu, radyo ve liste",
        [
          "checkbox açık ya da kapalıdır; birden çoğu seçilebilir. radio aynı name değerini paylaşanlardan yalnız birini seçtirir. select uzun listelerde yer kazandırır.",
          "fieldset ilgili seçenekleri toplar, legend grubun sorusunu yazar.",
        ],
        {
          html: '<form>\n  <fieldset>\n    <legend>Teslimat</legend>\n    <label><input type="radio" name="teslim" value="ev" checked> Eve</label>\n    <label><input type="radio" name="teslim" value="magaza"> Mağazadan</label>\n  </fieldset>\n  <p><label><input type="checkbox" name="hediye" value="evet"> Hediye paketi</label></p>\n  <p>\n    <label for="boy">Boyut</label>\n    <select id="boy" name="boy">\n      <option value="k">Küçük</option>\n      <option value="b">Büyük</option>\n    </select>\n  </p>\n  <button>Gönder</button>\n</form>',
        },
        [
          ["input[type=radio]", "say", 2],
          ["option", "say", 2],
        ],
      ),
    ],
    ayrinti: [
      bolum(
        "placeholder etiketin yerini tutmaz",
        "placeholder yazmaya başlayınca kaybolur; kullanıcı alanın ne olduğunu unutabilir. Görünen bir label her zaman gerekir. placeholder yalnız örnek göstermek içindir.",
      ),
      bolum(
        "Düğmenin türü",
        'Form içindeki button\'a tür yazılmazsa formu gönderir. Yalnız sayfada iş yapacak düğmeye type="button" yaz.',
        tablo(
          ["Tür", "Basınca"],
          ["submit", "Formu gönderir (yazılmazsa bu geçerlidir)"],
          ["button", "Hiçbir şey yapmaz; işi JavaScript verir"],
          ["reset", "Alanları ilk değerlerine döndürür"],
        ),
      ),
    ],
    terimler: [
      [
        "form öğesi",
        "form",
        "Kullanıcıdan alınan bilgileri birlikte gönderen öğe.",
      ],
      ["alan etiketi", "label", "Giriş alanının görünen adı."],
      ["alan adı", "name attribute", "Bilginin gönderilirken taşıdığı ad."],
      [
        "radyo düğmesi",
        "radio button",
        "Aynı gruptan yalnız birinin seçilebildiği alan.",
      ],
      ["onay kutusu", "checkbox", "Açık ya da kapalı olabilen seçim alanı."],
    ],
    hatalar: [
      [
        "Radyo düğmelerine farklı name vermek.",
        "Grup olmazlar; ikisi birden seçilebilir.",
        "Aynı sorunun seçeneklerine aynı name değerini ver.",
      ],
      [
        "label için for ile id değerini farklı yazmak.",
        "Etiket hiçbir alana bağlanmaz; etikete basmak işe yaramaz.",
        "İki değeri harfi harfine aynı yaz.",
      ],
      [
        "name yazmamak.",
        "Alan ekranda görünür ama gönderilen bilgide yer almaz.",
        "Göndereceğin her alana name ver.",
      ],
    ],
    gercek: [
      'Telefonda type="email" alanına dokununca klavyede @ işareti hazır gelir; küçük bir nitelik yazma hatasını azaltır.',
    ],
    kavram: [
      {
        s: "Kullanıcı yalnız bir ödeme yöntemi seçebilsin. Hangisi uygundur?",
        d: "Aynı name değerini taşıyan radio alanları",
        y: {
          "Farklı name değerli radio alanları":
            "Farklı ad farklı grup demektir; hepsi seçilebilir.",
          "checkbox alanları": "Onay kutularının birkaçı birden seçilebilir.",
          "Bir textarea": "Kullanıcı istediğini yazar; seçim yaptırmaz.",
        },
        n: "Aynı name, radyo düğmelerini tek seçimlik bir grup yapar.",
        i: "Grubu oluşturan nitelik hangisi?",
      },
      {
        s: "Bu alan gönderilen bilgide neden yer almaz?",
        k: '<label for="tel">Telefon</label>\n<input id="tel" type="tel">',
        d: "name niteliği yok",
        y: {
          "placeholder yok":
            "placeholder yalnız örnek metindir, gönderimi etkilemez.",
          "Etiket input'tan önce yazılmış": "Sıra gönderimi etkilemez.",
          "tel geçerli bir tür değil":
            "tel, telefon numarası alanının türüdür.",
        },
        n: "Alan yalnız name değeriyle gönderilir; id sayfanın içinde kullanılır.",
        i: "id ile name aynı şey değildir.",
      },
      {
        s: "Form içindeki “Listeye satır ekle” düğmesi formu göndermesin. Ne yazılır?",
        d: 'type="button"',
        y: {
          'type="submit"': "Bu, tam olarak formu gönderen türdür.",
          disabled: "Düğme hiç kullanılamaz olur.",
          'type="reset"': "Bu, alanları ilk değerlerine döndürür.",
        },
        n: "Tür yazılmayan düğme formu gönderir; button türü göndermez.",
        i: "Türü yazılmazsa hangisi geçerliydi?",
      },
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Form gönderilince kaç alanın bilgisi gider?",
          html: `<form>\n${Array.from({ length: n }, (_, i) => `  <input name="alan${i + 1}" value="${i + 1}">`).join("\n")}\n  <input id="gizem" value="9">\n  <button>Gönder</button>\n</form>`,
          a: "Gönderilen alan",
          o: ["input[name]", "say", n],
          n: `name değeri olan ${n} alan gönderilir. gizem alanının yalnız id değeri var.`,
          i: "Bilgi hangi nitelikle adlandırılıyordu?",
          t: [[n + 1, "gizem alanında name yok; gönderilmez."]],
        };
      },
      (r) => {
        const a = int(r, 2, 4);
        const b = int(r, 2, 3);
        return {
          s: "Bu formda aynı anda en çok kaç radyo düğmesi seçili olabilir?",
          html: `<form>\n${Array.from({ length: a }, (_, i) => `  <input type="radio" name="renk" value="${i}"${i ? "" : " checked"}>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `  <input type="radio" name="boy" value="${i}"${i ? "" : " checked"}>`).join("\n")}\n</form>`,
          a: "En çok seçili",
          o: ["input[checked]", "say", 2],
          n: "renk ve boy adlı iki grup var; her grupta bir düğme seçili olur: 2.",
          i: "Kaç farklı name değeri var?",
          t: [
            [a + b, "Aynı gruptan yalnız biri seçilebilir."],
            [1, "İki ayrı grup var; her birinden bir seçim yapılır."],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        const bos = pick(r, [1, 2]);
        return {
          s: "Kaç etiket (label) bir alana bağlıdır?",
          html: `${Array.from({ length: n }, (_, i) => `<label for="a${i}">Alan ${i + 1}</label>\n<input id="a${i}">`).join("\n")}\n${Array.from({ length: bos }, (_, i) => `<label for="yok${i}">Ek ${i + 1}</label>`).join("\n")}`,
          a: "Bağlı etiket",
          o: ["label + input", "say", n],
          n: `${n} etiketin for değeri bir alanın id değeriyle aynı. Kalan ${bos} etiketin karşılığı yok.`,
          i: "Her for değeri için aynı id'yi ara.",
          t: [
            [n + bos, "Karşılığı olmayan for değeri hiçbir alana bağlanmaz."],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Etiketi alana bağla.",
        alan: "html",
        k: '<label ___="posta">E-posta</label>\n<input id="posta" type="email">',
        a: [["for"]],
        o: [['label[for="posta"]', "say", 1]],
        n: "for, etiketin hangi id için olduğunu söyler.",
        i: "“İçin” sözcüğünün İngilizcesi.",
        t: [[0, ["id"], "id ikinci kez kullanılmış olur ve bağ kurulmaz."]],
      },
      {
        s: "İki seçenekten yalnız biri seçilebilsin.",
        alan: "html",
        k: '<label><input type="___" name="kargo" value="hizli"> Hızlı</label>\n<label><input type="___" name="kargo" value="normal"> Normal</label>',
        a: [["radio"], ["radio"]],
        o: [["input[type=radio][name=kargo]", "say", 2]],
        n: "Aynı name değerini taşıyan radio alanlarından biri seçilir.",
        i: "Eski radyolardaki tek basılı kalan düğmeleri düşün.",
        t: [[0, ["checkbox"], "Onay kutularının ikisi birden seçilebilir."]],
      },
      {
        s: "Kişi sayısı en az 1, en çok 6 olsun.",
        alan: "html",
        k: '<label for="k">Kişi</label>\n<input id="k" type="number" ___="1" ___="6">',
        a: [["min"], ["max"]],
        o: [['input[min="1"][max="6"]', "say", 1]],
        n: "min en küçük, max en büyük geçerli değerdir.",
        i: "Minimum ve maximum sözcüklerinin kısaltmaları.",
        t: [[0, ["max"], "En küçük değer min ile yazılır."]],
      },
    ],
    kaynaklar: [
      ogren("Structuring_content/HTML_forms", "HTML formları"),
      html("Elements/label", "label öğesi"),
    ],
  }),
  ders("w02-form-denetimi", {
    neden:
      "Eksik ya da yanlış bilgi gönderilmeden yakalanırsa kullanıcı beklemez. Tarayıcı bu denetimin çoğunu tek satır JavaScript yazmadan yapar.",
    nerede: "Zorunlu alanlar, şifre uzunluğu, posta kodu biçimi.",
    hedefler: [
      "required, minlength, pattern ve min/max ile denetim kurar.",
      "Hatayı alanın yanında, ne yapılacağını söyleyen bir cümleyle yazar.",
    ],
    on: ["w02-formlar"],
    sure: 30,
    zorluk: 3,
    giris: [
      sayfa(
        "Tarayıcının denetimi",
        'required boş bırakmayı, minlength kısa yazmayı, type="email" yanlış adresi engeller. Form ancak bütün alanlar geçerliyse gönderilir. Alanları boş bırakıp Gönder\'e basmayı dene.',
        {
          html: '<form>\n  <p>\n    <label for="ad">Ad</label>\n    <input id="ad" name="ad" required>\n  </p>\n  <p>\n    <label for="sifre">Şifre (en az 8 karakter)</label>\n    <input id="sifre" name="sifre" type="password" minlength="8" required>\n  </p>\n  <button>Kaydol</button>\n</form>',
        },
        [
          ["input:invalid", "say", 2],
          ["input[required]", "say", 2],
        ],
      ),
      sayfa(
        "Biçim istemek: pattern",
        "pattern, yazının uyması gereken kalıbı verir. [0-9]{5} beş rakam demektir. Kullanıcı kalıbı bilemez; istenen biçimi etikette açıkça yaz. Boş alan pattern ve minlength denetiminden geçer; doldurulması gerekiyorsa required da ekle.",
        {
          html: '<form>\n  <label for="pk">Posta kodu (5 rakam)</label>\n  <input id="pk" name="pk" pattern="[0-9]{5}" value="0610" inputmode="numeric">\n  <button>Denetle</button>\n</form>',
        },
        [["#pk:invalid", "say", 1]],
      ),
      sayfa(
        "Kendi iletini yazmak",
        [
          'Tarayıcının balonu kısa sürede kaybolur. novalidate ile onu kapatıp iletiyi alanın altına yazabilirsin. aria-describedby, iletiyi alana bağlar; role="alert" iletinin hemen okunmasını sağlar.',
          "İleti neyin yanlış olduğunu değil, ne yapılacağını söylesin.",
        ],
        {
          html: '<form novalidate>\n  <label for="yas">Yaş</label>\n  <input id="yas" name="yas" type="number" aria-describedby="yas-hata">\n  <p id="yas-hata" role="alert"></p>\n  <button>Gönder</button>\n</form>',
          css: "#yas-hata {\n  color: #a3180f;\n}",
          js: "const form = document.querySelector('form');\nconst hata = document.querySelector('#yas-hata');\nform.addEventListener('submit', (olay) => {\n  olay.preventDefault();\n  const yas = Number(form.querySelector('#yas').value);\n  hata.textContent = yas >= 13 ? '' : 'Yaşını yaz. Kayıt için en az 13 olmalı.';\n});",
          olaylar: ["yaz #yas=9", "tikla button"],
        },
        [["#yas-hata", "metin", "Yaşını yaz. Kayıt için en az 13 olmalı."]],
      ),
    ],
    ayrinti: [
      bolum(
        "Tarayıcı denetimi güvenlik değildir",
        "Kullanıcı sayfanın kodunu değiştirebilir ya da sunucuya doğrudan istek gönderebilir. Sayfadaki denetim kolaylık içindir; sunucu aynı denetimi yeniden yapmak zorundadır.",
      ),
      sayfa(
        "Hatayı yalnız renkle göstermek yetmez",
        "Renk körü bir kullanıcı kırmızı kenarlığı fark etmeyebilir. Rengin yanında yazı ya da simge de olmalıdır.",
        {
          html: '<label for="e">E-posta</label>\n<input id="e" type="email" value="ada" aria-invalid="true">\n<p class="hata">E-posta adresinde @ işareti olmalı.</p>',
          css: "input:invalid {\n  border: 2px solid #a3180f;\n}\n.hata {\n  color: #a3180f;\n}",
        },
        [["#e", "border-top-width", "2px"]],
      ),
    ],
    terimler: [
      [
        "form doğrulama",
        "form validation",
        "Girilen bilginin kurallara uyup uymadığını denetlemek.",
      ],
      [
        "zorunlu alan",
        "required field",
        "Boş bırakılınca formun gönderilmediği alan.",
      ],
      ["kalıp", "pattern", "Yazının uyması gereken biçim."],
      [
        "sunucu",
        "server",
        "Gönderilen bilgiyi alan ve yanıt veren bilgisayar ya da program.",
      ],
    ],
    hatalar: [
      [
        "“Geçersiz giriş” yazmak.",
        "Kullanıcı neyi düzelteceğini öğrenemez.",
        "Ne beklendiğini söyle: “Telefonu 10 rakamla yaz.”",
      ],
      [
        "Yalnız sayfada denetleyip sunucuda denetlememek.",
        "Kötü niyetli kişi sayfayı atlayıp yanlış veri gönderebilir.",
        "Aynı kuralları sunucuda da uygula.",
      ],
    ],
    gercek: [
      "Ödeme sayfalarında kart numarası alanı rakam klavyesini açar ve eksik haneyi göndermeden önce söyler.",
    ],
    kavram: [
      {
        s: "Hangi hata iletisi kullanıcıya en çok yardım eder?",
        d: "Telefon numaranı 10 rakamla yaz.",
        y: {
          "Hata!": "Neyin yanlış olduğu bile belli değil.",
          "Geçersiz değer.": "Hangi değerin nasıl düzeltileceği yazılmamış.",
          "Pattern mismatch":
            "Teknik ve İngilizce; kullanıcı ne yapacağını anlamaz.",
        },
        n: "İyi ileti, yapılacak işi söyler.",
        i: "Okuyan kişi bir sonraki adımı bilebiliyor mu?",
      },
      {
        s: "Sayfada required yazıyor. Sunucu yine de alanın dolu olduğunu denetlemeli mi?",
        d: "Evet, istek sayfayı atlayarak da gelebilir",
        y: {
          "Hayır, tarayıcı zaten engeller":
            "Sayfayı kullanmadan da istek gönderilebilir.",
          "Yalnız eski tarayıcılar için":
            "Güncel tarayıcıda da kullanıcı sayfanın kodunu değiştirebilir.",
          "Yalnız şifre alanında": "Kural her alan için geçerlidir.",
        },
        n: "Sayfadaki denetim kolaylık, sunucudaki denetim güvenliktir.",
        i: "Sayfanın kodunu kim değiştirebilir?",
      },
      {
        s: 'pattern="[0-9]{4}" hangi yazıyı kabul eder?',
        d: "2026",
        y: {
          "26": "Dört rakam isteniyor.",
          "20a6": "a bir rakam değil.",
          "20266": "Beş rakam var; yazının tamamı kalıba uymalı.",
        },
        n: "[0-9] bir rakam, {4} tam dört kez demektir.",
        i: "Süslü ayraçtaki sayı tekrar sayısıdır.",
      },
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 3);
        const d = int(r, 1, 2);
        return {
          s: "Form ilk açıldığında kaç alan geçersizdir?",
          html: `<form>\n${"  <input required>\n".repeat(n)}${'  <input required value="Ada">\n'.repeat(d)}  <input>\n</form>`,
          a: "Geçersiz alan",
          o: ["input:invalid", "say", n],
          n: `Zorunlu ve boş ${n} alan geçersizdir. Dolu olanlar ve zorunlu olmayan alan geçerlidir.`,
          i: "Hem required hem boş olanları say.",
          t: [
            [n + d, "Dolu zorunlu alan geçerlidir."],
            [n + 1, "Zorunlu olmayan alan boşken de geçerlidir."],
          ],
        };
      },
      (r) => {
        const alt = int(r, 10, 14);
        const l = [alt - 3, alt, alt + 4, alt - 1];
        return {
          s: `min değeri ${alt}. Kaç alan geçersizdir?`,
          html: `<form>\n${l.map((v) => `  <input type="number" min="${alt}" value="${v}">`).join("\n")}\n</form>`,
          a: "Geçersiz alan",
          o: ["input:invalid", "say", 2],
          n: `${alt - 3} ve ${alt - 1} en küçük değerin altında: 2 alan. ${alt} sınırın kendisidir ve geçerlidir.`,
          i: "Sınırın kendisi geçerli mi?",
          t: [[3, `${alt} geçerlidir; min “en az” demektir.`]],
        };
      },
      (r) => {
        const n = pick(r, [3, 4, 5]);
        const l = [
          "1".repeat(n),
          "1".repeat(n - 1),
          "12a45".slice(0, n),
          "9".repeat(n),
        ];
        return {
          s: `Kalıp tam ${n} rakam istiyor. Kaç alan geçerlidir?`,
          html: `<form>\n${l.map((v) => `  <input pattern="[0-9]{${n}}" value="${v}">`).join("\n")}\n</form>`,
          a: "Geçerli alan",
          o: ["input:valid", "say", 2],
          n: `Yalnız ${l[0]} ve ${l[3]} tam ${n} rakamdan oluşur.`,
          i: "Her yazının hem uzunluğuna hem karakterlerine bak.",
          t: [[3, "Bir yazı ya kısa ya da harf içeriyor; yeniden bak."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Alan boş bırakılamasın.",
        alan: "html",
        k: '<form>\n  <label for="ad">Ad</label>\n  <input id="ad" name="ad" ___>\n</form>',
        a: [["required", 'required=""']],
        o: [["input:invalid", "say", 1]],
        n: "required, alanı zorunlu yapar.",
        i: "“Zorunlu” sözcüğünün İngilizcesi.",
        t: [[0, ["disabled"], "disabled alanı kapatır; kullanıcı yazamaz."]],
      },
      {
        s: "Şifre en az 8 karakter olsun.",
        alan: "html",
        k: '<label for="s">Şifre</label>\n<input id="s" type="password" ___="8">',
        a: [["minlength"]],
        o: [['input[minlength="8"]', "say", 1]],
        n: "minlength en az karakter sayısıdır.",
        i: "Minimum length: en kısa uzunluk.",
        t: [
          [
            0,
            ["min"],
            "min sayı alanlarındaki en küçük değerdir; uzunluğu ölçmez.",
          ],
          [0, ["maxlength"], "maxlength en çok karakter sayısıdır."],
        ],
      },
      {
        s: "Kalıp tam altı rakam istesin.",
        alan: "html",
        k: '<form><input pattern="[0-9]___" value="123456" required></form>',
        a: [["{6}"]],
        o: [["input:valid", "say", 1]],
        n: "{6}, önündekinin tam altı kez yinelenmesini ister.",
        i: "Yineleme sayısı süslü ayraç içine yazılır.",
        t: [[0, ["(6)", "[6]"], "Yineleme sayısı süslü ayraçla yazılır."]],
      },
    ],
    kaynaklar: [
      mdnForm("Form_validation", "Form doğrulama"),
      html("Attributes/pattern", "pattern niteliği"),
    ],
  }),
);
function mdnForm(yol: string, baslik: string) {
  return {
    title: `MDN: ${baslik}`,
    where: yol,
    url: `https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/${yol}`,
  };
}
