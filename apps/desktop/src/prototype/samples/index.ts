import type { Diagnostic, LanguageId } from "../../editor/types";
import stepAsm from "./adim.asm?raw";
import asmSource from "./ornek.asm?raw";
import cppSource from "./ornek.cpp?raw";
import jsSource from "./ornek.js?raw";
import pySource from "./ornek.py?raw";
import sqlSource from "./ornek.sql?raw";
import perfSource from "./performans.cpp?raw";

export interface Term {
  term: string;
  english: string;
  meaning: string;
}

export interface SampleValue {
  name: string;
  value: string;
  note: string;
}

export interface Sample {
  id: string;
  fileName: string;
  language: LanguageId;
  title: string;
  summary: string;
  terms: Term[];
  /** Satır numarasına göre hazırlanmış açıklamalar (sağ panel). */
  lineNotes: Record<number, string>;
  /** Önceden hazırlanmış örnek değerler; çalıştırma sonucu değildir. */
  values: SampleValue[];
  /** Önceden hazırlanmış örnek tanılar; derleyici veya dil sunucusu çıktısı değildir. */
  diagnostics: Diagnostic[];
  source: string;
  /** 8086 örnek adım gösterimi bu dosyaya bağlıdır. */
  stepDemo?: boolean;
}

/** Windows'tan gelen CRLF satır sonlarını tek biçime indirir. */
const normalize = (text: string) => text.replace(/\r\n?/g, "\n");

export const SAMPLES: Sample[] = [
  {
    id: "adim-asm",
    fileName: "adim.asm",
    language: "asm8086",
    title: "8086 · Örnek adım gösterimi",
    summary:
      "Altı satırlık örnekte AX ve CX yazmaçlarının her komuttan sonra nasıl değiştiği adım adım gösterilir. Değerler onluk sayıdır.",
    terms: [
      {
        term: "Yazmaç",
        english: "register",
        meaning: "İşlemcinin içinde veri tutan küçük alan.",
      },
      {
        term: "Komut",
        english: "instruction",
        meaning: "İşlemcinin yaptığı tek bir işlem, örneğin ADD.",
      },
      {
        term: "İşlenen",
        english: "operand",
        meaning: "Komutun üzerinde çalıştığı yazmaç veya değer.",
      },
      {
        term: "Hedef",
        english: "destination",
        meaning: "Sonucun yazıldığı ilk işlenen.",
      },
    ],
    lineNotes: {},
    values: [],
    diagnostics: [],
    source: normalize(stepAsm),
    stepDemo: true,
  },
  {
    id: "ornek-cpp",
    fileName: "ornek.cpp",
    language: "cpp",
    title: "C++ · for döngüsü ve vektör",
    summary:
      "Bir makine her turda 3 parça üretir. for döngüsü 5 turu sayar, toplam değişkeni her turda 3 artar.",
    terms: [
      {
        term: "Döngü",
        english: "loop",
        meaning: "Bir kod bloğunu koşul sağlandıkça tekrarlar.",
      },
      {
        term: "Yapı",
        english: "struct",
        meaning: "İlgili değerleri tek bir türde toplar.",
      },
      {
        term: "Vektör",
        english: "std::vector",
        meaning: "Boyutu değişebilen dizi.",
      },
      {
        term: "Sabit",
        english: "const",
        meaning: "Değeri sonradan değiştirilemeyen değişken.",
      },
    ],
    lineNotes: {
      12: "turSayisi sabittir; döngünün kaç kez döneceğini belirler.",
      15: "toplam 0 ile başlar. Her tur sonunda 3 artar.",
      17: "i 1'den başlar, i <= 5 olduğu sürece döngü devam eder, her turda i++ ile bir artar.",
      18: "toplam += turBasina, toplam = toplam + 3 ile aynı anlamdadır.",
      19: "push_back vektörün sonuna yeni bir kayıt ekler.",
      26: "return 0, programın hatasız bittiğini işletim sistemine bildirir.",
    },
    values: [
      { name: "i", value: "3", note: "3. turda" },
      { name: "toplam", value: "9", note: "3 tur × 3 parça" },
      { name: "kayitlar.size()", value: "3", note: "eklenen kayıt" },
    ],
    diagnostics: [
      {
        line: 15,
        severity: "info",
        message:
          "Örnek bilgi: toplam int türünde. Çok büyük üretimlerde long long düşünülebilir.",
      },
      {
        line: 17,
        severity: "warning",
        message:
          "Örnek uyarı: Döngü sınırı i <= turSayisi; < kullanılırsa bir tur eksik sayılır.",
      },
    ],
    source: normalize(cppSource),
  },
  {
    id: "performans-cpp",
    fileName: "performans.cpp",
    language: "cpp",
    title: "C++ · Performans test dosyası",
    summary:
      "Editör ölçümleri için yaklaşık 500 satırlık, MSVC ile derlenip çalıştırılarak doğrulanmış sentetik C++17 dosyası.",
    terms: [
      {
        term: "Ad alanı",
        english: "namespace",
        meaning: "Aynı adların çakışmasını önleyen kapsam.",
      },
      {
        term: "Lambda",
        english: "lambda expression",
        meaning: "Yerinde tanımlanan isimsiz fonksiyon.",
      },
    ],
    lineNotes: {},
    values: [],
    diagnostics: [],
    source: normalize(perfSource),
  },
  {
    id: "ornek-js",
    fileName: "ornek.js",
    language: "javascript",
    title: "JavaScript · Map ile sayma",
    summary: "Kitapları türlerine göre sayar ve en çok kitabı olan türü bulur.",
    terms: [
      {
        term: "Eşlem",
        english: "Map",
        meaning: "Anahtar ve değer çiftlerini saklayan yapı.",
      },
      {
        term: "Şablon dizgesi",
        english: "template literal",
        meaning:
          "Ters tırnakla yazılan, içine dolar ve süslü parantezle değer yerleştirilen metin.",
      },
    ],
    lineNotes: {
      17: "sayac.get(...) ?? 0: tür ilk kez görülüyorsa 0 kabul edilir.",
      24: "for...of ile Map içindeki [tür, adet] çiftleri sırayla okunur.",
    },
    values: [
      { name: 'sayilar.get("gizem")', value: "2", note: "hazırlanmış değer" },
      { name: "enCok.tur", value: '"gizem"', note: "hazırlanmış değer" },
    ],
    diagnostics: [
      {
        line: 23,
        severity: "info",
        message:
          "Örnek bilgi: let ile tanımlanan enCok döngüde yeniden atanır.",
      },
    ],
    source: normalize(jsSource),
  },
  {
    id: "ornek-py",
    fileName: "ornek.py",
    language: "python",
    title: "Python · Sözlük ve fonksiyon",
    summary:
      "Öğrencilerin not ortalamasını hesaplar ve geçme notuna ulaşanları listeler.",
    terms: [
      {
        term: "Sözlük",
        english: "dict",
        meaning: "Anahtarla değere erişilen koleksiyon.",
      },
      {
        term: "Tür ipucu",
        english: "type hint",
        meaning: "Beklenen veri türünü belirten not.",
      },
    ],
    lineNotes: {
      15: "round(..., 1) sonucu virgülden sonra tek basamağa yuvarlar.",
      21: "items() sözlükteki (ad, notlar) çiftlerini verir.",
    },
    values: [
      {
        name: "ortalama_hesapla([72, 88, 91])",
        value: "83.7",
        note: "hazırlanmış değer",
      },
      {
        name: "gecenleri_bul(...)",
        value: "['Ayşe', 'Şule']",
        note: "hazırlanmış değer",
      },
    ],
    diagnostics: [
      {
        line: 4,
        severity: "info",
        message:
          "Örnek bilgi: Büyük harfli ad, sabit olarak kullanılacağını gösterir.",
      },
    ],
    source: normalize(pySource),
  },
  {
    id: "ornek-sql",
    fileName: "ornek.sql",
    language: "sql",
    title: "SQL · Stok toplamı",
    summary:
      "Ürün ve stok hareketi tablolarını birleştirir, ürün başına güncel stoğu hesaplar.",
    terms: [
      {
        term: "Birincil anahtar",
        english: "primary key",
        meaning: "Her satırı tekil olarak tanımlayan sütun.",
      },
      {
        term: "Birleştirme",
        english: "JOIN",
        meaning: "İki tablonun ilişkili satırlarını eşleştirir.",
      },
      {
        term: "Gruplama",
        english: "GROUP BY",
        meaning: "Aynı değere sahip satırları tek satırda toplar.",
      },
    ],
    lineNotes: {
      24: "SUM(h.miktar) giriş ve çıkış hareketlerini toplayarak stoğu verir.",
      29: "HAVING, gruplamadan sonra filtre uygular.",
    },
    values: [
      { name: "Vida", value: "85 adet", note: "120 − 35" },
      { name: "Kablo", value: "38 metre", note: "50 − 12" },
      { name: "Çelik levha", value: "8 adet", note: "8" },
    ],
    diagnostics: [
      {
        line: 28,
        severity: "info",
        message:
          "Örnek bilgi: SELECT'teki gruplanmamış sütunlar GROUP BY'da yer almalı.",
      },
    ],
    source: normalize(sqlSource),
  },
  {
    id: "ornek-asm",
    fileName: "ornek.asm",
    language: "asm8086",
    title: "8086 · Dizi toplamı ve LOOP",
    summary:
      "SI ile dizinin baytları sırayla okunur, CX sayaç olarak kullanılır. LOOP, CX'i azaltır ve sıfır değilse başa döner.",
    terms: [
      {
        term: "Sayaç",
        english: "counter",
        meaning: "Döngünün kaç kez döneceğini tutan değer; LOOP için CX.",
      },
      {
        term: "Adres",
        english: "address",
        meaning: "Bellekteki bir konumun numarası.",
      },
      {
        term: "Kesme",
        english: "interrupt",
        meaning: "INT ile işletim sistemi hizmeti çağrılır.",
      },
    ],
    lineNotes: {
      6: "OFFSET DIZI, dizinin bellekteki adresini verir.",
      8: "XOR AX, AX bir yazmacı sıfırlamanın kısa yoludur.",
      14: "LOOP: CX bir azalır; CX sıfır değilse DONGU etiketine atlar.",
      16: "4Ch, DOS'a programı bitirmesini söyleyen hizmet numarasıdır.",
    },
    values: [
      { name: "CX", value: "5 → 0", note: "döngü sonunda" },
      { name: "AX", value: "55", note: "12 + 7 + 30 + 5 + 1" },
    ],
    diagnostics: [
      {
        line: 10,
        severity: "info",
        message:
          "Örnek bilgi: [SI] bellekteki değeri, SI ise adresi ifade eder.",
      },
    ],
    source: normalize(asmSource),
  },
];

export function findSample(id: string): Sample {
  return SAMPLES.find((s) => s.id === id) ?? (SAMPLES[0] as Sample);
}

export const PERFORMANCE_SAMPLE_ID = "performans-cpp";
