/** Elektronik ve Arduino terimlerinin sözlük ekleri (0.9.7): örnek, neden, sık hata ve karıştırılan kavram. Taslak örnekler arduino-dogrula.mjs ile derlenir. */
import { terimEki } from "./terimEkleri.ts";
import type { TerimEki } from "./terimler.ts";

const t = terimEki;

export const ELEKTRONIK_TERIMLERI: Record<string, TerimEki> = {
  "elektronik|voltage": t(
    "9 V pil: iki ucu arasında 9 volt fark",
    "Akımı başlatan etkendir. Kaynak seçerken önce buna bakılır.",
    "“Telden 5 volt geçiyor” demek. Geçen akımdır; gerilim iki nokta arasındadır.",
    [
      "elektronik|current",
      "Gerilim iki nokta arasındaki farktır, akım bir noktadan geçendir.",
    ],
  ),
  "elektronik|current": t(
    "9 V / 450 Ω = 0,02 A = 20 mA",
    "Parçanın yanıp yanmayacağını ve pilin ne kadar dayanacağını belirler.",
    "Akımın LED’de harcanıp azaldığını sanmak. Seri devrede her yerde aynıdır.",
    [
      "elektronik|voltage",
      "Gerilim olmadan akım olmaz; ama açık devrede gerilim varken akım sıfırdır.",
    ],
  ),
  "elektronik|resistance": t(
    "Aynı pilde 1 kΩ yerine 2 kΩ: akım yarıya iner",
    "Akımı güvenli bir düzeye indirmenin en basit yoludur.",
    "Büyük dirençten daha çok akım geçtiğini sanmak.",
  ),
  "elektronik|milliampere": t(
    "20 mA = 0,020 A",
    "Küçük devrelerin akımı bu birimle rahat okunur.",
    "Ohm kanununda miliamperi çevirmeden kullanmak. Sonuç bin kat şaşar.",
  ),
  "elektronik|closed circuit": t(
    "pil + → anahtar (kapalı) → direnç → LED → pil −",
    "Akım yalnız tamamlanmış yolda geçer.",
    "LED’in tek bacağını bağlayıp yanmasını beklemek.",
    [
      "elektronik|short circuit",
      "Kapalı devrede akım parçaların içinden geçer; kısa devrede parçaları atlar.",
    ],
  ),
  "elektronik|open circuit": t(
    "anahtar açık → her yerde 0 mA",
    "Çalışmayan devrede ilk aranacak durumdur: yol bir yerde kesiktir.",
    "Devre çalışmayınca parçayı bozuk sanıp kabloya bakmamak.",
  ),
  "elektronik|short circuit": t(
    "pil + ile pil − tek kabloyla birleşir",
    "Pili ve kabloyu ısıtır; gerçek devrede yangın çıkarabilir.",
    "Kabloyu denerken pilin iki ucunu doğrudan birbirine değdirmek.",
  ),
  "elektronik|ground": t(
    "Arduino GND ile LED’in eksi ucu birleşir",
    "Bütün gerilimler bu noktaya göre ölçülür; parçaların dönüş yoludur.",
    "İki kartı bağlarken GND’leri birleştirmemek. Sinyal anlamsızlaşır.",
  ),
  "elektronik|ohm's law": t(
    "R = U / I\n3 V / 0,02 A = 150 Ω",
    "Üç değerden ikisi bilinince üçüncüsü bulunur.",
    "Bölmeyi ters yazmak. Direnç artınca akımın azaldığını denetle.",
  ),
  "elektronik|direct proportion": t(
    "Direnç aynı kalır:\n5 V → 5 mA\n10 V → 10 mA",
    "Bir değer değişince ötekinin ne olacağını hesap yapmadan söylersin.",
    "Akım ile direncin de doğru orantılı olduğunu sanmak. Onlar ters orantılıdır.",
  ),
  "elektronik|kilohm": t(
    "4,7 kΩ = 4700 Ω",
    "Volt / kiloohm doğrudan miliamper verir.",
    "Hesapta 4,7 kΩ yerine 4,7 yazıp sonucu amper sanmak.",
  ),
  "elektronik|power": t(
    "9 V × 0,02 A = 0,18 W",
    "Parçanın ne kadar ısınacağını gösterir.",
    "Yalnız direnç değerine bakıp gücünü seçmemek. Çeyrek wattlık direnç fazlasında yanar.",
  ),
  "elektronik|watt": t(
    "0,25 W = 250 mW",
    "Parçaların dayanma sınırı bu birimle yazılır.",
    "Wattı pilin sığası sanmak. Watt anlık harcamadır.",
    [
      "elektronik|milliampere-hour",
      "Watt ne kadar hızlı harcadığını, mAh pilde ne kadar olduğunu anlatır.",
    ],
  ),
  "elektronik|milliampere-hour": t(
    "500 mAh / 25 mA = 20 saat",
    "Pilin devreyi yaklaşık kaç saat besleyeceğini bulursun.",
    "Sonucu kesin süre saymak. Sıcaklık ve pilin yaşı süreyi kısaltır.",
  ),
  "elektronik|series circuit": t(
    "1 kΩ + 2 kΩ = 3 kΩ, akım ortak",
    "Akımı sınırlamak ve gerilimi bölmek için kullanılır.",
    "İkinci parçadan daha az akım geçtiğini sanmak.",
    ["elektronik|parallel circuit", "Seride akım, paralelde gerilim ortaktır."],
  ),
  "elektronik|equivalent resistance": t(
    "seri: 100 + 200 = 300 Ω\nparalel iki 100 Ω: 50 Ω",
    "Karmaşık devreyi tek dirence indirip akımı hesaplarsın.",
    "Paralel dirençleri toplamak. Paralel bağlanınca toplam küçülür.",
  ),
  "elektronik|voltage drop": t(
    "3 mA × 2 kΩ = 6 V",
    "Gerilimin hangi parçada kaldığını gösterir.",
    "Düşen gerilimin kaybolduğunu sanmak. Seri parçaların toplamı kaynağa eşittir.",
  ),
  "elektronik|parallel circuit": t(
    "iki LED, her biri kendi direnciyle aynı pile",
    "Bir kol bozulunca ötekiler çalışmayı sürdürür. Evdeki prizler böyledir.",
    "Paralel LED’lere tek direnç koymak. Akım eşit bölünmeyebilir.",
  ),
  "elektronik|branch": t(
    "kol 1: 6 mA, kol 2: 3 mA, kaynak: 9 mA",
    "Kaynağın toplam yükünü kolları toplayarak bulursun.",
    "Yeni kol ekleyince öteki kolun akımının azalacağını sanmak.",
  ),
  "elektronik|breadboard": t(
    "aynı sıradaki beş delik birbirine bağlıdır",
    "Devreyi lehim yapmadan kurup değiştirirsin.",
    "LED’in iki bacağını aynı sıraya takmak. İki uç kısa devre olur.",
  ),
  "elektronik|voltage divider": t(
    "5 V × 2 kΩ / (1 kΩ + 2 kΩ) = 3,33 V",
    "Sensör direncini Arduino’nun okuyacağı gerilime çevirir.",
    "Bölücüyle motor beslemeye çalışmak. Yük bağlanınca gerilim düşer.",
  ),
  "elektronik|potentiometer": t(
    "ses düğmesi: orta uç 0–5 V arasında kayar",
    "Elle ayarlanan bir değeri devreye verirsin.",
    "Orta ucu besleme ucu sanmak. 5 V ve GND dış uçlara bağlanır.",
  ),
  "elektronik|loading effect": t(
    "yüksüz 2,5 V → yük bağlanınca 1,7 V",
    "Hesapta doğru çıkan gerilimin devrede neden düştüğünü açıklar.",
    "Bölücünün çıkışını yük takmadan ölçüp yeterli saymak.",
  ),
  "elektronik|light-emitting diode": t(
    "5 V → 150 Ω → LED → GND",
    "Az akımla ışık verir; programın durumunu göstermeye uygundur.",
    "Dirençsiz ya da ters bağlamak.",
  ),
  "elektronik|forward voltage": t(
    "kırmızı yaklaşık 2 V, mavi yaklaşık 3 V",
    "Direnç hesabında kaynaktan bu değer çıkarılır.",
    "Bütün renklerde aynı olduğunu sanmak.",
  ),
  "elektronik|anode": t(
    "uzun bacak → direnç → artı",
    "LED’in hangi yönden bağlanacağını söyler.",
    "Bacaklar kesildikten sonra uzunluğa güvenmek. Gövdenin düz kenarı katot tarafıdır.",
    ["elektronik|cathode", "Anot artı tarafa, katot eksi tarafa bakar."],
  ),
  "elektronik|cathode": t(
    "kısa bacak → GND",
    "Akım LED’den bu uçtan çıkar.",
    "Katodu artıya bağlayıp LED’i bozuk sanmak.",
  ),
  "elektronik|current-limiting resistor": t(
    "(9 V − 2 V) / 0,015 A ≈ 467 Ω → 470 Ω",
    "LED’in akımını güvenli sınırda tutar.",
    "Hesaplanan değerin altındaki direnci seçmek. Bir üst değer daha güvenlidir.",
  ),
  "elektronik|capacitor": t(
    "1000 µF, LED’e paralel: LED yavaşça söner",
    "Kısa süreli gerilim düşmelerini doldurur.",
    "Elektrolitik kondansatörü ters bağlamak. Gerçek parça patlayabilir.",
  ),
  "elektronik|capacitance": t(
    "1000 µF = 0,001 F",
    "Büyüdükçe parça daha çok yük saklar ve daha yavaş dolar.",
    "µF ile nF’yi karıştırmak. Aralarında bin kat vardır.",
  ),
  "elektronik|time constant": t(
    "10 kΩ × 100 µF = 1 saniye",
    "Dolma ve boşalma hızını önceden bulursun.",
    "Bir zaman sabitinde tam dolduğunu sanmak. Yaklaşık yüzde 63’ü dolar.",
  ),
  "elektronik|diode": t(
    "pil + → diyot → devre: ters pilde akım geçmez",
    "Yanlış takılan pilin devreye zarar vermesini önler.",
    "Üzerinde gerilim kalmadığını sanmak. Yaklaşık 0,7 V kalır.",
  ),
  "elektronik|flyback diode": t(
    "motorun uçlarına ters yönde diyot",
    "Motor kapanırken çıkan ani gerilimden transistörü korur.",
    "Diyodu düz yönde bağlamak. Kaynağı kısa devre eder.",
  ),
  "elektronik|transistor": t(
    "Arduino bacağı → 1 kΩ → baz\nmotor → kolektör, emiter → GND",
    "Bacağın veremeyeceği akımı küçük bir sinyalle açar.",
    "Baz direncini unutmak. Bacak ve transistör zarar görür.",
    ["elektronik|relay", "Transistör elektronik, röle mekanik bir anahtardır."],
  ),
  "elektronik|base": t(
    "1 mA baz akımı → 100 mA’ya kadar kolektör akımı",
    "Transistörü açan denetim ucudur.",
    "Yükü baza bağlamak. Yük kolektör tarafındadır.",
  ),
  "elektronik|collector": t(
    "LED’in eksi ucu → kolektör",
    "Denetlenen büyük akım bu uçtan girer.",
    "Kolektör ile emiterin yerini değiştirmek.",
  ),
  "elektronik|emitter": t(
    "emiter → GND",
    "Hem baz hem kolektör akımı buradan çıkar.",
    "Emiteri boşta bırakmak. Transistör hiç açılmaz.",
  ),
  "elektronik|gain": t(
    "2 mA × 100 = en çok 200 mA",
    "Gereken baz akımını hesaplarsın.",
    "Sonucu kesin akım saymak. Kolektör akımını yük de sınırlar.",
  ),
  "elektronik|sensor": t(
    "TMP36: 0,75 V → 25 °C",
    "Sıcaklık, ışık gibi olayları programın okuyacağı değere çevirir.",
    "Okunan sayıyı dönüştürmeden sıcaklık diye yazmak.",
  ),
  "elektronik|push button": t(
    "bir ucu 2. bacağa, öteki ucu GND’ye",
    "Kullanıcının verdiği anlık komutu okursun.",
    "Bırakınca konumunu koruduğunu sanmak. Onu yapan anahtardır.",
  ),
  "elektronik|light-dependent resistor": t(
    "aydınlıkta direnci düşer, karanlıkta yükselir",
    "Işığa göre karar veren devreler kurarsın.",
    "Tek başına analog bacağa bağlamak. Gerilim için ikinci direnç gerekir.",
  ),
  "elektronik|threshold": t(
    "if (isik < 300) digitalWrite(9, HIGH);",
    "Sürekli değişen değeri evet ya da hayıra çevirir.",
    "Eşiği ölçmeden tahmin etmek. Önce seri monitörde değerlere bak.",
  ),
  "elektronik|analog": t(
    "potansiyometre: 0 V, 1,37 V, 4,2 V…",
    "Doğadaki çoğu büyüklük böyle, arada boşluk olmadan değişir.",
    "Analog değeri digitalRead ile okumak. Yalnız 0 ya da 1 alırsın.",
    [
      "elektronik|digital",
      "Analog ara değerler alır, dijital yalnız iki durum taşır.",
    ],
  ),
  "elektronik|digital": t(
    "digitalWrite(13, HIGH);",
    "İki durum birbirinden uzak olduğu için küçük gürültü sonucu bozmaz.",
    "Dijital çıkıştan 2,5 V beklemek.",
  ),
  "elektronik|analog-to-digital converter": t(
    "int okunan = analogRead(A0);",
    "Gerilimi programın hesap yapabileceği sayıya çevirir.",
    "Okunan 512’yi volt sanmak. 512 × 5 / 1023 ≈ 2,5 V’tur.",
  ),
  "elektronik|resolution": t(
    "10 bit → 1024 değer, adım yaklaşık 5 mV",
    "Ayırt edilebilen en küçük farkı belirler.",
    "Çok basamak yazdırınca ölçümün daha doğru olacağını sanmak.",
  ),
  "elektronik|logic gate": t(
    "bool ac = kapi && dugme;",
    "Bütün dijital kararlar bu küçük işlemlerden kurulur.",
    "VEYA’yı “ya o ya bu” sanmak. İkisi birden 1 iken de sonuç 1’dir.",
  ),
  "elektronik|truth table": t(
    "A B | VE\n0 0 | 0\n0 1 | 0\n1 0 | 0\n1 1 | 1",
    "Her giriş durumunda ne olacağını eksiksiz gösterir.",
    "Bir satırı atlamak. n giriş için 2 üssü n satır gerekir.",
  ),
  "elektronik|exclusive or": t(
    "bool farkli = a ^ b;",
    "İki girişin farklı olup olmadığını söyler.",
    "1 ile 1’de sonucun 1 olduğunu sanmak. Sonuç 0’dır.",
  ),
  "elektronik|half adder": t(
    "1 + 1 → toplam 0, elde 1",
    "İşlemcinin toplama yaptığı en küçük yapıdır.",
    "Elde çıkışını unutmak.",
  ),
  "elektronik|microcontroller": t(
    "ATmega328P: 16 MHz, 32 KB flash, 2 KB RAM",
    "İşlemci, bellek ve giriş çıkış tek yongadadır; küçük işi az enerjiyle yapar.",
    "Üzerinde işletim sistemi aramak. Yalnız senin programın çalışır.",
    [
      "elektronik|microprocessor",
      "Mikroişlemci belleğini ve çevre birimlerini dışarıdan alır.",
    ],
  ),
  "elektronik|microprocessor": t(
    "dizüstü bilgisayarın işlemcisi",
    "Büyük bellek ve işletim sistemiyle aynı anda pek çok iş yürütür.",
    "Her zaman daha iyi seçenek sanmak. Bir düğme için gereksiz pahalı ve karmaşıktır.",
  ),
  "elektronik|flash memory": t(
    "Uno: program için 32 KB",
    "Güç kesilince program silinmez.",
    "Değişkenlerin de burada kaldığını sanmak. Onlar RAM’dedir ve kaybolur.",
  ),
  "elektronik|embedded system": t(
    "çamaşır makinesinin denetim kartı",
    "Tek bir işi yapan aletlerin içindeki bilgisayarı anlatır.",
    "Yalnız robotları gömülü sistem saymak.",
  ),
  "elektronik|arduino": t(
    "Arduino Uno: 14 dijital, 6 analog bacak",
    "Mikrodenetleyiciyle çalışmayı kolaylaştıran kart ve yazılımdır.",
    "Arduino’yu ayrı bir programlama dili sanmak. Yazdığın C++’tır.",
  ),
  "elektronik|pin": t(
    "pinMode(9, OUTPUT);",
    "Kartın dış dünyayla bağlandığı uçtur.",
    "Bir bacaktan motor beslemek. Önerilen sınır 20 mA’dır.",
  ),
  "elektronik|sketch": t(
    "void setup() {\n}\n\nvoid loop() {\n}",
    "Arduino programına verilen addır; içinde setup ve loop bulunur.",
    "loop boş diye silmek. Program bağlanmaz.",
  ),
  "elektronik|input/output": t(
    "buton giriş, LED çıkış",
    "Kart dünyayı girişle okur, çıkışla etkiler.",
    "Yönü bilgisayara göre düşünmek. Giriş, karta gelendir.",
  ),
  "elektronik|setup": t(
    "void setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n}",
    "Bir kez yapılacak hazırlığın yeridir.",
    "Sürekli okunacak sensörü setup içinde okumak.",
    ["elektronik|loop", "setup bir kez, loop durmadan çalışır."],
  ),
  "elektronik|loop": t(
    "void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(500);\n  digitalWrite(13, LOW);\n  delay(500);\n}",
    "Kart açık kaldığı sürece yapılacak işi taşır.",
    "Bir kez yazılacak iletiyi loop’a koymak. Seri monitör dolar.",
  ),
  "elektronik|millisecond": t(
    "delay(250); // çeyrek saniye",
    "Arduino bekleme sürelerini bu birimle alır.",
    "delay(1) yazıp bir saniye beklemek.",
  ),
  "elektronik|global variable": t(
    "int sayac = 0;\n\nvoid setup() {\n}\n\nvoid loop() {\n  sayac++;\n}",
    "loop’un turları arasında değeri korur.",
    "Aynı adı loop içinde yeniden tanımlamak. İçerideki değişken her turda sıfırlanır.",
  ),
  "elektronik|digital output": t(
    "pinMode(13, OUTPUT);\ndigitalWrite(13, HIGH);",
    "LED, röle ya da transistörü açıp kaparsın.",
    "pinMode’u unutmak. LED çok sönük yanar.",
  ),
  "elektronik|pinmode": t(
    "pinMode(2, INPUT_PULLUP);",
    "Bacağın okuyacağını mı süreceğini mi belirler.",
    "Adı pinmode diye yazmak. Harf büyüklüğü önemlidir.",
  ),
  "elektronik|digitalwrite": t(
    "digitalWrite(13, LOW);",
    "Bacağı 5 V ya da 0 V yapar.",
    "Parlaklık vermek için kullanmak. Ara değer için analogWrite gerekir.",
  ),
  "elektronik|relay": t(
    "5 V sinyal → mıknatıs → ayrı devrenin anahtarı",
    "Denetlenen devreyi karttan elektriksel olarak ayırır.",
    "Şebeke geriliminde kendi başına denemek. 220 V öldürücüdür.",
  ),
  "elektronik|digital input": t(
    "int okunan = digitalRead(2);",
    "Butonun ya da anahtarın durumunu öğrenirsin.",
    "Bacağı boşta bırakmak. Okuma rastgele değişir.",
  ),
  "elektronik|pull-up resistor": t(
    "pinMode(2, INPUT_PULLUP);",
    "Buton bırakılınca bacağı HIGH düzeyinde tutar.",
    "Basılınca HIGH beklemek. Bu bağlantıda basılı buton LOW okunur.",
  ),
  "elektronik|digitalread": t(
    "if (digitalRead(2) == LOW) {\n  digitalWrite(13, HIGH);\n}",
    "Bacağın HIGH mı LOW mu olduğunu verir.",
    "Karşılaştırmada tek eşittir yazmak.",
  ),
  "elektronik|floating input": t(
    "pinMode(2, INPUT); // bacağa hiçbir şey bağlı değil",
    "Rastgele görünen okumaların en sık nedenidir.",
    "Boştaki bacağın 0 okuyacağını sanmak.",
  ),
  "elektronik|analogread": t(
    "int isik = analogRead(A0); // 0-1023",
    "A0–A5 bacaklarındaki gerilimi sayı olarak alırsın.",
    "Sonucun 0–255 arasında olduğunu sanmak.",
    [
      "elektronik|analogwrite",
      "analogRead 0–1023 okur, analogWrite 0–255 yazar.",
    ],
  ),
  "elektronik|map": t(
    "int aci = map(512, 0, 1023, 0, 180); // 90",
    "Bir aralıktaki sayıyı başka aralığa taşır.",
    "Sonucun sınırda kaldığını sanmak. Giriş aralığı aşarsa sonuç da aşar.",
  ),
  "elektronik|constrain": t(
    "int guvenli = constrain(300, 0, 255); // 255",
    "Değerin izin verilen aralıktan çıkmasını önler.",
    "Sonucu bir değişkene atamamak. Verilen değişken değişmez.",
  ),
  "elektronik|pulse-width modulation": t(
    "analogWrite(9, 128); // zamanın yaklaşık yarısında açık",
    "Dijital bacakla parlaklık ve hız ayarı yaparsın.",
    "Bacaktan 2,5 V çıktığını sanmak. Bacak hızla 0 V ile 5 V arasında gider gelir.",
  ),
  "elektronik|duty cycle": t(
    "64 / 255 ≈ %25",
    "Yüke giden ortalama gücü belirler.",
    "Yüzde değerini doğrudan analogWrite’a vermek. O 0–255 bekler.",
  ),
  "elektronik|analogwrite": t(
    "analogWrite(9, 64);",
    "PWM destekleyen bacakta ortalama gücü ayarlar.",
    "~ işareti olmayan bacakta denemek. Uno’da 3, 5, 6, 9, 10 ve 11 destekler.",
  ),
  "elektronik|serial communication": t(
    "Serial.begin(9600);\nSerial.println(42);",
    "Kart ile bilgisayar metin alışverişi yapar.",
    "begin yazmadan print kullanmak. Hiçbir şey görünmez.",
  ),
  "elektronik|serial monitor": t(
    'Serial.print("isik=");\nSerial.println(analogRead(A0));',
    "Programın içinde ne olduğunu görmenin en kolay yoludur.",
    "Her turda beklemeden yazmak. Satırlar okunamayacak hızda akar.",
  ),
  "elektronik|baud rate": t(
    "Serial.begin(9600);",
    "İki tarafın aynı hızda konuşmasını sağlar.",
    "Monitörü başka hızda bırakmak. Anlamsız karakterler görünür.",
  ),
  "elektronik|state": t(
    "bool acik = false;\nacik = !acik;",
    "Programın şu anda hangi aşamada olduğunu hatırlatır.",
    "Durumu yerel değişkende tutup her turda kaybetmek.",
  ),
  "elektronik|sequence": t(
    "kırmızı → yeşil → sarı → başa dön",
    "Adımların hangi sırayla ve ne kadar süreyle yapılacağını belirler.",
    "Yeni lambayı yakarken eskisini söndürmeyi unutmak.",
  ),
  "elektronik|buzzer": t(
    "tone(8, 440, 200); // 440 Hz, 200 ms",
    "Ekrana bakmayan kullanıcıyı sesle uyarırsın.",
    "Sesi noTone ile durdurmayı ya da süre vermeyi unutmak.",
  ),
  "elektronik|hertz": t(
    "440 Hz: saniyede 440 titreşim",
    "Sesin inceliğini ve işin saniyede kaç kez yinelendiğini anlatır.",
    "Yüksek sayının daha gür ses olduğunu sanmak. Ses incelir.",
  ),
  "elektronik|array": t(
    "const int LEDLER[] = {12, 11, 10};\npinMode(LEDLER[0], OUTPUT);",
    "Aynı türden bacakları tek adla, döngüyle yönetirsin.",
    "İlk elemanı LEDLER[1] ile istemek. Sayma 0’dan başlar.",
  ),
  "elektronik|index": t(
    "int d[] = {7, 8, 9};\nSerial.println(d[2]); // 9",
    "Dizinin hangi elemanıyla çalışacağını belirtir.",
    "Döngüde <= kullanıp dizinin dışına çıkmak.",
  ),
  "elektronik|bar graph": t(
    "int yanan = map(700, 0, 1023, 0, 4); // 2",
    "Ölçülen değeri bir bakışta anlaşılır yapar.",
    "Azalan değerde fazla LED’leri söndürmemek.",
  ),
  "elektronik|edge detection": t(
    "if (onceki == HIGH && simdi == LOW) sayac++;\nonceki = simdi;",
    "Uzun basışı tek olay olarak sayarsın.",
    "Karşılaştırmadan sonra önceki değeri yenilememek.",
  ),
  "elektronik|bounce": t(
    "tek basış: LOW HIGH LOW LOW",
    "Bir basışın neden iki kez sayıldığını açıklar.",
    "Fazla sayımı yazılım hatası sanmak. Butonun içindeki metal titreşir.",
  ),
  "elektronik|debounce": t(
    "if (millis() - son > 30) {\n  son = millis();\n  sayac++;\n}",
    "Titreşim bitene kadar yeni basış kabul edilmez.",
    "Bekleme süresini çok uzun tutmak. Hızlı basışlar kaçar.",
  ),
  "elektronik|hysteresis": t(
    "30 °C üstünde aç, 27 °C altında kapat",
    "Fanın ya da ısıtıcının durmadan açılıp kapanmasını önler.",
    "Açma ve kapama için aynı eşiği kullanmak.",
  ),
  "elektronik|calibration": t(
    "ölçülen 26,5 °C, gerçek 25 °C → −1,5 düzeltme",
    "Sensörün kendine özgü sapmasını giderir.",
    "Tek noktada ayarlayıp bütün aralığın doğru olduğunu sanmak.",
  ),
  "elektronik|noise": t(
    "sabit ışıkta: 411, 414, 409, 412",
    "Okumaların neden küçük küçük oynadığını açıklar.",
    "Tek okumaya güvenmek. Birkaç okumanın ortalaması daha kararlıdır.",
  ),
  "elektronik|feedback": t(
    "ölç → karşılaştır → ısıt → yeniden ölç",
    "Sistem kendi sonucuna bakıp kendini düzeltir.",
    "Lambanın ışığını kendi sensörüne düşürmek. Lamba yanıp söner.",
  ),
  "elektronik|ambient light": t(
    "karanlık oda yaklaşık 100, gündüz yaklaşık 800",
    "Eşiği cihazın duracağı yere göre seçersin.",
    "Başka odada ölçülen eşiği değiştirmeden kullanmak.",
  ),
  "elektronik|automatic control": t(
    "karanlık → lamba yanar, aydınlık → söner",
    "İnsan karışmadan ölçüme göre karar verir.",
    "Sensör bozulduğunda ne olacağını düşünmemek.",
  ),
  "elektronik|millis": t(
    "unsigned long simdi = millis();",
    "Kart açıldığından beri geçen süreyi verir; beklemeden zaman tutarsın.",
    "Değeri int değişkende saklamak. Uno’da 33 saniyede taşar.",
  ),
  "elektronik|non-blocking code": t(
    "if (millis() - son >= 500) {\n  son = millis();\n  acik = !acik;\n}",
    "LED yanıp sönerken buton da okunur.",
    "Döngünün başka yerinde uzun delay bırakmak. Bütün işler yine durur.",
  ),
  "elektronik|overflow": t(
    "Uno’da int: 32767 + 1 → −32768",
    "Uzun süre çalışan programın aniden şaşmasını açıklar.",
    "Laboratuvarda çalıştı diye kartta da çalışacağını sanmak. Buradaki int 32 bittir.",
  ),
  "elektronik|servo motor": t(
    "#include <Servo.h>\n\nServo kol;\n\nvoid setup() {\n  kol.attach(9);\n  kol.write(90);\n}\n\nvoid loop() {\n}",
    "Belirli bir açıya gidip orada durur.",
    "Hareketi anında bitmiş saymak. Motorun yetişmesi zaman alır.",
  ),
  "elektronik|library": t(
    "#include <Servo.h>",
    "Hazır yazılmış kodu kullanıp yalnız kendi işine bakarsın.",
    "include satırını unutup Servo adının tanınmamasına şaşırmak.",
  ),
  "elektronik|pulse": t(
    "servo: 1,5 ms’lik darbe yaklaşık 90 derece",
    "Bilgi, bacağın ne kadar süre açık kaldığıyla taşınır.",
    "Darbenin uzunluğunu gerilimin büyüklüğü sanmak.",
  ),
  "elektronik|object": t(
    "Servo sag;\nServo sol;",
    "Her motorun bilgisi kendi adında tutulur.",
    "İki motoru tek nesneyle yönetmeye çalışmak.",
  ),
  "elektronik|setpoint": t(
    "hedef 120, açı 90 → açı her adımda 1 artar",
    "Şimdiki değer ile istenen değeri ayrı tutar; hareket yumuşar.",
    "Hedefi doğrudan motora yazıp kolun savrulmasına yol açmak.",
  ),
  "elektronik|gripper": t(
    "parmak servosu: 20 derece açık, 90 derece kapalı",
    "Robot kolun nesneyi tutan ucudur.",
    "Nesne sıkışınca motoru zorlamayı sürdürmek.",
  ),
  "elektronik|prototype": t(
    "breadboard üzerinde çalışan ilk robot el",
    "Fikri pahalı üretimden önce sınarsın.",
    "Bir kez çalışan prototipi bitmiş ürün saymak.",
  ),
};
