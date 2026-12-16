import { DIRECTIVES_8086, MNEMONICS_8086, REGISTERS_8086 } from "./asm8086";
import type { LanguageId } from "./types";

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
  | "directive";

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
];

const EDUCATION: Record<LanguageId, CompletionEntry[]> = {
  cpp: CPP_EDUCATION,
  asm8086: ASM_EDUCATION,
  python: PYTHON_EDUCATION,
  javascript: JS_EDUCATION,
  sql: SQL_EDUCATION,
};

const CPP_KEYWORDS =
  "auto bool break case char class const constexpr continue default delete do double else enum explicit false float for friend if inline int long namespace new nullptr operator private protected public return short signed sizeof static struct switch template this throw true try catch typedef typename union unsigned using virtual void volatile while".split(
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
  asm8086: [
    ...keywords(MNEMONICS_8086, "instruction"),
    ...keywords(REGISTERS_8086, "register"),
    ...keywords(DIRECTIVES_8086, "directive"),
  ],
  python: keywords(PYTHON_KEYWORDS, "keyword"),
  javascript: keywords(JS_KEYWORDS, "keyword"),
  sql: keywords(SQL_KEYWORDS, "keyword"),
};

export function completionEntries(
  language: LanguageId,
  source: "egitim" | "serbest",
): readonly CompletionEntry[] {
  return source === "egitim" ? EDUCATION[language] : FREE[language];
}

/** #{ad} yer tutucularını Monaco kod parçası (snippet) biçimine çevirir. */
export function toMonacoSnippet(template: string): string {
  let index = 0;
  return template.replace(/#\{([^}]*)\}/g, (_m, name: string) => {
    if (name === "") return "$0";
    index += 1;
    return `\${${index}:${name}}`;
  });
}
