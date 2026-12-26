/**
 * Laboratuvarın hazır örnekleri (0.6C.14H; 0.9.4 ile 35 örnek). Kaynaklar `ornekler/` klasöründedir; Rust
 * sınaması (`hazir_ornekler_derlenir_ve_calisir`) aynı dosyaları gerçek NASM ve MartyPC ile
 * derleyip çalıştırır. Örnekler salt okunur açılır; kullanıcı ancak "Kopyala" ile kendi
 * dosyasına aktarır, böylece çalışma dosyaları onaysız değişmez.
 */
import mov from "./ornekler/01-mov-yazmaclar.asm?raw";
import toplama from "./ornekler/02-toplama-cikarma.asm?raw";
import dallanma from "./ornekler/03-kosullu-dallanma.asm?raw";
import loop from "./ornekler/04-loop.asm?raw";
import bellek from "./ornekler/05-bellek.asm?raw";
import pushPop from "./ornekler/06-push-pop.asm?raw";
import callRet from "./ornekler/07-call-ret.asm?raw";
import dizi from "./ornekler/08-dizi.asm?raw";
import port from "./ornekler/09-sanal-port.asm?raw";
import carpmaAsm from "./ornekler/10-carpma.asm?raw";
import basamaklarAsm from "./ornekler/11-basamaklar.asm?raw";
import maskeAsm from "./ornekler/12-maske.asm?raw";
import kaydirmaAsm from "./ornekler/13-kaydirma.asm?raw";
import bitSaymaAsm from "./ornekler/14-bit-sayma.asm?raw";
import genisToplamaAsm from "./ornekler/15-genis-toplama.asm?raw";
import diziKopyalamaAsm from "./ornekler/16-dizi-kopyalama.asm?raw";
import karakterAramaAsm from "./ornekler/17-karakter-arama.asm?raw";
import xlatAsm from "./ornekler/18-xlat.asm?raw";
import kesmeAsm from "./ornekler/19-kesme.asm?raw";
import parametreAsm from "./ornekler/20-parametre.asm?raw";
import ozyinelemeAsm from "./ornekler/21-ozyineleme.asm?raw";
import siralamaAsm from "./ornekler/22-siralama.asm?raw";
import buyukHarfAsm from "./ornekler/23-buyuk-harf.asm?raw";
import tasmaAsm from "./ornekler/24-tasma.asm?raw";
import mutlakDegerAsm from "./ornekler/25-mutlak-deger.asm?raw";
import incDecAsm from "./ornekler/26-inc-dec.asm?raw";
import isaretliKarsilastirmaAsm from "./ornekler/27-isaretli-karsilastirma.asm?raw";
import jcxzAsm from "./ornekler/28-jcxz.asm?raw";
import obebAsm from "./ornekler/29-obeb.asm?raw";
import baytSirasiAsm from "./ornekler/30-bayt-sirasi.asm?raw";
import segmentAsm from "./ornekler/31-segment.asm?raw";
import tabloAsm from "./ornekler/32-tablo.asm?raw";
import yerDegistirmeAsm from "./ornekler/33-yer-degistirme.asm?raw";
import bcdAsm from "./ornekler/34-bcd.asm?raw";
import aamAsm from "./ornekler/35-aam.asm?raw";
import yarimYazmacAsm from "./ornekler/36-yarim-yazmac.asm?raw";
import sayiTabanlariAsm from "./ornekler/37-sayi-tabanlari.asm?raw";
import isaretGenisletmeAsm from "./ornekler/38-isaret-genisletme.asm?raw";
import indirimAsm from "./ornekler/39-indirim.asm?raw";
import bayrakOkumaAsm from "./ornekler/40-bayrak-okuma.asm?raw";
import katSaymaAsm from "./ornekler/41-kat-sayma.asm?raw";
import ikiIndisAsm from "./ornekler/42-iki-indis.asm?raw";
import enBuyukAsm from "./ornekler/43-en-buyuk.asm?raw";
import uzakIsaretciAsm from "./ornekler/44-uzak-isaretci.asm?raw";
import genisKaydirmaAsm from "./ornekler/45-genis-kaydirma.asm?raw";
import tersCevirmeAsm from "./ornekler/46-ters-cevirme.asm?raw";
import olculenUzunlukAsm from "./ornekler/47-olculen-uzunluk.asm?raw";
import tasmaKesmesiAsm from "./ornekler/48-tasma-kesmesi.asm?raw";
import yediParcaAsm from "./ornekler/49-yedi-parca.asm?raw";

export interface LabOrnegi {
  id: string;
  ad: string;
  /** Kopyalanınca önerilen dosya adı. */
  dosya: string;
  kaynak: string;
}

export const ORNEKLER: readonly LabOrnegi[] = [
  {
    id: "ornek:mov",
    ad: "MOV ve yazmaçlar",
    dosya: "mov-yazmaclar",
    kaynak: mov,
  },
  {
    id: "ornek:toplama",
    ad: "Toplama ve çıkarma",
    dosya: "toplama-cikarma",
    kaynak: toplama,
  },
  {
    id: "ornek:dallanma",
    ad: "Koşullu dallanma",
    dosya: "kosullu-dallanma",
    kaynak: dallanma,
  },
  { id: "ornek:loop", ad: "LOOP", dosya: "loop", kaynak: loop },
  {
    id: "ornek:bellek",
    ad: "Bellek okuma ve yazma",
    dosya: "bellek",
    kaynak: bellek,
  },
  {
    id: "ornek:pushpop",
    ad: "PUSH ve POP",
    dosya: "push-pop",
    kaynak: pushPop,
  },
  {
    id: "ornek:callret",
    ad: "CALL ve RET",
    dosya: "call-ret",
    kaynak: callRet,
  },
  { id: "ornek:dizi", ad: "Dizi işlemleri", dosya: "dizi", kaynak: dizi },
  { id: "ornek:port", ad: "Sanal portlar", dosya: "sanal-port", kaynak: port },
  {
    id: "ornek:carpma",
    ad: "MUL ile çarpma",
    dosya: "carpma",
    kaynak: carpmaAsm,
  },
  {
    id: "ornek:basamaklar",
    ad: "DIV ile basamaklara ayırma",
    dosya: "basamaklar",
    kaynak: basamaklarAsm,
  },
  {
    id: "ornek:maske",
    ad: "AND, OR, XOR ile maske",
    dosya: "maske",
    kaynak: maskeAsm,
  },
  {
    id: "ornek:kaydirma",
    ad: "Kaydırarak 10 ile çarpma",
    dosya: "kaydirma",
    kaynak: kaydirmaAsm,
  },
  {
    id: "ornek:bit-sayma",
    ad: "ROL ile bit sayma",
    dosya: "bit-sayma",
    kaynak: bitSaymaAsm,
  },
  {
    id: "ornek:genis-toplama",
    ad: "ADC ile 32 bitlik toplama",
    dosya: "genis-toplama",
    kaynak: genisToplamaAsm,
  },
  {
    id: "ornek:dizi-kopyalama",
    ad: "REP MOVSB ile kopyalama",
    dosya: "dizi-kopyalama",
    kaynak: diziKopyalamaAsm,
  },
  {
    id: "ornek:karakter-arama",
    ad: "REPNE SCASB ile arama",
    dosya: "karakter-arama",
    kaynak: karakterAramaAsm,
  },
  {
    id: "ornek:xlat",
    ad: "XLAT ile onaltılık basamak",
    dosya: "xlat",
    kaynak: xlatAsm,
  },
  {
    id: "ornek:kesme",
    ad: "Kendi kesme yordamın",
    dosya: "kesme",
    kaynak: kesmeAsm,
  },
  {
    id: "ornek:parametre",
    ad: "Yığından parametre",
    dosya: "parametre",
    kaynak: parametreAsm,
  },
  {
    id: "ornek:ozyineleme",
    ad: "Özyinelemeyle toplam",
    dosya: "ozyineleme",
    kaynak: ozyinelemeAsm,
  },
  {
    id: "ornek:siralama",
    ad: "Kabarcık sıralaması",
    dosya: "siralama",
    kaynak: siralamaAsm,
  },
  {
    id: "ornek:buyuk-harf",
    ad: "Büyük harfe çevirme",
    dosya: "buyuk-harf",
    kaynak: buyukHarfAsm,
  },
  {
    id: "ornek:tasma",
    ad: "CF ile OF farkı",
    dosya: "tasma",
    kaynak: tasmaAsm,
  },
  {
    id: "ornek:mutlak-deger",
    ad: "NEG ile mutlak değer",
    dosya: "mutlak-deger",
    kaynak: mutlakDegerAsm,
  },
  {
    id: "ornek:inc-dec",
    ad: "INC, DEC ve CF bayrağı",
    dosya: "inc-dec",
    kaynak: incDecAsm,
  },
  {
    id: "ornek:isaretli-karsilastirma",
    ad: "İşaretli mi, işaretsiz mi?",
    dosya: "isaretli-karsilastirma",
    kaynak: isaretliKarsilastirmaAsm,
  },
  {
    id: "ornek:jcxz",
    ad: "JCXZ ile boş liste koruması",
    dosya: "jcxz",
    kaynak: jcxzAsm,
  },
  {
    id: "ornek:obeb",
    ad: "En büyük ortak bölen",
    dosya: "obeb",
    kaynak: obebAsm,
  },
  {
    id: "ornek:bayt-sirasi",
    ad: "DB, DW ve bayt sırası",
    dosya: "bayt-sirasi",
    kaynak: baytSirasiAsm,
  },
  {
    id: "ornek:segment",
    ad: "Aynı bayta iki farklı adres",
    dosya: "segment",
    kaynak: segmentAsm,
  },
  {
    id: "ornek:tablo",
    ad: "Satır ve sütunlu tablo",
    dosya: "tablo",
    kaynak: tabloAsm,
  },
  {
    id: "ornek:yer-degistirme",
    ad: "XCHG ile yer değiştirme",
    dosya: "yer-degistirme",
    kaynak: yerDegistirmeAsm,
  },
  {
    id: "ornek:bcd",
    ad: "DAA ile onluk toplama",
    dosya: "bcd",
    kaynak: bcdAsm,
  },
  {
    id: "ornek:aam",
    ad: "AAM ile iki basamağa ayırma",
    dosya: "aam",
    kaynak: aamAsm,
  },
  {
    id: "ornek:yarim-yazmac",
    ad: "AX’in iki yarısı",
    dosya: "yarim-yazmac",
    kaynak: yarimYazmacAsm,
  },
  {
    id: "ornek:sayi-tabanlari",
    ad: "Aynı sayının üç yazımı",
    dosya: "sayi-tabanlari",
    kaynak: sayiTabanlariAsm,
  },
  {
    id: "ornek:isaret-genisletme",
    ad: "CBW ile işareti koruma",
    dosya: "isaret-genisletme",
    kaynak: isaretGenisletmeAsm,
  },
  {
    id: "ornek:indirim",
    ad: "Ara sonucu saklama",
    dosya: "indirim",
    kaynak: indirimAsm,
  },
  {
    id: "ornek:bayrak-okuma",
    ad: "Bayrağı yazmaca alma",
    dosya: "bayrak-okuma",
    kaynak: bayrakOkumaAsm,
  },
  {
    id: "ornek:kat-sayma",
    ad: "Döngü içinde karar",
    dosya: "kat-sayma",
    kaynak: katSaymaAsm,
  },
  {
    id: "ornek:iki-indis",
    ad: "SI ile oku, DI ile yaz",
    dosya: "iki-indis",
    kaynak: ikiIndisAsm,
  },
  {
    id: "ornek:en-buyuk",
    ad: "Dizideki en büyük sözcük",
    dosya: "en-buyuk",
    kaynak: enBuyukAsm,
  },
  {
    id: "ornek:uzak-isaretci",
    ad: "LES ile uzak adres",
    dosya: "uzak-isaretci",
    kaynak: uzakIsaretciAsm,
  },
  {
    id: "ornek:genis-kaydirma",
    ad: "32 bitlik sayıyı kaydırma",
    dosya: "genis-kaydirma",
    kaynak: genisKaydirmaAsm,
  },
  {
    id: "ornek:ters-cevirme",
    ad: "Yığınla metni ters çevirme",
    dosya: "ters-cevirme",
    kaynak: tersCevirmeAsm,
  },
  {
    id: "ornek:olculen-uzunluk",
    ad: "Uzunluğu $ ile hesaplatma",
    dosya: "olculen-uzunluk",
    kaynak: olculenUzunlukAsm,
  },
  {
    id: "ornek:tasma-kesmesi",
    ad: "INTO ile taşmayı yakalama",
    dosya: "tasma-kesmesi",
    kaynak: tasmaKesmesiAsm,
  },
  {
    id: "ornek:yedi-parca",
    ad: "Yedi parçalı göstergede sayma",
    dosya: "yedi-parca",
    kaynak: yediParcaAsm,
  },
];

/** Sol paneldeki konu başlıkları ve altındaki örnekler, öğretim sırasıyla. */
export const ORNEK_KONULARI: readonly [string, readonly string[]][] = [
  [
    "Temel komutlar",
    [
      "mov",
      "toplama",
      "tasma",
      "inc-dec",
      "yer-degistirme",
      "yarim-yazmac",
      "sayi-tabanlari",
      "isaret-genisletme",
      "indirim",
    ],
  ],
  [
    "Karar ve döngü",
    [
      "dallanma",
      "isaretli-karsilastirma",
      "mutlak-deger",
      "loop",
      "jcxz",
      "obeb",
      "kat-sayma",
    ],
  ],
  [
    "Bellek ve diziler",
    [
      "bellek",
      "bayt-sirasi",
      "segment",
      "tablo",
      "buyuk-harf",
      "siralama",
      "xlat",
      "iki-indis",
      "en-buyuk",
      "uzak-isaretci",
      "olculen-uzunluk",
    ],
  ],
  ["Bit işlemleri", ["maske", "kaydirma", "bit-sayma"]],
  [
    "Geniş aritmetik",
    ["genis-toplama", "carpma", "basamaklar", "bcd", "aam", "genis-kaydirma"],
  ],
  [
    "Yığın ve yordamlar",
    ["pushpop", "callret", "parametre", "ozyineleme", "bayrak-okuma"],
  ],
  [
    "Dizi komutları",
    ["dizi", "dizi-kopyalama", "karakter-arama", "ters-cevirme"],
  ],
  ["Kesme ve portlar", ["kesme", "tasma-kesmesi", "port", "yedi-parca"]],
];

/** Yeni dosyanın başlangıç içeriği. */
export const BOS_DOSYA = `; Yeni 8086 programı (NASM sözdizimi, .COM düzeni)
org 100h
    mov ax, 0
    hlt
`;
