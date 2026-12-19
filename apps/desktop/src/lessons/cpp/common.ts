/**
 * C++ dersleri için ortak yardımcılar (0.7.1). Kaynak bağlantıları 19.12.2026'da erişim denetiminden
 * geçti (egitim/kaynaklar.json). Örnek programlar MSVC 14.44 ve /std:c++20 ile sınanır
 * (tools/egitim/cpp-dogrula.mjs); öğrencinin kodu derlenmez ve çalıştırılmaz.
 */
import type { ChoiceQuestion, Source } from "../types.ts";
import { shuffle } from "../types.ts";

/** Sayılara okunuşa uygun Türkçe ek getirir: ek(5, "e") → "5'e". Assembly dersleriyle aynı kural. */
export { ek } from "../asm8086/common.ts";

export const ref = (path: string, title: string): Source => ({
  title: `cppreference: ${title}`,
  where: path,
  url: `https://en.cppreference.com/w/cpp/${path}`,
});

export const iso = (label: string, title: string): Source => ({
  title: "ISO C++20 son çalışma taslağı (N4861)",
  where: `${label} ${title}`,
  url: "https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2020/n4861.pdf",
});

export const core = (rule: string, title: string): Source => ({
  title: "C++ Core Guidelines",
  where: `${rule} ${title}`,
  url: "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines",
});

export const msvc = (where: string, url: string): Source => ({
  title: "Microsoft C++ (MSVC) belgeleri",
  where,
  url,
});

/** İç girinti: 4 boşluk. */
const IN = "    ";

/**
 * Tam program: başlıklar, boş satır, `int main() {`, gövde, `return 0;`, `}`.
 * Gövdenin ilk satırı `head.length + 2` indisindedir.
 */
export function prog(body: string[], head = ["#include <iostream>"]): string[] {
  return [
    ...head,
    "",
    "int main() {",
    ...body.map((l) => (l ? IN + l : "")),
    `${IN}return 0;`,
    "}",
  ];
}

/** Gövde satırının programdaki indisi. */
export const bodyLine = (n: number, head = 1) => head + 2 + n;

/**
 * Seçenekleri karıştırarak tek soruluk seçmeli soru kurar. Karıştırma tohuma bağlıdır; tohum 0'da
 * da doğru cevap her zaman ilk sırada durmaz. `_first` eski çağrılarla uyum için yok sayılır.
 */
export function choice(
  r: () => number,
  label: string,
  answer: string,
  wrong: Record<string, string>,
  _first = false,
): ChoiceQuestion {
  // Üretilen sayılar rastlantıyla doğru cevaba eşit olabilir (ör. 2 + 2 = 2 × 2); o yanlış seçenek atılır.
  const why = Object.fromEntries(
    Object.entries(wrong).filter(([k]) => k !== answer),
  );
  const options = [answer, ...Object.keys(why)];
  return {
    id: "q",
    label,
    options: shuffle(r, options),
    answer,
    why,
  };
}

/** C++ metin sabiti içinde gösterilecek metin (tırnak ve ters bölü kaçırılır). */
export const lit = (s: string) =>
  `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
