/**
 * Elektronik ve Arduino soru bankası (0.9.7). Programlar tools/egitim/arduino-dogrula.mjs ile gerçek derleyicide,
 * devre soruları aynı araçta benzetimin çözücüsüyle sınanır.
 */
import { kur } from "../devre/sahneler.ts";
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("elektronik");
const t = tahminKur("elektronik", "Seri monitörde ne görünür?");
/** Yalnız setup'ı olan kısa program. */
const p = (govde: string, once = "") =>
  `${once ? `${once}\n\n` : ""}void setup() {\n  Serial.begin(9600);\n${govde
    .split("\n")
    .map((s) => (s ? `  ${s}` : s))
    .join("\n")}\n}\n\nvoid loop() {\n}`;

export const HATALAR: HataSorusu[] = [
  h(
    "loop-adi",
    "e05-setup-ve-loop",
    "Kolay",
    "derleme",
    "Program derlensin ve bir kez Hazir yazsın.",
    `void setup() {
  Serial.begin(9600);
  Serial.println("Hazir");
}

void Loop() {
}`,
    6,
    "Hazir",
    ["void loop() {", "int Loop() {", "void main() {"],
    [
      "Arduino küçük harfle yazılmış loop fonksiyonunu arar.",
      "loop bir sayı döndürmelidir.",
      "Program main adlı fonksiyonla başlamalıdır.",
    ],
    "C++ büyük küçük harfi ayırır. Loop başka bir addır; gizli main, loop fonksiyonunu bulamaz ve program bağlanmaz.",
  ),
  h(
    "digitalwrite-yazim",
    "e05-dijital-cikis",
    "Kolay",
    "derleme",
    "13 numaralı bacak yüksek yapılsın ve yandi yazılsın.",
    p(
      'pinMode(13, OUTPUT);\ndigitalwrite(13, HIGH);\nSerial.println("yandi");',
    ),
    4,
    "yandi",
    [
      "digitalWrite(13, HIGH);",
      "digitalwrite(13, 1);",
      "DigitalWrite(13, HIGH);",
    ],
    [
      "Komutun adında W harfi büyük yazılır.",
      "HIGH yerine 1 yazılmalıdır.",
      "Komutun ilk harfi de büyük olmalıdır.",
    ],
    "Arduino komutları tam olarak tanımlandığı gibi yazılır: digitalWrite. Harf büyüklüğü değişince derleyici bu adı bulamaz.",
  ),
  h(
    "noktali-virgul",
    "e05-seri-monitor",
    "Kolay",
    "derleme",
    "Seri monitöre 24 C yazılsın.",
    p('int derece = 24\nSerial.print(derece);\nSerial.println(" C");'),
    3,
    "24 C",
    ["int derece = 24;", "int derece == 24;", "int derece = 24:"],
    [
      "Satırın sonunda noktalı virgül yok.",
      "Değer verirken çift eşittir kullanılmalıydı.",
      "Satır iki nokta ile bitmelidir.",
    ],
    "Her bildirim noktalı virgülle biter. Derleyici eksikliği çoğu kez bir sonraki satırda fark eder; bu yüzden bir üst satıra da bak.",
  ),
  h(
    "sayac-yerel",
    "e05-setup-ve-loop",
    "Orta",
    "mantik",
    "Üç turda 1, 2 ve 3 yazılsın.",
    `void tur() {
  int sayac = 0;
  sayac++;
  Serial.println(sayac);
}

void setup() {
  Serial.begin(9600);
  tur();
  tur();
  tur();
}

void loop() {
}`,
    2,
    "1\n2\n3",
    ["static int sayac = 0;", "int sayac = 1;", "const int sayac = 0;"],
    [
      "Değişken her çağrıda yeniden sıfırdan başlıyor.",
      "Sayaç yanlış sayıdan başlatılmış.",
      "Sayacın değişmez olması gerekiyordu.",
    ],
    "Fonksiyonun içindeki sıradan değişken her çağrıda yeniden oluşur. static yazınca ya da tanımı dışarı taşıyınca değer çağrılar arasında korunur.",
  ),
  h(
    "tam-bolme",
    "e06-sicaklik",
    "Orta",
    "mantik",
    "307 okuması 1.50 volt olarak yazılsın.",
    p(
      "int okunan = 307;\nfloat volt = okunan * 5 / 1023;\nSerial.println(volt);",
    ),
    4,
    "1.50",
    [
      "float volt = okunan * 5.0 / 1023.0;",
      "float volt = okunan / 1023 * 5;",
      "int volt = okunan * 5 / 1023;",
    ],
    [
      "Üç tam sayıyla yapılan işlemde kesir atılıyor.",
      "Önce bölüp sonra çarpmak gerekiyordu.",
      "Sonuç int değişkende tutulmalıydı.",
    ],
    "Sonuç float değişkene yazılsa da hesap tam sayılarla yapılır: 1535 / 1023 = 1. Sayılardan biri noktalı olunca bölme kesirli yapılır.",
  ),
  h(
    "karakter-sayi",
    "e05-seri-monitor",
    "Orta",
    "mantik",
    "Gelen karakter 1 olduğunda acik yazılsın.",
    p(
      'char gelen = \'1\';\nif (gelen == 1) {\n  Serial.println("acik");\n} else {\n  Serial.println("bilinmiyor");\n}',
    ),
    4,
    "acik",
    ["if (gelen == '1') {", "if (gelen = 0) {", "if (gelen == '0') {"],
    [
      "Karakter, tırnaksız 1 sayısıyla karşılaştırılmış.",
      "Karşılaştırmada tek eşittir kullanılmalıydı.",
      "Gelen karakter 0 ile karşılaştırılmalıydı.",
    ],
    "'1' karakterinin sayısal değeri 49’dur ve 1 sayısına eşit değildir. Karakteri karakterle karşılaştırmak için tek tırnak kullanılır.",
  ),
  h(
    "analogread-map",
    "e05-pwm",
    "Orta",
    "mantik",
    "1023 okuması en yüksek parlaklığa, 255 değerine çevrilsin.",
    p(
      "int okunan = 1023;\nint parlaklik = map(okunan, 0, 255, 0, 1023);\nSerial.println(parlaklik);",
    ),
    4,
    "255",
    [
      "int parlaklik = map(okunan, 0, 1023, 0, 255);",
      "int parlaklik = map(okunan, 0, 1023, 255, 0);",
      "int parlaklik = okunan * 4;",
    ],
    [
      "Eski ve yeni aralık yer değiştirmiş.",
      "Yeni aralık büyükten küçüğe yazılmalıydı.",
      "Okunan değer dörtle çarpılmalıydı.",
    ],
    "map önce sayının geldiği aralığı, sonra gideceği aralığı ister. analogRead 0–1023 verir, analogWrite 0–255 bekler.",
  ),
  h(
    "ohm-ters",
    "e01-ohm-kanunu",
    "Kolay",
    "mantik",
    "9 V ve 450 Ω için akım miliamper olarak 20 yazılsın.",
    p(
      "float volt = 9.0;\nfloat ohm = 450.0;\nfloat amper = ohm / volt;\nSerial.println(amper * 1000, 0);",
    ),
    5,
    "20",
    [
      "float amper = volt / ohm;",
      "float amper = volt * ohm;",
      "float amper = volt + ohm;",
    ],
    [
      "Bölme ters yazılmış; gerilim dirence bölünür.",
      "Akımı bulmak için gerilim ile direnç çarpılır.",
      "Akımı bulmak için iki değer toplanır.",
    ],
    "Akım = gerilim / direnç. Bölme ters olunca direnç büyüdükçe akım büyür; sonuç 50.000 mA gibi olanaksız bir sayı çıkar.",
  ),
  h(
    "led-direnci",
    "e03-led-ve-direnc",
    "Orta",
    "mantik",
    "5 V, 2 V’luk LED ve 20 mA için 150 ohm yazılsın.",
    p(
      "float kaynak = 5.0;\nfloat led = 2.0;\nfloat akim = 0.02;\nSerial.println(kaynak / akim, 0);",
    ),
    6,
    "150",
    [
      "Serial.println((kaynak - led) / akim, 0);",
      "Serial.println((kaynak + led) / akim, 0);",
      "Serial.println(led / akim, 0);",
    ],
    [
      "LED’in kullandığı gerilim çıkarılmamış.",
      "LED’in gerilimi kaynağa eklenmeliydi.",
      "Dirençte yalnız LED’in gerilimi vardır.",
    ],
    "Direncin üzerinde kaynak ile LED’in farkı kalır: 3 volt. 3 / 0,02 = 150 ohm. LED’i hesaba katmazsan 250 ohm bulur ve sönük yanan bir LED elde edersin.",
  ),
  h(
    "dizi-siniri",
    "e06-sirali-led",
    "Zor",
    "calisma",
    "Dört bacak numarası yazılsın.",
    `const int LEDLER[] = {12, 11, 10, 9};

void setup() {
  Serial.begin(9600);
  for (int i = 0; i <= 4; i++) {
    Serial.println(LEDLER[i]);
  }
}

void loop() {
}`,
    5,
    "12\n11\n10\n9",
    [
      "for (int i = 0; i < 4; i++) {",
      "for (int i = 1; i <= 4; i++) {",
      "for (int i = 0; i <= 5; i++) {",
    ],
    [
      "Döngü bir tur fazla dönüp dizinin dışını okuyor.",
      "Dizinin ilk sıra numarası 1 olmalıydı.",
      "Döngünün bir tur daha dönmesi gerekiyordu.",
    ],
    "Dört elemanlı dizinin sıra numaraları 0–3’tür. LEDLER[4] dizinin dışındadır; laboratuvar programı durdurur, gerçek kartta ise rastgele bir bacak numarası okunabilir.",
  ),
  h(
    "onceki-guncelleme",
    "e06-buton-sayaci",
    "Zor",
    "mantik",
    "1 değerinden 0 değerine iki geçiş sayılsın ve 2 yazılsın.",
    p(
      "int okunan[] = {1, 0, 0, 1, 0, 0};\nint onceki = 1;\nint sayac = 0;\nfor (int i = 0; i < 6; i++) {\n  if (onceki == 1 && okunan[i] == 0) sayac++;\n  onceki = 1;\n}\nSerial.println(sayac);",
    ),
    8,
    "2",
    ["onceki = okunan[i];", "onceki = 0;", "okunan[i] = onceki;"],
    [
      "Önceki değer gerçek okumayla yenilenmiyor.",
      "Önceki değer her turda 0 yapılmalıydı.",
      "Okunan değer eskisiyle değiştirilmeliydi.",
    ],
    "Geçişi yakalamak için bu turun değeri bir sonraki tura aktarılır. onceki hep 1 kalırsa buton basılı tutulduğu her tur yeni basış sayılır.",
  ),
  h(
    "millis-yenile",
    "e06-millis",
    "Zor",
    "mantik",
    "500 ms aralıkla çalışan iş, bu anlarda 2 kez yapılsın.",
    p(
      "long anlar[] = {200, 500, 700, 900, 1000};\nlong son = 0;\nint kez = 0;\nfor (int i = 0; i < 5; i++) {\n  if (anlar[i] - son >= 500) {\n    son = 0;\n    kez++;\n  }\n}\nSerial.println(kez);",
    ),
    8,
    "2",
    ["  son = anlar[i];", "  son = 500 - 500;", "  son = -anlar[i];"],
    [
      "Son zaman, işin yapıldığı an ile yenilenmiyor.",
      "Son zaman 500’den 500 çıkarılarak bulunmalıydı.",
      "Son zaman eksi işaretiyle saklanmalıydı.",
    ],
    "Karşılaştırılan, son işten beri geçen süredir. son yenilenmezse fark hep büyür ve iş her turda yapılır.",
  ),
  h(
    "histerezis",
    "e06-sicaklik",
    "Zor",
    "mantik",
    "31, 29 ve 28 derecede fan açık kalsın: 111.",
    p(
      "int olcum[] = {31, 29, 28};\nbool fan = false;\nfor (int i = 0; i < 3; i++) {\n  if (olcum[i] > 30) fan = true;\n  if (olcum[i] < 30) fan = false;\n  Serial.print(fan);\n}\nSerial.println();",
    ),
    7,
    "111",
    [
      "if (olcum[i] < 27) fan = false;",
      "if (olcum[i] < 31) fan = false;",
      "if (olcum[i] > 27) fan = false;",
    ],
    [
      "Açma ve kapama aynı eşiği kullanıyor.",
      "Kapama eşiği açma eşiğinden büyük olmalıydı.",
      "Kapama koşulunda büyüktür işareti olmalıydı.",
    ],
    "Kapama eşiği açmadan belirgin biçimde düşük seçilir. Arada kalan 27–30 derecede fan önceki durumunu korur ve durmadan açılıp kapanmaz.",
  ),
  h(
    "mantik-isareti",
    "e04-mantik-kapilari",
    "Orta",
    "mantik",
    "Kapı kapalı değilken asansör dur yazsın.",
    p(
      'bool kapiKapali = false;\nbool dugme = true;\nif (kapiKapali || dugme) {\n  Serial.println("kalk");\n} else {\n  Serial.println("dur");\n}',
    ),
    5,
    "dur",
    [
      "if (kapiKapali && dugme) {",
      "if (!kapiKapali && dugme) {",
      "if (kapiKapali != dugme) {",
    ],
    [
      "İki koşulun da sağlanması gerekirken biri yeterli sayılmış.",
      "Kapının açık olması koşul olmalıydı.",
      "Koşulların birbirinden farklı olması aranmalıydı.",
    ],
    "“Kapı kapalı ve düğmeye basılmış” cümlesi VE işlemidir. || yazınca kapı açıkken de düğmeye basmak asansörü kaldırır.",
  ),
];

export const TAHMINLER: TahminSorusu[] = [
  t(
    "acik-devre",
    "e00-kapali-devre",
    "Kolay",
    `pil: 9 V
anahtar: açık
direnç: 450 Ω`,
    ["0 mA", "20 mA", "9 mA", "450 mA"],
    "Anahtar açık olduğu için halka kesiktir. Seri devrede tek bir kopukluk bile her yerdeki akımı sıfır yapar.",
    "Dirençten kaç mA geçer?",
    {
      devre: kur(
        `p1 pil 320 340 9
         s1 anahtar 200 160
         r1 direnc 420 160 450`,
        "p1.a-s1.a s1.b-r1.a r1.b-p1.b",
      ),
      olc: ["r1", "akim", 0],
    },
  ),
  t(
    "birim-cevirme",
    "e00-elektrik-nedir",
    "Kolay",
    p("float amper = 0.035;\nSerial.println(amper * 1000, 0);"),
    ["35", "3.5", "350", "0.035"],
    "Bir amper bin miliamperdir. 0,035 × 1000 = 35; ikinci sayı 0 olduğu için ondalık basamak yazılmaz.",
  ),
  t(
    "ohm-akim",
    "e01-ohm-kanunu",
    "Kolay",
    `pil: 12 V
direnç: 1 kΩ`,
    ["12 mA", "83 mA", "1,2 mA", "120 mA"],
    "Volt / kiloohm doğrudan miliamper verir: 12 / 1 = 12 mA. Direnç on kat büyüseydi akım on kat azalırdı.",
    "Dirençten yaklaşık kaç mA geçer?",
    {
      devre: kur(
        `p1 pil 320 320 12
         r1 direnc 320 180 1000`,
        "p1.a-r1.a r1.b-p1.b",
      ),
      olc: ["r1", "akim", 0.012],
    },
  ),
  t(
    "guc-kiyas",
    "e01-guc",
    "Orta",
    p(
      "float volt = 5.0;\nfloat ohm = 100.0;\nfloat akim = volt / ohm;\nSerial.println(volt * akim);",
    ),
    ["0.25", "0.05", "500.00", "20.00"],
    "Akım 5 / 100 = 0,05 amper, güç 5 × 0,05 = 0,25 watt olur. println ondalıklı sayıyı iki basamakla yazar.",
  ),
  t(
    "seri-gerilim",
    "e02-seri-baglanti",
    "Orta",
    `pil: 9 V
birinci direnç: 1 kΩ
ikinci direnç: 2 kΩ`,
    ["6 V", "3 V", "9 V", "4,5 V"],
    "Akım ortaktır: 9 / 3000 = 3 mA. İkinci dirençte 0,003 × 2000 = 6 volt kalır; büyük direnç gerilimin büyük payını alır.",
    "İkinci direncin (2 kΩ) uçları arasında yaklaşık kaç volt var?",
    {
      devre: kur(
        `p1 pil 320 320 9
         r1 direnc 220 160 1000
         r2 direnc 420 160 2000`,
        "p1.a-r1.a r1.b-r2.a r2.b-p1.b",
      ),
      olc: ["r2", "gerilim", 6],
    },
  ),
  t(
    "paralel-akim",
    "e02-paralel-baglanti",
    "Orta",
    `pil: 6 V
birinci kol: 1 kΩ
ikinci kol: 2 kΩ`,
    ["9 mA", "2 mA", "6 mA", "3 mA"],
    "Her kolun üzerinde 6 volt vardır: 6 mA ve 3 mA. Pil iki kolun toplamını verir. Dirençler seri olsaydı yalnız 2 mA geçerdi.",
    "Pilden toplam yaklaşık kaç mA çekilir?",
    {
      devre: kur(
        `p1 pil 320 400 6
         r1 direnc 320 140 1000
         r2 direnc 320 260 2000`,
        "p1.a-r1.a r1.b-p1.b p1.a-r2.a r2.b-p1.b",
      ),
      olc: ["p1", "akim", 0.009],
    },
  ),
  t(
    "bolucu",
    "e02-gerilim-bolucu",
    "Orta",
    `pil: 5 V
üst direnç: 1 kΩ
alt direnç: 4 kΩ`,
    ["4 V", "1 V", "2,5 V", "5 V"],
    "Çıkış, eksi tarafa bağlı 4 kΩ üzerindedir: 5 × 4000 / 5000 = 4 volt. 1 volt, öteki direncin payıdır.",
    "1 kΩ ile 4 kΩ’un birleştiği nokta ile pilin eksi ucu arasında yaklaşık kaç volt var?",
    {
      devre: kur(
        `p1 pil 320 320 5
         r1 direnc 220 160 1000
         r2 direnc 420 160 4000`,
        "p1.a-r1.a r1.b-r2.a r2.b-p1.b",
      ),
      olc: ["r2", "gerilim", 4],
    },
  ),
  t(
    "led-ters",
    "e03-led-ve-direnc",
    "Orta",
    `pil: 9 V
direnç: 470 Ω
LED: artı ucu pilin eksisine bağlı`,
    ["0 mA", "15 mA", "19 mA", "4 mA"],
    "Pilin artısından gelen akım LED’in eksi ucuna varıyor. LED ters olduğu için akım geçirmez; bacaklarını çevirince yaklaşık 15 mA geçer.",
    "LED’den yaklaşık kaç mA geçer?",
    {
      devre: kur(
        `p1 pil 320 320 9
         r1 direnc 220 160 470
         d1 led 420 160 0 kirmizi`,
        "p1.a-r1.a r1.b-d1.b d1.a-p1.b",
      ),
      olc: ["d1", "akim", 0],
    },
  ),
  t(
    "transistor-kapali",
    "e03-transistor",
    "Zor",
    `pil: 9 V
direnç: 470 Ω
LED: kolektöre bağlı
transistörün bazı: pilin eksisine bağlı`,
    [
      "Yanmaz; baz akımı yok",
      "Yanar; yol tamam",
      "Yanar ama yarım parlak",
      "LED aşırı akımdan bozulur",
    ],
    "Baz doğrudan pilin eksisine bağlı olduğundan baz ile emiter arasında gerilim yoktur. Baz akımı olmadan kolektörden emitere yol açılmaz.",
    "LED ne yapar?",
    {
      devre: kur(
        `p1 pil 320 420 9
         r1 direnc 160 120 470
         d1 led 300 120 0 kirmizi
         q1 transistor 460 220`,
        "p1.a-r1.a r1.b-d1.a d1.b-q1.k q1.e-p1.b q1.b-p1.b",
      ),
      olc: ["d1", "akim", 0],
    },
  ),
  t(
    "bit-sayisi",
    "e04-dijital-ve-analog",
    "Orta",
    p(
      "int besBit = 2 * 2 * 2 * 2 * 2;\nint onBit = besBit * besBit;\nSerial.println(onBit - 1);",
    ),
    ["1023", "1024", "63", "511"],
    "On bit 2 üssü 10, yani 1024 ayrı değer verir. Sayma 0’dan başladığı için en büyüğü 1023’tür; analogRead’in üst sınırı budur.",
  ),
  t(
    "ozel-veya",
    "e04-mantik-kapilari",
    "Zor",
    p(
      "Serial.print(0 ^ 0);\nSerial.print(0 ^ 1);\nSerial.print(1 ^ 0);\nSerial.println(1 ^ 1);",
    ),
    ["0110", "0001", "0111", "1001"],
    "Sıra 00, 01, 10, 11’dir. ÖZEL VEYA girişler farklıyken 1 verir; 0001 VE’nin, 0111 VEYA’nın sonucudur.",
  ),
  t(
    "bellek-hesabi",
    "e04-mikrodenetleyici",
    "Kolay",
    p(
      "int olcumSayisi = 500;\nint unodaBayt = olcumSayisi * 2;\nSerial.println(2048 - unodaBayt);",
    ),
    ["1048", "1548", "48", "1000"],
    "Uno’da int 2 bayttır; 500 ölçüm 1000 bayt tutar. 2048 baytlık veri belleğinde geriye 1048 bayt kalır.",
  ),
  t(
    "loop-artis",
    "e05-setup-ve-loop",
    "Kolay",
    `int x = 10;

void setup() {
  Serial.begin(9600);
  x = 5;
}

void loop() {
  if (x < 8) Serial.println(x);
  x++;
}`,
    ["5\n6\n7", "10", "5\n5\n5", "6\n7\n8"],
    "setup loop’tan önce çalışıp x’i 5 yapar. loop her turda yazar, sonra artırır; x 8 olunca koşul yanlış kalır.",
  ),
  t(
    "pullup-okuma",
    "e05-dijital-giris",
    "Orta",
    p(
      'int okunan = HIGH;   // INPUT_PULLUP, butona basılmıyor\nif (okunan == LOW) {\n  Serial.println("basili");\n} else {\n  Serial.println("bos");\n}',
    ),
    ["bos", "basili", "HIGH", "1"],
    "INPUT_PULLUP kipinde bırakılmış buton HIGH okunur. Basılı olmak LOW demektir; koşul sağlanmaz ve else bölümü çalışır.",
  ),
  t(
    "map-ters",
    "e06-servo",
    "Zor",
    p(
      "Serial.println(map(256, 0, 1024, 180, 0));\nSerial.println(map(1024, 0, 1024, 180, 0));",
    ),
    ["135\n0", "45\n180", "45\n0", "135\n180"],
    "Aralık ters olduğundan 0 okuması 180 verir. 256, yolun dörtte biridir: 180 − 45 = 135. En büyük okuma 0 dereceye karşılık gelir.",
  ),
  t(
    "yaklasma",
    "e06-robot-el",
    "Zor",
    p(
      "int aci = 20;\nint hedef = 24;\nfor (int i = 0; i < 10; i++) {\n  if (i == 6) hedef = 20;\n  if (aci < hedef) aci++;\n  else if (aci > hedef) aci--;\n}\nSerial.println(aci);",
    ),
    ["20", "24", "30", "21"],
    "Açı dört turda 24’e varır ve iki tur bekler. Altıncı sırada hedef 20 olunca kalan dört turda geri iner: 23, 22, 21, 20.",
  ),
];
