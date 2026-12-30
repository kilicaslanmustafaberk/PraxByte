/** W21 Renk ve yazı ayrıntıları (0.9.6). */
import {
  bc,
  bolum,
  css,
  ders,
  dersler,
  int,
  kv,
  mdn,
  ogren,
  ornek,
  pick,
  tablo,
} from "./ortak.ts";

const onalti = (n: number) => n.toString(16).padStart(2, "0");

export const LESSONS = dersler(
  ders("w21-renk-bicimleri", {
    neden:
      "Aynı renk birkaç biçimde yazılır. Birini ötekine çevirebilen kişi tasarımcının verdiği kodu okur ve “biraz daha açığı” isteğini tahminle değil sayıyla yapar.",
    nerede: "Marka renkleri, düğme durumları, saydam perdeler.",
    hedefler: [
      "HEX, RGB ve HSL yazımlarını birbirine çevirir.",
      "Yazı ile zemin arasındaki karşıtlığı denetler.",
    ],
    on: ["w03-renk-ve-yazi"],
    sure: 35,
    zorluk: 2,
    giris: [
      ornek(
        "Aynı renk, üç yazım",
        [
          "Ekran her noktayı kırmızı, yeşil ve mavi ışıkla boyar. rgb() bu üç ışığın gücünü 0-255 arasında verir. HEX aynı üç sayının on altılık tabandaki yazımıdır: 23 → 17, 83 → 53, 27 → 1b.",
          "HSL insanın düşündüğü gibi anlatır: renk tonu (0-360 derece), doygunluk ve açıklık (yüzde).",
        ],
        [
          '<p class="a">HEX</p>\n<p class="b">RGB</p>\n<p class="c">HSL</p>',
          "p {\n  padding: 8px;\n  color: white;\n}\n.a {\n  background-color: #ff8000;\n}\n.b {\n  background-color: rgb(255 128 0);\n}\n.c {\n  background-color: hsl(120 100% 25%);\n}",
        ],
        [
          [".a", "background-color", "rgb(255, 128, 0)"],
          [".b", "background-color", "rgb(255, 128, 0)"],
          [".c", "background-color", "rgb(0, 128, 0)"],
        ],
      ),
      ornek(
        "Saydamlık",
        "Dördüncü değer saydamlıktır (alfa): 0 görünmez, 1 örtücüdür. opacity ise bütün öğeyi, içindeki yazıyla birlikte soldurur. Yalnız zemini saydamlaştırmak için alfa kullan.",
        [
          '<p class="a">Yalnız zemin</p>\n<p class="b">Yazı da soluk</p>',
          ".a {\n  background-color: rgb(23 83 27 / 0.2);\n}\n.b {\n  background-color: rgb(23 83 27);\n  color: white;\n  opacity: 0.4;\n}",
        ],
        [
          [".a", "background-color", "rgba(23, 83, 27, 0.2)"],
          [".b", "opacity", "0.4"],
        ],
      ),
      bolum(
        "Hangisi ne zaman?",
        "Tarayıcı için fark yoktur; seçim okuyan içindir.",
        tablo(
          ["Yazım", "Kolay olduğu iş"],
          ["#17531b", "Tasarım programından kopyalamak"],
          ["#3c9", "Kısa yazım; #33cc99 ile aynıdır"],
          ["rgb(23 83 27 / 50%)", "Saydamlık vermek"],
          ["hsl(120 50% 30%)", "Aynı rengin açığını ve koyusunu üretmek"],
          ["transparent", "Tam saydam"],
        ),
      ),
    ],
    ayrinti: [
      bolum("Okunabilirlik: karşıtlık oranı", [
        "Yazı ile zeminin ışık farkı 1 (aynı renk) ile 21 (siyah-beyaz) arasında bir oranla ölçülür. Olağan yazıda en az 4,5; büyük yazıda (24 piksel ya da 19 piksel kalın) en az 3 istenir.",
        "Beyaz üstünde #767676 yaklaşık 4,54 ile sınırdadır; #999999 yaklaşık 2,85 ile yetmez. Renk Laboratuvarı aracı oranı senin için hesaplar.",
        "Bilgiyi yalnız renkle verme: hatalı alan kırmızı olabilir ama yanında yazı da bulunmalıdır.",
      ]),
      ornek(
        "Açık ve koyu tonlar",
        "HSL'de yalnız açıklığı değiştirerek aynı ailenin tonlarını üretirsin. color-mix() ise iki rengi karıştırır.",
        [
          '<p class="a">Koyu</p>\n<p class="b">Açık</p>\n<p class="c">Karışım</p>',
          ".a {\n  background-color: hsl(210 60% 30%);\n  color: white;\n}\n.b {\n  background-color: hsl(210 60% 90%);\n}\n.c {\n  background-color: color-mix(in srgb, black 50%, white);\n  color: white;\n}",
        ],
        [
          [".a", "background-color", "rgb(31, 77, 122)"],
          [".b", "background-color", "rgb(214, 230, 245)"],
        ],
      ),
    ],
    terimler: [
      [
        "on altılık renk",
        "HEX",
        "Üç ışığın değerini 00-ff arasında veren # yazımı.",
      ],
      ["ton", "hue", "Rengin renk çemberindeki açısı."],
      ["doygunluk", "saturation", "Rengin griye uzaklığı."],
      ["karşıtlık oranı", "contrast ratio", "Yazı ile zeminin ışık farkı."],
    ],
    hatalar: [
      [
        "Açık gri yazıyı beyaz zemine koymak.",
        "Güneşte ya da zayıf gören gözde okunmaz.",
        "Oranı ölç; olağan yazıda 4,5'in altına inme.",
      ],
      [
        "Kutuyu saydamlaştırmak için opacity kullanmak.",
        "İçindeki yazı da soluklaşır.",
        "background-color'a alfa ver.",
      ],
    ],
    gercek: [
      "Marka rehberinde ana renk çoğunlukla HEX verilir; geliştirici düğmenin üzerine gelinen hâli için HSL'ye çevirip açıklığı düşürür.",
    ],
    kavram: [
      kv(
        "rgb(255 0 128) renginin HEX yazımı hangisidir?",
        "#ff0080",
        {
          "#ff8000": "Yeşil ile mavinin yeri değişmiş.",
          "#ff0128": "128 olduğu gibi yazılmaz; on altılık karşılığı 80'dir.",
          "#0080ff": "Kırmızı başta olmalı.",
        },
        "255 → ff, 0 → 00, 128 → 80 (8 × 16).",
        "Her sayıyı ayrı ayrı on altılığa çevir; sıra kırmızı, yeşil, mavi.",
      ),
      kv(
        "hsl(210 60% 40%) renginin daha açığı hangisidir?",
        "hsl(210 60% 70%)",
        {
          "hsl(240 60% 40%)": "Ton değişti; başka bir renk oldu.",
          "hsl(210 30% 40%)": "Doygunluk düştü; griye yaklaştı.",
          "hsl(210 60% 20%)": "Açıklık düştü; koyulaştı.",
        },
        "Üçüncü değer açıklıktır.",
        "Hangi sayı açıklık?",
      ),
      kv(
        "Formda hatalı alanı göstermek için hangisi yeterlidir?",
        "Kırmızı kenarlık ve “E-posta eksik” yazısı",
        {
          "Yalnız kırmızı kenarlık": "Rengi ayırt edemeyen kişi hatayı görmez.",
          "Yalnız yeşil kenarlık": "Hata olduğu anlaşılmaz.",
          "Alanı soldurmak": "Kapalı alan gibi görünür.",
        },
        "Renk tek bilgi taşıyıcısı olmamalı.",
        "Renkler görünmese ne kalır?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 15);
        const k = int(r, 0, 15);
        const v = n * 16 + k;
        return {
          s: "Zemin renginin kırmızı değeri onluk tabanda kaçtır?",
          html: '<p class="k">Renk</p>',
          css: `.k {\n  background-color: #${onalti(v)}2010;\n}`,
          a: "Kırmızı (0-255)",
          o: [".k", "kirmizi", v],
          n: `${onalti(v)} = ${n} × 16 + ${k} = ${v}.`,
          i: "İlk basamağı 16 ile çarp, ikincisini ekle. a=10, b=11, … f=15.",
          t: [
            [32, "Bu yeşilin değeri (20)."],
            [n + k, "İlk basamak on altılıktır; 16 ile çarp."],
          ],
        };
      },
      (r) => {
        const k = pick(r, ["3", "6", "9", "c"]);
        const v = Number.parseInt(k + k, 16);
        return {
          s: "Kısa yazılmış rengin mavi değeri onluk tabanda kaçtır?",
          html: '<p class="k">Renk</p>',
          css: `.k {\n  background-color: #f0${k};\n}`,
          a: "Mavi (0-255)",
          o: [".k", "mavi", v],
          n: `Kısa yazımda her basamak iki kez okunur: ${k}${k} = ${v}.`,
          i: "#abc, #aabbcc demektir.",
          t: [
            [
              Number.parseInt(k, 16),
              "Basamağı ikiye katla: önce açık yazımını bul.",
            ],
          ],
        };
      },
      (r) => {
        const l = pick(r, [20, 40, 60, 80, 100]);
        const v = (l * 255) / 100;
        return {
          s: "Doygunluğu %0 olan bu rengin yeşil değeri kaçtır?",
          html: '<p class="k">Renk</p>',
          css: `.k {\n  background-color: hsl(${int(r, 0, 35) * 10} 0% ${l}%);\n}`,
          a: "Yeşil (0-255)",
          o: [".k", "yesil", v],
          n: `Doygunluk 0 olunca renk gridir ve üç kanal eşittir: 255 × ${l} ÷ 100 = ${v}. Ton etkisizdir.`,
          i: "Grinin üç kanalı eşittir; açıklık 255'in yüzdesidir.",
          t: [[l, "Bu yüzde; 255 üzerinden hesapla."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Zemin tam mavi olsun (kırmızı ve yeşil sıfır, mavi 255).",
        "<p>Renk</p>",
        "p {\n  background-color: #___;\n}",
        [["0000ff", "00f", "0000FF", "00F"]],
        [["p", "background-color", "rgb(0, 0, 255)"]],
        "Sıra kırmızı, yeşil, mavi; ff 255'tir.",
        "Son iki basamağı en yükseğe çıkar.",
        [[0, ["ff0000"], "İlk iki basamak kırmızıdır."]],
      ),
      bc(
        "Siyah zemin yarı saydam olsun; yazı solmasın.",
        "<p>Perde</p>",
        "p {\n  background-color: rgb(0 0 0 / ___);\n}",
        [["0.5", "50%", ".5"]],
        [["p", "background-color", "rgba(0, 0, 0, 0.5)"]],
        "Eğik çizgiden sonraki değer saydamlıktır.",
        "Yarım sayısı ya da yüzdesi.",
        [
          [
            0,
            ["50"],
            "Yüzde işaretsiz 50, 1'den büyük olduğu için tam örtücü sayılır.",
          ],
        ],
      ),
      bc(
        "Rengin tonu ve doygunluğu kalsın, açıklığı %90 olsun.",
        "<p>Açık mavi</p>",
        "p {\n  background-color: hsl(210 60% ___);\n}",
        [["90%"]],
        [["p", "background-color", "rgb(214, 230, 245)"]],
        "HSL'nin üçüncü değeri açıklıktır.",
        "Yüzde işaretini unutma.",
      ),
    ],
    kaynaklar: [
      css("Values/color_value", "Renk değerleri"),
      mdn(
        "Web/Accessibility/Guides/Understanding_WCAG/Perceivable/Color_contrast",
        "Renk karşıtlığı",
      ),
    ],
  }),
  ders("w21-arka-planlar", {
    neden:
      "Arka plan resmi metnin altında kaldığı için kırpma, yineleme ve okunabilirlik ayrı ayrı ayarlanır; varsayılan ayar neredeyse hiç istediğin gibi değildir.",
    nerede: "Sayfanın üst görseli, kart kapağı, desenli zemin.",
    hedefler: [
      "Resmin yinelenmesini, konumunu ve boyutunu ayarlar.",
      "cover ile contain arasında seçim yapar.",
    ],
    on: ["w21-renk-bicimleri"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "Yineleme, konum, boyut",
        "Küçük resim zemini doldurana kadar yinelenir. no-repeat bunu durdurur; background-position yerini, background-size boyutunu verir. Resim yüklenmezse görünsün diye background-color da yaz.",
        [
          '<div class="kutu">Kitap köşesi</div>',
          ".kutu {\n  height: 160px;\n  background-color: rgb(232, 241, 251);\n  background-image: url('kitap.svg');\n  background-repeat: no-repeat;\n  background-position: right center;\n  background-size: 90px 120px;\n}",
        ],
        [
          [".kutu", "background-repeat", "no-repeat"],
          [".kutu", "background-size", "90px 120px"],
        ],
      ),
      ornek(
        "cover ve contain",
        "cover kutuyu bütünüyle kaplar; taşan bölüm kesilir. contain resmin tamamını sığdırır; kenarda boşluk kalabilir. Fotoğrafta çoğunlukla cover, logoda contain uygundur.",
        [
          '<div class="a"></div>\n<div class="b"></div>',
          "div {\n  height: 120px;\n  margin-bottom: 8px;\n  background: rgb(221, 230, 221) url('dag.svg') center / cover no-repeat;\n}\n.b {\n  background-size: contain;\n}",
        ],
        [
          [".a", "background-size", "cover"],
          [".b", "background-size", "contain"],
        ],
      ),
      bolum(
        "Kısa yazım",
        "background: renk resim konum / boyut yineleme. Eğik çizgi, konumla boyutu ayırır. Kısa yazım, yazmadığın her bölümü ilk değerine döndürür; bu yüzden ayrı satırlardan önce gelmelidir.",
      ),
    ],
    ayrinti: [
      ornek(
        "Resim üstünde okunan yazı",
        "Açık ve koyu yerleri olan resimde yazı kaybolur. Resmin üstüne yarı saydam bir katman koymak için iki arka plan yazılır; ilk yazılan üstte durur.",
        [
          '<div class="ust">Yaz kampı</div>',
          ".ust {\n  padding: 50px 20px;\n  color: white;\n  font-size: 28px;\n  background:\n    linear-gradient(rgb(0 0 0 / 60%), rgb(0 0 0 / 60%)),\n    url('deniz.svg') center / cover;\n}",
        ],
        [[".ust", "color", "rgb(255, 255, 255)"]],
      ),
      bolum(
        "img mi, arka plan mı?",
        "Resim bilgi taşıyorsa (ürün, kişi, grafik) img kullan; alt metni yazılabilir, yazdırılır ve aranır. Yalnız süs ise arka plan uygundur. img öğesinde cover davranışı için object-fit: cover vardır.",
      ),
    ],
    terimler: [
      [
        "yineleme",
        "background-repeat",
        "Resmin zemin dolana kadar tekrarlanması.",
      ],
      ["kaplama", "cover", "Kutuyu boşluk bırakmadan dolduran boyut."],
      ["sığdırma", "contain", "Resmin tamamını gösteren boyut."],
    ],
    hatalar: [
      [
        "Önce background-size, sonra background yazmak.",
        "Kısa yazım boyutu ilk değerine döndürür.",
        "Kısa yazımı önce yaz ya da boyutu onun içine al.",
      ],
      [
        "Bilgi taşıyan resmi arka plan yapmak.",
        "Ekran okuyucu ve arama motoru onu görmez.",
        "img ve alt kullan.",
      ],
    ],
    gercek: [
      "Otel sitelerinde üstteki büyük fotoğraf cover ile durur; ekran daralınca kenarları kesilir ama boşluk çıkmaz.",
    ],
    kavram: [
      kv(
        "Fotoğraf kutuyu boşluksuz kaplasın, oranı da bozulmasın. Hangisi?",
        "background-size: cover",
        {
          "background-size: 100% 100%": "Oran bozulur, resim gerilir.",
          "background-size: contain": "Kenarda boşluk kalabilir.",
          "background-repeat: repeat": "Resmi yineler.",
        },
        "cover oranı korur, taşanı keser.",
        "“Kapla” hangi sözcük?",
      ),
      kv(
        "Ürün fotoğrafı için hangisi doğrudur?",
        "img ve alt metni",
        {
          "background-image": "Ürünü göremeyen kişi hiç bilgi alamaz.",
          "Boş div": "İçerik yok.",
          "content özelliği": "CSS ile bilgi eklemek uygun değildir.",
        },
        "Bilgi taşıyan resim HTML'dedir.",
        "Resim silinse bilgi eksilir mi?",
      ),
      kv(
        "İki arka plan virgülle yazıldı. Hangisi üstte görünür?",
        "İlk yazılan",
        {
          "Son yazılan": "SVG'nin tersine, CSS'de ilk yazılan üsttedir.",
          "Büyük olan": "Boyut sırayı belirlemez.",
          "Yalnız biri görünür": "Üstteki saydamsa ikisi de görünür.",
        },
        "Bu yüzden yarı saydam perde önce yazılır.",
        "Perde hangi sırada yazılmıştı?",
      ),
    ],
    olcu: [
      (r) => {
        const h = int(r, 10, 30) * 10;
        const g = int(r, 10, 40) * 10;
        return {
          s: "Yalnız arka plan resmi olan boş kutu kaç piksel yüksektir? (Resim 640 × 400.)",
          html: '<div class="a"></div>\n<div class="b"></div>',
          css: `.a {\n  width: ${g}px;\n  background-image: url('deniz.svg');\n}\n.b {\n  height: ${h}px;\n}`,
          a: "Yükseklik (piksel)",
          o: [".a", "h", 0],
          n: "Arka plan resmi kutuya boyut vermez; içerik ve height yoksa yükseklik 0'dır ve resim görünmez.",
          i: "Kutuya yükseklik veren bir şey var mı?",
          t: [
            [400, "Arka plan resmi yer açmaz."],
            [h, "Bu öteki kutu."],
          ],
        };
      },
      (r) => {
        const g = int(r, 10, 40) * 10;
        const h = int(r, 5, 20) * 10;
        return {
          s: "object-fit: cover olan resim kaç piksel yüksekliktedir?",
          html: '<img src="dag.svg" alt="Dağ">',
          css: `img {\n  width: ${g}px;\n  height: ${h}px;\n  object-fit: cover;\n}`,
          a: "Yükseklik (piksel)",
          o: ["img", "h", h],
          n: `Kutunun ölçüsü değişmez: ${h}. object-fit yalnız resmin kutu içindeki yerleşimini belirler.`,
          i: "Kutuyu mu, içindekini mi değiştirir?",
          t: [
            [
              (g * 400) / 640,
              "Oran korunurken kutu değil, resmin görünen parçası değişir.",
            ],
          ],
        };
      },
      (r) => {
        const p = int(r, 10, 40);
        const h = int(r, 2, 5) * 10;
        return {
          s: "Zemin rengi kaç piksel yükseklikte boyanır?",
          html: '<p class="k">Zemin</p>',
          css: `.k {\n  margin: 30px 0;\n  padding: ${p}px;\n  height: ${h}px;\n  background-color: gold;\n}`,
          a: "Boyanan yükseklik (piksel)",
          o: [".k", "h", 2 * p + h],
          n: `Zemin iç boşluğu da boyar, dış boşluğu boyamaz: ${h} + 2 × ${p} = ${2 * p + h}.`,
          i: "Zemin padding'i kapsar mı? margin'i?",
          t: [
            [h, "İç boşluk da boyanır."],
            [2 * p + h + 60, "Dış boşluk boyanmaz."],
          ],
        };
      },
    ],
    bosluk: [
      bc(
        "Resim yinelenmesin.",
        '<div class="k">Kahve</div>',
        ".k {\n  height: 100px;\n  background-image: url('kahve.svg');\n  background-repeat: ___;\n}",
        [["no-repeat"]],
        [[".k", "background-repeat", "no-repeat"]],
        "no-repeat resmi bir kez çizer.",
        "“Yineleme yok”.",
        [[0, ["none", "no"], "Değer iki sözcükten oluşur."]],
      ),
      bc(
        "Resmin tamamı kutuya sığsın.",
        '<div class="k"></div>',
        ".k {\n  height: 100px;\n  background: url('kitap.svg') center no-repeat;\n  background-size: ___;\n}",
        [["contain"]],
        [[".k", "background-size", "contain"]],
        "contain resmin tamamını gösterir.",
        "“İçine almak” sözünün İngilizcesi.",
        [[0, ["cover"], "cover kaplar ve taşan bölümü keser."]],
      ),
      bc(
        "Kısa yazımda boyutu konumdan ayır.",
        '<div class="k"></div>',
        ".k {\n  height: 100px;\n  background: url('dag.svg') center ___ cover no-repeat;\n}",
        [["/"]],
        [[".k", "background-size", "cover"]],
        "Boyut, konumdan sonra eğik çizgiyle yazılır.",
        "Tek bir işaret.",
        [[0, [","], "Virgül ikinci bir arka plan başlatır."]],
      ),
    ],
    kaynaklar: [
      ogren("Styling_basics/Backgrounds_and_borders", "Arka plan ve kenarlık"),
      css("Properties/background-size", "background-size"),
    ],
  }),
  ders("w21-renk-gecisleri", {
    neden:
      "Renk geçişi bir resim dosyası değildir: tek satır CSS ile çizilir, her boyutta keskindir ve hiç indirme gerektirmez.",
    nerede: "Düğme, üst bölüm, ilerleme çubuğu, resim perdesi.",
    hedefler: [
      "Doğrusal, dairesel ve konik geçiş yazar.",
      "Renk duraklarıyla keskin şerit elde eder.",
    ],
    on: ["w21-arka-planlar"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "Doğrusal geçiş",
        "linear-gradient bir resim üretir; bu yüzden background-image'e yazılır, background-color'a değil. İlk değer yöndür: to right ya da açı (90deg sağa, 180deg aşağı).",
        [
          '<div class="g">Yaz indirimi</div>',
          ".g {\n  padding: 30px;\n  color: white;\n  background-color: rgb(23, 83, 27);\n  background-image: linear-gradient(to right, rgb(23, 83, 27), rgb(26, 90, 168));\n}",
        ],
        [[".g", "background-color", "rgb(23, 83, 27)"]],
      ),
      ornek(
        "Duraklar ve keskin şerit",
        "Her rengin yanına yerini yazabilirsin. İki renk aynı yerde durursa geçiş olmaz, keskin çizgi oluşur. Bayrak, ilerleme çubuğu ve çizgili desen böyle yapılır.",
        [
          '<div class="cubuk" role="img" aria-label="Yüzde 60 tamam"></div>',
          ".cubuk {\n  height: 20px;\n  background-image: linear-gradient(to right, rgb(23, 83, 27) 60%, rgb(221, 221, 221) 60%);\n}",
        ],
        [[".cubuk", "h", 20]],
      ),
      bolum(
        "Üç tür",
        "Üçünün de duraklarla çalışma biçimi aynıdır.",
        tablo(
          ["İşlev", "Renkler nasıl ilerler?", "Örnek"],
          ["linear-gradient", "Düz bir çizgi boyunca", "Düğme, perde"],
          ["radial-gradient", "Ortadan dışarı", "Işık, nokta"],
          ["conic-gradient", "Saat yönünde dönerek", "Pasta grafiği"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Pasta grafiği",
        "conic-gradient ile border-radius: 50% birleşince dosyasız bir pasta grafiği olur. Yüzdeler toplam değerlerdir: ikinci dilim 40'tan 75'e uzanır, yani 35'tir.",
        [
          '<div class="pasta" role="img" aria-label="Kitap yüzde 40, dergi 35, gazete 25"></div>',
          ".pasta {\n  width: 140px;\n  height: 140px;\n  border-radius: 50%;\n  background-image: conic-gradient(rgb(23, 83, 27) 40%, rgb(246, 201, 69) 40% 75%, rgb(26, 90, 168) 75%);\n}",
        ],
        [
          [".pasta", "g", 140],
          [".pasta", "border-top-left-radius", "50%"],
        ],
      ),
      bolum(
        "Yazı üstüne geçiş",
        "Karşıtlık her noktada yeterli olmalıdır; açık uçta beyaz yazı kaybolabilir. Yazının altına gelen en açık ve en koyu noktayı ayrı ayrı denetle.",
      ),
    ],
    terimler: [
      [
        "renk geçişi",
        "gradient",
        "Bir renkten ötekine adım adım değişen, CSS'nin çizdiği resim.",
      ],
      ["renk durağı", "color stop", "Bir rengin geçiş üzerindeki yeri."],
      ["konik geçiş", "conic gradient", "Merkez çevresinde dönen geçiş."],
    ],
    hatalar: [
      [
        "background-color: linear-gradient(…) yazmak.",
        "Geçiş renk değil resimdir; bildirim atlanır.",
        "background-image ya da background kullan.",
      ],
      [
        "Beş altı parlak rengi birlikte geçirmek.",
        "Yazı okunmaz, göz yorulur.",
        "Birbirine yakın iki ton çoğu zaman yeter.",
      ],
    ],
    gercek: [
      "Yükleme çubuklarında yüzde değeri JavaScript'ten bir CSS değişkenine yazılır; şeridi geçiş çizer.",
    ],
    kavram: [
      kv(
        "Geçiş hangi özelliğe yazılır?",
        "background-image",
        {
          "background-color": "Geçiş bir renk değil, resimdir.",
          color: "color tek renk alır.",
          "border-color": "Kenarlık rengi tek renk alır.",
        },
        "linear-gradient bir resim üretir.",
        "Geçiş renk mi, resim mi?",
      ),
      kv(
        "linear-gradient(red 50%, blue 50%) nasıl görünür?",
        "Üst yarısı kırmızı, alt yarısı mavi, arada keskin çizgi",
        {
          "Bütünü mor": "İki renk aynı durakta buluştuğu için karışmaz.",
          "Soldan sağa yumuşak geçiş":
            "Yön yazılmazsa yukarıdan aşağıdır; geçiş de keskindir.",
          "Hiç görünmez": "Geçerli bir yazımdır.",
        },
        "Duraklar aynı olunca geçiş mesafesi sıfırdır.",
        "Geçiş için ne kadar yer kaldı?",
      ),
      kv(
        "Pasta grafiği için hangisi uygundur?",
        "conic-gradient",
        {
          "linear-gradient": "Düz çizgi boyunca ilerler.",
          "radial-gradient": "Ortadan dışarı halkalar çizer.",
          "text-shadow": "Yazının gölgesidir.",
        },
        "Dilimler merkezin çevresinde döner.",
        "Saat yönünde dönen hangisi?",
      ),
    ],
    olcu: [
      (r) => {
        const w = int(r, 2, 5) * 100;
        const y = int(r, 2, 8) * 10;
        return {
          s: "Yeşil şerit kaç piksel genişliktedir? İç kutu aynı genişlikte ölçülür.",
          html: '<div class="c"><div class="o"></div></div>',
          css: `.c {\n  width: ${w}px;\n  height: 20px;\n  background-image: linear-gradient(to right, green ${y}%, lightgray ${y}%);\n}\n.o {\n  width: ${y}%;\n  height: 5px;\n}`,
          a: "Genişlik (piksel)",
          o: [".o", "g", (w * y) / 100],
          n: `${w} × ${y} ÷ 100 = ${(w * y) / 100}.`,
          i: "Kutunun genişliğinin yüzdesini al.",
          t: [[y, "Bu yüzde, piksel değil."]],
        };
      },
      (r) => {
        const g = int(r, 10, 30) * 10;
        return {
          s: "Yükseklik verilmemiş, içi boş kutu kaç piksel yüksektir?",
          html: '<div class="k"></div>',
          css: `.k {\n  width: ${g}px;\n  background-image: linear-gradient(red, blue);\n}`,
          a: "Yükseklik (piksel)",
          o: [".k", "h", 0],
          n: "Geçiş, arka plan resmi gibi kutuya boyut vermez; yükseklik 0 ve geçiş görünmez.",
          i: "Arka plan yer açar mı?",
          t: [[g, "Bu genişlik."]],
        };
      },
      (r) => {
        const v = int(r, 5, 200);
        return {
          s: "Geçişin altındaki zemin renginin yeşil değeri kaçtır?",
          html: '<p class="k">Metin</p>',
          css: `.k {\n  background-color: rgb(20 ${v} 40);\n  background-image: linear-gradient(red, blue);\n}`,
          a: "Yeşil (0-255)",
          o: [".k", "yesil", v],
          n: `Geçiş background-image'dedir; background-color ayrı durur ve ${v} kalır.`,
          i: "rgb() içinde ikinci değer.",
          t: [
            [20, "Bu kırmızı değer."],
            [40, "Bu mavi değer."],
          ],
        };
      },
    ],
    bosluk: [
      bc(
        "Geçişi doğru özelliğe yaz.",
        '<div class="k">Zemin</div>',
        ".k {\n  background-___: linear-gradient(rgb(255, 0, 0), rgb(0, 0, 255));\n}",
        [["image"]],
        [
          [
            ".k",
            "background-image",
            "linear-gradient(rgb(255, 0, 0), rgb(0, 0, 255))",
          ],
        ],
        "Geçiş bir resimdir.",
        "“Resim” sözcüğünün İngilizcesi.",
        [[0, ["color"], "background-color yalnız renk alır."]],
      ),
      bc(
        "Geçiş soldan sağa olsun.",
        '<div class="k">Zemin</div>',
        ".k {\n  background-image: linear-gradient(___ right, rgb(255, 0, 0), rgb(0, 0, 255));\n}",
        [["to"]],
        [
          [
            ".k",
            "background-image",
            "linear-gradient(to right, rgb(255, 0, 0), rgb(0, 0, 255))",
          ],
        ],
        "Yön, to ve kenar adıyla yazılır.",
        "“-e doğru” anlamındaki iki harfli sözcük.",
        [[0, ["from"], "Yazımda gidilen kenar söylenir."]],
      ),
      bc(
        "Dilimler merkez çevresinde dönsün.",
        '<div class="k"></div>',
        ".k {\n  width: 80px;\n  height: 80px;\n  background-image: ___-gradient(rgb(255, 0, 0) 25%, rgb(0, 0, 255) 25%);\n}",
        [["conic"]],
        [
          [
            ".k",
            "background-image",
            "conic-gradient(rgb(255, 0, 0) 25%, rgb(0, 0, 255) 25%)",
          ],
        ],
        "conic-gradient merkez çevresinde döner.",
        "“Konik” sözcüğünün İngilizcesi.",
        [[0, ["radial"], "radial ortadan dışarı yayılır."]],
      ),
    ],
    kaynaklar: [
      css("Values/gradient/linear-gradient", "linear-gradient"),
      css("Values/gradient/conic-gradient", "conic-gradient"),
    ],
  }),
  ders("w21-yazi-tipleri", {
    neden:
      "Seçtiğin yazı tipi ziyaretçinin bilgisayarında olmayabilir. Yedek listesi yazmayan sayfa, başka bilgisayarda bambaşka görünür.",
    nerede: "Bütün metinler.",
    hedefler: [
      "Yedekli font-family listesi yazar.",
      "Kalınlık, eğiklik ve kısa font yazımını kullanır.",
    ],
    on: ["w03-renk-ve-yazi"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "Yazı tipi listesi",
        "Tarayıcı listeyi soldan dener ve bulduğu ilk yazı tipini kullanır. Listenin sonuna her zaman genel aile adı yazılır. Boşluk içeren adlar tırnak ister, genel adlar tırnaksızdır.",
        [
          '<p class="a">Tırnaksız (sans-serif)</p>\n<p class="b">Tırnaklı (serif)</p>\n<p class="c">Eş aralıklı (monospace)</p>',
          ".a {\n  font-family: 'Segoe UI', Arial, sans-serif;\n}\n.b {\n  font-family: Georgia, serif;\n}\n.c {\n  font-family: Consolas, monospace;\n}",
        ],
        [[".b", "font-family", "Georgia, serif"]],
      ),
      ornek(
        "Kalınlık ve eğiklik",
        "font-weight 100 ile 900 arasındadır: 400 olağan (normal), 700 kalın (bold). Yazı tipi dosyasında o kalınlık yoksa tarayıcı en yakınını kullanır.",
        [
          '<p class="k">Kalın</p>\n<p class="e">Eğik</p>\n<p><strong class="n">Kalın olmayan strong</strong></p>',
          ".k {\n  font-weight: bold;\n}\n.e {\n  font-style: italic;\n}\n.n {\n  font-weight: normal;\n}",
        ],
        [
          [".k", "font-weight", "700"],
          [".e", "font-style", "italic"],
          [".n", "font-weight", "400"],
        ],
      ),
      bolum("Yazı tipi dosyası eklemek", [
        "@font-face, sitenle birlikte gönderdiğin yazı tipini tanıtır: ad (font-family), dosya (src) ve kapsadığı kalınlık yazılır. Web için WOFF2 biçimi en küçüğüdür.",
        "font-display: swap, dosya inene kadar yedek yazı tipini gösterir; böylece metin boş kalmaz. Yazı tipinin lisansının web kullanımına izin verdiğine bak. Laboratuvar dışarıdan dosya yüklemez.",
      ]),
    ],
    ayrinti: [
      ornek(
        "Kısa yazım",
        "font: eğiklik kalınlık boyut/satır-yüksekliği aile. Boyut ve aile zorunludur; ötekiler yazılmazsa ilk değerine döner.",
        [
          "<p>Kısa yazım</p>",
          "p {\n  margin: 0;\n  font: italic 700 20px/30px Georgia, serif;\n}",
        ],
        [
          ["p", "font-size", "20px"],
          ["p", "h", 30],
          ["p", "font-weight", "700"],
        ],
      ),
      bolum(
        "Türkçe harfler",
        'Yazı tipinin ğ, ş, ı, İ harflerini içerdiğini “ĞÜŞİÖÇ ğüşıöç” yazıp dene. İçermiyorsa bu harfler yedek yazı tipinden gelir ve sözcüğün ortasında farklı durur. text-transform: uppercase, html öğesinde lang="tr" varsa i harfini doğru biçimde İ yapar.',
      ),
    ],
    terimler: [
      [
        "yazı tipi ailesi",
        "font family",
        "Aynı tasarımın kalın, eğik gibi bütün türleri.",
      ],
      [
        "genel aile",
        "generic family",
        "serif, sans-serif, monospace gibi, her bilgisayarda karşılığı olan ad.",
      ],
      [
        "eş aralıklı",
        "monospace",
        "Bütün harfleri aynı genişlikte olan yazı tipi.",
      ],
    ],
    hatalar: [
      [
        "Listeyi genel aile olmadan bitirmek.",
        "Hiçbiri bulunmazsa tarayıcı serif bir yazı tipine düşer.",
        "Sona sans-serif, serif ya da monospace ekle.",
      ],
      [
        "Bir sayfada dört beş ayrı yazı tipi kullanmak.",
        "Sayfa dağınık görünür ve her dosya indirme demektir.",
        "Bir ya da iki aile seç; farkı boyut ve kalınlıkla yarat.",
      ],
    ],
    gercek: [
      "Birçok site sistemin kendi yazı tipini kullanır (system-ui); indirme gerekmez ve sayfa işletim sistemiyle uyumlu görünür.",
    ],
    kavram: [
      kv(
        "font-family: Lale, Arial, sans-serif; Lale kurulu değil, Arial kurulu. Ne görünür?",
        "Arial",
        {
          Lale: "Kurulu değil ve dosyası verilmemiş.",
          "Hiçbir yazı": "Tarayıcı her zaman bir yazı tipi bulur.",
          "Tarayıcı Lale'yi indirir": "@font-face olmadan indirme olmaz.",
        },
        "Liste soldan denenir.",
        "Listedeki ilk kurulu ad.",
      ),
      kv(
        "Kod örnekleri için hangi genel aile uygundur?",
        "monospace",
        {
          serif: "Harf genişlikleri değişir, hizalar kayar.",
          "sans-serif": "Harf genişlikleri değişir, hizalar kayar.",
          cursive: "El yazısına benzer.",
        },
        "Eşit genişlikte harfler girintileri hizalı tutar.",
        "Bütün harfleri aynı genişlikte olan hangisi?",
      ),
      kv(
        "font: 18px; neden çalışmaz?",
        "Kısa yazımda aile adı da zorunludur",
        {
          "18px çok büyüktür": "Boyutta böyle bir sınır yok.",
          "font diye bir özellik yoktur": "Vardır; kısa yazımdır.",
          "Kalınlık zorunludur": "Kalınlık isteğe bağlıdır.",
        },
        "Boyut ve aile birlikte yazılır.",
        "Kısa yazımın iki zorunlu parçası ne?",
      ),
    ],
    olcu: [
      (r) => {
        const f = int(r, 14, 28);
        const h = int(r, 30, 48);
        return {
          s: "Paragraf kaç piksel yüksektir?",
          html: "<p>Tek satır</p>",
          css: `p {\n  margin: 0;\n  font: ${f}px/${h}px Arial, sans-serif;\n}`,
          a: "Yükseklik (piksel)",
          o: ["p", "h", h],
          n: `Eğik çizgiden sonraki değer satır yüksekliğidir: ${h}.`,
          i: "boyut/satır-yüksekliği.",
          t: [[f, "Bu yazı boyutu."]],
        };
      },
      (r) => {
        const w = pick(r, [300, 500, 600, 800, 900]);
        return {
          s: "Paragrafın font-weight değeri kaçtır?",
          html: '<p class="k">Metin</p>',
          css: `.k {\n  font-weight: ${w};\n  font: 18px Arial, sans-serif;\n}`,
          a: "Kalınlık",
          o: [".k", "font-weight", 400],
          n: "Sonra gelen font kısa yazımı, yazmadığın kalınlığı olağan değere (400) döndürür.",
          i: "Kısa yazım neyi sıfırlar?",
          t: [[w, "Alttaki kısa yazım bu değeri geçersiz kılar."]],
        };
      },
      (r) => {
        const w = pick(r, [200, 300, 500, 600]);
        return {
          s: "strong öğesinin font-weight değeri kaçtır?",
          html: "<p>Metin <strong>vurgu</strong></p>",
          css: `p {\n  font-weight: ${w};\n}\nstrong {\n  font-weight: inherit;\n}`,
          a: "Kalınlık",
          o: ["strong", "font-weight", w],
          n: `inherit üst öğenin değerini alır: ${w}. Yazılmasaydı tarayıcı strong öğesini kalınlaştırırdı.`,
          i: "strong değeri nereden alıyor?",
          t: [[700, "inherit, tarayıcının hazır kalınlığının yerine geçer."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Listenin sonuna tırnaksız yazı ailesinin genel adını ekle.",
        "<p>Merhaba</p>",
        "p {\n  font-family: Arial, ___;\n}",
        [["sans-serif"]],
        [["p", "font-family", "Arial, sans-serif"]],
        "sans-serif, harf uçlarında çıkıntı olmayan ailedir.",
        "“-sız” anlamındaki ön ekle başlar.",
        [[0, ["serif"], "serif çıkıntılı (tırnaklı) ailedir."]],
      ),
      bc(
        "Yazı eğik olsun.",
        "<p>Not</p>",
        "p {\n  font-style: ___;\n}",
        [["italic"]],
        [["p", "font-style", "italic"]],
        "italic eğik yazıdır.",
        "Yazı programlarındaki I düğmesi.",
        [[0, ["bold"], "bold kalınlıktır; font-weight'e yazılır."]],
      ),
      bc(
        "Başlık olağan kalınlıkta görünsün.",
        "<h2>Haberler</h2>",
        "h2 {\n  font-weight: ___;\n}",
        [["400", "normal"]],
        [["h2", "font-weight", "400"]],
        "400 ile normal aynıdır.",
        "Olağan kalınlığın sayısı ya da sözcüğü.",
        [[0, ["700", "bold"], "Bu zaten başlığın hazır kalınlığı."]],
      ),
    ],
    kaynaklar: [
      ogren("Text_styling/Fundamentals", "Yazı biçimlendirme"),
      ogren("Text_styling/Web_fonts", "Yazı tipi dosyaları"),
    ],
  }),
  ders("w21-metin-bicimi", {
    neden:
      "İyi okunan metnin sırrı süs değil, satır uzunluğu, satır aralığı ve boşluktur. Üç ayar sayfanın havasını değiştirir.",
    nerede: "Makale, ürün açıklaması, düğme, başlık.",
    hedefler: [
      "Satır yüksekliği, uzunluğu ve hizalamayı okunabilirlik için ayarlar.",
      "Uzun metni kısaltır, büyük harfe çevirir ve süslemesini değiştirir.",
    ],
    on: ["w21-yazi-tipleri"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "Okunan paragraf",
        "Birimsiz line-height, öğenin kendi yazı boyutuyla çarpılır; içteki farklı boyutlara doğru uyarlanır. Satır uzunluğunu 45-75 karakterde tutmak için max-width'i ch birimiyle ver.",
        [
          "<p>Uzun satırda göz bir sonraki satırın başını bulmakta zorlanır. Kısa satırda ise okuma sık sık bölünür. Bu yüzden metin genişliğini ekran değil, okuma rahatlığı belirlemelidir.</p>",
          "p {\n  max-width: 60ch;\n  font-size: 18px;\n  line-height: 1.6;\n}",
        ],
        [["p", "line-height", "28.8px"]],
      ),
      ornek(
        "Hizalama ve süsleme",
        "text-align blok öğenin içindeki metni hizalar; kutunun kendisini ortalamaz. İki yana yaslama (justify) sözcük arasında geniş boşluklar açar, webde çoğunlukla kaçınılır.",
        [
          '<h2>Ortalı başlık</h2>\n<p><a href="#">Bağlantı</a> <span class="e">Eski fiyat</span></p>',
          "h2 {\n  text-align: center;\n}\na {\n  text-decoration-thickness: 2px;\n  text-underline-offset: 4px;\n}\n.e {\n  text-decoration: line-through;\n}",
        ],
        [
          ["h2", "text-align", "center"],
          [".e", "text-decoration-line", "line-through"],
        ],
      ),
      bolum(
        "Sık kullanılan metin özellikleri",
        "Hepsi yazının kendisini değil, görünüşünü değiştirir.",
        tablo(
          ["Özellik", "Görevi"],
          ["letter-spacing", "Harfler arasındaki boşluk"],
          ["text-transform", "Büyük ya da küçük harfe çevirmek"],
          ["text-indent", "İlk satırın girintisi"],
          ["text-shadow", "Yazının gölgesi"],
          ["overflow-wrap: anywhere", "Uzun adresi kutunun içinde kırmak"],
          ["text-wrap: balance", "Başlığın satırlarını dengelemek"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Tek satırda üç nokta",
        "Üç ayar birlikte gerekir: satır kırılmasın, taşan gizlensin, sonuna üç nokta konsun. Kesilen bilgi önemliyse tam hâline ulaşma yolu da bırak.",
        [
          '<p class="k">Şehir Kütüphanesi Yaz Okuma Şenliği Programı ve Katılım Koşulları</p>',
          ".k {\n  width: 220px;\n  margin: 0;\n  line-height: 24px;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}",
        ],
        [
          [".k", "h", 24],
          [".k", "g", 220],
        ],
      ),
      ornek(
        "Büyük harfi CSS'ye bırak",
        "Metni HTML'de olağan yaz; büyük harf görünümünü text-transform versin. Bütünü büyük yazılan uzun metin daha zor okunur; kısa etiketlerle sınırla.",
        [
          '<p lang="tr" class="e">indirim</p>',
          ".e {\n  text-transform: uppercase;\n  letter-spacing: 1px;\n}",
        ],
        [[".e", "text-transform", "uppercase"]],
      ),
    ],
    terimler: [
      [
        "satır yüksekliği",
        "line-height",
        "Bir satırın kapladığı toplam yükseklik.",
      ],
      ["harf aralığı", "letter-spacing", "Harfler arasına eklenen boşluk."],
      ["üç nokta", "ellipsis", "Kesilen metnin sonundaki … işareti."],
    ],
    hatalar: [
      [
        "line-height: 24px yazıp başlığı da onun içine koymak.",
        "Büyük başlığın satırları üst üste biner.",
        "Birimsiz değer yaz: 1.5.",
      ],
      [
        "Kutuyu ortalamak için text-align kullanmak.",
        "Yalnız içindeki yazı ortalanır.",
        "Genişlik ver ve margin-inline: auto yaz.",
      ],
    ],
    gercek: [
      "Haber sitelerinde yazı alanı geniş ekranda bile dar kalır; bu bilerek seçilmiş satır uzunluğudur.",
    ],
    kavram: [
      kv(
        "Neden line-height birimsiz yazılır?",
        "İçteki öğeler kendi yazı boyutuyla çarpsın diye",
        {
          "Birim yazmak hatadır": "24px de geçerlidir, ama sabit kalır.",
          "Dosya küçülsün diye": "Fark önemsizdir.",
          "Yalnız başlıklarda çalışsın diye": "Bütün metinlerde çalışır.",
        },
        "Birimsiz değer oran olarak devralınır, piksel değil.",
        "Başlığın yazısı iki kat büyükse satırı ne olmalı?",
      ),
      kv(
        "Üç nokta çıkması için hangisi gerekmez?",
        "text-align: center",
        {
          "overflow: hidden": "Taşan bölüm gizlenmeli.",
          "white-space: nowrap": "Satır kırılmamalı.",
          "text-overflow: ellipsis": "Üç noktayı bu koyar.",
        },
        "Hizalamanın üç noktayla ilgisi yoktur.",
        "Üç gerekli ayarı say.",
      ),
      kv(
        "Uzun makalede satır uzunluğunu sınırlamak için en uygunu hangisi?",
        "max-width: 65ch",
        {
          "width: 100%": "Geniş ekranda satır çok uzar.",
          "font-size: 65px": "Yazıyı büyütür.",
          "letter-spacing: 65px": "Harfleri ayırır.",
        },
        "ch karakter genişliğine bağlıdır; satırdaki karakter sayısı sabit kalır.",
        "Hangi birim karakter sayar?",
      ),
    ],
    olcu: [
      (r) => {
        const f = int(r, 7, 15) * 2;
        const k = pick(r, [1.5, 2]);
        return {
          s: "Tek satırlık paragraf kaç piksel yüksektir?",
          html: "<p>Tek satır</p>",
          css: `p {\n  margin: 0;\n  font-size: ${f}px;\n  line-height: ${k};\n}`,
          a: "Yükseklik (piksel)",
          o: ["p", "h", f * k],
          n: `${f} × ${k} = ${f * k}.`,
          i: "Birimsiz değer yazı boyutuyla çarpılır.",
          t: [[f, "Satır yüksekliğiyle çarp."]],
        };
      },
      (r) => {
        const f = int(r, 10, 18) * 2;
        return {
          s: "Başlık tek satır. Kaç piksel yüksektir? (line-height üst öğede birimsiz verilmiş.)",
          html: "<div><h2>Başlık</h2><p>Metin</p></div>",
          css: `div {\n  font-size: 16px;\n  line-height: 1.5;\n}\nh2 {\n  margin: 0;\n  font-size: ${f}px;\n}`,
          a: "Yükseklik (piksel)",
          o: ["h2", "h", f * 1.5],
          n: `Oran devralınır, piksel değil: ${f} × 1,5 = ${f * 1.5}.`,
          i: "h2 kendi yazı boyutunu kullanır.",
          t: [[24, "Bu 16 piksellik metnin satırı; oran devralınır."]],
        };
      },
      (r) => {
        const h = pick(r, [20, 24, 28]);
        const w = int(r, 10, 20) * 10;
        return {
          s: "Bu uzun metin kaç piksel yükseklik kaplar?",
          html: '<p class="k">Belediye Kültür Merkezi yaz dönemi atölye programı, kayıt koşulları ve ücretsiz katılım günleri hakkında duyuru</p>',
          css: `.k {\n  width: ${w}px;\n  margin: 0;\n  line-height: ${h}px;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}`,
          a: "Yükseklik (piksel)",
          o: [".k", "h", h],
          n: `nowrap satırı kırdırmaz; tek satır ${h} pikseldir.`,
          i: "Metin alt satıra geçer mi?",
          t: [[2 * h, "nowrap yüzünden ikinci satır oluşmaz."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Başlık ortalansın.",
        "<h2>Başlık</h2>",
        "h2 {\n  ___: center;\n}",
        [["text-align"]],
        [["h2", "text-align", "center"]],
        "text-align metni yatayda hizalar.",
        "“Metin” ve “hizala”.",
        [[0, ["align", "align-text"], "Özelliğin adı text-align'dır."]],
      ),
      bc(
        "Bağlantının altı çizili olmasın.",
        '<a href="#">Bağlantı</a>',
        "a {\n  text-decoration: ___;\n}",
        // text-decoration: 0 da çizgiyi kaldırır: kısa yazım, yazılmayan çizgi türünü none yapar.
        [["none", "0"]],
        [["a", "text-decoration-line", "none"]],
        "none süslemeyi kaldırır. Metin içindeki bağlantıda çizgiyi bırakmak daha anlaşılırdır.",
        "“Hiçbiri” sözcüğünün İngilizcesi.",
        [[0, ["hidden"], "Süslemeyi kaldıran değer none'dır."]],
      ),
      bc(
        "Uzun metin tek satırda kalsın.",
        '<p class="k">Uzun bir etkinlik adı burada tek satırda durmalı</p>',
        ".k {\n  width: 120px;\n  margin: 0;\n  line-height: 20px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: ___;\n}",
        [["nowrap"]],
        [[".k", "h", 20]],
        "nowrap satır kırılmasını engeller.",
        "“Sarma yok”, bitişik.",
        [[0, ["normal"], "normal satırı kırar."]],
      ),
    ],
    kaynaklar: [
      ogren("Text_styling/Fundamentals", "Metin biçimlendirme"),
      css("Properties/line-height", "line-height"),
      css("Properties/text-overflow", "text-overflow"),
    ],
  }),
  ders("w21-birimler", {
    neden:
      "Kullanıcı tarayıcısında yazıyı büyütünce piksel yazılmış metin yerinde sayar. Doğru birim, sayfanın kullanıcıya ve ekrana uymasını sağlar.",
    nerede: "Yazı, boşluk, genişlik, tam ekran bölümler.",
    hedefler: [
      "em ile rem farkını hesaplar.",
      "Yüzde, vw ve vh değerlerini piksele çevirir.",
    ],
    on: ["w21-yazi-tipleri"],
    sure: 35,
    zorluk: 3,
    giris: [
      ornek(
        "rem ve em",
        "rem, html öğesinin yazı boyutuna bağlıdır (hazır değeri 16 piksel); her yerde aynıdır. em ise öğenin kendi yazı boyutuna bağlıdır; font-size özelliğinde üst öğeninkine bakar.",
        [
          '<div class="a">1.5rem</div>\n<div class="b">İç boşluk 2em</div>',
          ".a {\n  font-size: 1.5rem;\n}\n.b {\n  font-size: 20px;\n  padding-left: 2em;\n}",
        ],
        [
          [".a", "font-size", "24px"],
          [".b", "padding-left", "40px"],
        ],
      ),
      ornek(
        "Yüzde neyin yüzdesi?",
        "width, padding ve margin yüzdeleri üst öğenin genişliğine bakar; üst ve alt boşluklar da öyledir. height yüzdesi ise ancak üst öğenin yüksekliği belliyse çalışır.",
        [
          '<div class="dis"><div class="ic"></div></div>',
          ".dis {\n  width: 400px;\n  height: 200px;\n}\n.ic {\n  width: 50%;\n  height: 25%;\n}",
        ],
        [
          [".ic", "g", 200],
          [".ic", "h", 50],
        ],
      ),
      bolum(
        "Hangi birim nerede?",
        "Kesin kural değil, iyi bir başlangıç noktası.",
        tablo(
          ["Birim", "Neye bağlı?", "Uygun yer"],
          ["px", "Sabit", "Kenarlık, gölge"],
          ["rem", "Kök yazı boyutu", "Yazı boyutu, genel boşluk"],
          ["em", "Öğenin yazı boyutu", "Düğme iç boşluğu"],
          ["%", "Üst öğe", "Esnek genişlik"],
          ["vw, vh", "Pencerenin yüzde biri", "Tam ekran bölüm"],
          ["ch", "“0” karakterinin genişliği", "Satır uzunluğu"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "em zinciri",
        "İç içe öğelerde font-size: em her düzeyde yeniden çarpılır. Yazı boyutunda rem kullanmak bu sürprizi önler.",
        [
          '<div class="k">Dış<div class="k i">İç</div></div>',
          ".k {\n  font-size: 1.5em;\n}",
        ],
        [[".i", "font-size", "36px"]],
      ),
      bolum(
        "vh ve telefon",
        "Telefon tarayıcısında adres çubuğu açılıp kapandıkça görünen yükseklik değişir. 100vh bazen ekranın altına taşar; 100dvh o andaki görünen yüksekliği kullanır. İçerik uzunsa kesilmesin diye height yerine min-height yaz.",
      ),
    ],
    terimler: [
      [
        "kök yazı boyutu",
        "root font size",
        "html öğesinin yazı boyutu; rem'in temeli.",
      ],
      ["göreli birim", "relative unit", "Başka bir ölçüye bağlı birim."],
      ["görünüm alanı", "viewport", "Sayfanın görünen pencere bölümü."],
    ],
    hatalar: [
      [
        "Bütün yazıları px ile yazmak.",
        "Tarayıcıda yazı boyutunu büyüten kullanıcının ayarı işlemez.",
        "Yazı boyutunu rem ile ver.",
      ],
      [
        "Üst öğenin yüksekliği belli değilken height: 100% yazmak.",
        "Yüzdenin alınacağı bir sayı yoktur; auto gibi davranır.",
        "min-height: 100vh ya da flex/grid kullan.",
      ],
    ],
    gercek: [
      "Tasarım dosyasında 24 piksel yazan başlık koda 1.5rem olarak geçer: 24 ÷ 16.",
    ],
    kavram: [
      kv(
        "Kök yazı 16 piksel. 0.75rem kaç pikseldir?",
        "12",
        {
          "0.75": "rem ile çarpılır.",
          16: "Bu 1rem'dir.",
          21: "Bölme değil, çarpma yapılır.",
        },
        "16 × 0,75 = 12.",
        "16'nın dörtte üçü.",
      ),
      kv(
        "Kullanıcı tarayıcısının yazı boyutunu 16'dan 20'ye çıkardı. Hangisi büyür?",
        "font-size: 1rem",
        {
          "font-size: 16px": "Piksel sabittir.",
          "width: 50vw": "Pencereye bağlıdır.",
          "border: 1px solid": "Piksel sabittir.",
        },
        "rem kök yazı boyutuna bağlıdır.",
        "Hangisi kök yazıya bakar?",
      ),
      kv(
        "Üst öğenin genişliği 500, yüksekliği 200. İçteki öğede padding-top: 10% kaç pikseldir?",
        "50",
        {
          20: "Üst boşluk da genişliğe göre hesaplanır.",
          10: "Yüzde piksel değildir.",
          70: "İki ölçü toplanmaz.",
        },
        "Bütün padding yüzdeleri üst öğenin genişliğine bakar.",
        "Yükseklik mi, genişlik mi?",
      ),
    ],
    olcu: [
      (r) => {
        const k = pick(r, [1.25, 1.5, 1.75, 2, 2.5, 3]);
        return {
          s: "Yazı boyutu kaç pikseldir? (Kök yazı 16 piksel.)",
          html: '<div class="d"><p>Metin</p></div>',
          css: `.d {\n  font-size: 30px;\n}\np {\n  font-size: ${k}rem;\n}`,
          a: "Yazı boyutu (piksel)",
          o: ["p", "font-size", 16 * k],
          n: `rem üst öğeye değil köke bakar: 16 × ${k} = ${16 * k}.`,
          i: "30 piksel hesaba girer mi?",
          t: [[30 * k, "Bu em olsaydı doğru olurdu."]],
        };
      },
      (r) => {
        const f = int(r, 7, 15) * 2;
        const k = pick(r, [0.5, 1.5, 2]);
        return {
          s: "Düğmenin sol iç boşluğu kaç pikseldir?",
          html: "<button>Kaydet</button>",
          css: `button {\n  font-size: ${f}px;\n  padding: 0 ${k}em;\n}`,
          a: "Sol iç boşluk (piksel)",
          o: ["button", "padding-left", f * k],
          n: `em, düğmenin kendi yazı boyutudur: ${f} × ${k} = ${f * k}.`,
          i: "em neyle çarpılır?",
          t: [[16 * k, "Bu rem olsaydı doğru olurdu."]],
        };
      },
      (r) => {
        const v = int(r, 1, 9) * 10;
        const g = pick(r, [400, 600, 800]);
        return {
          s: `Pencere ${g} piksel genişliğinde. Kutu kaç piksel genişliktedir?`,
          html: '<div class="k"></div>',
          css: `.k {\n  width: ${v}vw;\n  height: 20px;\n}`,
          a: "Genişlik (piksel)",
          o: [".k", "g", (g * v) / 100, g],
          n: `1vw pencerenin yüzde biridir: ${g} × ${v} ÷ 100 = ${(g * v) / 100}. body'nin boşluğu sayılmaz.`,
          i: "Pencerenin yüzdesini al.",
          t: [
            [
              ((g - 16) * v) / 100,
              "Bu % olsaydı doğru olurdu; vw body'ye bakmaz.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      bc(
        "Yazı 24 piksel olsun ve kullanıcının yazı ayarına uysun. (Kök yazı 16 piksel.)",
        "<p>Metin</p>",
        "p {\n  font-size: ___rem;\n}",
        [["1.5"]],
        [["p", "font-size", "24px"]],
        "24 ÷ 16 = 1,5. CSS'de ondalık ayırıcı noktadır.",
        "24'ü 16'ya böl; nokta kullan.",
        [
          [0, ["24"], "24rem, 384 piksel eder."],
          [0, ["1,5"], "CSS'de ondalık ayırıcı noktadır."],
        ],
      ),
      bc(
        "İç boşluk, düğmenin yazısı büyüdükçe büyüsün.",
        "<button>Gönder</button>",
        "button {\n  font-size: 20px;\n  padding-left: 1___;\n}",
        [["em"]],
        [["button", "padding-left", "20px"]],
        "em öğenin kendi yazı boyutudur.",
        "İki harfli birim.",
        [[0, ["rem"], "rem kök yazı boyutuna bağlıdır; 16 piksel eder."]],
      ),
      bc(
        "Kutu pencerenin yarısı genişliğinde olsun.",
        '<div class="k"></div>',
        ".k {\n  width: 50___;\n  height: 10px;\n}",
        [["vw"]],
        [[".k", "g", 300]],
        "vw pencere genişliğinin yüzde biridir.",
        "viewport width.",
        [
          [0, ["vh"], "vh pencerenin yüksekliğine bakar."],
          [0, ["%"], "% body'nin iç genişliğine bakar; 292 olur."],
        ],
      ),
    ],
    kaynaklar: [
      ogren("Styling_basics/Values_and_units", "Değerler ve birimler"),
      css("Values/length", "Uzunluk birimleri"),
    ],
  }),
);
