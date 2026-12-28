import {
  bolum,
  ders,
  dersler,
  dil,
  int,
  ornek,
  pick,
  say,
  sparkfun,
  tablo,
  taslak,
  UNO,
  YALNIZ,
} from "./ortak.ts";

/** Seri monitöre yazan en kısa taslak. */
const yaz = (govde: string, once = "") =>
  `${once ? `${once}\n\n` : ""}void setup() {\n  Serial.begin(9600);\n${govde
    .split("\n")
    .map((s) => (s ? `  ${s}` : s))
    .join("\n")}\n}\n\nvoid loop() {\n}`;

export const LESSONS = dersler(
  ders("e05-karti-taniyalim", {
    neden:
      "Program doğru olsa bile kablo yanlış bacaktaysa hiçbir şey çalışmaz. Kartın üstündeki yazıları okuyabilmek, devre kurmanın yarısıdır.",
    nerede:
      "Her Arduino projesinin bağlantı şemasında ve başka kartların bacak tablolarında.",
    hedefler: [
      "Uno’nun bölümlerini ve bacaklarını tanımak",
      "PWM ve analog bacakları ayırt etmek",
      "Akım ve gerilim sınırlarına uymak",
    ],
    on: ["e04-mikrodenetleyici", "e03-led-ve-direnc"],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum("Arduino nedir?", [
        "Arduino üç şeyin adıdır: üzerinde mikrodenetleyici bulunan bir kart, ona program yazdığın ücretsiz uygulama ve kullanılan hazır komutlar.",
        "Dili C++’tır. C++ eğitiminde öğrendiğin değişken, koşul, döngü ve fonksiyon burada aynen geçerlidir; üstüne bacakları yöneten komutlar eklenir.",
      ]),
      bolum(
        "Kartın bölümleri",
        "En çok kullanılan kart Uno’dur. Yazılar kartın üzerinde, bacakların yanında durur.",
        tablo(
          ["Yer", "Görevi"],
          ["USB girişi", "Program yükler, kartı besler, seri iletişim sağlar"],
          ["0–13 numaralı bacaklar", "Dijital giriş ya da çıkış"],
          [
            "~ işaretli bacaklar (3, 5, 6, 9, 10, 11)",
            "Ayrıca PWM çıkışı verir",
          ],
          ["A0–A5", "Analog giriş; gerekirse dijital de olur"],
          ["5V, 3.3V", "Devreye besleme verir"],
          ["GND (üç tane)", "Ortak sıfır noktası"],
          ["RESET", "Programı baştan başlatır"],
          ["L ışığı", "13 numaralı bacağa bağlı küçük LED"],
        ),
      ),
      bolum(
        "Kart ve devre birlikte",
        "Aşağıdaki LED 13 numaralı bacaktan beslenir, akım dirençten geçip GND’ye döner. Çalıştır ve hem LED’e hem kartın üstündeki L ışığına bak: aynı bacağa bağlıdırlar.",
        { sahne: "led-yak" },
      ),
    ],
    ayrinti: [
      bolum(
        "Uyulması gereken sınırlar",
        "Bu değerler Uno içindir. Başka kartlarda, özellikle 3,3 voltluk olanlarda, farklıdır.",
        tablo(
          ["Sınır", "Değer"],
          ["Bacak başına önerilen akım", "20 mA (40 mA’i hiç aşma)"],
          ["Bütün bacakların toplamı", "200 mA"],
          ["Girişe verilebilecek en yüksek gerilim", "5 V"],
          ["USB’den çekilebilecek akım", "yaklaşık 500 mA"],
        ),
      ),
      bolum("0 ve 1 numaralı bacaklar", [
        "Bu iki bacak (RX ve TX) bilgisayarla konuşmak için de kullanılır. Buraya devre bağlarsan program yükleme ve seri monitör aksayabilir.",
        "Zorunlu değilse 2’den başla. 13 numaralı bacak karttaki L ışığını da yaktığı için kablo bağlamadan ilk denemeyi yapmaya uygundur.",
      ]),
      bolum("Bu uygulamada ne var, ne yok?", [
        "Laboratuvardaki kart bir benzetimdir. Yazdığın program gerçek bir C++ derleyicisinden geçer ve bu bilgisayarda çalışır; bacakların durumu devre benzetimine aktarılır.",
        "Gerçek karta yükleme yapılmaz. Elinde bir Uno varsa aynı programı Arduino uygulamasına yapıştırıp yükleyebilirsin; devreyi kurarken bu dersteki sınırlara uy.",
      ]),
    ],
    terimler: [
      [
        "Arduino",
        "Arduino",
        "Mikrodenetleyicili kart, geliştirme uygulaması ve komut kitaplığından oluşan açık kaynaklı platform.",
      ],
      [
        "bacak",
        "pin",
        "Kartın devreye bağlanan ucu; her birinin numarası vardır.",
      ],
      ["taslak", "sketch", "Arduino programına verilen ad."],
      [
        "giriş çıkış",
        "input/output",
        "Kartın dışarıdan okuduğu ve dışarıya verdiği sinyaller; I/O yazılır.",
      ],
    ],
    hatalar: [
      [
        "LED’i 5V ile GND arasına bağlayıp programla söndürmeye çalışmak",
        "5V ucu her zaman beslidir; program onu kapatamaz.",
        "LED’i numaralı bir bacağa bağla.",
      ],
      [
        "Motoru 13 numaralı bacaktan beslemek",
        "Motor 20 mA’den çok ister; bacak bozulur.",
        "Motoru ayrı kaynaktan besle, bacakla yalnız transistörü ya da sürücüyü yönet.",
      ],
      [
        "Hızlı denemede devreyi 0 ve 1 numaraya kurmak",
        "Bu bacaklar seri iletişimle ortaktır; anlamsız yazılar ve yükleme hataları görürsün.",
        "Dijital işler için 2’den 13’e kadar olan bacakları kullan.",
      ],
    ],
    gercek: [
      "Bir müzede hareket sensörüyle yanan vitrin ışığı, tek Uno ve bir röleyle kurulabilir; sergi değişince yalnız program değişir.",
      "Yeni bir devre kartı üretilmeden önce fikir çoğunlukla Arduino ile denenir; çalışınca aynı çip özel karta geçirilir.",
    ],
    kavram: [
      {
        s: "LED’in parlaklığını PWM ile ayarlayacaksın. Hangi bacak uygundur?",
        d: "9",
        y: {
          "13": "13’te ~ işareti yoktur; yalnız yanar ya da söner.",
          "2": "2 numara PWM vermez.",
          GND: "GND çıkış bacağı değildir.",
        },
        n: "Uno’da PWM bacakları 3, 5, 6, 9, 10 ve 11’dir; kartta ~ ile işaretlidir.",
        i: "Kartın üstündeki ~ işaretini ara.",
      },
      {
        s: "20 mA çeken 12 LED’i ayrı bacaklara bağlayıp hepsini yaktın. Sorun nedir?",
        d: "Toplam 240 mA, kartın 200 mA sınırını aşar",
        y: {
          "Sorun yok; her bacak 20 mA veriyor":
            "Tek tek uygun ama bir de toplam sınır var.",
          "Bacak sayısı yetmez": "12 bacak bulunur.",
          "LED’ler seri olmalıydı": "Asıl sorun toplam akımdır.",
        },
        n: "12 × 20 = 240 mA. Akımı azalt ya da LED’leri transistörle sür.",
        i: "Tek bacak sınırından sonra hangi sınıra bakılır?",
      },
      {
        s: "Kartın üstündeki L ışığı hangi bacağa bağlıdır?",
        d: "13",
        y: {
          "0": "0 numara seri iletişimin alıcısıdır.",
          A0: "A0 analog giriştir.",
          "5V": "O zaman hep yanardı; o iş için ON ışığı vardır.",
        },
        n: "L, 13 numaralı bacağın durumunu gösterir; programda LED_BUILTIN diye de yazılabilir.",
        i: "İlk örnekte hangi bacağı kullandık?",
      },
    ],
    cikti: [
      (r) => {
        const [n, m] = [int(r, 4, 12), pick(r, [5, 10, 15])];
        return {
          s: `Bacaklardan toplam kaç mA çekilir? ${YALNIZ}`,
          k: `${n} ayrı bacakta birer LED, her biri ${m} mA`,
          c: String(n * m),
          n: `${n} × ${m} = ${n * m} mA; ${n * m <= 200 ? "200 mA sınırının içinde" : "200 mA sınırını aşar"}.`,
          i: "Bütün bacakların akımı toplanır.",
        };
      },
      (r) => {
        const b = pick(r, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
        const v = [3, 5, 6, 9, 10, 11].includes(b);
        return {
          s: "Bu bacak PWM verebilir mi? “evet” ya da “hayır” yaz.",
          k: `Uno, bacak ${b}`,
          c: v ? "evet" : "hayır",
          n: "Uno’nun PWM bacakları 3, 5, 6, 9, 10 ve 11’dir.",
          i: "~ işareti altı bacakta vardır.",
        };
      },
      {
        k: yaz("Serial.println(LED_BUILTIN);\nSerial.println(A0);"),
        c: "13\n14",
        n: "LED_BUILTIN 13’tür. A0 da bir sayıdır: Uno’da analog bacaklar 14’ten başlayarak numaralanır.",
        i: "Bacak adları aslında sayıdır.",
        t: [["13\n0", "A0, 0 numaralı bacak değildir; o RX bacağıdır."]],
      },
    ],
    bosluk: [
      {
        s: "LED devresini tamamla.",
        k: "13 – 220 Ω – LED – ___",
        a: [["GND", "gnd"]],
        c: "13 – 220 Ω – LED – GND",
        n: "Akım bacaktan çıkar ve GND’den karta döner.",
        i: "Akımın dönüş noktası.",
        t: [[0, ["5V", "5v"], "İki ucu da 5 V olunca HIGH iken akım geçmez."]],
      },
      {
        s: "Uno’nun sınırlarını yaz (mA).",
        k: "Bacak başına önerilen: ___ mA\nBütün bacaklar: ___ mA",
        a: [["20"], ["200"]],
        c: "20 mA, 200 mA",
        n: "Tek bacakta 20, toplamda 200 mA’i aşma.",
        i: "İkincisi birincinin on katı.",
      },
      {
        s: "Analog girişlerin adlarını tamamla.",
        k: "İlk analog giriş: ___\nSonuncusu: ___",
        a: [
          ["A0", "a0"],
          ["A5", "a5"],
        ],
        c: "A0, A5",
        n: "Uno’da altı analog giriş vardır; numaralar 0’dan başlar.",
        i: "Altı tane var ve ilki 0 numara.",
        t: [[1, ["A6", "a6"], "0’dan 5’e kadar altı tane eder."]],
      },
    ],
    kaynaklar: [
      UNO,
      {
        title: "Arduino: Digital Pins",
        where: "Microcontrollers",
        url: "https://docs.arduino.cc/learn/microcontrollers/digital-pins/",
      },
    ],
  }),
  ders("e05-setup-ve-loop", {
    neden:
      "Arduino programında main yazmazsın; onun yerine iki fonksiyon doldurursun. Neyin bir kez, neyin sürekli çalıştığını karıştırmak yeni başlayanların en sık hatasıdır.",
    nerede: "İstisnasız her Arduino programında.",
    hedefler: [
      "setup ile loop’un görevini ayırmak",
      "Değişkeni doğru yerde tanımlamak",
      "delay’in programı durdurduğunu açıklamak",
    ],
    on: ["e05-karti-taniyalim"],
    sure: 20,
    zorluk: 1,
    giris: [
      taslak(
        "Bir kez ve sürekli",
        [
          "Kart açılınca önce setup bir kez çalışır: bacaklar ve seri iletişim burada hazırlanır. Sonra loop başlar; bitince baştan yeniden çalışır ve kart açık kaldıkça sürer.",
          "Çıktıya bak: “Hazir” bir kez, sayılar ise durmadan yazılır.",
        ],
        `int sayac = 0;

void setup() {
  Serial.begin(9600);
  Serial.println("Hazir");
}

void loop() {
  sayac++;
  Serial.println(sayac);
  delay(500);
}`,
        "Hazir\n1\n2\n3",
        { sure: 1800 },
      ),
      bolum("Gizli main", [
        "C++ programı main ile başlar. Arduino’da main sana gösterilmeden eklenir ve kabaca şudur: önce setup(), sonra sonsuz döngü içinde loop().",
        "Bu yüzden loop içine ayrıca sonsuz döngü yazmana gerek yoktur; loop zaten döngüdür.",
      ]),
      bolum("delay: bekle", [
        "`delay(500)` programı 500 milisaniye, yani yarım saniye durdurur. 1000 milisaniye 1 saniyedir.",
        "Beklerken kart başka satır çalıştırmaz: buton okumaz, yazı yazmaz. Kısa denemelerde uygundur; birden çok iş için ileride millis’i göreceksin.",
      ]),
    ],
    ayrinti: [
      taslak(
        "Değişken nerede tanımlanmalı?",
        [
          "loop her turda baştan başlar. İçinde `int x = 0;` yazarsan x her turda sıfırlanır.",
          "Turlar arasında korunacak değeri fonksiyonların dışında tanımla.",
        ],
        `int disarida = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int icerde = 0;
  disarida++;
  icerde++;
  Serial.print(disarida);
  Serial.print(" ");
  Serial.println(icerde);
  delay(200);
}`,
        "1 1\n2 1\n3 1",
        { sure: 700 },
      ),
      taslak(
        "Eksik parça",
        [
          "setup ya da loop yoksa program derlenmez; yapacak işi olmasa da ikisi de yazılır.",
          "Laboratuvar bu durumda hangisinin eksik olduğunu söyler.",
        ],
        `void setup() {
  Serial.begin(9600);
}`,
        undefined,
        { compileError: "loop" },
      ),
      bolum(
        "Zaman birimleri",
        "Arduino’nun zaman komutlarında birime dikkat et.",
        tablo(
          ["Komut", "Birim", "1 saniye için"],
          ["delay", "milisaniye", "delay(1000)"],
          [
            "delayMicroseconds",
            "mikrosaniye",
            "yalnız çok kısa beklemeler için",
          ],
          [
            "millis",
            "milisaniye döndürür",
            "Kart açıldığından beri geçen süre",
          ],
        ),
      ),
    ],
    terimler: [
      ["setup", "setup", "Kart açılınca bir kez çalışan hazırlık fonksiyonu."],
      ["loop", "loop", "setup’tan sonra durmadan yinelenen fonksiyon."],
      ["milisaniye", "millisecond", "Saniyenin binde biri; ms yazılır."],
      [
        "genel değişken",
        "global variable",
        "Fonksiyonların dışında tanımlanan ve program boyunca yaşayan değişken.",
      ],
    ],
    hatalar: [
      [
        "Sayacı loop içinde tanımlamak",
        "Her turda yeniden sıfırdan başlar; sayı hiç artmıyormuş gibi görünür.",
        "Tanımı setup’ın üstüne taşı.",
      ],
      [
        "pinMode’u loop içine yazmak",
        "Çalışır ama her turda gereksiz yinelenir ve hazırlık ile iş karışır.",
        "Bir kez yapılacak ayarları setup’ta bırak.",
      ],
      [
        "delay(1) yazıp 1 saniye beklemek",
        "Birim milisaniyedir; bu saniyenin binde biridir.",
        "Bir saniye için delay(1000) yaz.",
      ],
    ],
    gercek: [
      "Otomatik kapıda setup motoru kapalı konuma getirir; loop saniyede binlerce kez sensörü okuyup kapıya karar verir.",
      "Bir istasyon cihazı elektrik kesintisinden sonra kendiliğinden çalışır, çünkü kart her açılışta setup’tan başlar.",
    ],
    kavram: [
      {
        s: "Serial.begin(9600) neden loop’a değil setup’a yazılır?",
        d: "İletişimi bir kez başlatmak yeterli olduğu için",
        y: {
          "loop içinde derlenmediği için":
            "Derlenir ama her turda yeniden başlatılır.",
          "setup daha hızlı çalıştığı için": "İkisi aynı hızda çalışır.",
          "loop yazı yazamadığı için":
            "Yazabilir; seri çıktının çoğu loop’tan gelir.",
        },
        n: "setup bir kez yapılacak hazırlıkların yeridir.",
        i: "Bu işin kaç kez yapılması gerekir?",
      },
      {
        s: "loop’un son satırı da çalıştı. Şimdi ne olur?",
        d: "loop baştan yeniden çalışır",
        y: {
          "Program biter": "Arduino programı kendiliğinden bitmez.",
          "setup yeniden çalışır":
            "setup yalnız açılışta ya da RESET’te çalışır.",
          "Kart kapanır": "Kart besleme aldığı sürece çalışır.",
        },
        n: "Gizli main, loop’u sonsuz bir döngü içinde çağırır.",
        i: "Fonksiyonun adı ne anlama geliyor?",
      },
      {
        s: "Program delay(5000) satırındayken butona basıp bıraktın. Ne olur?",
        d: "Basış fark edilmez",
        y: {
          "Hemen algılanır": "Beklerken digitalRead çalışmaz.",
          "Bekleme yarıda kesilir": "delay süresi dolmadan bitmez.",
          "Kart basışı saklar": "Okunmayan durum kaydedilmez.",
        },
        n: "delay süresince program başka satır çalıştırmaz; okuma yapılmayınca olay kaçar.",
        i: "Beklerken hangi satır çalışıyor?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 2, 9), int(r, 2, 5)];
        return {
          s: "loop en az üç kez çalıştı. Seri monitörün ilk üç satırını yaz.",
          k: `int x = ${a};\n\nvoid setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  Serial.println(x);\n  x += ${b};\n  delay(100);\n}`,
          c: `${a}\n${a + b}\n${a + 2 * b}`,
          n: "x dışarıda tanımlandığı için değerini turlar arasında korur ve her turda artar.",
          i: "Önce yazar, sonra artırır.",
          t: [
            [
              `${a}\n${a}\n${a}`,
              "x loop’un dışında tanımlı; her turda sıfırlanmaz.",
            ],
          ],
        };
      },
      (r) => {
        const a = int(r, 1, 9);
        return {
          s: "Seri monitörün ilk üç satırını yaz.",
          k: `void setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int x = ${a};\n  x++;\n  Serial.println(x);\n  delay(100);\n}`,
          c: `${a + 1}\n${a + 1}\n${a + 1}`,
          n: `x her turda yeniden ${a} ile başlar, bir artar ve ${a + 1} yazılır.`,
          i: "x nerede tanımlanmış?",
          t: [
            [
              `${a + 1}\n${a + 2}\n${a + 3}`,
              "Yerel değişken turlar arasında yaşamaz.",
            ],
          ],
        };
      },
      (r) => {
        const s = pick(r, [2, 3, 5, 10]);
        return {
          s: `Bu bekleme kaç saniyedir? ${YALNIZ}`,
          k: `delay(${s * 1000});`,
          c: String(s),
          n: `1000 milisaniye 1 saniyedir: ${s * 1000} / 1000 = ${s}.`,
          i: "delay milisaniye ile çalışır.",
        };
      },
    ],
    bosluk: [
      {
        s: "Arduino programının iskeletini tamamla.",
        k: "void ___() {\n  Serial.begin(9600);\n}\n\nvoid ___() {\n}",
        a: [["setup"], ["loop"]],
        c: "setup, loop",
        n: "Hazırlık setup’ta, yinelenen iş loop’tadır.",
        i: "Bir kez çalışan ve sürekli çalışan.",
        t: [[0, ["main"], "Arduino’da main’i sen yazmazsın."]],
      },
      {
        s: "Yarım saniye bekle.",
        k: "delay(___);",
        a: [["500"]],
        c: "delay(500);",
        n: "Yarım saniye 500 milisaniyedir.",
        i: "1 saniye 1000’dir.",
        t: [
          [
            0,
            ["0.5", "0,5"],
            "delay saniye değil milisaniye ister; 0.5 sıfıra yuvarlanır.",
          ],
        ],
      },
      {
        s: "Sayaç her turda artsın ve sıfırlanmasın.",
        k: "int sayac = 0;\n\nvoid loop() {\n  sayac___;\n}",
        a: [["++", " += 1", "+=1", " = sayac + 1"]],
        c: "sayac++;",
        n: "Değişken dışarıda tanımlı; loop yalnız artırır.",
        i: "C++’ta bir artırmanın kısa yazılışı.",
      },
    ],
    kaynaklar: [
      dil("structure/sketch/setup", "setup()"),
      dil("structure/sketch/loop", "loop()"),
      dil("functions/time/delay", "delay()"),
    ],
  }),
  ders("e05-dijital-cikis", {
    neden:
      "LED yakmak, röle çekmek, motor sürücüsüne “başla” demek aynı komutla yapılır. Bir LED’i yakıp söndürebiliyorsan herhangi bir aygıtı açıp kapatmanın temelini öğrenmiş olursun.",
    nerede:
      "Gösterge ışıklarında, röle kartlarında, buzzer’da ve motor sürücülerinde.",
    hedefler: [
      "pinMode ve digitalWrite kullanmak",
      "Bacağın HIGH ve LOW durumunda devrede ne olduğunu açıklamak",
      "Yanıp sönme süresini hesaplamak",
    ],
    on: ["e05-setup-ve-loop"],
    sure: 20,
    zorluk: 2,
    giris: [
      taslak(
        "Yanıp sönen LED",
        [
          "`pinMode(13, OUTPUT)` bacağın çıkış olacağını söyler. `digitalWrite(13, HIGH)` bacağa 5 volt verir, `LOW` ise 0 volta çeker.",
          "LED’in öteki ucu GND’dedir. HIGH iken iki uç arasında gerilim olduğu için akım geçer; LOW iken iki uç da 0 volttur ve LED söner.",
        ],
        `const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(1000);
  digitalWrite(LED, LOW);
  delay(500);
}`,
        undefined,
        {
          sure: 2000,
          bacak: [
            [500, 13, "oran", 1],
            [1200, 13, "oran", 0],
          ],
        },
      ),
      bolum("Neden iki delay var?", [
        "İkinci delay’i silersen LED söndükten hemen sonra yeniden yanar; loop o kadar hızlı döner ki göz karanlığı fark etmez ve LED sürekli yanık görünür.",
        "Laboratuvarda sil ve dene. Program hatasızdır ama istediğin şeyi yapmaz: elektronikte sık karşılaşacağın hata türüdür.",
      ]),
      bolum(
        "Üç adım",
        "Her dijital çıkış aynı sırayı izler.",
        tablo(
          ["Adım", "Nerede", "Komut"],
          ["Bacağa ad ver", "En üstte", "const int LED = 13;"],
          ["Çıkış olduğunu söyle", "setup", "pinMode(LED, OUTPUT);"],
          ["Durumunu yaz", "loop", "digitalWrite(LED, HIGH);"],
        ),
      ),
    ],
    ayrinti: [
      taslak(
        "Durumu değişkenle çevirmek",
        [
          "HIGH 1, LOW 0’dır. `durum = !durum;` 0’ı 1’e, 1’i 0’a çevirir; iki digitalWrite yerine bir tane yeter.",
          "Seri monitöre yazdırınca hangi değerin gittiğini de görürsün.",
        ],
        `int durum = LOW;

void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  durum = !durum;
  digitalWrite(13, durum);
  Serial.println(durum);
  delay(300);
}`,
        "1\n0\n1",
        { sure: 1000 },
      ),
      bolum("Bacak akım verir ya da alır", [
        "LED’i 5V ile bacak arasına da bağlayabilirsin. O zaman bacak LOW iken yanar, çünkü akım 5V’tan bacağa doğru akar.",
        "Hazır röle kartlarının çoğu böyledir: LOW yazınca röle çeker. “Ters çalışıyor” sandığın devre büyük olasılıkla bu yüzden öyledir.",
      ]),
      bolum("pinMode’u unutursan", [
        "Uno’da bacaklar açılışta giriştir. pinMode yazmadan HIGH verirsen kart yalnız içindeki zayıf çekme direncini açar; LED çok sönük yanar.",
        "Sönük LED gördüğünde ilk bakacağın satır pinMode’dur.",
      ]),
    ],
    terimler: [
      [
        "dijital çıkış",
        "digital output",
        "Bacağın program tarafından 0 V ya da 5 V yapılması.",
      ],
      [
        "pinMode",
        "pinMode",
        "Bacağın giriş mi çıkış mı olacağını ayarlayan komut.",
      ],
      [
        "digitalWrite",
        "digitalWrite",
        "Çıkış bacağını HIGH ya da LOW yapan komut.",
      ],
      [
        "röle",
        "relay",
        "Küçük akımla çalışan ve başka bir devreyi açıp kapatan elektrikli anahtar.",
      ],
    ],
    hatalar: [
      [
        "pinMode satırını yazmamak",
        "Bacak giriş kalır, yalnız zayıf bir akım verebilir ve LED sönük yanar.",
        "setup içinde pinMode(LED, OUTPUT); yaz.",
      ],
      [
        "Söndürdükten sonra beklememek",
        "loop hemen baştan başlar; LED sürekli yanıyor görünür.",
        "Her iki durumdan sonra delay koy.",
      ],
      [
        "digitalwrite diye küçük harfle yazmak",
        "C++ büyük küçük harfi ayırır; böyle bir fonksiyon yoktur ve program derlenmez.",
        "Aynen digitalWrite yaz.",
      ],
    ],
    gercek: [
      "Kombi kartı, sıcaklık düşünce bir bacağını HIGH yapar; transistör röleyi çeker, röle pompayı çalıştırır.",
      "Cihaz üreticileri hata kodunu tek LED’le bildirir: üç kısa yanış bir arızayı, uzun yanış başka birini anlatır.",
    ],
    kavram: [
      {
        s: "LED 13 ile GND arasında. digitalWrite(13, LOW) olunca LED neden söner?",
        d: "İki ucu da 0 volt olur, akım geçmez",
        y: {
          "Bacak devreden ayrılır": "Ayrılmaz; 0 volta çekilir.",
          "GND 5 volt olur": "GND hep sıfır noktasıdır.",
          "Direnç büyür": "Direncin değeri değişmez.",
        },
        n: "Akım için gerilim farkı gerekir; LOW iken fark sıfırdır.",
        i: "LED’in iki ucundaki gerilimi yaz.",
      },
      {
        s: "LED çok sönük yanıyor; direnç 220 Ω ve bağlantı doğru. Programda nereye bakarsın?",
        d: "pinMode(…, OUTPUT) satırı var mı",
        y: {
          "delay süresi yeterli mi":
            "Süre parlaklığı değil yanma süresini değiştirir.",
          "Serial.begin var mı": "Seri iletişim LED’i etkilemez.",
          "loop’un adı doğru mu": "Yanlış olsaydı program derlenmezdi.",
        },
        n: "pinMode yoksa bacak giriş kalır ve yalnız zayıf çekme direncinden akım verir.",
        i: "Bacağın yönünü kim ayarlıyordu?",
      },
      {
        s: "Röle kartı LOW yazınca çekiyor. Bu ne anlama gelir?",
        d: "Kart, bacak 0 V olunca akım geçecek biçimde bağlanmış",
        y: {
          "Kart bozuktur": "Bu yaygın bir tasarımdır.",
          "Program hatalıdır": "Program söyleneni yapıyor; yük ters bağlanmış.",
          "Bacak yanmıştır": "Bacak yansaydı hiç yanıt vermezdi.",
        },
        n: "Yük 5V ile bacak arasındadır; bacak 0 volta çekilince akım geçer.",
        i: "Yük hangi iki nokta arasında olabilir?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [
          pick(r, [100, 200, 300, 400]),
          pick(r, [100, 200, 300, 600]),
        ];
        return {
          s: `LED bir yanıp sönme turunu kaç milisaniyede bitirir? ${YALNIZ}`,
          k: `void loop() {\n  digitalWrite(13, HIGH);\n  delay(${a});\n  digitalWrite(13, LOW);\n  delay(${b});\n}`,
          c: String(a + b),
          n: `Tur, iki beklemenin toplamıdır: ${a} + ${b} = ${a + b} ms.`,
          i: "Yanık ve sönük geçen süreyi topla.",
        };
      },
      (r) => {
        const n = int(r, 3, 5);
        return {
          k: yaz(
            `int durum = LOW;\nfor (int i = 0; i < ${n}; i++) {\n  durum = !durum;\n}\nSerial.println(durum);`,
          ),
          c: String(n % 2),
          n: `Durum ${n} kez çevrildi. ${n % 2 ? "Tek" : "Çift"} sayıda çevirme ${n % 2 ? "1" : "0"} bırakır.`,
          i: "0, 1, 0, 1 diye say.",
        };
      },
      {
        k: yaz(
          "pinMode(13, OUTPUT);\ndigitalWrite(13, HIGH);\nSerial.println(digitalRead(13));\ndigitalWrite(13, LOW);\nSerial.println(digitalRead(13));",
        ),
        c: "1\n0",
        n: "Çıkış bacağını okumak, ona yazılmış son değeri verir. HIGH 1, LOW 0 diye yazılır.",
        i: "HIGH ve LOW hangi sayılardır?",
        t: [
          ["HIGH\nLOW", "Serial.println sabitin adını değil değerini yazar."],
        ],
      },
    ],
    bosluk: [
      {
        s: "13 numaralı bacağı çıkış yap ve LED’i yak.",
        k: "pinMode(13, ___);\ndigitalWrite(13, ___);",
        a: [["OUTPUT"], ["HIGH", "1"]],
        c: "OUTPUT, HIGH",
        n: "Önce yön, sonra değer verilir.",
        i: "Çıkış ve yüksek sözcüklerinin İngilizcesi.",
        t: [
          [0, ["INPUT"], "INPUT giriş demektir; LED sönük kalır."],
          [1, ["LOW", "0"], "LOW söndürür."],
        ],
      },
      {
        s: "Durumu tersine çevir.",
        k: "durum = ___durum;",
        a: [["!"]],
        c: "durum = !durum;",
        n: "! işareti DEĞİL işlemidir: 0 ile 1’i yer değiştirir.",
        i: "DEĞİL kapısının C++ yazılışı.",
        t: [
          [
            0,
            ["-"],
            "-1 yazar; HIGH’tan farklı bir değer olsa da 0’ı değiştirmez.",
          ],
        ],
      },
      {
        s: "LED saniyede bir kez yanıp sönsün; yarısında yanık kalsın.",
        k: "digitalWrite(13, HIGH);\ndelay(___);\ndigitalWrite(13, LOW);\ndelay(___);",
        a: [["500"], ["500"]],
        c: "500, 500",
        n: "Tur 1000 ms olmalı; yarısı yanık, yarısı sönük.",
        i: "Toplamı 1000 olan iki eşit sayı.",
        t: [[0, ["1000"], "Böyle bir tur 1 saniyeyi aşar."]],
      },
    ],
    kaynaklar: [
      ornek("basics/Blink", "Blink"),
      dil("functions/digital-io/digitalwrite", "digitalWrite()"),
      dil("functions/digital-io/pinMode", "pinMode()"),
    ],
  }),
  ders("e05-dijital-giris", {
    neden:
      "Kart dış dünyayı dinleyemezse yalnız ezberini tekrarlar. Buton okumak, programın karar vermesinin ilk adımıdır; boşta kalan bacak tuzağını da burada öğrenirsin.",
    nerede:
      "Tuş takımında, kapı sensöründe, sınır anahtarında ve hareket algılayıcıda.",
    hedefler: [
      "digitalRead ile buton okumak",
      "INPUT_PULLUP kullanmanın nedenini açıklamak",
      "Basılınca neden LOW okunduğunu anlatmak",
    ],
    on: ["e05-dijital-cikis"],
    sure: 25,
    zorluk: 2,
    giris: [
      taslak(
        "Basılıyken yanan LED",
        [
          "Butonun bir ucu 2 numaralı bacağa, öteki ucu GND’ye bağlı. `INPUT_PULLUP` bacağı kartın içindeki dirençle 5 volta bağlar.",
          "Butona basmazken bacak 5 volttadır: HIGH. Basınca bacak doğrudan GND’ye bağlanır: LOW.",
        ],
        `const int LED = 13;
const int BUTON = 2;

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(BUTON, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(BUTON) == LOW) {
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}`,
        undefined,
        {
          sahne: "buton-led",
          sure: 900,
          olaylar: [
            { ms: 300, parca: "b1", basili: true },
            { ms: 600, parca: "b1", basili: false },
          ],
          bacak: [
            [200, 13, "oran", 0],
            [500, 13, "oran", 1],
            [850, 13, "oran", 0],
          ],
        },
      ),
      bolum("Çekme direnci neden gerekli?", [
        "Direnç olmasaydı buton açıkken bacak hiçbir yere bağlı olmazdı. Boştaki bacak 0 ile 1 arasında rastgele değer okur; LED kendi kendine yanıp söner.",
        "Çekme direnci bacağa varsayılan bir değer verir. Yaklaşık 20–50 kΩ olduğu için basınca çok küçük bir akım harcanır.",
      ]),
      bolum(
        "Ters mantığı oku",
        "“Basılıysa” cümlesini koda çevirirken LOW yaz.",
        tablo(
          ["Buton", "Bacağın gerilimi", "digitalRead", "Türkçesi"],
          ["Bırakılmış", "5 V", "HIGH (1)", "basılı değil"],
          ["Basılı", "0 V", "LOW (0)", "basılı"],
        ),
      ),
    ],
    ayrinti: [
      taslak(
        "Kodu Türkçe gibi okutmak",
        "Ters mantığı tek yerde çevirip anlamlı bir ad verirsen programın geri kalanı düz okunur.",
        `const int BUTON = 2;

bool basili() {
  return digitalRead(BUTON) == LOW;
}

void setup() {
  pinMode(BUTON, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  if (basili()) {
    Serial.println("basildi");
  } else {
    Serial.println("bos");
  }
  delay(400);
}`,
        "bos\nbasildi\nbos",
        {
          sahne: "buton-led",
          sure: 1100,
          olaylar: [
            { ms: 200, parca: "b1", basili: true },
            { ms: 600, parca: "b1", basili: false },
          ],
        },
      ),
      bolum("Dıştan bağlanan direnç", [
        "Bazı devrelerde buton 5V ile bacak arasındadır ve bacaktan GND’ye 10 kΩ direnç gider. O zaman kip INPUT’tur ve basınca HIGH okunur.",
        "İki düzen de doğrudur. Önemli olan bacağın hiçbir durumda boşta kalmamasıdır.",
      ]),
      bolum("Sensörler de buton gibidir", [
        "Kapıdaki mıknatıslı anahtar, hareket algılayıcı ve su seviyesi şamandırası da HIGH ya da LOW verir. Aynı digitalRead ile okunurlar.",
        "Yeni bir sensör aldığında ilk soru şudur: olay olunca HIGH mı LOW mu veriyor? Yanıt veri sayfasında ya da küçük bir denemede bulunur.",
      ]),
    ],
    terimler: [
      [
        "dijital giriş",
        "digital input",
        "Bacaktaki gerilimin 0 ya da 1 olarak okunması.",
      ],
      [
        "çekme direnci",
        "pull-up resistor",
        "Boşta kalan girişi 5 volta bağlayıp belirli bir değer veren direnç.",
      ],
      [
        "digitalRead",
        "digitalRead",
        "Bacağın HIGH mı LOW mu olduğunu döndüren komut.",
      ],
      [
        "boşta giriş",
        "floating input",
        "Hiçbir gerilime bağlı olmadığı için rastgele değer veren giriş.",
      ],
    ],
    hatalar: [
      [
        "Butonu INPUT kipinde dirençsiz bağlamak",
        "Buton açıkken bacak boşta kalır ve değer rastgele oynar.",
        "INPUT_PULLUP kullan ya da dışarıdan 10 kΩ ekle.",
      ],
      [
        "Basılı olmayı HIGH sanmak",
        "INPUT_PULLUP’ta buton bacağı GND’ye bağlar; basılınca LOW okunur.",
        "Koşulu digitalRead(BUTON) == LOW diye yaz.",
      ],
      [
        "if içinde tek = kullanmak",
        "= atama yapar; koşul karşılaştırma yapmaz ve hep aynı sonucu verir.",
        "Karşılaştırmada == yaz.",
      ],
    ],
    gercek: [
      "3B yazıcının kolu, köşedeki sınır anahtarına değince durur; buton okuyan üç satır, motorun kendini zorlamasını önler.",
      "Hırsız alarmında kablo kesilirse de HIGH okunsun diye sensör GND’ye bağlanır: kesik kablo “kapı açık” sayılır.",
    ],
    kavram: [
      {
        s: "INPUT_PULLUP kipinde butona basılmıyor. digitalRead ne döndürür?",
        d: "HIGH",
        y: {
          LOW: "LOW, buton bacağı GND’ye bağlayınca okunur.",
          "Rastgele bir değer": "Çekme direnci bunu önlemek içindir.",
          "Hiçbir şey": "digitalRead her zaman bir değer döndürür.",
        },
        n: "İç direnç bacağı 5 voltta tutar; bu HIGH demektir.",
        i: "Bacak bu sırada nereye bağlı?",
      },
      {
        s: "LED sen dokunmadan yanıp sönüyor, elini yaklaştırınca değişiyor. En olası neden nedir?",
        d: "Giriş bacağı boşta; çekme direnci yok",
        y: {
          "LED ters takılı": "Ters LED hiç yanmaz.",
          "delay çok kısa": "Süre, elin yaklaşmasına bağlı olmaz.",
          "Kartın belleği dolu": "Bellek elin yaklaşmasından etkilenmez.",
        },
        n: "Boştaki bacak anten gibi davranır ve çevredeki elektriği toplar.",
        i: "Hangi uç hiçbir yere bağlı değil?",
      },
      {
        s: "Butonun iki ucunu 5V ile GND’ye bağlayıp basarsan ne olur?",
        d: "Kısa devre olur",
        y: {
          "Bacak HIGH okur": "Devrede bacak bile yok.",
          "Hiçbir şey olmaz": "Artı ile eksi doğrudan birleşir.",
          "LED yanar": "Akım LED’den geçmez.",
        },
        n: "Basınca 5 V ile GND dirençsiz birleşir; kart kapanır, USB girişi kendini korumaya alabilir.",
        i: "Yolda akımı sınırlayan bir parça var mı?",
      },
    ],
    cikti: [
      {
        s: "Buton 2 ile GND arasında ve basılı değil. Seri monitörde ne görünür?",
        k: yaz("pinMode(2, INPUT_PULLUP);\nSerial.println(digitalRead(2));"),
        c: "1",
        n: "Basılı değilken çekme direnci bacağı 5 voltta tutar; HIGH, yani 1 okunur.",
        i: "HIGH hangi sayıydı?",
        t: [["0", "0, butona basılıyken okunur."]],
      },
      (r) => {
        const b = pick(r, [true, false]);
        return {
          s: `Buton ${b ? "basılı" : "basılı değil"}. LED “yanık” mı “sönük” mü?`,
          k: "pinMode(2, INPUT_PULLUP);\n// loop içinde:\ndigitalWrite(13, digitalRead(2));",
          c: b ? "sönük" : "yanık",
          n: b
            ? "Basılıyken LOW okunur ve LED’e LOW yazılır."
            : "Basılı değilken HIGH okunur ve LED’e HIGH yazılır.",
          i: "Okunan değer olduğu gibi LED’e gidiyor.",
          t: [[b ? "yanık" : "sönük", "INPUT_PULLUP’ta basılı olmak LOW’dur."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 0, 1), int(r, 0, 1)];
        return {
          k: yaz(
            `int kapi = ${a};\nint pencere = ${b};\nif (kapi == HIGH || pencere == HIGH) {\n  Serial.println("ALARM");\n} else {\n  Serial.println("guvenli");\n}`,
          ),
          c: a || b ? "ALARM" : "guvenli",
          n: `VEYA işleminde biri bile 1 ise koşul doğrudur: ${a} || ${b}.`,
          i: "VEYA tablosunu hatırla.",
        };
      },
    ],
    bosluk: [
      {
        s: "Butonu iç çekme direnciyle oku.",
        k: "pinMode(2, ___);\nif (digitalRead(2) == ___) {\n  // buton basılı\n}",
        a: [["INPUT_PULLUP"], ["LOW", "0"]],
        c: "INPUT_PULLUP, LOW",
        n: "Bacak boşta kalmaz; basınca GND’ye bağlanır.",
        i: "Basılınca bacak nereye bağlanıyor?",
        t: [
          [0, ["INPUT"], "INPUT’ta bacak boşta kalır; dış direnç gerekir."],
          [1, ["HIGH", "1"], "HIGH, basılı değilken okunur."],
        ],
      },
      {
        s: "Okuma komutunu yaz.",
        k: "int durum = ___(2);",
        a: [["digitalRead"]],
        c: "int durum = digitalRead(2);",
        n: "digitalRead bacağın 0 mı 1 mi olduğunu döndürür.",
        i: "digitalWrite’ın karşılığı.",
        t: [
          [0, ["digitalread"], "Harf büyüklüğü önemli: Read’in R’si büyük."],
          [0, ["digitalWrite"], "Bu yazar; okumak için Read gerekir."],
        ],
      },
      {
        s: "Butonun iki ucunu bağla.",
        k: "Birinci uç: bacak 2\nİkinci uç: ___",
        a: [["GND", "gnd"]],
        c: "GND",
        n: "INPUT_PULLUP düzeninde buton bacağı GND’ye çeker.",
        i: "Basınca 0 volt olmalı.",
        t: [
          [
            0,
            ["5V", "5v"],
            "Bacak zaten 5 voltta; basınca hiçbir şey değişmez.",
          ],
        ],
      },
    ],
    kaynaklar: [
      ornek("digital/InputPullupSerial", "Input Pull-up Serial"),
      dil("functions/digital-io/digitalread", "digitalRead()"),
      sparkfun("pull-up-resistors", "Pull-up Resistors"),
    ],
  }),
  ders("e05-analog-giris", {
    neden:
      "Sıcaklık, ışık ve konum yalnız var ya da yok değildir. analogRead ile bu ara değerleri okur, map ile işine yarayan aralığa çevirirsin.",
    nerede:
      "Potansiyometre, ışık ve sıcaklık sensörü, toprak nemi ölçer ve pil göstergesinde.",
    hedefler: [
      "analogRead sonucunu yorumlamak",
      "map ile aralık değiştirmek",
      "Okunan sayıyı gerilime çevirmek",
    ],
    on: ["e05-dijital-giris", "e04-dijital-ve-analog", "e02-gerilim-bolucu"],
    sure: 25,
    zorluk: 3,
    giris: [
      taslak(
        "Potansiyometreyi oku",
        [
          "Kenar uçlar GND ve 5V’a, orta uç A0’a bağlı. `analogRead(A0)` 0 ile 1023 arasında bir sayı verir.",
          "Düğme ortadayken yarısını, yani 511’i görürsün. Potansiyometreyi çevir ve sayının nasıl değiştiğini izle.",
        ],
        `void setup() {
  Serial.begin(9600);
}

void loop() {
  int okunan = analogRead(A0);
  Serial.println(okunan);
  delay(300);
}`,
        "511\n511\n1023",
        {
          sahne: "pot-parlaklik",
          sure: 1000,
          olaylar: [{ ms: 500, parca: "v1", deger: 100 }],
        },
      ),
      bolum("map: bir aralıktan ötekine", [
        "0–1023 her iş için uygun değildir. Yüzde istiyorsan 0–100, servo için 0–180 gerekir. `map(x, 0, 1023, 0, 100)` sayıyı oranını koruyarak taşır.",
        "Sıra şöyledir: değer, eski en küçük, eski en büyük, yeni en küçük, yeni en büyük. Sonuç tam sayıdır; kesir atılır.",
      ]),
      taslak(
        "Yüzde olarak yaz",
        "Aynı devre, daha okunur çıktı. 511, 1023’ün yarısından biraz küçüktür; map kesri attığı için ortada 50 değil 49 yazar.",
        `void setup() {
  Serial.begin(9600);
}

void loop() {
  int okunan = analogRead(A0);
  int yuzde = map(okunan, 0, 1023, 0, 100);
  Serial.print("%");
  Serial.println(yuzde);
  delay(300);
}`,
        "%49\n%49\n%100",
        {
          sahne: "pot-parlaklik",
          sure: 1000,
          olaylar: [{ ms: 500, parca: "v1", deger: 100 }],
        },
      ),
    ],
    ayrinti: [
      taslak(
        "Gerilime çevir",
        [
          "Sensörlerin veri sayfaları çoğunlukla volt konuşur. Sayıyı 5.0 / 1023.0 ile çarp.",
          "Noktalı sayı kullan; yoksa C++ kesri atar.",
        ],
        `void setup() {
  Serial.begin(9600);
}

void loop() {
  int okunan = analogRead(A0);
  float volt = okunan * 5.0 / 1023.0;
  Serial.print(volt);
  Serial.println(" V");
  delay(300);
}`,
        "2.50 V",
        { sahne: "pot-parlaklik", sure: 300 },
      ),
      bolum("Titreyen değerler", [
        "Gerçek devrede aynı konumda 511, 513, 512 gibi değişen sayılar görürsün. Bu hata değildir; ölçümün son basamağı oynar.",
        "Birkaç okumanın ortalamasını almak titremeyi azaltır. Laboratuvarda değerler hesaplandığı için bu titremeyi görmezsin.",
      ]),
      bolum("map ve sınırlar", [
        "map verdiğin aralığın dışındaki değeri kesmez: map(1200, 0, 1000, 0, 100) sonucu 120’dir.",
        "Taşmasını istemiyorsan constrain(x, 0, 100) ile sınırla. İkisini birlikte kullanmak sensör ayarında çok yaygındır.",
      ]),
    ],
    terimler: [
      [
        "analogRead",
        "analogRead",
        "Analog bacaktaki gerilimi 0–1023 arası sayıya çeviren komut.",
      ],
      [
        "map",
        "map",
        "Bir sayıyı bir aralıktan başka aralığa oranını koruyarak taşıyan fonksiyon.",
      ],
      [
        "constrain",
        "constrain",
        "Sayıyı verilen en küçük ve en büyük değer arasında tutan fonksiyon.",
      ],
    ],
    hatalar: [
      [
        "Potansiyometreyi 2 numaralı bacağa bağlayıp analogRead(2) yazmak",
        "analogRead(2), 2 numaralı dijital bacağı değil A2’yi okur.",
        "Orta ucu A0–A5’ten birine bağla ve aynı adı yaz.",
      ],
      [
        "map’e en büyük değer olarak 1024 vermek",
        "En büyük okuma 1023’tür; hedefin en büyüğüne hiç ulaşamazsın.",
        "Eski aralığı 0, 1023 yaz.",
      ],
      [
        "analogRead için pinMode(A0, OUTPUT) yazmak",
        "Bacak çıkış olur ve sensörün çıkışıyla çatışır.",
        "Analog okumada pinMode gerekmez.",
      ],
    ],
    gercek: [
      "Saksıdaki nem sensörü 0–1023 arasında değer verir; bitki sahibi kuru ve ıslak toprakta ölçüp map’in iki ucunu bu sayılarla ayarlar.",
      "Pilli cihaz, pil gerilimini bölücü ve analogRead ile okur, map ile yüzdeye çevirip ekranda pil simgesi çizer.",
    ],
    kavram: [
      {
        s: "analogRead(A0) 1023 döndürüyor ve potansiyometreyi çevirince değişmiyor. Ne olabilir?",
        d: "A0 doğrudan 5V’a bağlanmış",
        y: {
          "A0 GND’ye bağlanmış": "O zaman 0 okunurdu.",
          "Serial.begin unutulmuş": "O zaman hiçbir şey yazılmazdı.",
          "delay çok uzun": "Bekleme değeri değiştirmez.",
        },
        n: "1023 bacakta 5 volt olduğunu söyler; orta uç yerine 5V’a giden uç bağlanmıştır.",
        i: "1023 kaç volt demek?",
      },
      {
        s: "map(okunan, 0, 1023, 180, 0) ne yapar?",
        d: "Aralığı ters çevirir: okuma artınca sonuç azalır",
        y: {
          Derlenmez: "Büyükten küçüğe aralık geçerlidir.",
          "Hep 0 verir": "Okumaya göre 180 ile 0 arasında değişir.",
          "0–180 ile aynıdır": "Uçlar yer değiştirdiği için yön terstir.",
        },
        n: "0 okununca 180, 1023 okununca 0 çıkar. Servo ters dönüyorsa kullanışlıdır.",
        i: "İki ucu elle hesapla.",
      },
      {
        s: "Hangisi için digitalRead yetmez, analogRead gerekir?",
        d: "Deponun ne kadar dolu olduğunu göstermek",
        y: {
          "Kapının kapalı olup olmadığını anlamak":
            "İki durum var; dijital yeter.",
          "Butona basıldığını anlamak": "Basılı ya da değil: dijital.",
          "Bandın üstünden kutu geçip geçmediğini saymak":
            "Var ya da yok; dijital sensör yeter.",
        },
        n: "Doluluk ara değer alır; iki durumla anlatılamaz.",
        i: "“Ne kadar” sorusu hangisinde var?",
      },
    ],
    cikti: [
      (r) => {
        const [x, u] = pick(r, [
          [250, 100],
          [500, 180],
          [750, 100],
          [100, 255],
          [333, 100],
        ] as [number, number][]);
        const c = Math.trunc((x * u) / 1000);
        return {
          k: yaz(`Serial.println(map(${x}, 0, 1000, 0, ${u}));`),
          c: String(c),
          n: `Oran korunur: ${x} × ${u} / 1000 = ${say((x * u) / 1000)}; map kesri atar.`,
          i: "x, eski aralığın kaçta kaçı?",
        };
      },
      (r) => {
        const x = pick(r, [-20, 40, 130, 300]);
        const c = Math.min(100, Math.max(0, x));
        return {
          k: yaz(`Serial.println(constrain(${x}, 0, 100));`),
          c: String(c),
          n:
            c === x
              ? `${x} zaten aralığın içinde; değişmez.`
              : `${x} aralığın dışında; en yakın sınır olan ${c} döner.`,
          i: "Sonuç 0 ile 100’ün dışına çıkamaz.",
        };
      },
      {
        k: yaz(
          "int okunan = 300;\nSerial.println(okunan * 5 / 1023);\nSerial.println(okunan * 5.0 / 1023.0);",
        ),
        c: "1\n1.47",
        n: "İlk satır tam sayılarla hesaplanır, kesir atılır. İkincide sayılar noktalı olduğu için sonuç 1.47’dir; println iki basamak yazar.",
        i: "Hangi satırda ondalıklı sayı var?",
        t: [["1.47\n1.47", "Tam sayıların bölümü tam sayıdır; kesir atılır."]],
      },
    ],
    bosluk: [
      {
        s: "A0’ı oku ve yüzdeye çevir.",
        k: "int x = ___(A0);\nint yuzde = map(x, 0, ___, 0, 100);",
        a: [["analogRead"], ["1023"]],
        c: "analogRead, 1023",
        n: "analogRead en çok 1023 verir; map’in eski aralığı buna göre yazılır.",
        i: "10 bitin en büyük değeri.",
        t: [
          [0, ["digitalRead"], "digitalRead yalnız 0 ya da 1 verir."],
          [1, ["1024"], "1024 değer vardır ama en büyüğü 1023’tür."],
        ],
      },
      {
        s: "Sonucu 0 ile 255 arasında tut.",
        k: "deger = ___(deger, 0, 255);",
        a: [["constrain"]],
        c: "deger = constrain(deger, 0, 255);",
        n: "constrain alt ve üst sınırı aşan değeri sınıra çeker.",
        i: "Sınırlamak sözcüğünün İngilizcesi.",
        t: [[0, ["map"], "map oranı değiştirir, taşanı kesmez."]],
      },
      {
        s: "Potansiyometrenin orta ucunu bağla.",
        k: "sol uç: GND\norta uç: ___\nsağ uç: 5V",
        a: [["A0", "a0", "A1", "A2", "A3", "A4", "A5"]],
        c: "A0",
        n: "Değişen gerilim orta uçtadır ve analog girişe gider.",
        i: "analogRead’in okuyabildiği bacaklar.",
      },
    ],
    kaynaklar: [
      dil("functions/analog-io/analogRead", "analogRead()"),
      dil("functions/math/map", "map()"),
      ornek("basics/AnalogReadSerial", "Analog Read Serial"),
    ],
  }),
  ders("e05-pwm", {
    neden:
      "Dijital bacak yalnız 0 ya da 5 volt verebilir, ama LED’i yarım parlaklıkta yakabilirsin. PWM bu işi çok hızlı açıp kapatarak yapar.",
    nerede:
      "Ekran parlaklığında, fan ve motor hızında, RGB LED’lerde ve servo denetiminde.",
    hedefler: [
      "Doluluk oranını açıklamak",
      "analogWrite değerini orana çevirmek",
      "PWM bacaklarını doğru kullanmak",
    ],
    on: ["e05-analog-giris"],
    sure: 20,
    zorluk: 3,
    giris: [
      bolum("Çok hızlı yanıp sönmek", [
        "Bir LED’i saniyede yüzlerce kez açıp kapatırsan göz titreme görmez, ortalama parlaklığı görür. Zamanın yarısında açıksa verdiği ışık yarıya iner; göz ışığı düz orantılı algılamadığı için yarıdan daha parlak görünür.",
        "Açık kalınan sürenin bütüne oranına doluluk oranı denir. Yönteme PWM (darbe genişliği modülasyonu) denir.",
      ]),
      bolum(
        "analogWrite",
        "`analogWrite(bacak, değer)` 0 ile 255 arasında sayı alır. Adı yanıltıcıdır: gerçek bir ara gerilim değil, hızlı darbeler üretir.",
        tablo(
          ["Değer", "Doluluk", "Ortalama gerilim"],
          ["0", "%0", "0 V"],
          ["64", "%25", "1,25 V"],
          ["127", "%50", "2,5 V"],
          ["255", "%100", "5 V"],
        ),
      ),
      taslak(
        "Potansiyometreyle parlaklık",
        "Okunan 0–1023, map ile 0–255’e taşınır. Çalıştır ve potansiyometreyi oynat; laboratuvar darbeleri tek tek değil ortalama parlaklık olarak gösterir.",
        `const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  int okunan = analogRead(A0);
  int parlaklik = map(okunan, 0, 1023, 0, 255);
  analogWrite(LED, parlaklik);
  delay(20);
}`,
        undefined,
        {
          sahne: "pot-parlaklik",
          sure: 900,
          olaylar: [{ ms: 400, parca: "v1", deger: 100 }],
          bacak: [
            [300, 9, "oran", 0.5],
            [800, 9, "oran", 1],
          ],
        },
      ),
    ],
    ayrinti: [
      taslak(
        "Yavaşça yanan LED",
        "Parlaklığı döngüyle artır. Adımı büyütürsen geçiş hızlanır ama basamaklar görünür.",
        `void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  for (int p = 0; p <= 255; p += 5) {
    analogWrite(9, p);
    delay(20);
  }
}`,
        undefined,
        { sahne: "pot-parlaklik", sure: 900, bacak: [[210, 9, "oran", 0.2]] },
      ),
      bolum("Göz parlaklığı eşit adımlarla görmez", [
        "analogWrite 128, 255’in yarısı kadar ışık verir ama göze yarıdan çok daha parlak görünür. Göz karanlıktaki farka daha duyarlıdır.",
        "Bu yüzden düzgün görünen geçişlerde değer eşit adımla değil, küçük değerlerde küçük, büyüklerde büyük adımla artırılır.",
      ]),
      bolum("PWM olmayan bacak", [
        "Uno’da yalnız 3, 5, 6, 9, 10 ve 11 PWM verir. Ötekilerde analogWrite, 128’in altını LOW, üstünü HIGH yapar.",
        "LED’in ayarlanmak yerine birden yanıp söndüğünü görürsen bacağın yanında ~ işareti olup olmadığına bak.",
      ]),
    ],
    terimler: [
      [
        "darbe genişliği modülasyonu",
        "pulse-width modulation",
        "Açık kalma süresini değiştirerek ortalama gücü ayarlama yöntemi; PWM yazılır.",
      ],
      [
        "doluluk oranı",
        "duty cycle",
        "Bir darbede açık kalınan sürenin toplam süreye oranı.",
      ],
      [
        "analogWrite",
        "analogWrite",
        "PWM bacağına 0–255 arasında doluluk değeri veren komut.",
      ],
    ],
    hatalar: [
      [
        "analogRead sonucunu doğrudan analogWrite’a vermek",
        "0–1023 aralığı 0–255’e sığmaz; değer taşar ve parlaklık dört kez baştan başlar.",
        "Önce map(okunan, 0, 1023, 0, 255) uygula.",
      ],
      [
        "Parlaklığı 13 numaralı bacakta ayarlamak",
        "13 PWM vermez; LED yalnız yanar ya da söner.",
        "~ işaretli bir bacak seç: 3, 5, 6, 9, 10 ya da 11.",
      ],
      [
        "PWM çıkışını sabit gerilim sanmak",
        "Bacakta hâlâ 0 ve 5 volt vardır; yalnız süreleri değişir. Kararlı gerilim isteyen parça bozuk çalışır.",
        "Gerçek ara gerilim gerekiyorsa DAC ya da süzgeç devresi kullan.",
      ],
    ],
    gercek: [
      "Dizüstü ekranının parlaklığı çoğunlukla arka ışığın PWM oranıyla ayarlanır; düşük oranda telefonla çekilen videoda çizgiler görünmesinin nedeni budur.",
      "Bilgisayar fanı, kartın gönderdiği PWM oranına göre döner: işlemci ısındıkça oran büyür.",
    ],
    kavram: [
      {
        s: "analogWrite(9, 127) yazdın. Bacakta bir anda ölçülebilecek gerilim nedir?",
        d: "0 V ya da 5 V; ortalaması yaklaşık 2,5 V",
        y: {
          "Her an 2,5 V": "Bacak ara gerilim üretmez; hızla açılıp kapanır.",
          "127 V": "127, gerilim değil doluluk değeridir.",
          "Her an 5 V": "Yaklaşık yarısında kapalıdır.",
        },
        n: "PWM iki gerilim arasında gidip gelir; LED ve göz ortalamayı görür.",
        i: "Dijital bacak kaç değer verebilir?",
      },
      {
        s: "Potansiyometreyi baştan sona çevirince LED dört kez sönüp yeniden parlıyor. Neden?",
        d: "0–1023 değeri map yapılmadan analogWrite’a verilmiş",
        y: {
          "LED bozuk": "Düzenli dört tekrar programdan gelir.",
          "Potansiyometre ters bağlı": "Ters bağlantı yalnız yönü değiştirir.",
          "delay çok kısa": "Bekleme bu düzeni yaratmaz.",
        },
        n: "8 bite sığmayan sayı her 256’da baştan başlar: 1024 / 256 = 4.",
        i: "1024’ün içinde kaç tane 256 var?",
      },
      {
        s: "Hangi iş için PWM uygundur?",
        d: "Fanın hızını ayarlamak",
        y: {
          "Butonun durumunu okumak": "Bu bir giriş işidir.",
          "Seri monitöre yazmak": "Seri iletişim ayrı komutlarla yapılır.",
          "Sıcaklık sensörünü okumak": "Okuma analogRead ile yapılır.",
        },
        n: "Fan ortalama güce göre döner; PWM bu ortalamayı ayarlar.",
        i: "Hangisinde çıkış gücü değişiyor?",
      },
    ],
    cikti: [
      (r) => {
        const y = pick(r, [20, 40, 60, 80, 100]);
        return {
          s: `Bu doluluk oranı için analogWrite değeri kaçtır? ${YALNIZ}`,
          k: `doluluk = %${y}\n%100 = 255`,
          c: String((255 * y) / 100),
          n: `255 × ${y} / 100 = ${(255 * y) / 100}.`,
          i: "En büyük değer 255.",
          t: [[String(y), "Değer yüzde değil; 255 üzerinden hesaplanır."]],
        };
      },
      (r) => {
        const x = pick(r, [0, 341, 682, 1023]);
        return {
          k: yaz(`Serial.println(map(${x}, 0, 1023, 0, 255));`),
          c: String((x * 255) / 1023),
          n: `${x} × 255 / 1023 = ${(x * 255) / 1023}.`,
          i: "1023, 255’in yaklaşık dört katıdır.",
        };
      },
      (r) => {
        const y = pick(r, [20, 40, 50, 60, 80]);
        return {
          s: `Ortalama gerilim kaç volt? ${YALNIZ}`,
          k: `Bacak: 5 V, doluluk oranı %${y}`,
          c: say((5 * y) / 100),
          n: `5 × ${y} / 100 = ${say((5 * y) / 100)} V.`,
          i: "Zamanın ne kadarında 5 volt var?",
        };
      },
    ],
    bosluk: [
      {
        s: "LED’i yarım parlaklıkta yak.",
        k: "___(9, 127);",
        a: [["analogWrite"]],
        c: "analogWrite(9, 127);",
        n: "PWM için analogWrite kullanılır; 127 yaklaşık yüzde 50’dir.",
        i: "digitalWrite’ın ara değer alanı.",
        t: [
          [
            0,
            ["digitalWrite"],
            "digitalWrite yalnız yakar ya da söndürür; 127 HIGH sayılır.",
          ],
        ],
      },
      {
        s: "Okumayı PWM aralığına taşı.",
        k: "int p = map(okunan, 0, 1023, 0, ___);",
        a: [["255"]],
        c: "map(okunan, 0, 1023, 0, 255)",
        n: "analogWrite 8 bitlik değer alır: 0–255.",
        i: "8 bitin en büyük değeri.",
        t: [
          [0, ["256"], "256 taşar ve 0 sayılır."],
          [0, ["100"], "analogWrite yüzde değil 0–255 bekler."],
        ],
      },
      {
        s: "PWM bacağının kart üzerindeki işaretini yaz.",
        k: "___9",
        a: [["~"]],
        c: "~9",
        n: "Dalga işareti bacağın PWM verebildiğini gösterir.",
        i: "Dalgaya benzeyen işaret.",
      },
    ],
    kaynaklar: [
      dil("functions/analog-io/analogWrite", "analogWrite()"),
      ornek("basics/Fade", "Fade"),
      sparkfun("pulse-width-modulation", "Pulse Width Modulation"),
    ],
  }),
  ders("e05-seri-monitor", {
    neden:
      "Kartın ekranı yoktur; içinde ne olduğunu ancak o sana yazarsa bilirsin. Seri monitör, hem hata aramanın hem de kartla konuşmanın en kısa yoludur.",
    nerede:
      "Sensör ayarlarken, programın hangi satırda takıldığını ararken ve bilgisayardan karta komut gönderirken.",
    hedefler: [
      "Serial.begin, print ve println kullanmak",
      "Gelen karakteri okuyup karar vermek",
      "Yazdırarak hata aramak",
    ],
    on: ["e05-setup-ve-loop", "e05-dijital-cikis"],
    sure: 20,
    zorluk: 2,
    giris: [
      taslak(
        "Kart yazıyor",
        [
          "`Serial.begin(9600)` iletişimi başlatır; 9600 saniyedeki bit sayısıdır ve iki tarafta da aynı seçilmelidir.",
          "`print` yazıp aynı satırda kalır, `println` yazıp alt satıra geçer.",
        ],
        `void setup() {
  Serial.begin(9600);
  int derece = 24;
  Serial.print("Sicaklik: ");
  Serial.print(derece);
  Serial.println(" C");
  Serial.println("Tamam");
}

void loop() {
}`,
        "Sicaklik: 24 C\nTamam",
      ),
      taslak(
        "Kart dinliyor",
        [
          "`Serial.available()` gelen ama okunmamış karakter sayısını verir. Sıfırdan büyükse `Serial.read()` bir karakter alır.",
          "Laboratuvarda çalıştır, seri kutusuna 1 yazıp gönder. Karşılaştırma '1' ile yapılır: gelen, sayı değil karakterdir.",
        ],
        `void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (Serial.available() > 0) {
    char gelen = Serial.read();
    if (gelen == '1') {
      digitalWrite(13, HIGH);
      Serial.println("acik");
    }
    if (gelen == '0') {
      digitalWrite(13, LOW);
      Serial.println("kapali");
    }
  }
}`,
        "acik\nkapali",
        {
          sahne: "seri-monitor",
          sure: 1000,
          olaylar: [
            { ms: 300, seri: "1\n" },
            { ms: 700, seri: "0\n" },
          ],
          bacak: [[500, 13, "oran", 1]],
        },
      ),
      bolum(
        "Hangi komut ne yapar?",
        "Dört komut çoğu iş için yeterlidir.",
        tablo(
          ["Komut", "Görevi"],
          ["Serial.begin(9600)", "İletişimi başlatır; setup’ta bir kez"],
          ["Serial.print(x)", "Yazar, satırda kalır"],
          ["Serial.println(x)", "Yazar, alt satıra geçer"],
          ["Serial.read()", "Gelen ilk karakteri alır; yoksa -1"],
        ),
      ),
    ],
    ayrinti: [
      taslak(
        "Yazdırarak hata aramak",
        [
          "Program beklediğin gibi davranmıyorsa karar anındaki değerleri yazdır. Aşağıda koşulun neden sağlanmadığı ilk satırda görünür.",
          "Sorunu bulunca bu satırları sil; çok yazı programı yavaşlatır.",
        ],
        `int esik = 500;

void setup() {
  Serial.begin(9600);
  int okunan = 480;
  Serial.print("okunan=");
  Serial.print(okunan);
  Serial.print(" esik=");
  Serial.println(esik);
  if (okunan > esik) {
    Serial.println("LED yanmali");
  } else {
    Serial.println("esigin altinda");
  }
}

void loop() {
}`,
        "okunan=480 esik=500\nesigin altinda",
      ),
      bolum("Karakter ile sayı", [
        "'1' karakterinin değeri 49’dur. Rakamı sayıya çevirmek için '0' çıkarılır: gelen - '0'. '7' - '0' sonucu 7’dir.",
        "Birden çok basamaklı sayı bekliyorsan Serial.parseInt() karakterleri toplayıp sayı döndürür.",
      ]),
      bolum("Anlamsız işaretler görürsen", [
        "Gerçek kartta seri monitörün hızı Serial.begin’deki sayıdan farklıysa anlamsız işaretler çıkar. İki tarafta da aynı hızı seç.",
        "Laboratuvarda bu ayar otomatiktir. Kart Türkçe harfleri birden çok bayt olarak gönderdiği için örneklerde çıktı metinleri Türkçe karaktersiz yazıldı.",
      ]),
    ],
    terimler: [
      [
        "seri iletişim",
        "serial communication",
        "Verinin tek hattan bit bit, sırayla gönderilmesi.",
      ],
      [
        "seri monitör",
        "serial monitor",
        "Kartın gönderdiği yazıları gösteren ve karta yazı gönderen pencere.",
      ],
      [
        "baud hızı",
        "baud rate",
        "Seri hattın hızı; bu dersteki kullanımda saniyedeki bit sayısı.",
      ],
    ],
    hatalar: [
      [
        "Serial.begin yazmadan print kullanmak",
        "İletişim başlatılmadığı için yazılanlar gitmez; monitör boş kalır.",
        "setup içine Serial.begin(9600); ekle.",
      ],
      [
        "Gelen karakteri 1 sayısıyla karşılaştırmak",
        "gelen == 1 hiçbir zaman doğru olmaz; '1' karakterinin değeri 49’dur.",
        "Tek tırnak kullan: gelen == '1'.",
      ],
      [
        "loop içinde beklemeden sürekli yazdırmak",
        "Saniyede yüzlerce satır akar, okunmaz ve program yavaşlar.",
        "Araya delay koy ya da yalnız değer değişince yazdır.",
      ],
    ],
    gercek: [
      "Bir hava istasyonu kartı her dakika “24.5;61” gibi bir satır yazar; bilgisayardaki Python programı satırı okuyup dosyaya kaydeder.",
      "Sahada çalışmayan cihaza dizüstü bağlanır; açılışta yazdığı “sensor yok” satırı arızayı kutuyu açmadan gösterir.",
    ],
    kavram: [
      {
        s: "Program çalışıyor, LED yanıyor ama seri monitör boş. İlk neye bakarsın?",
        d: "setup’ta Serial.begin var mı",
        y: {
          "LED’in direncine": "LED yanıyor; ayrıca seri iletişimle ilgisi yok.",
          "loop’un adına": "Yanlış olsaydı program derlenmezdi.",
          "Potansiyometrenin konumuna": "Yazma işini etkilemez.",
        },
        n: "İletişim başlatılmadan print çağrılarının etkisi olmaz.",
        i: "Hattı açan komut hangisi?",
      },
      {
        s: "Serial.read() neden '1' ile karşılaştırılır, 1 ile değil?",
        d: "Klavyeden gelen şey rakamın karakteridir",
        y: {
          "Sayılar gönderilemediği için":
            "Gönderilebilir; ama yazı olarak gelen karakterdir.",
          "Tırnaksız yazım derlenmediği için": "Derlenir ama koşul sağlanmaz.",
          "Uno yalnız harf okuduğu için": "Rakamların karakterlerini de okur.",
        },
        n: "'1' karakterinin sayısal değeri 49’dur; 1 ile eşit değildir.",
        i: "Tek tırnak C++’ta ne anlama gelir?",
      },
      {
        s: "Serial.available() 0 döndürüyor. Anlamı nedir?",
        d: "Okunmayı bekleyen karakter yok",
        y: {
          "Bağlantı koptu": "Bağlantı sürerken de 0 olabilir.",
          "0 karakteri geldi": "O zaman 1 döndürürdü.",
          "Kart meşgul": "Bu değer meşguliyeti göstermez.",
        },
        n: "Bekleyen karakter sayısıdır; 0 ise okunacak bir şey yoktur.",
        i: "Dönen değer bir sayım.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 2, 9), int(r, 2, 9)];
        return {
          k: yaz(
            `Serial.print(${a});\nSerial.print(${b});\nSerial.println(${a} + ${b});\nSerial.println("bitti");`,
          ),
          c: `${a}${b}${a + b}\nbitti`,
          n: "print satır atlamaz; üç sayı yan yana yazılır. println’den sonra alt satıra geçilir.",
          i: "Hangi komut alt satıra geçiyor?",
          t: [[`${a}\n${b}\n${a + b}\nbitti`, "print alt satıra geçmez."]],
        };
      },
      (r) => {
        const d = int(r, 2, 9);
        return {
          k: yaz(
            `char gelen = '${d}';\nint sayi = gelen - '0';\nSerial.println(sayi * 10);`,
          ),
          c: String(d * 10),
          n: `'${d}' − '0' = ${d}; ${d} × 10 = ${d * 10}.`,
          i: "'0' çıkarmak karakteri sayıya çevirir.",
        };
      },
      {
        k: yaz(
          'char gelen = \'1\';\nif (gelen == 1) {\n  Serial.println("acik");\n} else {\n  Serial.println("eslesmedi");\n}',
        ),
        c: "eslesmedi",
        n: "'1' karakterinin değeri 49’dur; 1 sayısına eşit değildir.",
        i: "Tırnaklı 1 ile tırnaksız 1 aynı mı?",
        t: [["acik", "Karakter ile sayı karıştırılmış; '1' 49’dur."]],
      },
    ],
    bosluk: [
      {
        s: "İletişimi başlat ve bir satır yaz.",
        k: 'Serial.___(9600);\nSerial.___("Hazir");',
        a: [["begin"], ["println"]],
        c: "begin, println",
        n: "begin hattı açar, println satırı bitirerek yazar.",
        i: "Başlamak sözcüğünün İngilizcesi ve satır (ln) atlayan yazma komutu.",
        t: [[1, ["print"], "print alt satıra geçmez."]],
      },
      {
        s: "Karakter geldiyse oku.",
        k: "if (Serial.___() > 0) {\n  char c = Serial.___();\n}",
        a: [["available"], ["read"]],
        c: "available, read",
        n: "Önce bekleyen var mı diye sorulur, sonra bir karakter alınır.",
        i: "“Mevcut” ve “oku”.",
      },
      {
        s: "Gelen karakter 0 rakamıysa söndür.",
        k: "if (gelen == ___) digitalWrite(13, LOW);",
        a: [["'0'", "48"]],
        c: "gelen == '0'",
        n: "Karakter değişmezi tek tırnakla yazılır.",
        i: "Tırnak türüne dikkat et.",
        t: [
          [0, ["0"], "0 sayısı, '0' karakteriyle aynı değildir."],
          [
            0,
            ['"0"'],
            "Çift tırnak metindir; tek karakter için tek tırnak kullan.",
          ],
        ],
      },
    ],
    kaynaklar: [
      dil("functions/communication/serial/print", "Serial.print()"),
      dil("functions/communication/serial/available", "Serial.available()"),
    ],
  }),
);
