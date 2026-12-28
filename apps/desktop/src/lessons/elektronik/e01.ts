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
  ders("e01-ohm-kanunu", {
    neden:
      "Hangi direnci takacağını tahminle değil hesapla bulursun. Tek bir bölme ya da çarpma, yanan LED ile bozulan LED arasındaki farktır.",
    nerede:
      "Direnç seçerken, bir sensörün çektiği akımı bulurken ve “bu bacak bu yükü taşır mı” diye denetlerken.",
    hedefler: [
      "Akımı, gerilimi ve direnci birbirinden hesaplamak",
      "Hesapta birimleri doğru kullanmak",
      "Sonucun yaklaşık doğru olup olmadığını sezmek",
    ],
    on: ["e00-kapali-devre"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum("Üç büyüklüğü bağlayan kural", [
        "Bir dirençten geçen akım, uçlarındaki gerilimle doğru, direncin değeriyle ters orantılıdır. Buna Ohm kanunu denir: gerilim = akım × direnç.",
        "Örnek: 9 voltluk pile 450 ohm bağlarsan akım 9 / 450 = 0,02 amper, yani 20 miliamper olur.",
      ]),
      bolum(
        "Üç yazılış, tek kural",
        "Hangisini arıyorsan onu yalnız bırak. İkisini biliyorsan üçüncüsü bulunur.",
        tablo(
          ["Aranan", "Yazılış", "Örnek"],
          ["Akım", "I = U / R", "6 V / 300 Ω = 0,02 A = 20 mA"],
          ["Direnç", "R = U / I", "5 V / 0,01 A = 500 Ω"],
          ["Gerilim", "U = I × R", "0,03 A × 100 Ω = 3 V"],
        ),
      ),
      bolum(
        "Hesabı devrede doğrula",
        "Pili 6 volta, direnci 1 kΩ’a getir. Önce hesapla, sonra yazan akıma bak: 6 / 1000 = 0,006 A, yani 6 mA. Benzetimdeki pilin yarım ohm iç direnci olduğundan değer çok az farklı çıkabilir; gerçek piller de böyledir.",
        { sahne: "ohm" },
      ),
    ],
    ayrinti: [
      bolum(
        "Birimler hesabın yarısıdır",
        [
          "Kural volt, amper ve ohm ile çalışır. 1 kΩ yazıyorsa 1000 ohm, 20 mA yazıyorsa 0,02 amper koyarsın.",
          "Elektronikte işe yarayan bir kısayol vardır: volt / kiloohm doğrudan miliamper verir. 9 V / 1,5 kΩ = 6 mA.",
        ],
        tablo(
          ["Yazılan", "Anlamı"],
          ["220 Ω", "220 ohm"],
          ["4,7 kΩ (şemada 4k7)", "4700 ohm"],
          ["1 MΩ", "1.000.000 ohm"],
        ),
      ),
      bolum("Sonucu sezgiyle denetle", [
        "Hesap bitince sor: gerilimi iki katına çıkarsam akım iki katına çıkar mı? Direnci iki katına çıkarsam yarıya iner mi? Çıkmıyorsa bölmeyi ters yapmışsındır.",
        "Küçük devrelerde sonuç çoğunlukla 1–500 mA arasındadır. 20 amper bulduysan büyük olasılıkla mA ile A karışmıştır.",
      ]),
      bolum("Her parça Ohm kanununa uymaz", [
        "Direnç uyar: gerilim iki katına çıkınca akım da iki katına çıkar. LED, diyot ve transistör uymaz; belli bir gerilime kadar neredeyse hiç akım geçirmez, sonra birden geçirir.",
        "Bu yüzden LED’in akımını LED’e değil, yanındaki dirence bakarak hesaplarız. Üçüncü modülde bunu göreceksin.",
      ]),
    ],
    terimler: [
      [
        "Ohm kanunu",
        "Ohm's law",
        "Gerilimin, akım ile direncin çarpımına eşit olması: U = I × R.",
      ],
      [
        "doğru orantı",
        "direct proportion",
        "Biri iki katına çıkınca ötekinin de iki katına çıkması.",
      ],
      ["kiloohm", "kilohm", "1000 ohm; kΩ diye yazılır."],
    ],
    hatalar: [
      [
        "Hesaba 20 mA’i 20 diye koymak",
        "Kural amperle çalışır; sonuç bin kat yanlış çıkar.",
        "Önce çevir: 20 mA = 0,02 A.",
      ],
      [
        "Akımı bulmak için direnci gerilime bölmek",
        "Bölme ters olunca büyük direnç büyük akım veriyormuş gibi görünür.",
        "Akım = gerilim / direnç; direnç altta kalır.",
      ],
      [
        "Direnç üzerindeki gerilim yerine pilin gerilimini yazmak",
        "Yolda LED gibi başka parça varsa gerilimin bir bölümü ondadır.",
        "Hesapladığın parçanın kendi uçları arasındaki gerilimi kullan.",
      ],
    ],
    gercek: [
      "Bir teknisyen, 0,1 ohmluk direncin uçlarındaki 25 milivoltu ölçüp devreden 250 mA geçtiğini akımı kesmeden bulur.",
      "Kart tasarlayan mühendis, düğme direncini 10 kΩ seçer; 5 voltta yalnız yarım miliamper harcanır ve pil uzun dayanır.",
    ],
    kavram: [
      {
        s: "Direnç aynı, gerilim iki katına çıktı. Akım ne olur?",
        d: "İki katına çıkar",
        y: {
          "Yarıya iner":
            "Yarıya inmesi için direncin iki katına çıkması gerekirdi.",
          "Aynı kalır": "Akım gerilime bağlıdır.",
          "Dört katına çıkar": "Dört katına çıkan güçtür, akım değil.",
        },
        n: "Akım = gerilim / direnç. Üstteki sayı iki katına çıkınca sonuç da iki katına çıkar.",
        i: "Küçük sayılarla dene: 5 V ve 10 V, 100 Ω.",
      },
      {
        s: "Uçlarında 5 V olan dirençten 10 mA geçmesini istiyorsun. Hangi hesap doğrudur?",
        d: "5 / 0,01",
        y: {
          "5 / 10": "Miliamper ampere çevrilmemiş.",
          "0,01 / 5": "Direnç = gerilim / akım; bölme ters.",
          "5 × 0,01": "Çarpma, gerilimi değil gücü verir.",
        },
        n: "R = U / I ve akım amper olarak yazılır: 5 / 0,01 = 500 ohm.",
        i: "10 mA kaç amperdir?",
      },
      {
        s: "9 V ve 100 Ω için bir arkadaşın 900 A buldu. İlk ne düşünürsün?",
        d: "Bölmek yerine çarpmış; akım 0,09 A olmalı",
        y: {
          "Doğrudur, pil güçlüdür":
            "900 amper kaynak makinesinin bile üstündedir.",
          "Direnci kiloohm yazmalıydı": "Direncin birimi doğru; işlem yanlış.",
          "Gerilimi miliampere çevirmeliydi":
            "Volt miliampere çevrilmez, ayrı büyüklüklerdir.",
        },
        n: "Akım = 9 / 100 = 0,09 A, yani 90 mA. Sonucun büyüklüğünü sezmek işlem hatasını hemen gösterir.",
        i: "Akım bulurken hangi işlem yapılır?",
      },
    ],
    cikti: [
      (r) => {
        const ma = pick(r, [5, 10, 15, 20, 25]);
        const R = pick(r, [100, 200, 400]);
        const u = (ma * R) / 1000;
        return {
          s: `Dirençten kaç mA geçer? ${YALNIZ}`,
          k: `U = ${say(u)} V\nR = ${R} Ω`,
          c: String(ma),
          n: `I = U / R = ${say(u)} / ${R} = ${say(ma / 1000, 3)} A, yani ${ma} mA.`,
          i: "Önce amper bul, sonra 1000 ile çarp.",
          t: [
            [
              say(ma / 1000, 3),
              "Bu amper cinsinden doğru; soru miliamper istiyor.",
            ],
          ],
        };
      },
      (r) => {
        const R = pick(r, [150, 250, 300, 500]);
        const ma = pick(r, [10, 20, 30]);
        const u = (ma * R) / 1000;
        return {
          s: `Bu akım için kaç ohmluk direnç gerekir? ${YALNIZ}`,
          k: `U = ${say(u)} V\nI = ${ma} mA`,
          c: String(R),
          n: `R = U / I = ${say(u)} / ${say(ma / 1000, 3)} = ${R} Ω.`,
          i: "Miliamperi ampere çevirmeyi unutma.",
          t: [[say(u / ma, 3), "Akımı amper yerine miliamper olarak koydun."]],
        };
      },
      (r) => {
        const [k, ma] = [int(r, 1, 4), int(r, 1, 3)];
        return {
          s: `Direncin uçları arasında kaç volt var? ${YALNIZ}`,
          k: `R = ${k} kΩ\nI = ${ma} mA`,
          c: String(k * ma),
          n: `U = I × R = ${say(ma / 1000, 3)} × ${k * 1000} = ${k * ma} V. Kiloohm ile miliamper çarpımı doğrudan volt verir.`,
          i: "Kilo ile mili birbirini götürür.",
        };
      },
    ],
    bosluk: [
      {
        s: "Ohm kanununun üç yazılışını tamamla (*, / kullan).",
        k: "U = I ___ R\nI = U ___ R\nR = U ___ I",
        a: [
          ["*", "×", "x"],
          ["/", "÷"],
          ["/", "÷"],
        ],
        c: "U = I × R",
        n: "Gerilim çarpımdır; akım ve direnç bölmeyle bulunur.",
        i: "Direnç büyüyünce akım küçülmeli.",
        t: [
          [
            1,
            ["*", "×", "x"],
            "Böyle olsaydı büyük direnç büyük akım geçirirdi.",
          ],
        ],
      },
      (r) => {
        const v = pick(r, [3, 6, 9, 12]);
        return {
          s: "Kısayolu kullan: volt / kiloohm = miliamper.",
          k: `${v} V / 3 kΩ = ___ mA`,
          a: [[String(v / 3)]],
          c: `${v / 3} mA`,
          n: `${v} / 3000 = ${say(v / 3000, 4)} A = ${v / 3} mA. Kilo alta, mili sonuca gider.`,
          i: "Sıfırları atıp doğrudan böl.",
        };
      },
      (r) => {
        const k = pick(r, [1.5, 2.2, 3.3, 4.7, 6.8]);
        return {
          s: "Ohma çevir.",
          k: `${say(k)} kΩ = ___ Ω`,
          a: [
            [
              String(k * 1000),
              say(k * 1000),
              String(k * 1000).replace(/(\d)(\d{3})$/, "$1.$2"),
            ],
          ],
          c: `${k * 1000} Ω`,
          n: `Kilo bin demektir: ${say(k)} × 1000 = ${k * 1000}.`,
          i: "Virgülü üç basamak sağa kaydır.",
          t: [[0, [String(k * 100)], "100 ile çarptın; kilo bin demektir."]],
        };
      },
    ],
    kaynaklar: [
      sparkfun(
        "voltage-current-resistance-and-ohms-law",
        "Voltage, Current, Resistance, and Ohm’s Law",
      ),
      sparkfun("resistors", "Resistors"),
    ],
  }),
  ders("e01-guc", {
    neden:
      "Hesapladığın direnç akımı doğru sınırlasa bile harcadığı enerjiyi ısı olarak atamıyorsa yanar. Güç, parçanın dayanıp dayanmayacağını söyler.",
    nerede:
      "Direnç ve adaptör seçiminde, pilin kaç saat dayanacağını kestirirken ve elektrik faturasında.",
    hedefler: [
      "Gücü gerilim ve akımdan hesaplamak",
      "Direncin güç sınırını denetlemek",
      "Pil ömrünü yaklaşık hesaplamak",
    ],
    on: ["e01-ohm-kanunu"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum("Güç: saniyede harcanan enerji", [
        "Bir parçanın ne kadar hızlı enerji harcadığına güç denir. Birimi watt’tır (W). Hesabı kısadır: güç = gerilim × akım.",
        "5 volt altında 20 mA geçiren parça 5 × 0,02 = 0,1 watt harcar. Dirençte bu enerjinin tamamı ısıya dönüşür.",
      ]),
      bolum(
        "Dirençlerin sınırı",
        [
          "Maketlerde kullanılan küçük dirençler genellikle 0,25 W için yapılır. Hesapladığın güç buna yaklaşıyorsa direnç elini yakacak kadar ısınır; aşarsa bozulur.",
          "İyi alışkanlık: hesaplanan gücün en az iki katına dayanan direnç seç.",
        ],
        { sahne: "ohm" },
      ),
      bolum("Laboratuvarda dene", [
        "Yukarıdaki devrede pili 12 volta, direnci 100 ohma getir. Akım yaklaşık 120 mA, güç 12 × 0,12 = 1,44 watt olur. Benzetim direncin fazla ısındığını söyler.",
        "Direnci 1 kΩ yapınca güç 0,14 watta düşer ve uyarı kaybolur.",
      ]),
    ],
    ayrinti: [
      bolum(
        "Üç yazılış",
        "Ohm kanununu yerine koyunca güç, bildiğin iki değerden doğrudan bulunur.",
        tablo(
          ["Bildiklerin", "Güç", "Örnek"],
          ["U ve I", "P = U × I", "9 V × 0,02 A = 0,18 W"],
          ["I ve R", "P = I × I × R", "0,1 × 0,1 × 50 = 0,5 W"],
          ["U ve R", "P = U × U / R", "5 × 5 / 100 = 0,25 W"],
        ),
      ),
      bolum("Pil ne kadar dayanır?", [
        "Pilin üstündeki mAh, akım ile sürenin çarpımıdır: kaç miliamperi kaç saat verebileceğini anlatır. 2000 mAh pil, 100 mA çeken devreyi yaklaşık 2000 / 100 = 20 saat çalıştırır.",
        "Bu en iyi durumdur. Soğukta, eski pilde ve büyük akımda süre kısalır; hesabı üst sınır say.",
      ]),
      bolum("Adaptör seçimi", [
        "Gerilim aynı olmalıdır: 5 volt isteyen girişe 12 voltluk adaptör takılmaz. (Uno’nun yuvarlak güç girişi bir istisnadır; kendi düzenleyicisi olduğu için 7–12 volt ister. Aynı kartın 5V bacağına 12 volt verilirse kart bozulur.) Akım ise en az cihazın istediği kadar olmalıdır.",
        "Adaptörde “2 A” yazması cihaza zorla 2 amper vereceği anlamına gelmez. Akımı cihaz çeker; yazan sayı adaptörün en çok verebileceğidir.",
      ]),
    ],
    terimler: [
      [
        "güç",
        "power",
        "Birim zamanda harcanan enerji; gerilim ile akımın çarpımı.",
      ],
      ["watt", "watt", "Gücün birimi: 1 volt altında geçen 1 amper."],
      [
        "miliamper saat",
        "milliampere-hour",
        "Pilin sığası: bir saat boyunca verebileceği miliamper; mAh yazılır.",
      ],
    ],
    hatalar: [
      [
        "Yalnız ohm değerine bakıp direnç almak",
        "Aynı 100 ohm, 0,25 W ve 5 W olarak satılır; küçüğü büyük akımda yanar.",
        "Gücü hesapla ve en az iki katına dayananı seç.",
      ],
      [
        "2 A yazan adaptörün 0,5 A isteyen cihazı bozacağını sanmak",
        "Akımı cihaz belirler; adaptörün sayısı üst sınırdır.",
        "Gerilimi eşit, akımı yeterli olan adaptörü seç.",
      ],
      [
        "Pil süresini etiketteki mAh’e bakıp kesin saymak",
        "Sıcaklık, pilin yaşı ve akımın büyüklüğü süreyi kısaltır.",
        "Hesabı üst sınır say ve pay bırak.",
      ],
    ],
    gercek: [
      "LED şerit satıcısı metre başına wattı yazar; 5 metre × 14 W = 70 W için 70 değil 100 wattlık adaptör önerir.",
      "Doğa kamerası kuran ekip, uyku akımını 2 mA’den 0,1 mA’e indirip aynı pille haftalar yerine aylar kazanır.",
    ],
    kavram: [
      {
        s: "Kartın 5 V ve en az 1 A istiyor. Hangi adaptör uygundur?",
        d: "5 V, 2 A",
        y: {
          "12 V, 1 A": "Gerilim yüksek; kart bozulur.",
          "5 V, 0,5 A": "Yeterli akımı veremez; kart kapanıp açılır.",
          "9 V, 2 A": "Akım yeterli ama gerilim uymuyor.",
        },
        n: "Gerilim eşit, akım en az istenen kadar olmalı. Fazla akım kapasitesi zarar vermez.",
        i: "Hangisi eşit, hangisi en az o kadar olmalı?",
      },
      {
        s: "Direnç dokunulmayacak kadar ısınıyor. İlk hangi hesabı yaparsın?",
        d: "Üzerindeki gerilim × geçen akım",
        y: {
          "Gerilim / direnç":
            "Bu akımı verir; ısıyı görmek için bir adım daha gerekir.",
          "Pilin mAh değeri / akım": "Bu, pilin süresini verir.",
          "Direnç / akım": "Anlamlı bir büyüklük vermez.",
        },
        n: "Isı, harcanan güçtür: gerilim × akım. Sonuç direncin watt değeriyle karşılaştırılır.",
        i: "Isı hangi büyüklüğün sonucudur?",
      },
      {
        s: "Dirençteki akım iki katına çıktı. Isıya dönüşen güç ne olur?",
        d: "Dört katına çıkar",
        y: {
          "İki katına çıkar":
            "Akım iki katına çıkınca gerilim de iki katına çıkar; ikisi çarpılır.",
          Değişmez: "Güç akımın karesine bağlıdır.",
          "Yarıya iner": "Daha çok akım daha çok ısı demektir.",
        },
        n: "P = I × I × R olduğundan akım 2 katına çıkınca güç 2 × 2 = 4 katına çıkar.",
        i: "Akım formülde kaç kez geçiyor?",
      },
    ],
    cikti: [
      (r) => {
        const u = pick(r, [5, 9, 12]);
        const ma = pick(r, [10, 20, 50, 100]);
        return {
          s: `Kaç miliwatt harcanır? (volt × miliamper = miliwatt) ${YALNIZ}`,
          k: `U = ${u} V\nI = ${ma} mA`,
          c: String(u * ma),
          n: `${u} × ${ma} = ${u * ma} mW, yani ${say((u * ma) / 1000, 3)} W.`,
          i: "Güç, iki değerin çarpımıdır.",
        };
      },
      (r) => {
        const [k, ma] = [int(r, 2, 6), pick(r, [50, 100, 200])];
        const s = pick(r, [5, 10, 20]);
        return {
          s: `Pil en çok kaç saat dayanır? ${YALNIZ}`,
          k: `Pil: ${ma * s * k} mAh\nDevrenin akımı: ${ma * k} mA`,
          c: String(s),
          n: `Süre = sığa / akım = ${ma * s * k} / ${ma * k} = ${s} saat. Gerçekte biraz daha kısa sürer.`,
          i: "mAh içindeki h, saat demektir.",
        };
      },
      {
        s: "Üzerinde 5 V olan 100 Ω’luk direnç kaç watt harcar? Virgülle yaz.",
        k: "U = 5 V\nR = 100 Ω",
        c: "0,25",
        n: "P = U × U / R = 25 / 100 = 0,25 W. Bu, küçük dirençlerin tam sınırıdır; daha büyüğü seçilir.",
        i: "Önce akımı bul, sonra gerilimle çarp.",
        t: [
          ["0,05", "Bu akımdır (A); gücü bulmak için 5 ile bir kez daha çarp."],
        ],
      },
    ],
    bosluk: [
      {
        s: "Güç formülünü tamamla.",
        k: "P = U ___ I",
        a: [["*", "×", "x"]],
        c: "P = U × I",
        n: "Güç, gerilim ile akımın çarpımıdır.",
        i: "İki değer de büyüdükçe güç büyür.",
        t: [[0, ["/", "÷"], "Bölme direnci verir: U / I = R."]],
      },
      (r) => {
        const v = pick(r, [5, 9, 12]);
        return {
          s: "Adaptörün gerilimini ve gücünü yaz.",
          k: `Cihaz ${v} V, 2 A istiyor.\nAdaptör gerilimi: ___ V\nEn az güç: ___ W`,
          a: [[String(v)], [String(v * 2)]],
          c: `${v} V, ${v * 2} W`,
          n: `Gerilim aynı seçilir; güç ${v} × 2 = ${v * 2} W ve üstü olmalıdır.`,
          i: "Gerilim eşit, güç çarpım.",
        };
      },
      {
        s: "Birimleri yaz.",
        k: "Güç: 0,5 ___\nPil sığası: 2000 mA___",
        a: [
          ["W", "watt"],
          ["h", "H"],
        ],
        c: "0,5 W, 2000 mAh",
        n: "Güç watt ile, pil sığası miliamper saat (mAh) ile yazılır.",
        i: "İkincisi İngilizce saat sözcüğünün ilk harfi.",
      },
    ],
    kaynaklar: [
      sparkfun("electric-power", "Electric Power"),
      sparkfun("resistors", "Resistors: Power Rating"),
    ],
  }),
);
