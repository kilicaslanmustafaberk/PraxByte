/**
 * "Örnek adım gösterimi" için önceden hazırlanmış durumlar. Bu bir emülatör değildir:
 * değerler adim.asm için elle hesaplanmış ve birim testiyle doğrulanmıştır.
 * Başlangıçta değer atanmamış yazmaçlar null'dır ve arayüzde "—" görünür.
 */

export interface RegisterState {
  AX: number | null;
  CX: number | null;
}

export interface StepInfo {
  line: number;
  code: string;
  explanation: string;
  before: RegisterState;
  after: RegisterState;
  /** Satır sonunda gösterilen kısa açıklama. */
  note: string;
}

export const STEP_SOURCE_LINES = [
  "MOV AX, 10",
  "MOV CX, 5",
  "ADD AX, CX",
  "INC AX",
  "SUB AX, CX",
  "DEC AX",
] as const;

export const STEPS: StepInfo[] = [
  {
    line: 1,
    code: "MOV AX, 10",
    explanation:
      "MOV kopyalama komutudur. 10 değerini AX yazmacına yazar. AX'in önceki değeri kullanılmaz.",
    before: { AX: null, CX: null },
    after: { AX: 10, CX: null },
    note: "AX = 10",
  },
  {
    line: 2,
    code: "MOV CX, 5",
    explanation: "5 değerini CX yazmacına yazar. AX değişmez.",
    before: { AX: 10, CX: null },
    after: { AX: 10, CX: 5 },
    note: "CX = 5",
  },
  {
    line: 3,
    code: "ADD AX, CX",
    explanation:
      "ADD toplama komutudur. CX yazmacındaki değeri AX yazmacındaki değere ekler ve sonucu AX'e yazar. CX yazmacının değeri değişmez.",
    before: { AX: 10, CX: 5 },
    after: { AX: 15, CX: 5 },
    note: "AX = 10 + 5 = 15",
  },
  {
    line: 4,
    code: "INC AX",
    explanation: "INC, yazmacın değerini 1 artırır. AX 15'ten 16'ya çıkar.",
    before: { AX: 15, CX: 5 },
    after: { AX: 16, CX: 5 },
    note: "AX = 16",
  },
  {
    line: 5,
    code: "SUB AX, CX",
    explanation:
      "SUB çıkarma komutudur. AX'ten CX'i çıkarır ve sonucu AX'e yazar. CX değişmez.",
    before: { AX: 16, CX: 5 },
    after: { AX: 11, CX: 5 },
    note: "AX = 16 − 5 = 11",
  },
  {
    line: 6,
    code: "DEC AX",
    explanation: "DEC, yazmacın değerini 1 azaltır. AX 11'den 10'a iner.",
    before: { AX: 11, CX: 5 },
    after: { AX: 10, CX: 5 },
    note: "AX = 10",
  },
];

const normalizeLine = (l: string) =>
  l
    .trim()
    .replace(/\s*,\s*/g, ", ")
    .replace(/\s+/g, " ")
    .toUpperCase();

/**
 * Hazırlanmış adımların editördeki gerçek satır numaraları. Metin örnekle aynı değilse null.
 * Boş satır eklenmesi eşleşmeyi bozmaz; adımlar satır numarasına değil içeriğe bağlanır.
 */
export function stepLines(text: string): number[] | null {
  const found: number[] = [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const l = normalizeLine(lines[i] as string);
    if (!l) continue;
    if (l !== STEP_SOURCE_LINES[found.length]) return null;
    found.push(i + 1);
  }
  return found.length === STEP_SOURCE_LINES.length ? found : null;
}

/** Editördeki metin hazırlanmış örnekle aynı mı? Boşluk ve satır sonu farkları yok sayılır. */
export function matchesStepSource(text: string): boolean {
  return stepLines(text) !== null;
}

export const formatRegister = (value: number | null) =>
  value === null ? "—" : String(value);
