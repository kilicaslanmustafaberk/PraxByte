import {
  bolum,
  ders,
  dersler,
  int,
  pick,
  say,
  sparkfun,
  tablo,
  YALNIZ,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("e00-elektrik-nedir", {
    neden:
      "Bir devrenin neden çalıştığını ya da çalışmadığını anlamak için üç büyüklük yeter: gerilim, akım ve direnç. Bundan sonraki her ders bu üçünün üstüne kurulur.",
    nerede:
      "Telefon şarj cihazının üstündeki “5 V, 2 A” yazısında, pil kutusunda, LED şeridin etiketinde ve her Arduino projesinde.",
    hedefler: [
      "Gerilim, akım ve direnci kendi cümlesiyle anlatmak",
      "Volt, amper ve ohm birimlerini doğru büyüklükle eşleştirmek",
      "Miliamper ile amper arasında çevirmek",
    ],
    on: [],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum("Hareket eden küçük parçacıklar", [
        "Bakır telin içinde yerinden kolayca oynayan çok küçük parçacıklar vardır: elektronlar. Bir şey onları aynı yöne iterse elektrik akar.",
        "Pil bu itmeyi sağlar. Tel yolu gösterir. LED ya da motor, yoldan geçen enerjiyi ışığa ya da harekete çevirir.",
      ]),
      bolum(
        "Üç büyüklük",
        [
          "Su dolu bir depoyu düşün. Deponun yüksekliği suyu iter: bu gerilim gibidir. Borudan saniyede geçen su miktarı akım gibidir. Borunun darlığı suyu zorlar: bu da direnç gibidir.",
          "Benzetme başlangıç için iyidir, ama her yerde geçerli değildir: kesilen borudan su dökülür, kesilen telden elektrik dökülmez. Tel kopunca akım tamamen durur.",
        ],
        tablo(
          ["Büyüklük", "Ne anlatır", "Birim", "Harf"],
          [
            "Gerilim",
            "İki nokta arasındaki itme gücü",
            "volt (V)",
            "U ya da V",
          ],
          ["Akım", "Bir noktadan saniyede geçen yük", "amper (A)", "I"],
          ["Direnç", "Akıma gösterilen zorluk", "ohm (Ω)", "R"],
        ),
      ),
      bolum(
        "Üçünü bir arada gör",
        "Aşağıdaki devrede pilin gerilimini ve direncin değerini değiştir. Yazıyla verilen akımın hangi yönde değiştiğine bak: gerilim artınca akım artar, direnç artınca akım azalır.",
        { sahne: "ohm" },
      ),
    ],
    ayrinti: [
      bolum(
        "Küçük akımlar: miliamper",
        [
          "1 amper, küçük devreler için büyük bir akımdır. Bu yüzden binde biri kullanılır: 1 A = 1000 mA.",
          "Amperi miliampere çevirmek için 1000 ile çarp, geri dönmek için 1000’e böl.",
        ],
        tablo(
          ["Ne", "Yaklaşık akım"],
          ["Bir LED", "10–20 mA"],
          ["Arduino Uno’nun kendisi", "50 mA kadar"],
          ["Telefonun hızlı şarjı", "2000–3000 mA (2–3 A)"],
          ["Elektrikli su ısıtıcısı (230 V)", "8000–10.000 mA"],
        ),
      ),
      bolum("Akımın yönü", [
        "Devre çizimlerinde akım, pilin artı kutbundan çıkıp eksi kutbuna dönecek biçimde gösterilir. Buna anlaşılmış yön denir.",
        "Elektronların gerçek hareketi ters yöndedir. Hesap yaparken fark etmez; bütün çizimler ve parça işaretleri anlaşılmış yöne göredir.",
      ]),
      bolum("Gerilim hep iki nokta arasındadır", [
        "“Bu noktada 5 volt var” cümlesi eksiktir. Gerilim bir farktır: 5 volt, o nokta ile başka bir nokta (çoğunlukla eksi kutup) arasındadır.",
        "Bu nedenle gerilim ölçerken aletin iki ucu iki ayrı noktaya dokundurulur. Akım ise tek bir yoldan geçer; onu ölçmek için aletin devrenin içine girmesi gerekir.",
      ]),
    ],
    terimler: [
      [
        "gerilim",
        "voltage",
        "İki nokta arasında yükleri hareket ettiren fark. Birimi volttur.",
      ],
      [
        "akım",
        "current",
        "Bir noktadan birim zamanda geçen elektrik yükü. Birimi amperdir.",
      ],
      [
        "direnç",
        "resistance",
        "Bir parçanın akıma gösterdiği zorluk. Birimi ohmdur.",
      ],
      ["miliamper", "milliampere", "Amperin binde biri; mA diye yazılır."],
    ],
    hatalar: [
      [
        "“Pilden 9 volt geçiyor” demek",
        "Gerilim geçmez, iki nokta arasında bulunur; geçen akımdır.",
        "“Pilin uçları arasında 9 volt var, devreden 20 miliamper geçiyor” de.",
      ],
      [
        "Gerilimi yüksek her şeyi daha güçlü sanmak",
        "Yapılan iş hem gerilime hem akıma bağlıdır; 9 V’luk küçük pil bir motoru zor döndürür.",
        "İki değere birlikte bak: volt ile amper.",
      ],
      [
        "mA ile A’yı karıştırmak",
        "0,02 A ile 20 mA aynı değerdir; birimi okumadan yapılan hesap bin kat şaşar.",
        "Hesaptan önce bütün akımları aynı birime çevir.",
      ],
    ],
    gercek: [
      "Şarj cihazı seçerken gerilimin aynı, verebildiği akımın en az cihazın istediği kadar olmasına bakılır.",
      "Bir servis çalışanı bozuk kartta önce besleme noktalarının gerilimini ölçer; gerilim yoksa sorun pil, kablo ya da sigortadadır.",
    ],
    kavram: [
      {
        s: "Şarj cihazının üstünde “5 V” yazıyor. Bu sayı neyi anlatır?",
        d: "İki ucu arasındaki gerilimi",
        y: {
          "Telefona giden akımı":
            "Akımın birimi amperdir; etikette ayrıca yazar.",
          "İçindeki teli zorlayan direnci": "Direncin birimi ohmdur.",
          "Saatte harcadığı parayı": "Harcama güçten ve süreden hesaplanır.",
        },
        n: "V harfi volt demektir; volt gerilimin birimidir ve hep iki nokta arasındaki farkı anlatır.",
        i: "Birimin hangi büyüklüğe ait olduğunu düşün.",
      },
      {
        s: "Pili değiştirmeden devredeki direnci büyüttün. Akıma ne olur?",
        d: "Azalır",
        y: {
          Artar: "Direnç akımı zorlaştırır; büyüyünce daha az akım geçer.",
          Değişmez: "Pil aynı kalsa da yol zorlaştı.",
          "Yönü değişir": "Yönü pilin kutupları belirler, direnç değil.",
        },
        n: "Direnç akımın karşılaştığı zorluktur; itme aynı kalıp zorluk artınca geçen miktar azalır.",
        i: "Boru daralınca su nasıl akar?",
      },
      {
        s: "Telin biri koptu. Su borusu benzetmesi burada neden yanıltır?",
        d: "Kopan telden elektrik akmaz, akım durur",
        y: {
          "Elektrik de su gibi yere dökülür":
            "Hava çok iyi bir yalıtkandır; akım yol bulamayınca durur.",
          "Akım kopan yerde iki katına çıkar": "Yol kesilince akım sıfır olur.",
          "Yalnız gerilim sıfır olur, akım sürer":
            "Tersine: pilin gerilimi kalır, akım biter.",
        },
        n: "Akım için kesintisiz bir yol gerekir. Tel kopunca pilin gerilimi durur ama hiçbir yerden akım geçmez.",
        i: "Kesik boru ile kesik telin sonucunu karşılaştır.",
      },
    ],
    cikti: [
      (r) => {
        const m = int(r, 2, 95) * 10;
        return {
          s: `Kaç miliamperdir? ${YALNIZ}`,
          k: `I = ${say(m / 1000, 3)} A`,
          c: String(m),
          n: `Amperi miliampere çevirmek için 1000 ile çarpılır: ${say(m / 1000, 3)} × 1000 = ${m} mA.`,
          i: "1 A, 1000 mA eder.",
          t: [
            [
              say(m / 1e6, 6),
              "1000’e böldün; amperden miliampere giderken çarpılır.",
            ],
          ],
        };
      },
      (r) => {
        const m = int(r, 2, 19) * 50;
        return {
          s: `Kaç amperdir? Ondalık ayırmak için virgül kullan. ${YALNIZ}`,
          k: `I = ${m} mA`,
          c: say(m / 1000, 3),
          n: `Miliamperi ampere çevirmek için 1000’e bölünür: ${m} / 1000 = ${say(m / 1000, 3)} A.`,
          i: "Sonuç, verilen sayıdan küçük olmalı.",
          t: [
            [
              String(m * 1000),
              "1000 ile çarptın; küçük birimden büyüğe giderken bölünür.",
            ],
          ],
        };
      },
      (r) => {
        const [n, m] = [int(r, 3, 9), int(r, 10, 20)];
        return {
          s: `Her LED’in kendi yolu var. Pilden toplam kaç mA çekilir? ${YALNIZ}`,
          k: `LED sayısı: ${n}\nHer LED: ${m} mA`,
          c: String(n * m),
          n: `Ayrı yollardaki akımlar pilde toplanır: ${n} × ${m} = ${n * m} mA.`,
          i: "Her yol pilden kendi akımını ister.",
        };
      },
    ],
    bosluk: [
      {
        s: "Birimleri yaz (kısaltma).",
        k: "Gerilim: 9 ___\nAkım: 20 m___\nDirenç: 470 ___",
        a: [
          ["V", "volt"],
          ["A", "amper"],
          ["Ω", "ohm", "Ohm"],
        ],
        c: "9 V, 20 mA, 470 Ω",
        n: "Gerilim volt, akım amper, direnç ohm ile ölçülür. Klavyede Ω yoksa ohm yazılır.",
        i: "Etiketlerdeki V, A ve ohm yazılarını düşün.",
        t: [
          [1, ["V", "volt"], "Volt gerilimin birimidir; akım amperle ölçülür."],
        ],
      },
      {
        s: "Cümleleri tamamla: artar ya da azalır.",
        k: "Gerilim büyürse akım ___.\nDirenç büyürse akım ___.",
        a: [["artar"], ["azalır", "azalir"]],
        c: "artar, azalır",
        n: "İtme gücü artınca akım artar; yol zorlaşınca azalır.",
        i: "Ders içindeki devrede iki değeri de oynat.",
        t: [
          [
            0,
            ["azalır", "azalir"],
            "Daha güçlü itme daha az değil, daha çok akım geçirir.",
          ],
          [1, ["artar"], "Direnç akımı zorlaştırır."],
        ],
      },
      (r) => {
        const m = int(r, 1, 9) * 100;
        return {
          s: "Çevirmeyi tamamla.",
          k: `${m} mA / ___ = ${say(m / 1000)} A`,
          a: [["1000", "1.000"]],
          c: `${say(m / 1000)} A`,
          n: "Bir amper bin miliamperdir; büyük birime geçerken bölünür.",
          i: "Mili, binde bir demektir.",
          t: [[0, ["100"], "100 değil: mili binde bir demektir."]],
        };
      },
    ],
    kaynaklar: [
      sparkfun("what-is-electricity", "What is Electricity?"),
      sparkfun(
        "voltage-current-resistance-and-ohms-law",
        "Voltage, Current, Resistance, and Ohm’s Law",
      ),
    ],
  }),
  ders("e00-kapali-devre", {
    neden:
      "Devrelerin çoğu bozuk parça yüzünden değil, eksik ya da yanlış bağlantı yüzünden çalışmaz. Açık, kapalı ve kısa devreyi ayırt edince hatayı dakikalar içinde bulursun.",
    nerede:
      "Lamba anahtarında, el fenerinde, araba kapısının iç lambasında ve atan sigortada.",
    hedefler: [
      "Kapalı ve açık devreyi ayırt etmek",
      "Kısa devrenin neden tehlikeli olduğunu açıklamak",
      "Artı, eksi ve toprak kavramlarını kullanmak",
    ],
    on: ["e00-elektrik-nedir"],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum("Akım bir halka ister", [
        "Akım, pilin artı kutbundan çıkar, parçalardan geçer ve eksi kutbuna döner. Halka tamamsa kapalı devre denir ve akım geçer.",
        "Halka tek bir yerde bile kesilirse açık devre olur: hiçbir yerden akım geçmez. Yalnız kesilen yerde değil, halkanın her yerinde durur.",
      ]),
      bolum(
        "Anahtar halkayı açar ve kapatır",
        "Aşağıdaki anahtara bas. Kapalıyken LED yanar, açıkken söner. Gündelik dildeki “ışığı açmak” elektronikte anahtarı kapatmak, yani yolu tamamlamaktır.",
        { sahne: "ilk-devre" },
      ),
      bolum("Artı, eksi ve toprak", [
        "Pilin iki kutbu vardır: artı (+) ve eksi (−). Hesap yaparken bir noktanın gerilimi sıfır kabul edilir ve ötekiler ona göre söylenir. Bu noktaya toprak denir; kartlarda GND yazar.",
        "Küçük devrelerde toprak çoğunlukla pilin eksi kutbudur. Birden çok kart birlikte çalışacaksa GND’leri birbirine bağlanır; yoksa “5 volt” iki kart için aynı anlama gelmez.",
      ]),
    ],
    ayrinti: [
      bolum(
        "Kısa devre",
        [
          "Artı ile eksi neredeyse dirençsiz bir yolla birleşirse kısa devre olur. Akımı sınırlayan bir şey kalmadığı için çok büyük akım geçer.",
          "Sonuç: kablo ve pil ısınır, sigorta atar, lityum pil alev alabilir. Laboratuvarda bu durumu denemek serbesttir; gerçek pille denenmez.",
        ],
        tablo(
          ["Durum", "Yol", "Akım", "Ne görürsün"],
          ["Açık devre", "Kesik", "0", "Hiçbir şey çalışmaz, zarar yok"],
          [
            "Kapalı devre",
            "Yükten geçer",
            "Hesaplanan kadar",
            "LED yanar, motor döner",
          ],
          [
            "Kısa devre",
            "Yükü atlar",
            "Çok büyük",
            "Isınma, atan sigorta, sönen devre",
          ],
        ),
      ),
      bolum("Çalışmayan devrede nereye bakılır?", [
        "Halkayı parmağınla izle: artıdan başla, her parçanın iki ucundan geç, eksiye dön. Parmağının atladığı yer kopukluktur.",
        "Halka tamamsa sırayla şunlara bak: pil bitmiş mi, LED ters mi, iki uç yanlışlıkla aynı noktaya mı bağlı. Aynı noktaya bağlanan parçayı akım atlar.",
      ]),
      bolum("Şebeke elektriği bu dersin konusu değil", [
        "Prizdeki 230 volt öldürebilir. Bu eğitimdeki bütün devreler pil ve USB gibi küçük gerilimlerle kurulur: en çok 12 volt.",
        "Fişe takılan bir cihazın içini açma. Laboratuvardaki benzetim, düşük gerilimli devreleri güvenle denemek içindir; şebeke işi yetkili elektrikçiye aittir.",
      ]),
    ],
    terimler: [
      [
        "kapalı devre",
        "closed circuit",
        "Akımın kesintisiz dolaşabildiği tam halka.",
      ],
      [
        "açık devre",
        "open circuit",
        "Bir yerinden kesik olduğu için akım geçmeyen devre.",
      ],
      [
        "kısa devre",
        "short circuit",
        "Kaynağın iki ucunun neredeyse dirençsiz birleşmesi; çok büyük akım geçirir.",
      ],
      [
        "toprak",
        "ground",
        "Gerilimlerin ona göre söylendiği sıfır noktası; kartlarda GND yazar.",
      ],
    ],
    hatalar: [
      [
        "LED’in yalnız bir bacağını bağlamak",
        "Halka tamamlanmaz; akım girse bile dönecek yolu yoktur.",
        "Artıdan çıkan yolun eksiye döndüğünü parmağınla izle.",
      ],
      [
        "Denemek için pilin iki ucunu kabloyla birleştirmek",
        "Bu kısa devredir; pil ısınır, sızıntı ya da yangın çıkabilir.",
        "Pili denemek için gerilim ölçeri kullan ya da dirençli bir LED bağla.",
      ],
      [
        "İki kartı yalnız sinyal kablosuyla bağlamak",
        "Ortak toprak yoksa sinyalin dönüş yolu ve sıfır noktası da yoktur.",
        "Sinyalin yanında GND’leri de birbirine bağla.",
      ],
    ],
    gercek: [
      "Araba kapısı açılınca içerideki lamba yanar: kapının kenarındaki küçük anahtar devreyi tamamlar.",
      "Eski yılbaşı ışıklarında bir ampul yanınca bütün dizi sönerdi; tek halkaydı ve bir yerden kesilmesi yetiyordu.",
    ],
    kavram: [
      {
        s: "Devrede pil dolu, LED sağlam, ama hiçbir yerden akım geçmiyor. En olası durum nedir?",
        d: "Halka bir yerde kesik: açık devre",
        y: {
          "Kısa devre var": "Kısa devrede akım yok değil, çok fazladır.",
          "Gerilim çok yüksek": "Yüksek gerilim akımı artırır, sıfırlamaz.",
          "Direnç çok küçük": "Küçük direnç akımı artırır.",
        },
        n: "Akımın hiç geçmemesi yolun kesik olduğunu gösterir: gevşek uç, açık anahtar ya da kopuk tel.",
        i: "Akım için gereken ilk koşulu hatırla.",
      },
      {
        s: "Pilin artısı ile eksisi bir kabloyla doğrudan birleşti. Akım neden çok büyük olur?",
        d: "Yolda akımı sınırlayan direnç kalmadığı için",
        y: {
          "Pilin gerilimi arttığı için":
            "Gerilim artmaz, hatta düşer; artan akımdır.",
          "Kablo elektrik ürettiği için": "Kablo yalnız iletir.",
          "LED’ler akımı çektiği için":
            "Akım LED’lerden geçmez, kısa yolu seçer.",
        },
        n: "Aynı gerilim çok küçük bir dirence uygulanınca akım çok büyür; bu da ısı demektir.",
        i: "Direnç küçülünce akım nasıl değişiyordu?",
      },
      {
        s: "Kartta “GND” yazan uç nedir?",
        d: "Gerilimlerin ona göre ölçüldüğü ortak sıfır noktası",
        y: {
          "Akımın kartı terk ettiği ve yok olduğu yer":
            "Akım yok olmaz; GND’den kaynağın eksi kutbuna döner.",
          "Kartın en yüksek gerilimli ucu": "Tersine, GND 0 volt kabul edilir.",
          "Yalnız fişli cihazlarda kullanılan uç":
            "Pille çalışan devrelerde de GND vardır.",
        },
        n: "GND, ground yani toprak sözcüğünün kısaltmasıdır; ortak sıfır noktasıdır ve akım kaynağa oradan döner.",
        i: "“Bu uçta 5 volt var” cümlesindeki eksik ikinci nokta hangisidir?",
      },
    ],
    cikti: [
      {
        s: "Üç parça tek bir halkada. s1 açık. LED’den kaç mA geçer? Yalnız sayıyı yaz.",
        k: "pil (9 V) – s1 (açık) – direnç (470 Ω) – LED – pil",
        c: "0",
        n: "Açık anahtar halkayı keser; akım yalnız anahtarda değil, bütün halkada sıfırdır.",
        i: "Halka tamam mı?",
      },
      (r) => {
        const [a, b] = [
          pick(r, ["açık", "kapalı"]),
          pick(r, ["açık", "kapalı"]),
        ];
        const yanar = a === "kapalı" && b === "kapalı";
        return {
          s: "İki anahtar aynı halkada. LED yanar mı? “yanar” ya da “yanmaz” yaz.",
          k: `pil – s1 (${a}) – s2 (${b}) – direnç – LED – pil`,
          c: yanar ? "yanar" : "yanmaz",
          n: yanar
            ? "İki anahtar da kapalı olduğundan halka tamamdır."
            : "Aynı halkadaki anahtarlardan biri bile açıksa yol kesiktir.",
          i: "Akım iki anahtardan da geçmek zorunda.",
        };
      },
      (r) => {
        const [v, x] = [pick(r, [5, 9, 12]), int(r, 1, 4)];
        return {
          s: `Toprak 0 V kabul edildi. A noktası ile toprak arasında kaç volt var? ${YALNIZ}`,
          k: `Pilin artı kutbu: ${v} V\nA noktası, artı kutuptan ${x} V aşağıda`,
          c: String(v - x),
          n: `Gerilimler toprağa göre söylenir: ${v} − ${x} = ${v - x} V.`,
          i: "Artı kutbun gerilimini topraktan başlayarak düşün.",
        };
      },
    ],
    bosluk: [
      {
        s: "Durumun adını yaz: açık, kapalı ya da kısa.",
        k: "Yol kesik, akım yok: ___ devre\nAkım yükten geçip dönüyor: ___ devre\nArtı ile eksi doğrudan birleşik: ___ devre",
        a: [
          ["açık", "acik"],
          ["kapalı", "kapali"],
          ["kısa", "kisa"],
        ],
        c: "açık, kapalı, kısa",
        n: "Kesik yol açık, yükten geçen tam yol kapalı, yükü atlayan yol kısa devredir.",
        i: "Akım miktarına bak: sıfır, olağan, çok büyük.",
        t: [
          [
            0,
            ["kapalı", "kapali"],
            "Kapalı devrede yol tamamdır ve akım geçer.",
          ],
          [
            2,
            ["kapalı", "kapali"],
            "Yol tamam ama yük atlanıyor; bunun ayrı bir adı var.",
          ],
        ],
      },
      {
        s: "Kartın üstündeki kısaltmayı yaz.",
        k: "Ortak sıfır noktası: ___",
        a: [["GND", "gnd"]],
        c: "GND",
        n: "GND, İngilizce ground (toprak) sözcüğünün kısaltmasıdır.",
        i: "Üç harf; toprak anlamına gelen İngilizce sözcükten.",
        t: [[0, ["VCC", "5V"], "Bu, beslemenin artı ucudur."]],
      },
      {
        s: "Halkanın sırasını tamamla: akım hangi kutuptan çıkar, hangisine döner?",
        k: "pilin ___ kutbu – anahtar – direnç – LED – pilin ___ kutbu",
        a: [
          ["artı", "arti", "+"],
          ["eksi", "-", "−"],
        ],
        c: "artı, eksi",
        n: "Anlaşılmış yönde akım artı kutuptan çıkar ve eksi kutba döner.",
        i: "Çizimlerdeki okların yönünü düşün.",
        t: [
          [
            0,
            ["eksi", "-", "−"],
            "Bu, elektronların yönüdür; çizimlerde akım artıdan çıkar.",
          ],
        ],
      },
    ],
    kaynaklar: [
      sparkfun("what-is-a-circuit", "What is a Circuit?"),
      sparkfun(
        "voltage-current-resistance-and-ohms-law",
        "Voltage, Current, Resistance, and Ohm’s Law",
      ),
    ],
  }),
);
