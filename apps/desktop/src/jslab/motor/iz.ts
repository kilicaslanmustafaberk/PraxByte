/**
 * Adım adım izleme (0.9.5): öğrencinin kodunu, davranışını değiştirmeden her deyimden önce durumu bildirecek
 * biçimde yeniden yazar. Yazılan kod yine yalıtılmış motorda çalışır (motor.ts); burada hiçbir kod yürütülmez.
 *
 * Eklenen çağrılar (`konuk.ts` içinde tanımlı):
 *   __pbI(çerçeve, satır, adlar)  deyimden önceki durum
 *   __pbG(ad, satır) / __pbK(ç)   fonksiyona giriş ve çıkış
 *   __pbB(çerçeve, değer)         await ya da yield: fonksiyon yığından geçici olarak iner
 *   __pbS(adlar)                  program bitince okunacak en dıştaki adlar
 * Yeni satır eklenmez; hata iletilerindeki satır numaraları öğrencinin kodundakilerle aynı kalır.
 */
import { javascriptLanguage } from "@codemirror/lang-javascript";
import type { SyntaxNode } from "@lezer/common";
import { cev } from "../../dil/index.ts";
import { modulMu } from "./motor.ts";

export type IzKodu =
  | { tamam: true; kod: string; iz: { modul: boolean } }
  | { tamam: false; neden: string };

const KOD_EN_COK = 20_000;
const AD_EN_COK = 40;
const FONKSIYON = new Set([
  "FunctionDeclaration",
  "FunctionExpression",
  "ArrowFunction",
  "MethodDeclaration",
]);
/** Önlerine adım konmayan deyimler: ya çalışmazlar ya da adımı içlerindeki satırlar gösterir. */
const ADIMSIZ = new Set([
  "FunctionDeclaration",
  "ImportDeclaration",
  "ExportDeclaration",
  "TryStatement",
  "Block",
  "LabeledStatement",
  "WhileStatement",
  "DoStatement",
  ";",
]);

interface Kapsam {
  adlar: Set<string>;
  /** Fonksiyonun en dış kapsamı. */
  fonksiyon: boolean;
  /** Kendi `this` değeri olan fonksiyon. */
  bu?: boolean;
}

class Desteklenmez extends Error {}

export function izKodu(kod: string): IzKodu {
  if (kod.length > KOD_EN_COK)
    return {
      tamam: false,
      neden: cev(
        "Program izlemek için çok uzun. İncelemek istediğin bölümü yeni bir dosyaya al.",
      ),
    };
  if (/^\/\/ === [\w-]+\.js ===/m.test(kod))
    return {
      tamam: false,
      neden: cev(
        "Adım adım izleme tek dosyalı programlarda çalışır. Bu programda birden çok modül var.",
      ),
    };
  if (kod.includes("__pb"))
    return {
      tamam: false,
      neden: cev("__pb ile başlayan adlar izleyiciye ayrılmıştır."),
    };
  const agac = javascriptLanguage.parser.parse(kod);
  let bozuk = false;
  agac.iterate({
    enter: (n) => {
      if (n.type.isError) bozuk = true;
    },
  });
  if (bozuk)
    return {
      tamam: false,
      neden: cev(
        "Kodda yazım hatası var. Önce “Çalıştır” ile hatanın yerini gör ve düzelt.",
      ),
    };
  try {
    return {
      tamam: true,
      kod: new Yazici(kod).program(agac.topNode),
      iz: { modul: modulMu(kod) },
    };
  } catch (e) {
    if (e instanceof Desteklenmez) return { tamam: false, neden: e.message };
    throw e;
  }
}

function* cocuklar(n: SyntaxNode): Generator<SyntaxNode> {
  for (let c = n.firstChild; c; c = c.nextSibling) yield c;
}
const cocuk = (n: SyntaxNode, ad: string) =>
  [...cocuklar(n)].find((c) => c.name === ad);
/** `{ ad(x) { … } }` biçimindeki nesne metodu. */
const metotMu = (n: SyntaxNode) =>
  n.name === "Property" && !!cocuk(n, "ParamList") && !!cocuk(n, "Block");
const fonksiyonMu = (n: SyntaxNode) => FONKSIYON.has(n.name) || metotMu(n);

class Yazici {
  private k: string;
  private satirlar: number[] = [0];
  private kapsamlar: Kapsam[] = [];
  private siniflar: string[] = [];
  /** Adsız fonksiyona, atandığı değişkenin ya da özelliğin adı verilir. */
  private ipucu = "";

  constructor(kod: string) {
    this.k = kod;
    for (let i = 0; i < kod.length; i++)
      if (kod[i] === "\n") this.satirlar.push(i + 1);
  }
  private metin(n: SyntaxNode) {
    return this.k.slice(n.from, n.to);
  }
  private satir(konum: number) {
    let a = 0;
    let b = this.satirlar.length - 1;
    while (a < b) {
      const o = (a + b + 1) >> 1;
      if ((this.satirlar[o] as number) <= konum) a = o;
      else b = o - 1;
    }
    return a + 1;
  }

  // ---- Adlar ----
  /** Bir desenin tanımladığı adlar; varsayılan değerlerin içine bakılmaz. */
  private desen(n: SyntaxNode, al: (ad: string) => void) {
    if (n.name === "VariableDefinition") al(this.metin(n));
    else if (
      /^(ObjectPattern|ArrayPattern|PatternProperty|ParamList)$/.test(n.name)
    )
      for (const c of cocuklar(n)) this.desen(c, al);
  }
  private bildirim(n: SyntaxNode, al: (ad: string) => void) {
    for (const c of cocuklar(n)) this.desen(c, al);
  }
  /** Bu bloğun kendi let ve const adları. */
  private blokAdlari(n: SyntaxNode, s: Set<string>) {
    for (const c of cocuklar(n)) {
      const d =
        c.name === "ExportDeclaration" ? cocuk(c, "VariableDeclaration") : c;
      if (d?.name === "VariableDeclaration" && !cocuk(d, "var"))
        this.bildirim(d, (a) => s.add(a));
      if (c.name === "ImportDeclaration")
        for (const x of cocuklar(c)) this.desen(x, (a) => s.add(a));
    }
  }
  /** var adları: iç içe bloklardan toplanır, iç fonksiyonlardan toplanmaz. */
  private varAdlari(n: SyntaxNode, s: Set<string>) {
    for (const c of cocuklar(n)) {
      if (fonksiyonMu(c) || c.name === "ClassBody") continue;
      if (c.name === "VariableDeclaration" && cocuk(c, "var"))
        this.bildirim(c, (a) => s.add(a));
      if (c.name === "ForOfSpec" || c.name === "ForInSpec")
        if (cocuk(c, "var"))
          for (const x of cocuklar(c)) this.desen(x, (a) => s.add(a));
      this.varAdlari(c, s);
    }
  }
  private icinde<T>(k: Kapsam, is: () => T): T {
    this.kapsamlar.push(k);
    try {
      return is();
    } finally {
      this.kapsamlar.pop();
    }
  }
  /** Görünen adlar: `["ad", dışarıdan mı, () => ad]`. */
  private gorunen() {
    const g = new Set<string>();
    const o: string[] = [];
    let dis = 0;
    for (let i = this.kapsamlar.length - 1; i >= 0; i--) {
      const k = this.kapsamlar[i] as Kapsam;
      const ad = [...k.adlar];
      if (k.bu) ad.unshift("this");
      for (const a of ad) {
        if (g.has(a) || g.size >= AD_EN_COK) continue;
        g.add(a);
        o.push(`["${a}",${dis},()=>${a}]`);
      }
      if (k.bu) g.add("this");
      if (k.fonksiyon) dis = 1;
    }
    return `[${o.join(",")}]`;
  }
  private get cerceve() {
    return this.kapsamlar.some((k) => k.fonksiyon) ? "__pbC" : "0";
  }
  private adim(konum: number) {
    return `__pbI(${this.cerceve},${this.satir(konum)},${this.gorunen()})`;
  }

  // ---- Yazım ----
  program(n: SyntaxNode): string {
    const s = new Set<string>();
    this.blokAdlari(n, s);
    this.varAdlari(n, s);
    return this.icinde({ adlar: s, fonksiyon: false }, () =>
      this.deyimler(n, `;__pbS(${this.gorunen()});`),
    );
  }
  /** Çocukları sırayla yazar; aradaki boşluk, yorum ve satır sonları aynen kalır. */
  private parcala(
    n: SyntaxNode,
    yaz: (c: SyntaxNode) => string = (c) => this.yaz(c),
  ): string {
    let o = "";
    let i = n.from;
    for (const c of cocuklar(n)) {
      o += this.k.slice(i, c.from) + yaz(c);
      i = c.to;
    }
    return o + this.k.slice(i, n.to);
  }
  /** Deyim listesi. `bas`, "use strict" gibi yönergelerden sonra yazılır. */
  private deyimler(n: SyntaxNode, bas = ""): string {
    let kalan = bas;
    const al = () => {
      const b = kalan;
      kalan = "";
      return b;
    };
    const o = this.parcala(n, (c) => {
      if (
        /^([{}]|LineComment|BlockComment|CaseLabel|DefaultLabel)$/.test(c.name)
      )
        return c.name === "}" ? al() + this.yaz(c) : this.yaz(c);
      if (
        kalan &&
        c.name === "ExpressionStatement" &&
        c.firstChild?.name === "String" &&
        c.firstChild.to >= c.to - 1
      )
        return this.metin(c);
      return al() + this.deyim(c);
    });
    return o + al();
  }
  private deyim(n: SyntaxNode): string {
    if (ADIMSIZ.has(n.name)) return this.yaz(n);
    return `;${this.adim(n.from)};${this.yaz(n)}`;
  }
  /** if, else ve döngü gövdesi: tek deyimse süslü ayraca alınır. */
  private govde(n: SyntaxNode): string {
    return n.name === "Block" ? this.yaz(n) : `{${this.deyim(n)}}`;
  }
  private blok(n: SyntaxNode, ek: Set<string> = new Set()): string {
    this.blokAdlari(n, ek);
    return this.icinde({ adlar: ek, fonksiyon: false }, () => this.deyimler(n));
  }

  private yaz(n: SyntaxNode): string {
    if (fonksiyonMu(n)) return this.fonksiyon(n);
    switch (n.name) {
      case "Block":
      case "SwitchBody":
        return this.blok(n);
      case "ClassDeclaration":
      case "ClassExpression": {
        const ad = cocuk(n, "VariableDefinition");
        this.siniflar.push(ad ? this.metin(ad) : this.ipucu || "class");
        const o = this.parcala(n);
        this.siniflar.pop();
        return o;
      }
      case "VariableDeclaration":
      case "PropertyDeclaration":
      case "Property":
      case "AssignmentExpression":
        return this.adli(n);
      case "IfStatement":
        return this.parcala(n, (c) =>
          /^(if|else|ParenthesizedExpression)$/.test(c.name)
            ? this.yaz(c)
            : this.govde(c),
        );
      case "WhileStatement":
      case "DoStatement":
        return this.parcala(n, (c) =>
          c.name === "ParenthesizedExpression"
            ? `(${this.adim(c.from)},${this.yaz(c)})`
            : /^(while|do|;)$/.test(c.name)
              ? this.yaz(c)
              : this.govde(c),
        );
      case "ForStatement":
        return this.dongu(n);
      case "LabeledStatement":
        return this.parcala(n);
      case "CatchClause": {
        const s = new Set<string>();
        for (const c of cocuklar(n)) this.desen(c, (a) => s.add(a));
        return this.parcala(n, (c) =>
          c.name === "Block" ? this.blok(c, s) : this.yaz(c),
        );
      }
      case "AwaitExpression":
      case "YieldExpression": {
        if (cocuk(n, "Star"))
          throw new Desteklenmez(
            cev("yield* kullanan programlar adım adım izlenemiyor."),
          );
        return this.parcala(n, (c) =>
          /^(await|yield)$/.test(c.name) ||
          /^(LineComment|BlockComment)$/.test(c.name)
            ? this.yaz(c)
            : `__pbB(${this.cerceve},${this.yaz(c)})`,
        );
      }
      default:
        return n.firstChild ? this.parcala(n) : this.metin(n);
    }
  }
  /** `ad = değer` ve `ad: değer`: değerdeki adsız fonksiyon bu adla gösterilir. */
  private adli(n: SyntaxNode): string {
    const eski = this.ipucu;
    let son = "";
    const o = this.parcala(n, (c) => {
      if (
        /^(VariableDefinition|PropertyDefinition|PrivatePropertyDefinition|VariableName|MemberExpression)$/.test(
          c.name,
        )
      )
        son = this.metin(c);
      this.ipucu = /Function|Class/.test(c.name) ? son : "";
      return this.yaz(c);
    });
    this.ipucu = eski;
    return o;
  }

  private dongu(n: SyntaxNode): string {
    const spec = [...cocuklar(n)].find((c) => /^For\w*Spec$/.test(c.name));
    if (!spec || cocuk(n, "await"))
      throw new Desteklenmez(
        cev("for await kullanan programlar adım adım izlenemiyor."),
      );
    const s = new Set<string>();
    if (spec.name === "ForSpec") {
      const d = cocuk(spec, "VariableDeclaration");
      if (d) this.bildirim(d, (a) => s.add(a));
    } else for (const c of cocuklar(spec)) this.desen(c, (a) => s.add(a));
    return this.icinde({ adlar: s, fonksiyon: false }, () =>
      this.parcala(n, (c) => {
        if (c === spec || c.from === spec.from)
          return spec.name === "ForSpec"
            ? this.forKosulu(spec)
            : this.yaz(spec);
        if (/^(for|Block)$/.test(c.name) === false) return this.govde(c);
        if (c.name === "for") return this.metin(c);
        // for...of: gövdenin başında yeni öğe artık değişkendedir.
        return this.yaz(c);
      }),
    );
  }
  private forKosulu(spec: SyntaxNode): string {
    // Bölümler: ( başlangıç ; koşul ; ilerleme ). Başlangıç bildirimi noktalı virgülünü kendi taşır.
    let bolum = 0;
    let kosul = false;
    return this.parcala(spec, (c) => {
      if (c.name === "VariableDeclaration") {
        bolum = 1;
        return this.yaz(c);
      }
      if (c.name === ";") {
        bolum++;
        // `for (;;)`: koşul yoksa döngünün başı yine bir adımdır.
        if (bolum === 2 && !kosul) return `${this.adim(spec.from)},true;`;
        return ";";
      }
      if (bolum === 1 && !/^[()]$/.test(c.name) && !/Comment/.test(c.name)) {
        kosul = true;
        return `(${this.adim(spec.from)},(${this.yaz(c)}))`;
      }
      return this.yaz(c);
    });
  }

  private fonksiyon(n: SyntaxNode): string {
    const ok = n.name === "ArrowFunction";
    const l = [...cocuklar(n)];
    const govde = l.at(-1) as SyntaxNode;
    const ozellik = l.find((c) =>
      /^(PropertyDefinition|PrivatePropertyDefinition)$/.test(c.name),
    );
    const sinif = this.siniflar.at(-1);
    const tanim = cocuk(n, "VariableDefinition");
    let ad = tanim && !ok ? this.metin(tanim) : this.ipucu;
    if (ozellik) ad = this.metin(ozellik);
    if (n.name === "MethodDeclaration" && sinif)
      ad = ad === "constructor" ? `new ${sinif}` : `${sinif}.${ad}`;
    this.ipucu = "";
    const s = new Set<string>();
    const par = cocuk(n, "ParamList");
    if (par) this.desen(par, (a) => s.add(a));
    const satir = this.satir(n.from);
    const bas = `const __pbC=__pbG(${JSON.stringify(ad || (ok ? "=>" : "function"))},${satir});try{`;
    const son = "}finally{__pbK(__pbC)}";
    return this.icinde({ adlar: s, fonksiyon: true, bu: !ok }, () =>
      this.parcala(n, (c) => {
        if (c.from !== govde.from || c.to !== govde.to) return this.yaz(c);
        if (c.name !== "Block")
          return `{${bas};${this.adim(c.from)};return (${this.yaz(c)})${son}}`;
        this.varAdlari(c, s);
        const ic = new Set<string>();
        this.blokAdlari(c, ic);
        const metin = this.icinde({ adlar: ic, fonksiyon: false }, () =>
          this.deyimler(c, bas),
        );
        return `${metin.slice(0, -1)}${son}}`;
      }),
    );
  }
}
