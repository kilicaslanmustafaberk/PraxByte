import { cev } from "../dil/index.ts";
/**
 * Öğrencinin C++ metnini okuyan inceleme (0.9.5). Kodu çalıştırmaz ve doğru olduğunu söylemez; hangi yapıların
 * kullanıldığını, çalışmanın hedeflediği yapıyı ve laboratuvarda bulunmayan özellikleri bulur. Yorumlar ve
 * tırnak içleri `sadeKod` ile örtülür; böylece yazıda geçen "for" sözcüğü döngü sayılmaz.
 */
import { sadeKod } from "./calismaYardimi.ts";

export type Yapi =
  | "for"
  | "aralikFor"
  | "while"
  | "doWhile"
  | "if"
  | "switch"
  | "dizi"
  | "vector"
  | "map"
  | "set"
  | "yigin"
  | "kuyruk"
  | "fonksiyon"
  | "referans"
  | "struct"
  | "class"
  | "enum"
  | "sablon"
  | "lambda"
  | "sort"
  | "getline"
  | "istisna"
  | "akilliPointer"
  | "optional"
  | "variant"
  | "dosya"
  | "metinAkisi";

const K = "(?:std::)?";
const DESEN: Record<Exclude<Yapi, "for" | "aralikFor" | "while">, RegExp> = {
  doWhile: /\bdo\s*\{/,
  if: /\bif\s*(?:constexpr\s*)?\(/,
  switch: /\bswitch\s*\(/,
  dizi: /\b[A-Za-z_]\w*\s+[A-Za-z_]\w*\s*\[[^\]\n]*\]\s*(?:\[[^\]\n]*\]\s*)?[={;]|\barray\s*</,
  vector: new RegExp(`\\b${K}vector\\s*<`),
  map: /\b(?:unordered_)?(?:multi)?map\s*</,
  set: /\b(?:unordered_)?(?:multi)?set\s*</,
  yigin: /\bstack\s*</,
  kuyruk: /\b(?:priority_)?queue\s*<|\bdeque\s*</,
  fonksiyon:
    /(?:^|[;}\n])\s*(?:(?:static|inline|constexpr|const|virtual|friend)\s+)*(?!return\b|else\b|new\b|using\b|case\b)[A-Za-z_][\w:]*(?:\s*<[^;{}()]*>)?[\s&*]+(?!main\b|if\b|for\b|while\b|switch\b|operator\b)[A-Za-z_]\w*\s*\([^;{}]*\)\s*(?:const\s*)?(?:noexcept\s*)?\{/,
  referans: /[\w>]\s*&\s*[A-Za-z_]\w*\s*[,)]/,
  struct: /\bstruct\s+[A-Za-z_]/,
  class: /(?<!enum\s)\bclass\s+[A-Za-z_]\w*\s*(?:final\s*)?[:{]/,
  enum: /\benum\b/,
  sablon: /\btemplate\s*</,
  lambda:
    /\[[^\][]*\]\s*(?:\([^()]*\)\s*)?(?:mutable\s*)?(?:->\s*[\w:<>&*\s]+)?\{/,
  sort: /\bsort\s*\(/,
  getline: /\bgetline\s*\(/,
  istisna: /\btry\s*\{|\bthrow\b/,
  akilliPointer: /\b(?:unique_ptr|shared_ptr|make_unique|make_shared)\b/,
  optional: /\boptional\s*</,
  variant: /\bvariant\s*</,
  dosya: /\b[io]?fstream\b/,
  metinAkisi: /\b[io]?stringstream\b/,
};

/** Parantezin içi; kapanmıyorsa boş metin. */
function icerik(k: string, ac: number): string {
  let d = 0;
  for (let i = ac; i < k.length; i++) {
    if (k[i] === "(") d++;
    else if (k[i] === ")" && --d === 0) return k.slice(ac + 1, i);
  }
  return "";
}

export function yapilar(kaynak: string): Set<Yapi> {
  const k = sadeKod(kaynak);
  const l = new Set<Yapi>();
  for (const [ad, r] of Object.entries(DESEN)) if (r.test(k)) l.add(ad as Yapi);
  for (const m of k.matchAll(/\bfor\s*\(/g)) {
    const ic = icerik(k, m.index + m[0].length - 1);
    l.add(ic.split(";").length === 3 ? "for" : "aralikFor");
  }
  // do { } while (...) koşulu ayrı bir while döngüsü değildir.
  for (const m of k.matchAll(/\bwhile\s*\(/g)) {
    const ac = m.index + m[0].length - 1;
    const son = ac + icerik(k, ac).length + 2;
    const doSonu =
      /\}\s*$/.test(k.slice(0, m.index)) && /^\s*;/.test(k.slice(son));
    if (!doSonu) l.add("while");
  }
  return l;
}

/** Aynı işi gören yapılar; hedef yerine kullanılınca öneri verilir ama çözüm yanlış sayılmaz. */
const HEDEF: { yapi: Yapi; ad: string; ek: string; dersler: string[] }[] = [
  {
    yapi: "for",
    ad: cev("for döngüsünü"),
    ek: cev("for ile de"),
    dersler: [
      "cpp.c05-for-dongusu",
      "cpp.c05-ic-ice-donguler",
      "cpp.c05-dongu-kaliplari",
    ],
  },
  {
    yapi: "while",
    ad: cev("while döngüsünü"),
    ek: cev("while ile de"),
    dersler: ["cpp.c05-while-dowhile"],
  },
  {
    yapi: "switch",
    ad: cev("switch yapısını"),
    ek: cev("switch ile de"),
    dersler: ["cpp.c04-switch-case"],
  },
  {
    yapi: "dizi",
    ad: "dizileri",
    ek: cev("bir dizi ile de"),
    dersler: ["cpp.c06-diziler", "cpp.c06-cok-boyutlu-diziler"],
  },
  {
    yapi: "fonksiyon",
    ad: cev("fonksiyon yazmayı"),
    ek: cev("bir de işi ayrı bir fonksiyona taşıyarak"),
    dersler: ["cpp.c07-fonksiyon-temel", "cpp.c07-parametre-donus"],
  },
  {
    yapi: "struct",
    ad: cev("struct ile veri toplamayı"),
    ek: cev("bir struct ile de"),
    dersler: ["cpp.c11-struct"],
  },
  {
    yapi: "enum",
    ad: cev("enum kullanmayı"),
    ek: cev("bir enum ile de"),
    dersler: ["cpp.c11-enum"],
  },
  {
    yapi: "class",
    ad: cev("sınıf yazmayı"),
    ek: cev("bir sınıf ile de"),
    dersler: [
      "cpp.c12-sinif-nesne",
      "cpp.c12-kapsulleme",
      "cpp.c12-constructor-destructor",
    ],
  },
  {
    yapi: "vector",
    ad: cev("vector kullanmayı"),
    ek: cev("vector ile de"),
    dersler: ["cpp.c16-vector"],
  },
  {
    yapi: "map",
    ad: cev("map kullanmayı"),
    ek: cev("map ile de"),
    dersler: ["cpp.c16-map"],
  },
  {
    yapi: "set",
    ad: cev("set kullanmayı"),
    ek: cev("set ile de"),
    dersler: ["cpp.c16-set"],
  },
  {
    yapi: "sort",
    ad: cev("hazır algoritmaları"),
    ek: cev("std::sort ile de"),
    dersler: ["cpp.c17-algoritmalar", "cpp.c22-siralama"],
  },
  {
    yapi: "lambda",
    ad: cev("lambda yazmayı"),
    ek: cev("bir lambda ile de"),
    dersler: ["cpp.c17-lambda"],
  },
  {
    yapi: "getline",
    ad: cev("satır okumayı"),
    ek: cev("std::getline ile de"),
    dersler: ["cpp.c06-getline"],
  },
  {
    yapi: "istisna",
    ad: cev("istisnaları"),
    ek: cev("try ve catch ile de"),
    dersler: ["cpp.c15-istisnalar"],
  },
  {
    yapi: "akilliPointer",
    ad: cev("akıllı pointer’ları"),
    ek: cev("bir akıllı pointer ile de"),
    dersler: ["cpp.c19-akilli-pointerlar"],
  },
  {
    yapi: "yigin",
    ad: cev("yığını"),
    ek: cev("std::stack ile de"),
    dersler: ["cpp.c21-yigin-kuyruk"],
  },
];

/**
 * Çalışmanın hedeflediği ama öğrencinin kullanmadığı yapı için öneri. Yapı hedef sayılır: çalışma o dersi
 * kullanıyorsa, örnek çözümde ve başka yol olarak verilen kodda da bulunuyorsa.
 */
export function hedefOnerisi(
  kaynak: string,
  c: { dersler: string[]; cozum: string; alternatif: string },
): string | null {
  const [o, a, b] = [kaynak, c.cozum, c.alternatif].map(yapilar) as [
    Set<Yapi>,
    Set<Yapi>,
    Set<Yapi>,
  ];
  const h = HEDEF.find(
    (x) =>
      !o.has(x.yapi) &&
      a.has(x.yapi) &&
      b.has(x.yapi) &&
      x.dersler.some((d) => c.dersler.includes(d)),
  );
  return h
    ? cev(
        "Bu çalışmada {0} kullanmayı öğreniyoruz. Aynı çözümü {1} dene.",
        h.ad,
        h.ek,
      ).replace(/(yazmayı|kullanmayı|toplamayı|okumayı) kullanmayı/, "$1")
    : null;
}

/** Farklı ama geçerli yazımlar. Öğrenci bunları hata sanmasın diye açıkça söylenir. */
export function yazimNotlari(kaynak: string): string[] {
  const k = sadeKod(kaynak);
  const l: string[] = [];
  if (/\busing\s+namespace\s+std\s*;/.test(k))
    l.push(
      cev(
        "using namespace std; geçerlidir; std:: yazmadan aynı araçları kullanırsın. Büyük programlarda ad çakışmasına yol açabildiği için derslerde std:: yazılır.",
      ),
    );
  else if (/\busing\s+std::\w+\s*;/.test(k))
    l.push(
      cev(
        "using std::… ile yalnız kullandığın adları açtın; std:: yazmakla aynı sonucu verir.",
      ),
    );
  if (/\bendl\b/.test(k) && /<<\s*['"]\\n|\\n"/.test(kaynak))
    l.push(
      cev(
        "Hem std::endl hem \\n kullandın. İkisi de satır atlatır; endl ayrıca çıktıyı hemen boşaltır. Birini seçmek okumayı kolaylaştırır.",
      ),
    );
  if (
    /\bfor\s*\([^)]*(?:\+\+\w+|\w+\s*\+=\s*1|(\b\w+)\s*=\s*\1\s*\+\s*1)\s*\)/.test(
      k,
    )
  )
    l.push(
      cev(
        "Sayaçta ++i, i++, i += 1 ve i = i + 1 aynı işi görür; döngünün sonucu değişmez.",
      ),
    );
  return l;
}

export interface Uyari {
  /** 1'den başlar. */
  satir: number;
  baslik: string;
  metin: string;
}

const YOK: [RegExp, string, string][] = [
  [
    /^\s*#\s*include\s*<bits\/stdc\+\+\.h>/,
    cev("bits/stdc++.h bulunamaz"),
    cev(
      "Bu başlık standart değildir, yalnız bazı derleyicilerde vardır. Kullandığın her araç için kendi başlığını yaz: vector için <vector>, sort için <algorithm>.",
    ),
  ],
  [
    /^\s*#\s*include\s*<(?:windows|conio|winsock2?|process|direct|io|dos|graphics)\.h>/i,
    cev("Windows’a özgü başlık bulunamaz"),
    cev(
      "windows.h ve conio.h yalnız Windows programlarında vardır. Beklemek ya da ekranı temizlemek için bunlara gerek yok; çıktı laboratuvarda açık kalır.",
    ),
  ],
  [
    /\bsystem\s*\(/,
    cev("system() çalışmaz"),
    cev(
      'Program kapalı bir ortamda çalışır ve başka program başlatamaz. system("pause") ve system("cls") satırlarını sil.',
    ),
  ],
  [
    /^\s*#\s*include\s*<(?:thread|future|mutex|condition_variable)>|\b(?:std::)?(?:jthread|thread)\s+\w+\s*[({]/,
    cev("İş parçacığı başlatılamaz"),
    cev(
      "Laboratuvarda programın tek bir akışı vardır. std::thread derlenir ama çalışırken program durur.",
    ),
  ],
  [
    /^\s*#\s*include\s*<print>|\bstd::print(?:ln)?\s*\(/,
    cev("std::print bu sürümde yok"),
    cev(
      "std::print C++23 ile geldi; laboratuvar C++20 kullanır. std::cout ya da std::format kullan.",
    ),
  ],
  [
    /^\s*#\s*include\s*<(?:sys\/socket|netinet\/in|arpa\/inet|unistd|curl\/curl)\.h>/,
    cev("Ağ ve sistem başlıkları yok"),
    cev("Laboratuvar internete ve işletim sistemi işlevlerine kapalıdır."),
  ],
];

/** Laboratuvarda çalışmayacak satırlar; derlemeden önce söylenir. */
export function desteklenmeyenler(kaynak: string): Uyari[] {
  const ham = kaynak.split("\n");
  // Başlık adları tırnaksızdır; sadeKod onları korur.
  return sadeKod(kaynak)
    .split("\n")
    .flatMap((s, i) => {
      const y = YOK.find(([r]) => r.test(s));
      return y && ham[i] ? [{ satir: i + 1, baslik: y[1], metin: y[2] }] : [];
    });
}

/** Girdi isteyen bir çalışmada programın hiç okuma yapmaması: çıktı tek örneğe göre yazılmış olabilir. */
export const girdiOkumuyor = (kaynak: string) =>
  !/\bcin\b|\bgetline\s*\(|\bscanf\s*\(|\bgetchar\s*\(/.test(sadeKod(kaynak));
