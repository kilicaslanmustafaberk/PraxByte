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
  ders("e03-led-ve-direnc", {
    neden:
      "Elektronikte ilk yakılan parça da ilk bozulan parça da çoğunlukla LED’dir. Yanına doğru direnci koymayı öğrenince ikisi arasındaki farkı sen belirlersin.",
    nerede:
      "Cihazların gösterge ışıklarında, trafik lambasında, telefon flaşında ve her Arduino denemesinde.",
    hedefler: [
      "LED’in artı ve eksi bacağını ayırt etmek",
      "LED için gereken direnci hesaplamak",
      "LED neden yanmıyor sorusunu sırayla araştırmak",
    ],
    on: ["e01-guc", "e02-seri-baglanti"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum("Tek yöne ileten ışık", [
        "LED, içinden akım geçince ışık veren parçadır. Akımı yalnız bir yönde geçirir: uzun bacak (anot) artı tarafa, kısa bacak (katot) eksi tarafa bağlanır. Ters takarsan yanmaz.",
        "Bir LED belli bir gerilime ulaşmadan neredeyse hiç akım geçirmez. Kırmızı için bu değer yaklaşık 2 volttur. Buna ileri gerilim denir.",
      ]),
      bolum(
        "Dirençsiz LED neden bozulur?",
        [
          "LED, ileri gerilimini aşınca akımı kendisi sınırlamaz; akım birden yükselir. Aşağıdaki devrede direnç yoktur. Çalıştır ve uyarıyı oku.",
          "Gerçek hayatta olan şey aynıdır: LED kısa bir an parlar, ısınır ve bir daha yanmaz.",
        ],
        { sahne: "direncsiz-led" },
      ),
      bolum("Direncin hesabı", [
        "Pil 5 volt, kırmızı LED 2 volt kullanır. Kalan 3 volt direncin üzerindedir. 15 mA istiyorsan direnç = 3 / 0,015 = 200 ohm olur.",
        "Kural: direnç = (kaynak gerilimi − LED’in gerilimi) / istenen akım. Çıkan değer satılmıyorsa bir büyüğünü seç; ışık biraz azalır, LED korunur.",
      ]),
    ],
    ayrinti: [
      bolum(
        "Renge göre ileri gerilim",
        "Değerler yaklaşıktır; kesin değer LED’in veri sayfasında yazar. Laboratuvar da bunlara yakın değerler kullanır.",
        tablo(
          ["Renk", "İleri gerilim", "5 V’ta 15 mA için direnç"],
          ["Kırmızı", "yaklaşık 2 V", "200 Ω, pratikte 220 Ω"],
          ["Yeşil, sarı", "yaklaşık 2,1 V", "193 Ω, pratikte 220 Ω"],
          ["Mavi, beyaz", "yaklaşık 3 V", "133 Ω, pratikte 150 Ω"],
        ),
      ),
      bolum("LED yanmıyorsa", [
        "Sırayla bak: LED ters mi, halka tamam mı, direnç çok mu büyük, kaynak gerilimi LED’in ileri geriliminden yüksek mi?",
        "Mavi LED’i iki kalem pile (3 volt) bağlayınca sönük yanmasının nedeni sonuncusudur: geriye dirençten akım geçirecek gerilim kalmaz.",
      ]),
      bolum("Direncin üzerindeki renkler", [
        "Küçük dirençlerde değer renkli bantlarla yazılır. Dört bantlıda ilk iki bant rakam, üçüncü bant sıfır sayısıdır: kırmızı (2), kırmızı (2), kahverengi (bir sıfır) = 220 ohm.",
        "Dördüncü bant payı gösterir; altın rengi yüzde 5 demektir. Emin olamadığında dirençleri ölçü aletiyle ayır.",
      ]),
    ],
    terimler: [
      [
        "LED",
        "light-emitting diode",
        "Tek yönde akım geçiren ve bu sırada ışık veren parça.",
      ],
      [
        "ileri gerilim",
        "forward voltage",
        "LED ya da diyodun iletmeye başladığı yaklaşık gerilim.",
      ],
      ["anot", "anode", "LED’in artı tarafa bağlanan, çoğunlukla uzun bacağı."],
      [
        "katot",
        "cathode",
        "LED’in eksi tarafa bağlanan, çoğunlukla kısa bacağı.",
      ],
      [
        "akım sınırlama direnci",
        "current-limiting resistor",
        "LED’e seri bağlanıp akımın aşırı büyümesini önleyen direnç.",
      ],
    ],
    hatalar: [
      [
        "LED’i pile dirençsiz bağlamak",
        "LED akımı kendisi sınırlamaz; küçük bir gerilim fazlası bile akımı katlar.",
        "Her LED’e seri bir direnç koy; 5 voltta 220 Ω iyi bir başlangıçtır.",
      ],
      [
        "Hesapta LED’in gerilimini çıkarmamak",
        "5 / 0,015 yazarsan 333 ohm bulursun; LED gereksiz yere sönük yanar.",
        "Önce LED’in gerilimini kaynaktan çıkar, kalanı akıma böl.",
      ],
      [
        "Yanmayan LED’i hemen çöpe atmak",
        "Ters takılmış sağlam LED de yanmaz ve düşük gerilimde zarar görmez.",
        "Önce bacaklarını çevirip dene.",
      ],
    ],
    gercek: [
      "Araba tamircisi 12 voltluk gösterge ışığını LED’e çevirirken yaklaşık 680 ohmluk direnç ekler; yoksa ampul gibi görünen LED ilk çalıştırmada yanar.",
      "Aydınlatma üreticileri LED’leri dirençle değil, akımı sabit tutan sürücüyle besler; büyük güçte direnç çok ısı harcar.",
    ],
    kavram: [
      {
        s: "Dirençle bağlı LED yanmıyor, pil dolu ve halka tamam. İlk neyi denersin?",
        d: "LED’in bacaklarını ters çevirmeyi",
        y: {
          "Direnci çıkarmayı": "Direnci çıkarınca LED sağlamsa bozulur.",
          "Daha yüksek gerilimli pil takmayı":
            "Ters LED’e fazla gerilim zarar verebilir.",
          "Direncin yönünü değiştirmeyi": "Direncin yönü yoktur.",
        },
        n: "LED akımı tek yönde geçirir; ters takılmak en sık ve en zararsız nedendir.",
        i: "Devredeki hangi parçanın yönü vardır?",
      },
      {
        s: "Hesap 187 ohm verdi. Elinde 150 ve 220 ohm var. Hangisini takarsın?",
        d: "220 ohm; akım istenenin biraz altında kalır",
        y: {
          "150 ohm; LED daha parlak olur":
            "Akım hesaplananı aşar ve LED’in ömrü kısalır.",
          "Fark etmez, ikisi de aynı": "Akım farklı olur.",
          "Hiçbirini; tam 187 ohm bulunmalı":
            "Dirençler belli değerlerde üretilir; yakın büyük değer yeterlidir.",
        },
        n: "Büyük direnç akımı azaltır. LED’i korumak için bir üst değer seçilir.",
        i: "Hangi yönde yanılmak LED’e zarar vermez?",
      },
      {
        s: "Mavi LED (3 V), 3 V’luk pille ve dirençle neredeyse hiç yanmıyor. Neden?",
        d: "Dirence kalan gerilim neredeyse sıfır",
        y: {
          "Mavi LED’ler akım istemez": "Bütün LED’ler akımla ışık verir.",
          "Direncin yönü ters": "Direncin yönü olmaz.",
          "Pil kısa devre yaptı": "Kısa devrede akım yok değil, çok fazladır.",
        },
        n: "Akım = (kaynak − LED) / direnç. Fark sıfıra yaklaşınca akım da sıfıra yaklaşır.",
        i: "Formülün payını hesapla.",
      },
    ],
    cikti: [
      (r) => {
        const [v, f, ma] = pick(r, [
          [5, 2, 10],
          [5, 2, 15],
          [9, 2, 10],
          [9, 2, 20],
          [5, 3, 10],
          [12, 2, 20],
          [12, 3, 15],
        ] as [number, number, number][]);
        const c = ((v - f) * 1000) / ma;
        return {
          s: `Gereken direnç kaç ohm? ${YALNIZ}`,
          k: `Kaynak = ${v} V\nLED = ${f} V\nAkım = ${ma} mA`,
          c: String(c),
          n: `(${v} − ${f}) / ${say(ma / 1000, 3)} = ${c} Ω.`,
          i: "Önce LED’in gerilimini çıkar.",
          t: [[say((v * 1000) / ma), "LED’in kullandığı gerilimi çıkarmadın."]],
        };
      },
      (r) => {
        const [v, R] = pick(r, [
          [5, 300],
          [5, 150],
          [9, 350],
          [9, 700],
          [12, 500],
        ] as [number, number][]);
        return {
          s: `LED’den kaç mA geçer? ${YALNIZ}`,
          k: `Kaynak = ${v} V\nKırmızı LED = 2 V\nDirenç = ${R} Ω`,
          c: say(((v - 2) * 1000) / R),
          n: `Direncin üzerinde ${v - 2} V var: ${v - 2} / ${R} = ${say((v - 2) / R, 3)} A = ${say(((v - 2) * 1000) / R)} mA.`,
          i: "Direncin uçlarında kaç volt kalıyor?",
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: `LED’ler seri. Dirence kaç volt kalır? ${YALNIZ}`,
          k: `Kaynak = 12 V\nSeri kırmızı LED sayısı: ${n} (her biri 2 V)`,
          c: String(12 - 2 * n),
          n: `Seri LED’lerin gerilimleri toplanır: 12 − ${n} × 2 = ${12 - 2 * n} V.`,
          i: "Seri parçalarda gerilimler toplanır.",
        };
      },
    ],
    bosluk: [
      {
        s: "Direnç formülünü tamamla.",
        k: "R = (V_kaynak ___ V_led) ___ I",
        a: [
          ["-", "−"],
          ["/", "÷"],
        ],
        c: "R = (V_kaynak − V_led) / I",
        n: "Dirence kalan gerilim, akıma bölünür.",
        i: "Dirence kalan gerilimi nasıl bulursun?",
        t: [[0, ["+"], "LED gerilim eklemez, kullanır."]],
      },
      {
        s: "Uzun mu, kısa mı?",
        k: "Artıya giden bacak: ___\nEksiye giden bacak: ___",
        a: [["uzun"], ["kısa", "kisa"]],
        c: "uzun, kısa",
        n: "Uzun bacak anottur (artı), kısa bacak katottur (eksi). Gövdenin düz kenarı da katodu gösterir.",
        i: "Artı işareti eksi işaretinden daha çok çizgi ister.",
        t: [[0, ["kısa", "kisa"], "Kısa bacak katottur; eksi tarafa gider."]],
      },
      (r) => {
        const [c, ad] = pick(r, [
          ["220", "kırmızı-kırmızı"],
          ["470", "sarı-mor"],
          ["330", "turuncu-turuncu"],
        ] as [string, string][]);
        return {
          s: "Bantları oku: ilk ikisi rakam, üçüncüsü sıfır sayısı.",
          k: `${ad}-kahverengi (1 sıfır), rakamlar ${c[0]} ve ${c[1]}: ___ Ω`,
          a: [[c]],
          c: `${c} Ω`,
          n: `Rakamlar ${c.slice(0, 2)}, ardından bir sıfır: ${c}.`,
          i: "İki rakamı yan yana yaz, sonra sıfırı ekle.",
        };
      },
    ],
    kaynaklar: [
      sparkfun("light-emitting-diodes-leds", "Light-Emitting Diodes (LEDs)"),
      sparkfun("resistors", "Resistors: Decoding Markings"),
    ],
  }),
  ders("e03-kondansator-ve-diyot", {
    neden:
      "Bu iki parça zaman ve yön kazandırır: kondansatör enerjiyi kısa süre saklar, diyot akımın geri dönmesini engeller. Kararlı çalışan devrelerin çoğunda ikisi de vardır.",
    nerede:
      "Adaptörlerin içinde, motorların uçlarında, kartların besleme girişinde ve kapandıktan sonra yavaşça sönen ışıklarda.",
    hedefler: [
      "Kondansatörün dolup boşalmasını açıklamak",
      "Zaman sabitini hesaplamak",
      "Diyodun koruma görevini anlatmak",
    ],
    on: ["e03-led-ve-direnc"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "Kondansatör: küçük bir enerji deposu",
        [
          "Kondansatör iki ucu arasında yük biriktirir. Boşken akımı kolayca alır, doldukça akım azalır ve sonunda durur.",
          "Pil çekilince biriktirdiğini geri verir. Aşağıda butona bas, bekle ve bırak: LED hemen değil, yavaşça söner.",
        ],
        { sahne: "kondansator" },
      ),
      bolum("Ne kadar sürede dolar?", [
        "Süreyi direnç ile sığanın çarpımı belirler: zaman sabiti = R × C. 1 kΩ ile 1000 µF: 1000 × 0,001 = 1 saniye.",
        "Bir zaman sabitinde kondansatör yüzde 63’e, beş zaman sabitinde neredeyse tamamına dolar.",
      ]),
      bolum(
        "Diyot: tek yönlü yol",
        "Diyot akımı oktaki yönde geçirir, tersinde durdurur. Geçirirken yaklaşık 0,7 volt kullanır. Aşağıda iki koldan yalnız birindeki LED yanar; diyodun yönüne bak.",
        { sahne: "diyot" },
      ),
    ],
    ayrinti: [
      bolum(
        "Sığa birimleri",
        "Sığanın birimi farad’tır (F). 1 farad çok büyük olduğundan küçük birimler kullanılır.",
        tablo(
          ["Birim", "Farad olarak", "Tipik kullanım"],
          ["1 µF (mikrofarad)", "0,000001 F", "Besleme düzleme, gecikme"],
          ["1 nF (nanofarad)", "0,000000001 F", "Parazit süzme"],
          ["1 pF (pikofarad)", "0,000000000001 F", "Saat ve radyo devreleri"],
        ),
      ),
      bolum("Kutuplu kondansatör ters takılmaz", [
        "Silindir biçimli büyük (elektrolitik) kondansatörlerin artı ve eksi ucu vardır; gövdedeki açık renkli şerit eksiyi gösterir. Ters takılırsa ısınır ve patlayabilir.",
        "Kapandıktan sonra bile dolu kalabilir. Fişli cihazların içindeki büyük kondansatörler bu yüzden tehlikelidir; açılmaz.",
      ]),
      bolum("Motorun geri tepmesi", [
        "Motor ve röle içinde bobin vardır. Akımı birden kesince bobin kısa bir an yüksek gerilim üretir ve sürücü parçayı bozar.",
        "Bobinin uçlarına ters yönde bağlanan diyot bu akıma güvenli bir yol açar. Bu nedenle koruma diyodu denir.",
      ]),
    ],
    terimler: [
      ["kondansatör", "capacitor", "Yük biriktirip geri verebilen parça."],
      [
        "sığa",
        "capacitance",
        "Kondansatörün birim gerilimde biriktirebildiği yük; birimi faraddır.",
      ],
      [
        "zaman sabiti",
        "time constant",
        "Direnç ile sığanın çarpımı; dolma ve boşalma hızını belirler.",
      ],
      ["diyot", "diode", "Akımı yalnız bir yönde geçiren parça."],
      [
        "koruma diyodu",
        "flyback diode",
        "Bobine ters bağlı diyot. Akım kesilince bobindeki akıma yol verir ve gerilimin yükselmesini önler.",
      ],
    ],
    hatalar: [
      [
        "Elektrolitik kondansatörü ters takmak",
        "İçindeki yalıtkan katman bozulur, parça ısınır ve patlayabilir.",
        "Şeritli bacağı eksiye bağla, gerilim sınırına da bak.",
      ],
      [
        "Kondansatörü pil sanmak",
        "Biriktirdiği enerji çok daha azdır; çoğu devrede saniyeler içinde boşalır.",
        "Kısa kesintiler ve düzleme için kullan, uzun süre besleme için pil seç.",
      ],
      [
        "Rölenin uçlarına diyot koymamak",
        "Bobin kapanırken oluşan gerilim, röleyi süren transistörü ya da kart bacağını bozar.",
        "Diyodu bobine paralel, çizgili ucu artıya bakacak biçimde bağla.",
      ],
    ],
    gercek: [
      "Bilgisayarın güç kaynağındaki kondansatörler, şebekedeki kısa bir dalgalanmada bilgisayarın kapanmasını önler.",
      "Güneş paneliyle pil arasındaki diyot, gece pilin panel üzerinden boşalmasını engeller.",
    ],
    kavram: [
      {
        s: "Kondansatör tamamen doldu. Seri bağlı dirençten geçen akım ne olur?",
        d: "Sıfıra yaklaşır",
        y: {
          "En yüksek değerine ulaşır": "Akım en çok, kondansatör boşken geçer.",
          "Yön değiştirir": "Yön değişmesi için boşalma yolu açılmalı.",
          "Sabit kalır":
            "Doldukça aradaki gerilim farkı azaldığından akım da azalır.",
        },
        n: "Kondansatörün gerilimi pilinkine eşitlenince dirence gerilim kalmaz ve akım durur.",
        i: "Dolu kondansatör ile pil arasında kaç volt fark var?",
      },
      {
        s: "Direnci iki katına çıkardın. Dolma süresi ne olur?",
        d: "İki katına çıkar",
        y: {
          "Yarıya iner": "Büyük direnç akımı azaltır; dolma uzar.",
          Değişmez: "Süre R × C’ye bağlıdır.",
          "Dört katına çıkar":
            "Süre dirençle doğru orantılıdır, karesiyle değil.",
        },
        n: "Zaman sabiti = R × C. R iki katına çıkınca süre de iki katına çıkar.",
        i: "Daha az akımla aynı depoyu doldurmayı düşün.",
      },
      {
        s: "Motorun uçlarına ters bağlanan diyot ne işe yarar?",
        d: "Motor kapanırken süren akıma yol verir, ani gerilim yükselmesini önler",
        y: {
          "Motoru hızlandırır": "Çalışırken diyottan akım geçmez.",
          "Motorun akımını ölçer": "Diyot ölçüm yapmaz.",
          "Pili doldurur": "Buradaki görevi yalnız korumadır.",
        },
        n: "Bobinin akımı birden kesilince ters yönde gerilim oluşur; diyot bu akımı bobinin içinde döndürür.",
        i: "Akım kesildiği anda ne oluyor?",
      },
    ],
    cikti: [
      (r) => {
        const [k, c] = [pick(r, [1, 2, 5, 10]), pick(r, [100, 200, 500, 1000])];
        return {
          s: `Zaman sabiti kaç milisaniye? (kΩ × µF = ms) ${YALNIZ}`,
          k: `R = ${k} kΩ\nC = ${c} µF`,
          c: String(k * c),
          n: `Kilo ile mikronun çarpımı milidir: ${k} × ${c} = ${k * c} ms.`,
          i: "Direnç ile sığayı çarp.",
        };
      },
      (r) => {
        const t = int(r, 1, 6);
        return {
          s: `Neredeyse tamamen dolması kaç saniye sürer? (5 zaman sabiti) ${YALNIZ}`,
          k: `Zaman sabiti = ${t} s`,
          c: String(5 * t),
          n: `Beş zaman sabitinde yüzde 99’un üstüne çıkar: 5 × ${t} = ${5 * t} s.`,
          i: "Bir zaman sabitinde yalnız yüzde 63 dolar.",
        };
      },
      {
        s: "Diyot 0,7 V kullanıyor. LED ile dirence kaç volt kalır? Virgülle yaz.",
        k: "pil (5 V) – diyot – direnç – LED – pil",
        c: "4,3",
        n: "Seri parçaların gerilimleri toplamı pilinkine eşittir: 5 − 0,7 = 4,3 V.",
        i: "Pilin geriliminden diyodun payını çıkar.",
      },
    ],
    bosluk: [
      {
        s: "Zaman sabitini tamamla.",
        k: "zaman sabiti = R ___ C",
        a: [["*", "×", "x"]],
        c: "zaman sabiti = R × C",
        n: "Büyük direnç akımı azaltır, büyük sığa daha çok yük ister; ikisi de süreyi uzatır.",
        i: "İkisi de büyüyünce süre uzuyor.",
        t: [[0, ["/", "÷"], "Bölseydin büyük sığa süreyi kısaltırdı."]],
      },
      {
        s: "Hangi parça? kondansatör ya da diyot yaz.",
        k: "Yük biriktirir: ___\nAkımı tek yöne geçirir: ___",
        a: [["kondansatör", "kondansator"], ["diyot"]],
        c: "kondansatör, diyot",
        n: "Kondansatör depo, diyot tek yönlü kapıdır.",
        i: "Biri depo, öteki tek yönlü kapı.",
      },
      (r) => {
        const c = pick(r, [10, 47, 100, 470]);
        return {
          s: "Birimi çevir: 1 µF = 1000 nF.",
          k: `${c} µF = ___ nF`,
          a: [[String(c * 1000), `${c}.000`]],
          c: `${c * 1000} nF`,
          n: `Mikrodan nanoya geçerken 1000 ile çarpılır: ${c} × 1000.`,
          i: "Nano, mikronun binde biridir.",
          t: [[0, [say(c / 1000, 3)], "Küçük birime geçerken sayı büyür."]],
        };
      },
    ],
    kaynaklar: [
      sparkfun("capacitors", "Capacitors"),
      sparkfun("diodes", "Diodes"),
    ],
  }),
  ders("e03-transistor", {
    neden:
      "Arduino’nun bir bacağı en çok 20 mA verebilir; motor ise yüzlerce miliamper ister. Transistör, küçük akımla büyük akımı açıp kapatarak bu boşluğu doldurur.",
    nerede:
      "Motor ve röle sürerken, LED şeritlerde, ses yükselticilerde ve işlemcilerin içinde milyarlarca kez.",
    hedefler: [
      "Transistörün üç bacağını tanımak",
      "Transistörü anahtar olarak kullanmak",
      "Baz direncini yaklaşık hesaplamak",
    ],
    on: ["e03-led-ve-direnc"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum("Elektrikle açılan musluk", [
        "Transistör üç bacaklıdır. NPN türünde küçük bir akım bazdan girer; bu sırada kolektörden emitere çok daha büyük bir akım geçebilir.",
        "Parmağınla ince bir vanayı çevirip kalın bir boruyu açmak gibidir: suyu iten sen değilsin, yalnız yolu açarsın.",
      ]),
      bolum(
        "Anahtar olarak",
        "Butona bas. Bazdan yarım miliamper bile geçmeden LED’in kolundan çok daha büyük akım geçer. Butonu bırakınca baz akımı kesilir ve LED söner.",
        { sahne: "transistor" },
      ),
      bolum("Kazanç", [
        "Kolektör akımının baz akımına oranına kazanç denir; küçük transistörlerde 100 dolayındadır. 1 mA baz akımı, 100 mA’e kadar kolektör akımını yönetir.",
        "Anahtar olarak kullanırken transistörü tam açmak istersin; bu yüzden hesaplanan baz akımının birkaç katı verilir.",
      ]),
    ],
    ayrinti: [
      bolum("Baz direnci", [
        "Baz ile emiter arası bir diyot gibi davranır ve yaklaşık 0,7 volt kullanır. Direnç koymazsan bazdan aşırı akım geçer.",
        "Örnek: 5 voltluk bacaktan 2 mA için (5 − 0,7) / 0,002 = 2150 ohm. 2,2 kΩ kullanılır.",
      ]),
      bolum(
        "Üç bölge",
        "Transistörün durumunu baz akımı belirler.",
        tablo(
          ["Durum", "Baz akımı", "Kolektör akımı"],
          ["Kapalı", "Yok", "Yok; açık anahtar gibi"],
          ["Aktif", "Az", "Baz akımının yaklaşık 100 katı; yükselteç"],
          [
            "Doymuş",
            "Yeterince çok",
            "Yükün izin verdiği kadar; kapalı anahtar gibi",
          ],
        ),
      ),
      bolum("Yük nereye bağlanır?", [
        "NPN transistörde yük (LED, motor, röle) artı kutup ile kolektör arasına konur; emiter GND’ye gider.",
        "Yükü emiter tarafına koyarsan emiterin gerilimi yükselir, baz akımı azalır ve transistör tam açılamaz. Büyük akımlar için benzer çalışan MOSFET tercih edilir.",
      ]),
    ],
    terimler: [
      [
        "transistör",
        "transistor",
        "Küçük bir akım ya da gerilimle daha büyük akımı yöneten üç bacaklı parça.",
      ],
      ["baz", "base", "Transistörün yönetim bacağı; küçük akım buradan girer."],
      [
        "kolektör",
        "collector",
        "Yükün bağlandığı, büyük akımın girdiği bacak.",
      ],
      [
        "emiter",
        "emitter",
        "NPN transistörde GND’ye giden, akımın çıktığı bacak.",
      ],
      ["kazanç", "gain", "Kolektör akımının baz akımına oranı."],
    ],
    hatalar: [
      [
        "Motoru doğrudan kart bacağına bağlamak",
        "Motor bacağın verebileceğinden çok akım ister; bacak ya da bütün kart bozulur.",
        "Arada transistör kullan ve motora koruma diyodu ekle.",
      ],
      [
        "Baza direnç koymamak",
        "Baz ile emiter arası diyot gibidir; akımı sınırlayan bir şey kalmaz.",
        "Kart bacağı ile baz arasına 1–2,2 kΩ koy.",
      ],
      [
        "Kart ile motor pilinin GND’sini ayrı bırakmak",
        "Baz akımının dönecek yolu olmaz ve transistör açılmaz.",
        "İki kaynağın eksilerini birleştir.",
      ],
    ],
    gercek: [
      "Seradaki sulama kartı, 12 voltluk vanayı 5 voltluk bacağıyla değil, arasındaki transistörle açar.",
      "Bilgisayar fanının hızı, transistörün saniyede binlerce kez açılıp kapanmasıyla ayarlanır.",
    ],
    kavram: [
      {
        s: "Kart bacağı neden motoru doğrudan süremez?",
        d: "Motorun istediği akım, bacağın sınırından büyüktür",
        y: {
          "Motor yalnız pille çalışır":
            "Kaynak türü değil, akım miktarı önemlidir.",
          "Bacağın gerilimi motordan yüksektir": "Asıl sorun akım sınırıdır.",
          "Motor dijital sinyali anlamaz":
            "Motor sinyal okumaz; yeterli akım isteyen bir yüktür.",
        },
        n: "Uno’da bir bacak için önerilen akım 20 mA’dir. Küçük bir motor bile 100 mA’i aşar.",
        i: "20 mA ile motorun akımını karşılaştır.",
      },
      {
        s: "Baz akımı kesildi. NPN transistör nasıl davranır?",
        d: "Açık anahtar gibi; kolektörden akım geçmez",
        y: {
          "Kapalı anahtar gibi": "Bu, yeterli baz akımı varken olur.",
          "Direnç gibi": "Baz akımı yokken yol neredeyse tamamen kapalıdır.",
          "Pil gibi": "Transistör enerji üretmez.",
        },
        n: "Kolektör akımını baz akımı yönetir; o yoksa büyük akım da yoktur.",
        i: "Musluğun vanası kapandı.",
      },
      {
        s: "Kazancı 100 olan transistörden 200 mA geçirmek istiyorsun. En az kaç mA baz akımı gerekir?",
        d: "2 mA; tam açmak için birkaç katı",
        y: {
          "200 mA": "O zaman transistöre gerek kalmazdı.",
          "20 mA": "200 / 100 = 2 olur, 20 değil.",
          "0,5 mA": "0,5 × 100 yalnız 50 mA eder.",
        },
        n: "Baz akımı = kolektör akımı / kazanç = 2 mA. Kazanç parçadan parçaya değiştiği için pay bırakılır.",
        i: "Kolektör akımını kazanca böl.",
      },
    ],
    cikti: [
      (r) => {
        const [b, k] = [pick(r, [0.5, 1, 2]), pick(r, [50, 100, 200])];
        return {
          s: `Kolektörden en çok kaç mA geçer? ${YALNIZ}`,
          k: `Baz akımı = ${say(b)} mA\nKazanç = ${k}`,
          c: say(b * k),
          n: `Kolektör akımı = baz akımı × kazanç = ${say(b)} × ${k} = ${say(b * k)} mA. Yük daha azına izin veriyorsa o kadar geçer.`,
          i: "Kazanç kaç katına çıkardığını söyler.",
        };
      },
      {
        s: "Baz direnci kaç ohm olmalı? Yalnız sayıyı yaz.",
        k: "Bacak = 5 V\nBaz-emiter = 0,7 V\nBaz akımı = 1 mA",
        c: "4300",
        n: "(5 − 0,7) / 0,001 = 4300 Ω. Pratikte 4,7 kΩ ya da tam açmak için daha küçüğü seçilir.",
        i: "LED direncini hesaplar gibi yap.",
        t: [["5000", "Baz-emiter arasındaki 0,7 voltu çıkarmadın."]],
      },
      (r) => {
        const a = pick(r, [true, false]);
        return {
          s: "Motor döner mi? “döner” ya da “durur” yaz.",
          k: `Bacak: ${a ? "HIGH (5 V)" : "LOW (0 V)"}\nbacak – 1 kΩ – baz; motor – kolektör; emiter – GND`,
          c: a ? "döner" : "durur",
          n: a
            ? "HIGH bazdan akım geçirir, transistör açılır ve motor akım alır."
            : "LOW iken baz akımı yoktur; transistör yolu kapatır.",
          i: "Baz akımı var mı?",
        };
      },
    ],
    bosluk: [
      {
        s: "NPN transistörün bacaklarını yaz.",
        k: "Küçük akımın girdiği: ___\nYüke bağlanan: ___\nGND’ye giden: ___",
        a: [
          ["baz", "base"],
          ["kolektör", "kolektor", "collector"],
          ["emiter", "emitter"],
        ],
        c: "baz, kolektör, emiter",
        n: "Baz yönetir; büyük akım kolektörden girip emiterden çıkar.",
        i: "Baz, kolektör, emiter: hangisi yönetiyor?",
        t: [[1, ["emiter", "emitter"], "Emiter NPN’de GND’ye bağlanır."]],
      },
      {
        s: "Kazancı tamamla.",
        k: "kazanç = kolektör akımı ___ baz akımı",
        a: [["/", "÷"]],
        c: "kazanç = kolektör akımı / baz akımı",
        n: "Kazanç, küçük akımın kaç kat büyüğünü yönettiğini söyler.",
        i: "“Kaç katı” sorusu hangi işlemdir?",
      },
      {
        s: "Motor devresinde eksik iki parçayı yaz.",
        k: "bacak – ___ – baz\nmotorun uçlarında ters: ___",
        a: [["direnç", "direnc"], ["diyot"]],
        c: "direnç, diyot",
        n: "Direnç baz akımını sınırlar; diyot motorun kapanırken ürettiği gerilimi karşılar.",
        i: "Biri akımı sınırlar, öteki geri tepmeyi karşılar.",
      },
    ],
    kaynaklar: [sparkfun("transistors", "Transistors")],
  }),
  ders("e03-sensorler", {
    neden:
      "Buton, düğme, ışık ve sıcaklık sensörü dünyadaki bir olayı gerilime çevirir. Hangisinin kaç ucu olduğunu ve ne verdiğini bilmek, kartın ne okuyacağını önceden bilmektir.",
    nerede:
      "Asansör düğmesinde, ses ayarında, sokak lambasının ışık gözünde ve klimanın termometresinde.",
    hedefler: [
      "Buton ile anahtarı ayırt etmek",
      "Dijital ve analog sensörleri ayırmak",
      "Üç uçlu sensörleri doğru beslemek",
    ],
    on: ["e02-gerilim-bolucu"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum("İki uçlu olanlar", [
        "Buton yalnız basılıyken yolu tamamlar. Anahtar ise bırakınca da konumunu korur. İkisi de iki değer verir: yol açık ya da kapalı.",
        "LDR (ışık sensörü) iki uçlu bir dirençtir: karanlıkta büyük, aydınlıkta küçük. Tek başına gerilim vermez; bir dirençle bölücü kurman gerekir.",
      ]),
      bolum(
        "Üç uçlu olanlar",
        "Potansiyometre ve TMP36 gibi sıcaklık sensörlerinde iki uç besleme, bir uç çıkıştır.",
        tablo(
          ["Parça", "Uçlar", "Çıkışı"],
          [
            "Potansiyometre",
            "GND, orta uç, 5 V",
            "Düğmenin konumuna göre 0–5 V",
          ],
          [
            "TMP36",
            "5 V, çıkış, GND",
            "0 °C’de 0,5 V; her derecede 0,01 V fazlası",
          ],
          ["LDR + 10 kΩ", "Bölücünün ortası", "Işığa göre değişen gerilim"],
        ),
      ),
      bolum(
        "Potansiyometreyi çevir",
        "Orta ucun gerilimi düğmenin konumuyla birlikte artar. Kart bu gerilimi sayıya çevirecek.",
        { sahne: "gerilim-bolucu" },
      ),
    ],
    ayrinti: [
      bolum("Sensörün cümlesini kur", [
        "Yeni bir sensörü bağlamadan önce tek cümle kur: “Şu değişince çıkış gerilimi şuradan şuraya gider.” TMP36 için: sıcaklık 0’dan 50 dereceye çıkınca çıkış 0,5 volttan 1,0 volta gider.",
        "Bu cümle, programda hangi sayıyı bekleyeceğini söyler. Beklemediğin sayı gelirse bağlantıyı ararsın, programı değil.",
      ]),
      bolum("Boşta kalan uç", [
        "Beslemesi bağlanmamış sensör, sıfır değil rastgele değer verebilir. Hiçbir yere bağlı olmayan giriş havadaki elektriği toplar.",
        "Bu yüzden değerlerin durmadan oynadığını görürsen ilk şüphelin gevşek kablodur.",
      ]),
      bolum("Gerçek sensör kusursuz değildir", [
        "TMP36’nın payı birkaç derecedir, LDR’ler birbirinden farklıdır. Laboratuvardaki değerler hesaplanır ve oynamaz; gerçek devrede sayılar biraz titrer.",
        "Bu nedenle programlar tek ölçüme güvenmez: birkaç ölçümün ortalamasını alır ya da eşik çevresinde pay bırakır.",
      ]),
    ],
    terimler: [
      [
        "sensör",
        "sensor",
        "Işık, sıcaklık ya da konum gibi bir niceliği elektriksel değere çeviren parça.",
      ],
      [
        "buton",
        "push button",
        "Yalnız basılı tutulduğunda yolu tamamlayan parça.",
      ],
      [
        "ışığa duyarlı direnç",
        "light-dependent resistor",
        "Direnci ortam ışığı arttıkça azalan parça; LDR diye yazılır.",
      ],
      ["eşik", "threshold", "Kararın değiştiği sınır değer."],
    ],
    hatalar: [
      [
        "LDR’yi doğrudan 5 V ile analog giriş arasına bağlamak",
        "İkinci direnç yoksa bölücü oluşmaz; giriş ışıktan bağımsız olarak 5 volta yakın kalır.",
        "Girişten GND’ye 10 kΩ ekle.",
      ],
      [
        "TMP36’yı ters takmak",
        "Besleme ile toprak yer değiştirir; sensör saniyeler içinde yakacak kadar ısınır.",
        "Düz yüzü sana bakarken soldan sağa 5 V, çıkış, GND olduğunu denetle.",
      ],
      [
        "Butonu anahtar gibi düşünmek",
        "Buton bırakılınca yol açılır; ışığın yanık kalmasını istiyorsan durumu program tutmalıdır.",
        "Konumu korusun istiyorsan anahtar kullan ya da son durumu değişkende sakla.",
      ],
    ],
    gercek: [
      "Sokak lambasının tepesindeki ışık sensörü akşam eşiğin altına inince lambayı yakar; pay bırakılmasa bulut geçerken yanıp sönerdi.",
      "Soğuk hava deposunda sensör kablosu kopunca okuma anlamsız bir sayıya sıçrar; iyi programlar bunu “arıza” diye bildirir.",
    ],
    kavram: [
      {
        s: "LDR’yi karta bağlarken neden ikinci bir direnç gerekir?",
        d: "Direnç değişimini gerilim değişimine çevirmek için",
        y: {
          "LDR’yi yanmaktan korumak için":
            "Asıl görev bölücü kurmaktır; LDR’nin direnci zaten büyüktür.",
          "Işığı artırmak için": "Direnç ışık vermez.",
          "Kartın gerilimini yükseltmek için": "Dirençler gerilimi yükseltmez.",
        },
        n: "Kart direnç değil gerilim okur. İki direnç bir gerilim bölücü oluşturur.",
        i: "Kart hangi büyüklüğü okuyabilir?",
      },
      {
        s: "Giriş hiçbir yere bağlı değil, ama okunan sayı sürekli değişiyor. Neden?",
        d: "Boştaki uç çevredeki elektriksel gürültüyü toplar",
        y: {
          "Kart bozuk olduğu için":
            "Bu, sağlam kartların da olağan davranışıdır.",
          "Program sayıyı uydurduğu için": "Program ölçülen değeri yazar.",
          "Pil bittiği için": "Zayıf pil böyle rastgele oynama yapmaz.",
        },
        n: "Boştaki girişin belirli bir gerilimi yoktur; değer rastgele oynar.",
        i: "Kabloyu gevşek bıraktığını düşün.",
      },
      {
        s: "TMP36’nın çıkışında 0,75 V ölçtün. Sıcaklık kaçtır?",
        d: "25 °C",
        y: {
          "75 °C": "0 derecede çıkış 0 değil 0,5 volttur.",
          "7,5 °C": "Her derece 0,01 volttur.",
          "50 °C": "50 derecede çıkış 1,0 volt olurdu.",
        },
        n: "(0,75 − 0,5) / 0,01 = 25 derece.",
        i: "Önce 0 dereceye karşılık gelen gerilimi çıkar.",
      },
    ],
    cikti: [
      (r) => {
        const d = int(r, 2, 9) * 5;
        return {
          s: `Sıcaklık kaç °C? ${YALNIZ}`,
          k: `TMP36 çıkışı = ${say(0.5 + d / 100)} V\n0 °C = 0,5 V, her derece 0,01 V`,
          c: String(d),
          n: `(${say(0.5 + d / 100)} − 0,5) / 0,01 = ${d} °C.`,
          i: "0,5 voltu çıkar, sonra 100 ile çarp.",
          t: [[String(50 + d), "0 derecedeki 0,5 voltu çıkarmadın."]],
        };
      },
      (r) => {
        const x = pick(r, [10, 30, 40]);
        return {
          s: `LDR üstte, 10 kΩ altta, besleme 5 V. Çıkış kaç volt? ${YALNIZ}`,
          k: `LDR = ${x} kΩ\nalt direnç = 10 kΩ`,
          c: say(50 / (x + 10)),
          n: `5 × 10 / (${x} + 10) = ${say(50 / (x + 10))} V.`,
          i: "Gerilim bölücü kuralı.",
        };
      },
      {
        s: "Butona bastın ve bıraktın. LED şimdi yanık mı? “yanık” ya da “sönük” yaz.",
        k: "pil – buton – direnç – LED – pil",
        c: "sönük",
        n: "Buton yalnız basılıyken yolu tamamlar; bırakınca devre açılır.",
        i: "Buton ile anahtarın farkı.",
        t: [["yanık", "Bu, konumunu koruyan anahtarla olurdu."]],
      },
    ],
    bosluk: [
      {
        s: "buton ya da anahtar yaz.",
        k: "Bırakınca eski hâline döner: ___\nKonumunu korur: ___",
        a: [["buton"], ["anahtar"]],
        c: "buton, anahtar",
        n: "Zil düğmesi butondur; oda ışığı anahtardır.",
        i: "Kapı zili ile oda ışığını düşün.",
      },
      {
        s: "TMP36 formülünü tamamla.",
        k: "derece = (volt - ___) * ___",
        a: [["0.5", "0,5"], ["100"]],
        c: "derece = (volt − 0,5) × 100",
        n: "0 derecede 0,5 V vardır; 0,01’e bölmek 100 ile çarpmaktır.",
        i: "0,01’e bölmek neyle çarpmaktır?",
        t: [[1, ["10"], "Her derece 0,01 volttur; 0,1 değil."]],
      },
      {
        s: "Artar mı, azalır mı?",
        k: "Işık artınca LDR’nin direnci ___.",
        a: [["azalır", "azalir"]],
        c: "azalır",
        n: "Işık, LDR’nin içinde akım taşıyabilen yükleri artırır; direnç düşer.",
        i: "Karanlıkta direnç çok büyüktür.",
        t: [[0, ["artar"], "Tersi: karanlıkta büyük, aydınlıkta küçüktür."]],
      },
    ],
    kaynaklar: [
      sparkfun(
        "voltage-dividers",
        "Voltage Dividers: Reading Resistive Sensors",
      ),
      sparkfun("analog-vs-digital", "Analog vs. Digital"),
    ],
  }),
);
