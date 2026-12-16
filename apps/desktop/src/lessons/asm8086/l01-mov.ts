import type { Lesson } from "../types";

const MANUAL = "Intel, The 8086 Family User's Manual (Ekim 1979)";
const MANUAL_URL = "https://archive.org/details/manualzilla-id-6912386";

/** Assembly 8086 · Ders 1. Açıklamalar özgün Türkçedir; olgular Intel belgesinden doğrulandı. */
export const L01_MOV: Lesson = {
  id: "asm8086.01-mov",
  course: { id: "asm8086", title: "Assembly 8086" },
  title: "İşlemci, yazmaçlar ve ilk MOV komutu",
  summary:
    "İşlemcinin komutları nasıl yürüttüğünü, yazmaçların ne olduğunu ve MOV ile bir değerin nasıl kopyalandığını öğren.",
  intro: [
    {
      heading: "İşlemci",
      paragraphs: [
        "İşlemci (processor, CPU), bilgisayarın programdaki komutları sırayla okuyup yerine getiren parçasıdır. Bu derste Intel 8086 işlemcisini kullanıyoruz.",
      ],
    },
    {
      heading: "Komut",
      paragraphs: [
        "Komut (instruction), işlemciye tek bir iş yaptıran emirdir. Assembly dilinde her satır genellikle bir komuttur. Örneğin MOV AX, 10 tek bir komuttur.",
      ],
    },
    {
      heading: "Yazmaç",
      paragraphs: [
        "Yazmaç (register), işlemcinin içindeki küçük ve çok hızlı saklama alanıdır. 8086'nın AX, BX, CX ve DX adlı genel amaçlı yazmaçları 16 bitliktir; her biri 0 ile 65535 arasında bir sayı tutabilir.",
      ],
    },
    {
      heading: "MOV: değeri kopyala",
      paragraphs: [
        "MOV (move, taşı) komutu kaynaktaki değeri hedefe kopyalar. Yazımı MOV hedef, kaynak biçimindedir: virgülün solu hedef (destination), sağı kaynak (source).",
        'Adı "taşı" olsa da kaynak boşalmaz. MOV CX, AX satırından sonra AX\'teki değer aynen yerinde durur, CX de aynı değeri alır. Hedefteki eski değer ise silinir.',
      ],
    },
  ],
  details: [
    {
      heading: "Yazmaçların yarıları",
      paragraphs: [
        "AX, BX, CX ve DX'in üst ve alt 8 bitlik yarıları ayrı yazmaç gibi kullanılabilir: AX için AH (high, üst) ve AL (low, alt); benzer biçimde BH/BL, CH/CL, DH/DL.",
      ],
    },
    {
      heading: "Bazı yazmaçların özel görevleri",
      paragraphs: [
        "Her genel yazmaç MOV ile serbestçe kullanılabilir. Bazı komutlar ise belirli yazmaçları kendiliğinden kullanır: örneğin CX, döngü ve dizi (string) komutlarında sayaç olarak çalışır. Bunları sonraki derslerde göreceğiz.",
      ],
    },
    {
      heading: "Anlık değer",
      paragraphs: [
        "MOV AX, 10 satırındaki 10 gibi doğrudan komutun içine yazılan sayıya anlık değer (immediate) denir. Anlık değer yalnız kaynak olabilir; MOV 10, AX gibi bir satır geçersizdir.",
        "Bu derste sayılar onluk (decimal) yazılır. Yazmaç değerleri hem onluk hem onaltılık (hexadecimal) gösterilir: 10 = 000Ah.",
      ],
    },
    {
      heading: "8086 ve sonraki x86 işlemciler",
      paragraphs: [
        "Bu ders yalnız 8086'yı anlatır. Daha sonraki x86 işlemcilerde görülen EAX (32 bit) veya RAX (64 bit) gibi geniş yazmaçlar 8086'da yoktur.",
      ],
    },
  ],
  demo: {
    code: ["MOV AX, 10", "MOV CX, AX"],
    registers: ["AX", "CX"],
    assumption:
      "Başlangıç değerleri varsayımdır: anlatımı kolaylaştırmak için AX = 0 ve CX = 0 kabul edildi. Gerçek bir programda yazmaçlar önceki işlemlerden kalan değerleri taşıyabilir.",
    steps: [
      {
        line: null,
        text: "Başlangıç. Henüz hiçbir satır yürütülmedi.",
        values: { AX: 0, CX: 0 },
      },
      {
        line: 0,
        text: "Hedef AX, kaynak 10 (anlık değer). 10 sayısı AX'e yazılır. CX bu satırda yer almadığı için değişmez.",
        values: { AX: 10, CX: 0 },
      },
      {
        line: 1,
        text: "Hedef CX, kaynak AX. AX'teki 10 değeri CX'e kopyalanır. AX hâlâ 10'dur: kaynak değişmez.",
        values: { AX: 10, CX: 10 },
      },
    ],
  },
  exercises: [
    {
      id: "kolay-hedef-kaynak",
      kind: "choice",
      level: "Kolay",
      title: "Hedefi ve kaynağı bul",
      prompt: "Aşağıdaki satırda hedef ve kaynak hangisi?",
      code: ["MOV DX, BX"],
      questions: [
        {
          id: "hedef",
          label: "Hedef",
          options: ["MOV", "DX", "BX"],
          answer: "DX",
        },
        {
          id: "kaynak",
          label: "Kaynak",
          options: ["MOV", "DX", "BX"],
          answer: "BX",
        },
      ],
      hints: [
        "MOV komutun adıdır; hedef ve kaynak virgülün iki yanındadır.",
        "Yazım MOV hedef, kaynak: virgülün solundaki hedef, sağındaki kaynaktır.",
      ],
      solution: [
        "Hedef DX, kaynak BX.",
        "Bu satır BX'teki değeri DX'e kopyalar. BX değişmez, DX'in eski değeri silinir.",
      ],
    },
    {
      id: "orta-tahmin",
      kind: "predict",
      level: "Orta",
      title: "Sonucu tahmin et",
      prompt:
        "Dört satır sırayla yürütüldükten sonra AX, BX ve CX'te hangi sayılar olur? (Onluk yaz.)",
      code: ["MOV AX, 7", "MOV BX, AX", "MOV AX, 3", "MOV CX, BX"],
      registers: ["AX", "BX", "CX"],
      answer: { AX: 3, BX: 7, CX: 7 },
      hints: [
        "Her satır yalnız kendi hedefini değiştirir. Satırları tek tek izle.",
        "2. satırda BX, AX'in o anki değerini alır. AX 3. satırda değişse de BX'teki kopya değişmez.",
      ],
      solution: [
        "1. MOV AX, 7 → AX = 7.",
        "2. MOV BX, AX → BX = 7 (AX'in o anki değeri).",
        "3. MOV AX, 3 → AX = 3; BX yine 7.",
        "4. MOV CX, BX → CX = 7.",
        "Sonuç: AX = 3, BX = 7, CX = 7.",
      ],
    },
    {
      id: "zor-tezgah",
      kind: "complete",
      level: "Zor",
      title: "Tezgâhın hedef üretim adedi",
      prompt:
        "Bir CNC tezgâhının vardiya hedefi 250 parça. Program bu hedefi AX'e yüklüyor. Hedef, sayaç olarak kullanılmak üzere CX'te de gerekli. Boş satıra hedefi AX'ten CX'e kopyalayan komutu yaz.",
      code: [
        "MOV AX, 250   ; vardiya hedef üretim adedi",
        "",
        "; şimdi AX = 250 ve CX = 250 olmalı",
      ],
      blank: 1,
      accept: ["MOV CX, AX"],
      mistakes: [
        {
          answer: "MOV AX, CX",
          hint: "Hedef ve kaynak yer değiştirmiş. Değer CX'e gidecek, yani CX hedef olmalı.",
        },
        {
          answer: "MOV CX, 250",
          hint: "CX yine 250 olur ama görev, AX'teki değeri kopyalamak. Hedef değişirse yalnız ilk satırı düzeltmek yetmeli.",
        },
      ],
      hints: [
        "Yazım MOV hedef, kaynak. Hangi yazmaç değeri alacak, hangisi veriyor?",
        "Hedef CX, kaynak AX.",
      ],
      solution: [
        "MOV CX, AX",
        "CX hedef, AX kaynaktır. AX'teki 250 CX'e kopyalanır; AX 250 olarak kalır.",
        "Sayıyı yeniden yazmak (MOV CX, 250) yerine AX'ten kopyalamak, hedef değiştiğinde tek satırı düzeltmeyi yeterli kılar.",
      ],
    },
  ],
  sources: [
    {
      title: MANUAL,
      where:
        'Bölüm 2.2 Processor Architecture, "General Registers" ve Tablo 2-1 "Implicit Use of General Registers": 16 bitlik genel yazmaçlar, ayrı kullanılabilen 8 bitlik yarılar, CX\'in döngü ve dizi komutlarındaki görevi. Sayfa: 2-5 ile 2-9 sayfa işaretleri arası (taramada ara sayfa numaraları okunmuyor).',
      url: MANUAL_URL,
    },
    {
      title: MANUAL,
      where:
        'Bölüm 2.7 Instruction Set, "General Purpose Data Transfers", 2-32 sayfa işaretinden hemen önce (s. 2-31): MOV hedef, kaynak; kaynaktaki bayt veya sözcüğün hedefe aktarılması. Bölüm 2.7 girişi (aynı aralık): anlık değerin yalnız kaynak olabilmesi.',
      url: MANUAL_URL,
    },
  ],
};
