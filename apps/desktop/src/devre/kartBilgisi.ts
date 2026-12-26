/** Bileşen kartının metinleri (0.9.8): parçanın devredeki görevi ve sık yapılan bağlantı hataları. */
import { cev } from "../dil/index.ts";
import type { ParcaTuru } from "./tip.ts";

export const KART_BILGISI: Record<
  ParcaTuru,
  { gorev: string; hatalar: string[]; ders?: string }
> = {
  pil: {
    gorev: cev(
      "Gerilim farkı oluşturur; akım artı kutuptan çıkar, devreyi dolaşıp eksi kutba döner.",
    ),
    hatalar: [
      cev("Artı ile eksiyi araya yük koymadan birleştirmek kısa devredir."),
      cev("Yalnız bir kutbu bağlamak yetmez; halka kapanmadan akım geçmez."),
    ],
    ders: "elektronik.e00-kapali-devre",
  },
  direnc: {
    gorev: cev(
      "Bulunduğu yoldaki akımı I = V / R kadar sınırlar; LED’i ve kart bacağını korur.",
    ),
    hatalar: [
      cev("İki ucunu da aynı sütuna takmak direnci devreden çıkarır."),
      cev("kΩ ile Ω karışınca LED çok sönük kalır ya da fazla akım geçer."),
    ],
    ders: "elektronik.e03-led-ve-direnc",
  },
  led: {
    gorev: cev(
      "Akım artı bacaktan eksi bacağa geçince ışık verir. Uçlarında renge göre 2–3 V tutar.",
    ),
    hatalar: [
      cev("Ters takılırsa yanmaz: uzun bacak artı yana bakar."),
      cev("Seri direnç olmadan bağlanırsa akım büyür ve LED bozulur."),
    ],
    ders: "elektronik.e03-led-ve-direnc",
  },
  rgb: {
    gorev: cev(
      "Üç bacağa verilen PWM oranları karışarak rengi belirler; ortak uç dönüş yoludur.",
    ),
    hatalar: [
      cev("Ortak uca tek direnç koymak renkleri birbirine bağlar."),
      cev(
        "Ortak anotlu türde ortak uç artıya gider; bu model ortak katotludur.",
      ),
    ],
    ders: "elektronik.e05-pwm",
  },
  gosterge: {
    gorev: cev(
      "Her rakam için yanacak parçalar programda seçilir. 1 için b ve c, 8 için bütün parçalar yanar.",
    ),
    hatalar: [
      cev("Parçalara direnç koymamak her parçayı ayrı ayrı zorlar."),
      cev("Harflerin sırası karışınca rakam bozuk görünür."),
    ],
    ders: "elektronik.e05-dijital-cikis",
  },
  anahtar: {
    gorev: cev("Halkayı açar ya da kapatır; açıkken akım yolu kesiktir."),
    hatalar: [
      cev("Yüke seri değil paralel bağlamak, kapatınca yükü kısa devre eder."),
    ],
    ders: "elektronik.e00-kapali-devre",
  },
  buton: {
    gorev: cev("Basılıyken iki ucunu birleştirir; karta bir giriş verir."),
    hatalar: [
      cev(
        "Çekme direnci olmadan bacak boşta kalır ve okunan değer rastgele değişir.",
      ),
      cev(
        "INPUT_PULLUP ile kullanırken butonun öteki ucu 5 V’a değil GND’ye gider.",
      ),
    ],
    ders: "elektronik.e05-dijital-giris",
  },
  pot: {
    gorev: cev(
      "Gerilim bölücüdür: orta ucundaki gerilim, düğmenin konumuna göre iki kenarın arasındadır.",
    ),
    hatalar: [
      cev("Orta uç yerine kenar ucu karta bağlanırsa değer hiç değişmez."),
      cev("Kenar uçlardan biri boşta kalırsa bölücü çalışmaz."),
    ],
    ders: "elektronik.e02-gerilim-bolucu",
  },
  ldr: {
    gorev: cev(
      "Işık arttıkça direnci düşer. Bir dirençle bölücü kurunca ışık gerilime çevrilir.",
    ),
    hatalar: [
      cev(
        "Yanına sabit direnç koymadan karta bağlamak: bölücü olmayınca gerilim değişmez.",
      ),
    ],
    ders: "elektronik.e03-sensorler",
  },
  sicaklik: {
    gorev: cev(
      "Çıkışı 0 °C’de 0,5 V’tur ve her derecede 10 mV artar; kart bunu analog girişten okur.",
    ),
    hatalar: [
      cev("Besleme ile toprak yer değiştirirse gerçek sensör ısınıp bozulur."),
      cev("Toprağı kartın GND’siyle birleştirmemek okumayı anlamsız yapar."),
    ],
    ders: "elektronik.e03-sensorler",
  },
  kondansator: {
    gorev: cev(
      "Yük depolar; gerilimin birden değişmesini yavaşlatır. Dolunca doğru akım geçirmez.",
    ),
    hatalar: [
      cev("Kutuplu kondansatör ters bağlanmaz; eksi bacak düşük yana gider."),
    ],
    ders: "elektronik.e03-kondansator-ve-diyot",
  },
  diyot: {
    gorev: cev("Akımı tek yönde geçirir; iletimdeyken uçlarında 0,7 V kalır."),
    hatalar: [
      cev("Ters takılınca yol kesilir: çizgili uç eksi yana bakar."),
      cev("Motor koruma diyodunu düz bağlamak besleme uçlarını birleştirir."),
    ],
    ders: "elektronik.e03-kondansator-ve-diyot",
  },
  transistor: {
    gorev: cev(
      "Beyzine verilen küçük akım, kolektörden emetöre geçen büyük akımı açar.",
    ),
    hatalar: [
      cev("Beyz direnci unutulursa kart bacağı zorlanır."),
      cev("Emetör ile kolektör karışınca devre açılmaz."),
      cev("Pilin eksisi ile kartın GND’si birleşmezse beyz akımı geçemez."),
    ],
    ders: "elektronik.e03-transistor",
  },
  servo: {
    gorev: cev(
      "Sinyal ucundaki darbenin süresine göre açıya döner ve o açıda tutunur.",
    ),
    hatalar: [
      cev(
        "Ayrı pille beslerken pilin eksisini kartın GND’siyle birleştirmemek: sinyalin ortak referansı olmaz.",
      ),
      cev("Sinyal ucunu, attach ile yazılan bacaktan başkasına bağlamak."),
    ],
    ders: "elektronik.e06-servo",
  },
  zil: {
    gorev: cev("tone ile verilen frekansta titreşip ses çıkarır."),
    hatalar: [
      cev("Yalnız digitalWrite ile sürmek; bu parça için tone gerekir."),
      cev("Eksi ucunu GND’ye bağlamayı unutmak."),
    ],
    ders: "elektronik.e06-trafik-lambasi",
  },
  arduino: {
    gorev: cev(
      "Programı çalıştırır: girişleri okur, çıkışları HIGH ya da LOW yapar. 5V ve GND uçları devreyi besler.",
    ),
    hatalar: [
      cev("Programdaki bacak numarası ile kablonun takıldığı bacak farklı."),
      cev("Dış kaynağın eksisi ile GND birleştirilmemiş."),
      cev("Motor gibi büyük bir yük doğrudan bacaktan besleniyor."),
    ],
    ders: "elektronik.e05-karti-taniyalim",
  },
};
