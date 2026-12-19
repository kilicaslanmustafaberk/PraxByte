/**
 * Gerçek 8086 laboratuvarı tipleri (0.6C.14G). Rust tarafı: apps/desktop/src-tauri/src/lab.rs.
 * Alan adları Rust DTO'larının JSON biçimiyle birebir aynıdır; değişiklik iki tarafta birlikte yapılır.
 */

/** Oturum durumu (işlemci iş parçacığının aşaması). */
export type LabAsama =
  | "bos"
  | "derleniyor"
  | "hazir"
  | "calisiyor"
  | "duraklatildi"
  | "bitti"
  /** Oturum iş parçacığı beklenmedik bir hatayla durdu; laboratuvar yeniden açılmalı. */
  | "hata";

export type KesmeKaynagi = "int" | "int3" | "into" | "bolmeHatasi" | "tekAdim";

/** Duraklatma ya da bitiş nedeni. `aciklama` Türkçedir ve olduğu gibi gösterilebilir. */
export interface LabNeden {
  tur:
    | "duraklat"
    | "kesmeNoktasi"
    | "imlec"
    | "adimAtlandi"
    | "adim"
    | "geriAdim"
    | "islemci"
    | "adimSiniri"
    | "bosKesme";
  aciklama: string;
  satir?: number;
  vektor?: number;
  kaynak?: KesmeKaynagi;
  geriAlindi?: boolean;
  /** `islemci` nedeninde işlemci durumu. */
  durum?: "hazir" | "programSonu" | "durdu";
}

export interface Yazmaclar {
  ax: number;
  bx: number;
  cx: number;
  dx: number;
  sp: number;
  bp: number;
  si: number;
  di: number;
  cs: number;
  ds: number;
  es: number;
  ss: number;
  ip: number;
  flags: number;
  /** HLT ile durduysa HLT anındaki IF. */
  durdu?: boolean;
}

export type BayrakAdi =
  "CF" | "PF" | "AF" | "ZF" | "SF" | "TF" | "IF" | "DF" | "OF";

/** Bir komutun bayrak etkisi (Intel 8086 belgesine göre). */
export interface BayrakEtkisi {
  /** Komutun sonuca göre belirlediği bayraklar. */
  belirlenen: BayrakAdi[];
  /** Komuttan sonra değeri tanımsız olanlar: arayüz kesin değer gibi göstermemeli. */
  tanimsiz: BayrakAdi[];
  degismeyen: BayrakAdi[];
}

export interface BellekDegisimi {
  /** Fiziksel adres (20 bit). */
  adres: number;
  eski: number;
  yeni: number;
}

/** Komut sınırındaki işlemci görünümü. Bellek toplu gönderilmez. */
export interface Gorunum {
  yazmaclar: Yazmaclar;
  /** Önceki görünüme göre değişen yazmaçlar (küçük harf). */
  degisen: string[];
  /** Yürütülecek komutun kaynak satırı (1 tabanlı); kod dışındaysa null. */
  satir: number | null;
  /** Geçmişteki konum (yürütülen adım sayısı). */
  adim: number;
  /** Son adımın değiştirdiği baytlar (en çok 64). */
  bellekDegisen: BellekDegisimi[];
  /** Değeri şu anda tanımsız olan bayraklar. */
  tanimsizBayraklar: BayrakAdi[];
  sonEtki: BayrakEtkisi | null;
}

export interface Bayraklar {
  cf: boolean;
  pf: boolean;
  af: boolean;
  zf: boolean;
  sf: boolean;
  tf: boolean;
  if: boolean;
  df: boolean;
  of: boolean;
  tanimsiz: BayrakAdi[];
  sonKomut: BayrakEtkisi | null;
}

export interface YiginSozcugu {
  /** SS içindeki ofset. */
  ofset: number;
  deger: number;
  /** Sözcük bir CALL dönüş adresiyse dönülecek kaynak satırı. */
  donusSatiri: number | null;
}

export interface PortOlayi {
  sira: number;
  yon: "giris" | "cikis";
  port: number;
  deger: number;
  /** Girişte: kuyrukta değer var mıydı (yoksa FFh okundu). */
  tanimli?: boolean;
}

/** 0.6C.14H.1: IN/OUT komutu başına port işlemi; genişlik işlem kodundan gelir. */
export interface PortIslemi {
  /** İlk bayt olayının sıra numarası. */
  sira: number;
  /** İşlemi yapan adım (geçmişten düşmüşse yok). */
  adim: number | null;
  yon: "giris" | "cikis";
  port: number;
  deger: number;
  /** 8 ya da 16; adım geçmişten düştüyse bilinmez. */
  genislik: 8 | 16 | null;
  /** Girişte bütün baytlar kuyruktan mı geldi (yoksa FFh okundu). */
  tanimli: boolean;
}

/** 0.6C.14H.1: arka uç geçmişindeki bir adım (yalnız günlükteki gerçek veriden). */
export interface GecmisAdimi {
  adim: number;
  once: Yazmaclar;
  sonra: Yazmaclar;
  /** Yürütülen komutun kaynak satırı. */
  satir: number | null;
  bellek: BellekDegisimi[];
  /** Bu adımda değişen bayt sayısı (liste en çok 16). */
  bellekToplam: number;
  portlar: PortIslemi[];
  etki: BayrakEtkisi | null;
  /** Adımdan sonra tanımsız bayraklar (iz yoksa yok). */
  tanimsizBayraklar: BayrakAdi[] | null;
}

/** Kaynak satırı eşleştirmesi: yalnız komut satırları. */
export interface SatirEslesmesi {
  satir: number;
  /** Kod kesimindeki ofset (ORG dahil, IP değeri). */
  ofset: number;
  uzunluk: number;
}

/** Bellek aralığı isteği. `uzunluk` en çok `LabAcildi.bellekOkumaEnCok`, kesim sınırını aşamaz. */
export interface BellekAraligi {
  segment: number;
  ofset: number;
  uzunluk: number;
}

export type LabVeri =
  | { tur: "yok" }
  | {
      tur: "derlendi";
      bayt: number;
      satir: number;
      /** Uyarı sayısı (`uyarilar.length`). */
      uyari: number;
      /** NASM uyarıları; her biri satıra bağlı, Türkçe açıklama ve özgün ileti ayrı. */
      uyarilar: NasmTanisi[];
    }
  | ({ tur: "gorunum" } & Gorunum)
  | { tur: "bellek"; fiziksel: number; baytlar: number[] }
  | { tur: "yigin"; sozcukler: YiginSozcugu[] }
  | ({ tur: "bayraklar" } & Bayraklar)
  | { tur: "portlar"; olaylar: PortOlayi[] }
  | { tur: "portIslemleri"; islemler: PortIslemi[] }
  | { tur: "gecmis"; enEski: number; son: number; kayitlar: GecmisAdimi[] }
  | { tur: "kesmeNoktalari"; satirlar: number[] }
  | { tur: "satirlar"; satirlar: SatirEslesmesi[] };

export interface LabYanit {
  oturum: number;
  /** Her başarılı derleme ve sıfırlamada artar. */
  nesil: number;
  /** Yüklü programın kaynak sürümü (0: program yok). */
  surum: number;
  asama: LabAsama;
  neden: LabNeden | null;
  veri: LabVeri;
}

/** Çalışırken en çok 10 Hz, durum değişince ayrıca gelen olay. */
export interface LabOlay {
  oturum: number;
  nesil: number;
  surum: number;
  /** Oturumdaki sıra numarası; boşluk kayıp olay demektir. */
  sira: number;
  asama: LabAsama;
  neden: LabNeden | null;
  adim: number;
  /** Bu oturumda kuyruk dolduğu için atılan olay sayısı. */
  kayip: number;
}

export interface NasmTanisi {
  satir: number;
  uyari: boolean;
  /** "denetim": PraxByte ön denetimi (NASM çalışmadı); "nasm": NASM iletisi. */
  kaynak: "denetim" | "nasm";
  /** Kullanıcıya gösterilecek Türkçe açıklama. */
  mesaj: string;
  /** Özgün NASM iletisi ya da denetim kodu (İngilizce; yerel yollar `<yol>` ile gizlenir). */
  ozgun: string;
}

export type LabHataTuru =
  | "eskiOturum"
  | "gecersizDurum"
  | "derleme"
  | "zamanAsimi"
  | "iptal"
  | "sinir"
  | "nasmYok"
  | "yalitim"
  | "gecmisSiniri"
  | "aralik"
  | "komutDegil"
  | "islemciHatasi"
  | "profil"
  | "sistem"
  /** Yalnız ön yüz: Tauri yok ya da yanıt eski olduğu için atıldı. */
  | "kullanilamaz"
  | "eskiSonuc";

export interface LabHata {
  tur: LabHataTuru;
  /** Kullanıcıya gösterilebilir Türkçe ileti. */
  mesaj: string;
  tanilar?: NasmTanisi[];
  asama?: LabAsama;
  satir?: number;
  enEski?: number;
  /** Teknik ayrıntı (tanılama için). */
  ayrinti?: string;
}

export interface LabAcildi {
  oturum: number;
  bellekOkumaEnCok: number;
  yiginSozcukEnCok: number;
  olay: string;
}

/** Rust'a giden komutlar. Yalnız bunlar desteklenir; yol, dosya veya süreç belirtilemez. */
export type LabKomut =
  | { tur: "assemble"; kaynak: string; surum: number }
  | { tur: "run" }
  | { tur: "pause" }
  | { tur: "continue" }
  | { tur: "stop" }
  | { tur: "reset" }
  | { tur: "stepInto" }
  | { tur: "stepOver" }
  | { tur: "stepBack" }
  | { tur: "breakpoint"; satir: number; acik: boolean }
  | { tur: "runToCursor"; satir: number }
  | { tur: "registers" }
  | { tur: "flags" }
  | ({ tur: "memory" } & BellekAraligi)
  | { tur: "stack"; sozcuk: number }
  | { tur: "portEvents"; baslangic: number }
  | { tur: "portOps"; baslangic: number }
  | { tur: "history"; baslangic: number; adet: number }
  | { tur: "portInput"; port: number; baytlar: number[] }
  | { tur: "sourceMap" };
