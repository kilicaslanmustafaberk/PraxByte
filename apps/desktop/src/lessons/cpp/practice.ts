import type { Family, LessonContent, Source } from "../types.ts";
import { generator, int } from "../types.ts";
import { ANA } from "./anaOrnekler.ts";
import { at, choice, fprog, outEx, st } from "./common.ts";
import { GIRISLER } from "./girisler.ts";
import { HATALAR } from "./hatalar.ts";
import { ILERI, type Ileri, type Soru } from "./ileri.ts";
import { ILERI2 } from "./ileri2.ts";
import { ILERI_IPUCLARI } from "./ileriIpuclari.ts";
import { EK_TERIMLER, TANIMLAR } from "./terimler.ts";

type Case = [
  name: string,
  body: string[],
  result: (x: number) => number,
  explanation: string,
  misconception: string,
];
function ileriVerisi(topic: string): Ileri {
  const v = ILERI[topic] ?? ILERI2[topic];
  if (!v) throw new RangeError(`Alıştırma verisi yok: ${topic}`);
  return v;
}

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
  const ileri = ileriVerisi(topic);
  const ek = HATALAR[id.replace("cpp.", "")];
  const giris = GIRISLER[id.replace("cpp.", "")];
  const ana = ANA[id.replace("cpp.", "")];
  if (!ana) throw new RangeError(`Ana örnek yok: ${topic}`);
  if (!giris) throw new RangeError(`Giriş metni yok: ${topic}`);
  const ipucu = ILERI_IPUCLARI[id];
  if (!ipucu) throw new RangeError(`İpucu yok: ${topic}`);
  if (!ek) throw new RangeError(`Hata açıklaması yok: ${topic}`);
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
  /** Sık yanlış hesabın vereceği çıktı ve özel açıklaması (0.8.9A). */
  function tuzaklar(i: number, x: number, chain: boolean) {
    const j = (i + 1) % 3;
    const b = cases[j];
    const { y } = sample(i, x);
    const yaz = (a: number, son: number) => [chain ? `${a} ${son}` : String(a)];
    return [
      ...(ileri.yanlis[i] ?? []).map(([f, message]) => ({
        output: yaz(f(x), b ? b[2](f(x)) : 0),
        message: chain ? `İlk çağrı: ${message}` : message,
      })),
      ...(chain ? (ileri.yanlis[j] ?? []) : []).map(([f, message]) => ({
        output: yaz(y, f(y)),
        message: `İkinci çağrı: ${message}`,
      })),
    ];
  }
  const cikti = (i: number, chain: boolean): Family => ({
    name: cases[i]?.[0] ?? "",
    make: (r) => {
      const x = int(r, 2, 24);
      const { code, output, solution } = sample(i, x, chain);
      return outEx(
        cases[i]?.[0] ?? "",
        code,
        output,
        solution,
        chain
          ? [
              ipucu?.cikti[i] ?? "",
              "İlk dönüş değeri ikinci çağrının girdisidir.",
            ]
          : [ipucu?.cikti[i] ?? ""],
        tuzaklar(i, x, chain),
      );
    },
  });
  const secmeli = (s: Soru, hint: string): Family => ({
    name: s.ad,
    make: (r) => ({
      kind: "choice",
      title: s.ad,
      prompt: s.p,
      code: s.kod ?? [],
      questions: [choice(r, "Cevap", s.a, s.w)],
      hints: [hint],
      solution: [s.a, s.neden],
      ...(s.hatali ? { badCode: true } : {}),
      ...(s.hatali === "derleme" ? { compileError: true } : {}),
    }),
  });
  /** Kolay: kavram; Orta: çıktı tahmini ve eksik kod; Zor: hata bulma, çözüm seçme, iki aşamalı izleme. */
  function alistirmalar() {
    const t = ileri.tamamla;
    const tamamla: Family = {
      name: t.ad,
      make: (r) => {
        const n = int(r, 2, 24);
        return {
          kind: "fill",
          title: t.ad,
          prompt: t.p,
          code: t.kod(n),
          accept: t.kabul,
          answer: t.kabul.map((k) => k[0] ?? ""),
          expected: t.cikti(n),
          traps: t.tuzak,
          hints: [ipucu?.tamamla ?? ""],
          solution: [t.neden],
        };
      },
    };
    const [hata, secim] = ileri.zor;
    return [
      generator(
        `ilke-${id}`,
        2,
        "Kolay",
        ileri.kolay.map((s, i) => secmeli(s, ipucu?.kolay[i] ?? "")),
      ),
      generator(`sonuc-${id}`, 2, "Orta", [
        cikti(0, false),
        tamamla,
        cikti(1, false),
        cikti(2, false),
      ]),
      generator(`zincir-${id}`, 2, "Zor", [
        secmeli(hata, ipucu?.zor[0] ?? ""),
        cikti(0, true),
        secmeli(secim, ipucu?.zor[1] ?? ""),
        cikti(1, true),
        cikti(2, true),
      ]),
    ];
  }
  const { code, output, y, z } = sample(0, 6, true);
  const start = at(code, "int giris = 6;");
  const vars = { giris: "6", ara: String(y), sonuc: String(z) };
  const sections = cases.map(([heading, , , explanation], i) => {
    const { code, output } = sample(i, 5);
    return {
      heading: `Kısa deneme: ${heading.toLocaleLowerCase("tr")}`,
      paragraphs: [explanation],
      code,
      output,
    };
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
    intro: [{ heading: tr, paragraphs: [giris, meaning] }, ana],
    details: [
      { heading: "Uygulama ilkeleri", paragraphs: [detail] },
      ...(inceleme
        ? [
            {
              heading: inceleme[0],
              paragraphs: [...inceleme.slice(1)],
            },
          ]
        : []),
      ...sections,
    ],
    realWorld: [ek.gercek],
    mistakes: cases.map(([, , , , mistake], i) => ({
      mistake,
      why: ek.hatalar[i]?.[0] ?? "",
      fix: ek.hatalar[i]?.[1] ?? "",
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
    exercises: alistirmalar(),
    sources,
  };
}
