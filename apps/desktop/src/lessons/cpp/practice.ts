import type { LessonContent, Source } from "../types.ts";
import { generator, int } from "../types.ts";
import { at, choice, fprog, outEx, st } from "./common.ts";
import { EK_TERIMLER, TANIMLAR } from "./terimler.ts";

type Case = [
  name: string,
  body: string[],
  result: (x: number) => number,
  explanation: string,
  misconception: string,
];
export function practice(
  topic: string,
  why: string,
  use: string,
  term: [string, string, string],
  detail: string,
  headers: string[],
  definitions: string[],
  cases: [Case, Case, Case],
  sources: Source[],
  inceleme?: [string, string, string],
): LessonContent {
  const id = topic.toLowerCase().replace(/\.(?=[^.]+$)/, "-");
  const [tr, , meaning] = term;
  function sample(i: number, x: number, chain = false) {
    const a = cases[i],
      b = cases[(i + 1) % 3];
    if (!a || !b) throw new RangeError("Geçersiz örnek");
    const y = a[2](x),
      z = chain ? b[2](y) : y;
    const func = (name: string, c: Case) => [
      `int ${name}(int x) {`,
      ...c[1].map((l) => `    ${l}`),
      "}",
    ];
    const code = fprog(
      [...definitions, ...func("ilk", a), ...(chain ? func("sonraki", b) : [])],
      [
        `int giris = ${x};`,
        "int ara = ilk(giris);",
        ...(chain ? ["int sonuc = sonraki(ara);"] : []),
        chain
          ? 'std::cout << ara << " " << sonuc << "\\n";'
          : 'std::cout << ara << "\\n";',
      ],
      ["iostream", ...headers].map((h) => `#include <${h}>`),
    );
    const output = [chain ? `${y} ${z}` : String(y)];
    const solution = [
      a[3],
      `ilk(${x}) → ${y}`,
      ...(chain ? [b[3], `sonraki(${y}) → ${z}`] : []),
    ];
    return { code, output, solution, y, z };
  }
  const { code, output, y, z } = sample(0, 6, true);
  const start = at(code, "int giris = 6;");
  const vars = { giris: "6", ara: String(y), sonuc: String(z) };
  const sections = cases.map(([heading, , , explanation], i) => {
    const { code, output } = sample(i, 5);
    return { heading, paragraphs: [explanation], code, output };
  });
  return {
    id,
    topic,
    why,
    use,
    terms: [
      [term[0], term[1], TANIMLAR[topic] ?? meaning],
      ...(EK_TERIMLER[topic] ?? []),
    ].map(([tr = "", en = "", meaning = ""]) => ({
      tr,
      en,
      meaning,
    })),
    intro: [{ heading: tr, paragraphs: [meaning] }, ...sections.slice(0, 1)],
    details: [
      { heading: "Uygulama ilkeleri", paragraphs: [detail] },
      ...(inceleme
        ? [
            {
              heading: inceleme[0],
              paragraphs: [
                `“${cases[0][0]}” ve ardından “${cases[1][0]}” örneğindeki işlevlerin giriş 6 ile art arda çağrıldığını düşün.`,
                ...inceleme.slice(1),
              ],
            },
          ]
        : []),
      ...sections.slice(1),
    ],
    realWorld: [use],
    mistakes: cases.map(([name, , , why, mistake]) => ({
      mistake,
      why,
      fix: `“${name}” örneğinde dönüş değerini adım adım hesapla.`,
    })),
    trace: {
      code,
      vars: Object.keys(vars),
      steps: [
        st(null, {}, [], "İki fonksiyon art arda çağrılacak."),
        st(start, { giris: "6" }, [], "Başlangıç değerini kaydet."),
        st(start + 1, { giris: "6", ara: String(y) }, [], cases[0][3]),
        st(start + 2, vars, [], cases[1][3]),
        st(
          start + 3,
          vars,
          output,
          "Önce ara değer, ardından son değer yazılır.",
        ),
      ],
    },
    exercises: [
      generator(
        `ilke-${id}`,
        1,
        "Kolay",
        cases.map(([name, , , right, wrong], i) => ({
          name,
          make: (r) => ({
            kind: "choice",
            title: name,
            prompt: "Bu program için hangi açıklama doğru?",
            code: sample(i, 5).code,
            questions: [choice(r, tr, right, { [wrong]: right })],
            hints: [meaning],
            solution: [right],
          }),
        })),
      ),
      ...(["Orta", "Zor"] as const).map((level, j) =>
        generator(
          (j ? "zincir-" : "sonuc-") + id,
          1,
          level,
          cases.map(([name], i) => ({
            name,
            make: (r) => {
              const { code, output, solution } = sample(
                i,
                int(r, 2, 24),
                j === 1,
              );
              return outEx(name, code, output, solution, [
                j ? "İlk dönüş değeri ikinci çağrının girdisidir." : meaning,
              ]);
            },
          })),
        ),
      ),
    ],
    sources,
  };
}
