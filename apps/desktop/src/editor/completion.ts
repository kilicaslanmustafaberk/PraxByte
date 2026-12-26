import { DIRECTIVES_8086, MNEMONICS_8086, REGISTERS_8086 } from "./asm8086";
import type { LanguageId } from "./types";
import {
  CSS_EDUCATION,
  CSS_OZELLIKLERI,
  HTML_EDUCATION,
  HTML_OGELERI,
} from "./webTamamlama";

/**
 * İki editörün ortak tamamlama listeleri.
 *
 * EĞİTİM: Türkçe kısa açıklamalı öğretici öneriler. Yalnız söz dizimi iskeleti verir;
 * bir görevin çözümünü yazmaz.
 * SERBEST: dilin anahtar sözcükleri (açıklamasız). Dil paketinin kendi önerileri de eklenir.
 * Hiçbiri dil sunucusu veya anlamsal çözümleme değildir.
 */

export type CompletionKind =
  | "keyword"
  | "function"
  | "type"
  | "snippet"
  | "register"
  | "instruction"
  | "directive"
  | "table"
  | "column";

export interface CompletionEntry {
  label: string;
  kind: CompletionKind;
  /** Listede etiketin yanında görünen kısa Türkçe açıklama. */
  detail?: string;
  /** Seçili öneri için ayrıntılı Türkçe açıklama. */
  info?: string;
  /**
   * Eklenecek metin. Yer tutucular #{ad} biçimindedir (CodeMirror söz dizimi), #{} boş alandır.
   * Verilmezse etiket eklenir.
   */
  template?: string;
}

const e = (
  label: string,
  kind: CompletionKind,
  detail: string,
  info: string,
  template?: string,
): CompletionEntry => ({ label, kind, detail, info, template });

const CPP_EDUCATION: CompletionEntry[] = [
  e(
    "#include <iostream>",
    "snippet",
    "giriş-çıkış kitaplığı",
    "cout ve cin kullanmak için gereken standart kitaplığı (library) ekler.",
    "#include <iostream>",
  ),
  e(
    "int main",
    "snippet",
    "programın başlangıcı",
    "Program main fonksiyonundan başlar. return 0 hatasız bittiğini bildirir.",
    "int main() {\n    #{}\n    return 0;\n}",
  ),
  e(
    "for",
    "snippet",
    "sayaçlı döngü",
    "Başlangıç; koşul; artış. Koşul doğru olduğu sürece blok tekrarlanır.",
    "for (int i = 0; i < #{sinir}; i++) {\n    #{}\n}",
  ),
  e(
    "while",
    "snippet",
    "koşullu döngü",
    "Koşul doğru olduğu sürece blok tekrarlanır. Koşulu değiştirmeyi unutmayın.",
    "while (#{kosul}) {\n    #{}\n}",
  ),
  e(
    "if",
    "snippet",
    "koşul",
    "Koşul doğruysa bloğu çalıştırır.",
    "if (#{kosul}) {\n    #{}\n}",
  ),
  e(
    "else",
    "keyword",
    "değilse",
    "Önceki if koşulu yanlışsa çalışacak bloğu başlatır.",
    "else {\n    #{}\n}",
  ),
  e(
    "std::cout",
    "function",
    "ekrana yazdırır",
    "Standart çıktı (character output). << ile değer eklenir.",
    "std::cout << #{deger} << '\\n';",
  ),
  e(
    "std::cin",
    "function",
    "klavyeden okur",
    "Standart girdi (character input). >> ile değişkene okur.",
    "std::cin >> #{degisken};",
  ),
  e(
    "std::vector",
    "type",
    "boyutu değişen dizi",
    "Eleman eklendikçe büyüyen dizi. push_back sona ekler, size eleman sayısını verir.",
    "std::vector<#{tur}> #{ad};",
  ),
  e(
    "push_back",
    "function",
    "vektörün sonuna ekler",
    "Vektörün sonuna yeni bir eleman ekler.",
  ),
  e("int", "type", "tam sayı", "Tam sayı türü (integer), örneğin 42."),
  e("double", "type", "ondalıklı sayı", "Ondalıklı sayı türü, örneğin 3.14."),
  e("char", "type", "tek karakter", "Tek karakter türü, örneğin 'A'."),
  e("bool", "type", "doğru/yanlış", "Mantıksal tür: true veya false."),
  e(
    "const",
    "keyword",
    "sabit",
    "Değeri sonradan değiştirilemeyen değişken tanımlar.",
  ),
  e(
    "struct",
    "snippet",
    "yapı",
    "İlgili değerleri tek bir türde toplar.",
    "struct #{Ad} {\n    #{}\n};",
  ),
  e(
    "return",
    "keyword",
    "fonksiyondan dön",
    "Fonksiyonu bitirir ve varsa değeri geri verir.",
  ),
  e(
    "std::string",
    "type",
    "metin",
    "Metin tutar. size uzunluğu verir, + birleştirir. <string> başlığı gerekir.",
    "std::string #{ad};",
  ),
  e(
    "std::getline",
    "function",
    "satır okur",
    "Boşlukları da içeren bütün satırı okur.",
    "std::getline(std::cin, #{metin});",
  ),
  e(
    "for (öğe : dizi)",
    "snippet",
    "öğe öğe dolaş",
    "Dizideki her öğeyi sırayla verir. Öğeyi değiştirmek için const yerine yalnız auto& yazılır.",
    "for (const auto& #{oge} : #{dizi}) {\n    #{}\n}",
  ),
  e(
    "do while",
    "snippet",
    "sonda denetimli döngü",
    "Blok önce çalışır, koşul sonra sınanır; en az bir tur döner.",
    "do {\n    #{}\n} while (#{kosul});",
  ),
  e(
    "switch",
    "snippet",
    "değere göre seçim",
    "Tek bir değeri sabitlerle karşılaştırır. break unutulursa sonraki case de çalışır.",
    "switch (#{deger}) {\n    case #{sabit}:\n        #{}\n        break;\n    default:\n        break;\n}",
  ),
  e(
    "else if",
    "snippet",
    "değilse eğer",
    "Önceki koşul yanlışsa yeni koşulu dener.",
    "else if (#{kosul}) {\n    #{}\n}",
  ),
  e(
    "fonksiyon",
    "snippet",
    "fonksiyon tanımla",
    "Dönüş türü, ad ve parametreler yazılır. Değer döndürmüyorsa tür void olur.",
    "#{int} #{ad}(#{int x}) {\n    #{}\n}",
  ),
  e(
    "class",
    "snippet",
    "sınıf",
    "Üyeleri varsayılan olarak dışarıya kapalıdır; public: sonrası dışarıdan kullanılır.",
    "class #{Ad} {\npublic:\n    #{}\n\nprivate:\n};",
  ),
  e(
    "static_cast",
    "function",
    "tür dönüşümü",
    "Değeri istenen türe açıkça çevirir.",
    "static_cast<#{tur}>(#{deger})",
  ),
  e(
    "std::sort",
    "function",
    "sıralar",
    "Aralığı küçükten büyüğe sıralar. <algorithm> başlığı gerekir.",
    "std::sort(#{v}.begin(), #{v}.end());",
  ),
  e(
    "std::map",
    "type",
    "anahtar ve değer",
    "Değerleri anahtarıyla bulur, anahtarları sıralı tutar. <map> başlığı gerekir.",
    "std::map<#{anahtar}, #{deger}> #{ad};",
  ),
  e(
    "size",
    "function",
    "öğe sayısı",
    "Kapsayıcıdaki öğe ya da metindeki bayt sayısını verir.",
    "size()",
  ),
  e(
    "break",
    "keyword",
    "döngüden çık",
    "En içteki döngüyü ya da switch'i bitirir.",
  ),
  e(
    "continue",
    "keyword",
    "tura son ver",
    "Gövdenin kalanını atlayıp sonraki tura geçer.",
  ),
  e(
    "try",
    "snippet",
    "hatayı yakala",
    "Bloktaki istisnayı catch bölümünde ele alır.",
    "try {\n    #{}\n} catch (const std::exception& e) {\n    std::cerr << e.what() << '\\n';\n}",
  ),
];

const ASM_INSTRUCTIONS: Record<string, [string, string]> = {
  MOV: ["kopyala", "Kaynağı hedefe kopyalar. MOV hedef, kaynak"],
  ADD: ["topla", "Kaynağı hedefe ekler, sonuç hedefe yazılır."],
  SUB: ["çıkar", "Kaynağı hedeften çıkarır, sonuç hedefe yazılır."],
  INC: ["1 artır", "İşleneni 1 artırır."],
  DEC: ["1 azalt", "İşleneni 1 azaltır."],
  CMP: [
    "karşılaştır",
    "Hedeften kaynağı çıkarır ama sonucu yazmaz; yalnız bayrakları (flags) ayarlar.",
  ],
  JMP: ["koşulsuz atla", "Verilen etikete atlar."],
  JE: ["eşitse atla", "Son karşılaştırmada değerler eşitse (ZF=1) atlar."],
  JNE: ["eşit değilse atla", "Değerler eşit değilse (ZF=0) atlar."],
  JZ: ["sıfırsa atla", "Sonuç sıfırsa (ZF=1) atlar."],
  JNZ: ["sıfır değilse atla", "Sonuç sıfır değilse (ZF=0) atlar."],
  LOOP: ["döngü", "CX'i 1 azaltır; CX sıfır değilse etikete atlar."],
  MUL: [
    "işaretsiz çarp",
    "AL veya AX ile çarpar; sonuç AX veya DX:AX içine yazılır.",
  ],
  DIV: [
    "işaretsiz böl",
    "AX veya DX:AX'i böler; bölüm ve kalan ayrı yazmaçlara yazılır.",
  ],
  PUSH: ["yığına koy", "16 bitlik değeri yığına (stack) koyar, SP 2 azalır."],
  POP: ["yığından al", "Yığının üstündeki değeri alır, SP 2 artar."],
  INT: ["kesme çağır", "Yazılım kesmesi (interrupt) çağırır, örneğin INT 21h."],
  XOR: [
    "özel veya",
    "Bit bit özel veya. XOR AX, AX yazmacı sıfırlamanın yaygın yoludur.",
  ],
  AND: ["bit bit ve", "Bit bit VE işlemi yapar."],
  OR: ["bit bit veya", "Bit bit VEYA işlemi yapar."],
  CALL: ["alt yordam çağır", "Dönüş adresini yığına koyup etikete atlar."],
  RET: ["alt yordamdan dön", "Yığındaki dönüş adresine geri döner."],
};

const ASM_REGISTERS: Record<string, string> = {
  AX: "toplayıcı (accumulator), aritmetikte sık kullanılır",
  BX: "taban (base), bellek adreslemede kullanılır",
  CX: "sayaç (counter), LOOP bunu kullanır",
  DX: "veri (data), çarpma ve bölmede AX'e yardım eder",
  SI: "kaynak dizini (source index)",
  DI: "hedef dizini (destination index)",
  SP: "yığın işaretçisi (stack pointer)",
  BP: "taban işaretçisi (base pointer)",
  AL: "AX'in alt baytı",
  AH: "AX'in üst baytı",
  BL: "BX'in alt baytı",
  BH: "BX'in üst baytı",
  CL: "CX'in alt baytı",
  CH: "CX'in üst baytı",
  DL: "DX'in alt baytı",
  DH: "DX'in üst baytı",
};

const ASM_EDUCATION: CompletionEntry[] = [
  ...Object.entries(ASM_INSTRUCTIONS).map(([label, [detail, info]]) =>
    e(label, "instruction", detail, info),
  ),
  ...Object.entries(ASM_REGISTERS).map(([label, info]) =>
    e(label, "register", "yazmaç", `${label}: ${info}.`),
  ),
  e(
    "ORG",
    "directive",
    "başlangıç adresi",
    "Programın yükleneceği adresi bildirir, örneğin ORG 100h.",
  ),
  e(
    "DB",
    "directive",
    "bayt tanımla",
    "Bellekte bir veya daha çok bayt (byte) ayırır.",
  ),
  e(
    "DW",
    "directive",
    "sözcük tanımla",
    "Bellekte 16 bitlik sözcük (word) ayırır.",
  ),
];

const PYTHON_EDUCATION: CompletionEntry[] = [
  e(
    "print",
    "function",
    "ekrana yazdırır",
    "Değerleri ekrana yazdırır.",
    "print(#{deger})",
  ),
  e(
    "input",
    "function",
    "kullanıcıdan okur",
    "Kullanıcının yazdığı metni okur.",
    "input(#{mesaj})",
  ),
  e(
    "if",
    "snippet",
    "koşul",
    "Koşul doğruysa girintili bloğu çalıştırır.",
    "if #{kosul}:\n    #{}",
  ),
  e(
    "elif",
    "snippet",
    "değilse eğer",
    "Önceki koşul yanlışsa yeni koşulu dener.",
    "elif #{kosul}:\n    #{}",
  ),
  e(
    "else",
    "snippet",
    "değilse",
    "Hiçbir koşul doğru değilse çalışır.",
    "else:\n    #{}",
  ),
  e(
    "for",
    "snippet",
    "döngü",
    "Bir dizinin veya aralığın her elemanı için tekrarlar.",
    "for #{eleman} in #{dizi}:\n    #{}",
  ),
  e(
    "range",
    "function",
    "sayı aralığı",
    "range(5) 0'dan 4'e kadar sayılar üretir.",
    "range(#{son})",
  ),
  e(
    "while",
    "snippet",
    "koşullu döngü",
    "Koşul doğru olduğu sürece tekrarlar.",
    "while #{kosul}:\n    #{}",
  ),
  e(
    "def",
    "snippet",
    "fonksiyon tanımla",
    "Yeniden kullanılabilir bir fonksiyon tanımlar.",
    "def #{ad}(#{}):\n    ",
  ),
  e(
    "return",
    "keyword",
    "değer döndür",
    "Fonksiyonu bitirir ve değeri geri verir.",
  ),
  e(
    "len",
    "function",
    "uzunluk",
    "Liste veya metnin eleman sayısını verir.",
    "len(#{deger})",
  ),
  e(
    "append",
    "function",
    "listeye ekle",
    "Listenin sonuna eleman ekler.",
    "append(#{deger})",
  ),
];

const JS_EDUCATION: CompletionEntry[] = [
  e(
    "console.log",
    "function",
    "konsola yazdırır",
    "Değerleri konsola yazdırır.",
    "console.log(#{deger});",
  ),
  e(
    "let",
    "keyword",
    "değişken",
    "Değeri değişebilen değişken tanımlar.",
    "let #{ad} = #{};",
  ),
  e(
    "const",
    "keyword",
    "sabit",
    "Yeniden atanamayan değişken tanımlar.",
    "const #{ad} = #{};",
  ),
  e(
    "function",
    "snippet",
    "fonksiyon",
    "Yeniden kullanılabilir bir fonksiyon tanımlar.",
    "function #{ad}(#{}) {\n  \n}",
  ),
  e(
    "if",
    "snippet",
    "koşul",
    "Koşul doğruysa bloğu çalıştırır.",
    "if (#{kosul}) {\n  #{}\n}",
  ),
  e(
    "for",
    "snippet",
    "sayaçlı döngü",
    "Başlangıç; koşul; artış.",
    "for (let i = 0; i < #{sinir}; i++) {\n  #{}\n}",
  ),
  e(
    "return",
    "keyword",
    "değer döndür",
    "Fonksiyonu bitirir ve değeri geri verir.",
  ),
  e(
    "push",
    "function",
    "diziye ekle",
    "Dizinin sonuna eleman ekler.",
    "push(#{deger})",
  ),
  e(
    "while",
    "snippet",
    "koşullu döngü",
    "Koşul doğru olduğu sürece tekrarlar.",
    "while (#{kosul}) {\n  #{}\n}",
  ),
  e(
    "for of",
    "snippet",
    "öğe öğe dolaş",
    "Dizinin öğelerini sırayla verir.",
    "for (const #{oge} of #{dizi}) {\n  #{}\n}",
  ),
  e(
    "else",
    "snippet",
    "değilse",
    "Önceki koşul yanlışsa çalışır.",
    "else {\n  #{}\n}",
  ),
  e(
    "else if",
    "snippet",
    "değilse eğer",
    "Önceki koşul yanlışsa yeni koşulu dener.",
    "else if (#{kosul}) {\n  #{}\n}",
  ),
  e(
    "switch",
    "snippet",
    "değere göre seçim",
    "Tek bir değeri === ile karşılaştırır. break unutulursa sonraki case de çalışır.",
    "switch (#{deger}) {\n  case #{sabit}:\n    #{}\n    break;\n  default:\n    break;\n}",
  ),
  e(
    "ok fonksiyonu",
    "snippet",
    "=> ile kısa fonksiyon",
    "Kısa işler ve başka fonksiyona verilenler için uygundur.",
    "const #{ad} = (#{x}) => #{sonuc};",
  ),
  e(
    "map",
    "function",
    "her öğeyi dönüştürür",
    "Her öğeden yeni bir değer üretip yeni dizi verir.",
    "map((#{x}) => #{sonuc})",
  ),
  e(
    "filter",
    "function",
    "koşula uyanları seçer",
    "Uyan öğelerden yeni dizi verir.",
    "filter((#{x}) => #{kosul})",
  ),
  e(
    "find",
    "function",
    "ilk uyan öğe",
    "Uyan ilk öğeyi, yoksa undefined verir.",
    "find((#{x}) => #{kosul})",
  ),
  e(
    "reduce",
    "function",
    "tek sonuca indirger",
    "Başlangıç değerini de yaz; yoksa boş dizide hata oluşur.",
    "reduce((#{toplam}, #{x}) => #{toplam} + #{x}, 0)",
  ),
  e(
    "sort",
    "function",
    "sıralar",
    "Diziyi yerinde sıralar. Sayılar için karşılaştırma fonksiyonu gerekir.",
    "sort((#{a}, #{b}) => #{a} - #{b})",
  ),
  e(
    "forEach",
    "function",
    "her öğe için çalıştırır",
    "Yeni dizi üretmez.",
    "forEach((#{x}) => {\n  #{}\n})",
  ),
  e("length", "keyword", "uzunluk", "Dizinin öğe ya da metnin birim sayısı."),
  e(
    "try",
    "snippet",
    "hatayı yakala",
    "Bloktaki hatayı catch bölümünde ele alır.",
    "try {\n  #{}\n} catch (hata) {\n  console.log(hata.message);\n}",
  ),
  e(
    "throw",
    "snippet",
    "hata fırlat",
    "Fonksiyonun işini yapamadığını bildirir.",
    "throw new Error('#{ileti}');",
  ),
  e(
    "class",
    "snippet",
    "sınıf",
    "Aynı yapıdaki nesnelerin kalıbı.",
    "class #{Ad} {\n  constructor(#{x}) {\n    this.#{x} = #{x};\n  }\n}",
  ),
  e(
    "async function",
    "snippet",
    "asenkron fonksiyon",
    "İçinde await kullanılır, Promise döndürür.",
    "async function #{ad}(#{}) {\n  \n}",
  ),
  e(
    "await",
    "keyword",
    "sonucu bekle",
    "Promise sonuçlanana kadar bulunduğu fonksiyonu bekletir.",
  ),
  e(
    "JSON.parse",
    "function",
    "metinden veri",
    "Bozuk metinde hata fırlatır.",
    "JSON.parse(#{metin})",
  ),
  e(
    "JSON.stringify",
    "function",
    "veriden metin",
    "Nesneyi JSON metnine çevirir.",
    "JSON.stringify(#{deger})",
  ),
  e(
    "document.querySelector",
    "function",
    "öğe bul",
    "CSS seçicisine uyan ilk öğeyi, yoksa null verir.",
    "document.querySelector('#{secici}')",
  ),
  e(
    "addEventListener",
    "function",
    "olayı dinle",
    "Olay olunca verilen fonksiyonu çağırır.",
    "addEventListener('#{click}', () => {\n  #{}\n})",
  ),
  e(
    "textContent",
    "keyword",
    "öğenin yazısı",
    "Metni düz yazı olarak koyar; HTML çalıştırmaz.",
  ),
];

const SQL_EDUCATION: CompletionEntry[] = [
  e(
    "SELECT",
    "keyword",
    "sütunları seç",
    "Hangi sütunların getirileceğini belirtir.",
    "SELECT #{sutunlar}",
  ),
  e(
    "FROM",
    "keyword",
    "tablodan",
    "Verinin hangi tablodan geleceğini belirtir.",
    "FROM #{tablo}",
  ),
  e(
    "WHERE",
    "keyword",
    "satır süz",
    "Koşulu sağlayan satırları seçer.",
    "WHERE #{kosul}",
  ),
  e(
    "ORDER BY",
    "keyword",
    "sırala",
    "Sonucu sütuna göre sıralar. DESC azalan sıradır.",
    "ORDER BY #{sutun}",
  ),
  e(
    "GROUP BY",
    "keyword",
    "grupla",
    "Aynı değere sahip satırları gruplar.",
    "GROUP BY #{sutun}",
  ),
  e(
    "JOIN",
    "keyword",
    "tabloları birleştir",
    "İki tabloyu ortak sütunla birleştirir.",
    "JOIN #{tablo} ON #{kosul}",
  ),
  e(
    "INSERT INTO",
    "keyword",
    "satır ekle",
    "Tabloya yeni satır ekler.",
    "INSERT INTO #{tablo} (#{sutunlar}) VALUES (#{});",
  ),
  e(
    "UPDATE",
    "keyword",
    "satır güncelle",
    "Mevcut satırları değiştirir. WHERE unutulursa tüm satırlar değişir.",
    "UPDATE #{tablo} SET #{sutun} = #{deger} WHERE #{};",
  ),
  e("COUNT", "function", "say", "Satır sayısını verir.", "COUNT(#{})"),
  e(
    "SUM",
    "function",
    "topla",
    "Sayısal sütunun toplamını verir.",
    "SUM(#{sutun})",
  ),
  e(
    "AVG",
    "function",
    "ortalama",
    "Sayısal sütunun ortalamasını verir.",
    "AVG(#{sutun})",
  ),
  e(
    "SELECT DISTINCT",
    "snippet",
    "yinelenenleri at",
    "Sonuçtaki aynı satırları bire indirir.",
    "SELECT DISTINCT #{sutun}\nFROM #{tablo};",
  ),
  e(
    "LEFT JOIN",
    "snippet",
    "soldakileri koru",
    "Eşi olmayan sol satırları da tutar; sağ sütunlar NULL olur.",
    "LEFT JOIN #{tablo} AS #{t} ON #{t}.#{sutun} = #{}",
  ),
  e(
    "HAVING",
    "keyword",
    "grupları süz",
    "GROUP BY sonrasında özet değere göre süzer.",
    "HAVING #{kosul}",
  ),
  e(
    "BETWEEN",
    "keyword",
    "iki uç arasında",
    "İki ucu da içine alır.",
    "BETWEEN #{alt} AND #{ust}",
  ),
  e(
    "IN",
    "keyword",
    "listeden biri",
    "Değer listedekilerden birine eşitse doğrudur.",
    "IN (#{degerler})",
  ),
  e(
    "LIKE",
    "keyword",
    "metin deseni",
    "% herhangi bir metin, _ tek karakterdir.",
    "LIKE '%#{metin}%'",
  ),
  e("IS NULL", "keyword", "değer yok", "NULL aramak için = değil bu yazılır."),
  e("IS NOT NULL", "keyword", "değer var", "NULL olmayan satırları seçer."),
  e(
    "CASE",
    "snippet",
    "koşula göre değer",
    "İlk doğru WHEN'in sonucunu verir.",
    "CASE WHEN #{kosul} THEN #{deger} ELSE #{deger2} END",
  ),
  e(
    "EXISTS",
    "snippet",
    "satır var mı",
    "Alt sorgu en az bir satır bulursa doğrudur.",
    "EXISTS (\n  SELECT 1 FROM #{tablo} WHERE #{kosul}\n)",
  ),
  e(
    "WITH",
    "snippet",
    "ara sonuca ad ver",
    "CTE: hemen ardındaki sorguda tablo gibi kullanılır.",
    "WITH #{Ad} AS (\n  SELECT #{}\n)\nSELECT * FROM #{Ad};",
  ),
  e(
    "UNION ALL",
    "keyword",
    "sonuçları alt alta ekle",
    "Yinelenen satırları da tutar; UNION onları atar.",
  ),
  e(
    "COALESCE",
    "function",
    "ilk dolu değer",
    "Sırayla bakar, NULL olmayan ilk değeri verir.",
    "COALESCE(#{sutun}, #{yedek})",
  ),
  e(
    "ROUND",
    "function",
    "yuvarla",
    "Sayıyı istenen basamağa yuvarlar.",
    "ROUND(#{sayi}, #{basamak})",
  ),
  e("MIN", "function", "en küçük", "En küçük değeri verir.", "MIN(#{sutun})"),
  e("MAX", "function", "en büyük", "En büyük değeri verir.", "MAX(#{sutun})"),
  e(
    "DELETE FROM",
    "snippet",
    "satır sil",
    "WHERE unutulursa bütün satırlar silinir.",
    "DELETE FROM #{tablo} WHERE #{kosul};",
  ),
  e(
    "CREATE TABLE",
    "snippet",
    "tablo oluştur",
    "Sütunları ve kuralları tanımlar.",
    "CREATE TABLE #{Ad} (\n  #{Id} INTEGER PRIMARY KEY,\n  #{Ad2} TEXT NOT NULL\n);",
  ),
  e(
    "ROW_NUMBER",
    "function",
    "sıra numarası",
    "Pencere fonksiyonudur; sırayı OVER içindeki ORDER BY belirler.",
    "ROW_NUMBER() OVER (ORDER BY #{sutun})",
  ),
];

const C_EDUCATION: CompletionEntry[] = [
  e(
    "printf",
    "function",
    "ekrana yaz",
    "Biçim metnindeki %d tam sayının, %s metnin, %f ondalıklı sayının yerini tutar.",
    'printf("#{%d}\\n", #{deger});',
  ),
  e(
    "scanf",
    "function",
    "klavyeden oku",
    "Okunan değeri yazacağı adresi ister; bu yüzden değişkenin önüne & konur.",
    'scanf("#{%d}", &#{degisken})',
  ),
  e(
    "fgets",
    "function",
    "satır oku",
    "Dizinin boyunu da verdiğin için taşma olmaz; satır sonu karakteri de okunur.",
    "fgets(#{metin}, sizeof #{metin}, stdin)",
  ),
  e(
    "malloc",
    "function",
    "bellek iste",
    "Bayt sayısını ister. Yer yoksa NULL döner; işin bitince free ile geri ver.",
    "malloc(#{adet} * sizeof *#{isaretci})",
  ),
  e(
    "free",
    "function",
    "belleği geri ver",
    "malloc ile alınan belleği bırakır.",
    "free(#{isaretci});",
  ),
  e(
    "strlen",
    "function",
    "metnin uzunluğu",
    "Sondaki \\0 sayılmaz.",
    "strlen(#{metin})",
  ),
  e(
    "strcmp",
    "function",
    "metinleri karşılaştır",
    "Metinler aynıysa 0 döner.",
    "strcmp(#{a}, #{b}) == 0",
  ),
  e(
    "main",
    "snippet",
    "programın başlangıcı",
    "Her C programı main fonksiyonundan başlar.",
    "#include <stdio.h>\n\nint main(void) {\n    #{}\n    return 0;\n}",
  ),
  e(
    "for",
    "snippet",
    "sayılı döngü",
    "Başlangıç, sürme koşulu ve her turdan sonraki adım tek satırdadır.",
    "for (int i = 0; i < #{n}; i++) {\n    #{}\n}",
  ),
  e(
    "struct",
    "snippet",
    "kendi türün",
    "Birbiriyle ilgili alanları tek adda toplar.",
    "struct #{Ad} {\n    int #{alan};\n};",
  ),
];

const EDUCATION: Record<LanguageId, CompletionEntry[]> = {
  cpp: CPP_EDUCATION,
  c: C_EDUCATION,
  asm8086: ASM_EDUCATION,
  python: PYTHON_EDUCATION,
  javascript: JS_EDUCATION,
  sql: SQL_EDUCATION,
  html: HTML_EDUCATION,
  css: CSS_EDUCATION,
};

const CPP_KEYWORDS =
  "auto bool break case char class const constexpr continue default delete do double else enum explicit false float for friend if inline int long namespace new nullptr operator private protected public return short signed sizeof static struct switch template this throw true try catch typedef typename union unsigned using virtual void volatile while".split(
    " ",
  );
const C_KEYWORDS =
  "auto break case char const continue default do double else enum extern float for goto if inline int long register return short signed sizeof static struct switch typedef union unsigned void volatile while NULL".split(
    " ",
  );
const PYTHON_KEYWORDS =
  "and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield".split(
    " ",
  );
const JS_KEYWORDS =
  "async await break case catch class const continue default delete do else export extends false finally for function if import in instanceof let new null return switch this throw true try typeof undefined var void while yield".split(
    " ",
  );
const SQL_KEYWORDS =
  "SELECT FROM WHERE AND OR NOT ORDER BY GROUP HAVING JOIN LEFT RIGHT INNER OUTER ON AS INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE PRIMARY KEY FOREIGN REFERENCES DISTINCT LIMIT COUNT SUM AVG MIN MAX NULL IS IN LIKE BETWEEN DESC ASC".split(
    " ",
  );

const keywords = (list: readonly string[], kind: CompletionKind) =>
  list.map((label): CompletionEntry => ({ label, kind }));

const FREE: Record<LanguageId, CompletionEntry[]> = {
  cpp: keywords(CPP_KEYWORDS, "keyword"),
  c: keywords(C_KEYWORDS, "keyword"),
  asm8086: [
    ...keywords(MNEMONICS_8086, "instruction"),
    ...keywords(REGISTERS_8086, "register"),
    ...keywords(DIRECTIVES_8086, "directive"),
  ],
  python: keywords(PYTHON_KEYWORDS, "keyword"),
  javascript: keywords(JS_KEYWORDS, "keyword"),
  sql: keywords(SQL_KEYWORDS, "keyword"),
  html: keywords(HTML_OGELERI, "type"),
  css: keywords(CSS_OZELLIKLERI, "function"),
};

export function completionEntries(
  language: LanguageId,
  source: "egitim" | "serbest",
): readonly CompletionEntry[] {
  return source === "egitim" ? EDUCATION[language] : FREE[language];
}

/** #{ad} yer tutucularını Monaco kod parçası (snippet) biçimine çevirir. */
export function toMonacoSnippet(template: string): string {
  // Aynı ad aynı numarayı alır; biri değişince ötekiler de değişir.
  const sira = new Map<string, number>();
  return template.replace(/#\{([^}]*)\}/g, (_m, name: string) => {
    if (name === "") return "$0";
    if (!sira.has(name)) sira.set(name, sira.size + 1);
    return `\${${sira.get(name)}:${name}}`;
  });
}
