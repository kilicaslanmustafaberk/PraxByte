/**
 * Öğrencinin kendi C programını adım adım izleme (0.9.9). Uydurma değer yoktur: kaynağın deyimlerinin arasına kayıt
 * çağrıları eklenir, program aynı derleyici ve aynı yalıtılmış ortamda çalışır, değişkenlerin baytları programın kendi
 * belleğinden okunur. Ek izin, hata ayıklayıcı ya da süreç bağlantısı gerekmez. Kod satırları yerinde kalır.
 *
 * Kayıt akışı (standart çıktıya karışık gelir, izCoz ayırır): "\x01S12;3|v0;0;05000000\x02". v değişkenin, h heap
 * bloğunun değişen baytlarıdır; C çerçeve, V değişken, T/A struct, H/F blok ayırma ve bırakma, D dönüş değeri, L sınır.
 */
export const IZ_ADIM_EN_COK = 1000;
/** Koşucunun çıktı sınırı 64 KB'tır; kayıt ondan önce durur. */
export const IZ_BAYT = 44_000;

const ONSOZ = String.raw`#line 1 "iz.h"
#pragma clang diagnostic push
#pragma clang diagnostic ignored "-Weverything"
#include <stddef.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define IZ_AD 512
#define IZ_GOR 320
static struct { const char *ad, *tur; const unsigned char *yer; int boy, ic, yeni; unsigned char g[IZ_GOR]; } iz_v[IZ_AD];
static struct { const char *ad; int bas; } iz_c[64];
static struct { unsigned char *yer; int boy, bos, yeni; unsigned char g[IZ_GOR]; } iz_h[128];
static int iz_cn, iz_hn, iz_n, iz_adim, iz_boy;
static void iz_dur(void) { printf("\001L\002"); fflush(stdout); _Exit(0); }
static void iz_hex(const unsigned char *p, int n) { for (int i = 0; i < n; i++) iz_boy += printf("%02x", p[i]); }
static void iz_gir(const char *ad) { if (iz_cn >= 64) iz_dur(); iz_c[iz_cn].ad = ad; iz_c[iz_cn++].bas = iz_n; iz_boy += printf("\001E|C%s\002", ad); }
static int iz_var(int k, const char *ad, const char *tur, const volatile void *yer, size_t boy, size_t ic, int bosalt) {
  int n = iz_c[iz_cn - 1].bas + k; if (n >= IZ_AD) iz_dur();
  if (bosalt) memset((void *)yer, 0xa5, boy);
  iz_n = n + 1;
  if (iz_v[n].ad == ad && iz_v[n].tur == tur && iz_v[n].yer == yer && iz_v[n].boy == (int)boy) return 1;
  iz_v[n].ad = ad; iz_v[n].tur = tur; iz_v[n].yer = (const unsigned char *)yer; iz_v[n].boy = (int)boy; iz_v[n].ic = (int)ic; iz_v[n].yeni = 1;
  iz_boy += printf("\001E|V%d;%s;%s;%u;%d;%d\002", n, ad, tur, (unsigned)(size_t)yer, (int)boy, (int)ic); return 1; }
static void iz_tur(const char *ad, size_t boy) { iz_boy += printf("\001E|T%s;%d\002", ad, (int)boy); }
static void iz_alan(const char *ad, const char *tur, size_t yer, size_t boy, size_t ic) { iz_boy += printf("\001E|A%s;%s;%d;%d;%d\002", ad, tur, (int)yer, (int)boy, (int)ic); }
static void iz_fark(char k, int no, const unsigned char *p, unsigned char *g, int boy, int *yeni) {
  int n = boy < IZ_GOR ? boy : IZ_GOR, a = 0, b = n;
  if (!*yeni) { while (a < n && p[a] == g[a]) a++; if (a == n) return; while (p[b - 1] == g[b - 1]) b--; }
  *yeni = 0; memcpy(g + a, p + a, (size_t)(b - a));
  iz_boy += printf("|%c%d;%d;", k, no, a); iz_hex(p + a, b - a); }
static void iz_metin(int i) {
  const unsigned char *p; memcpy(&p, iz_v[i].yer, sizeof p); size_t a = (size_t)p, son = __builtin_wasm_memory_size(0) * 65536;
  if (!p || a >= son) return;
  for (int j = 0; j < iz_n; j++) if (p >= iz_v[j].yer && p < iz_v[j].yer + iz_v[j].boy) return;
  for (int j = 0; j < iz_hn; j++) if (p >= iz_h[j].yer && p < iz_h[j].yer + iz_h[j].boy) return;
  int n = 0; while (n < 40 && a + (size_t)n < son && p[n]) n++;
  iz_boy += printf("|s%d;", i); iz_hex(p, n); }
static void iz_kayit(int satir, int adet) {
  iz_n = iz_c[iz_cn - 1].bas + adet;
  if (++iz_adim > ${IZ_ADIM_EN_COK} || iz_boy > ${IZ_BAYT}) iz_dur();
  iz_boy += printf("\001S%d;%d", satir, iz_n);
  for (int i = 0; i < iz_n; i++) {
    int once = iz_boy; iz_fark('v', i, iz_v[i].yer, iz_v[i].g, iz_v[i].boy, &iz_v[i].yeni);
    if (iz_boy != once && !strcmp(iz_v[i].tur, "char *")) iz_metin(i); }
  for (int i = 0; i < iz_hn; i++) {
    if (iz_h[i].yeni) iz_boy += printf("|H%d;%u;%d", i, (unsigned)(size_t)iz_h[i].yer, iz_h[i].boy);
    if (iz_h[i].bos == 1) { iz_h[i].bos = 2; iz_boy += printf("|F%d", i); }
    if (iz_h[i].bos == 3) { iz_h[i].bos = 2; iz_boy += printf("|X%d", i); }
    if (iz_h[i].bos) { int n = iz_h[i].boy < IZ_GOR ? iz_h[i].boy : IZ_GOR; if (memcmp(iz_h[i].g, iz_h[i].yer, (size_t)n)) { memcpy(iz_h[i].g, iz_h[i].yer, (size_t)n); if (!iz_h[i].yeni) iz_boy += printf("|W%d", i); } iz_h[i].yeni = 0; }
    else iz_fark('h', i, iz_h[i].yer, iz_h[i].g, iz_h[i].boy, &iz_h[i].yeni); } }
static int iz(int satir, int adet) { iz_kayit(satir, adet); iz_boy += printf("\002"); fflush(stdout); return 1; }
static void iz_cik(void) { iz_n = iz_c[--iz_cn].bas; }
static void iz_don(int satir, int adet, const char *tur, const volatile void *r, size_t boy) {
  iz_kayit(satir, adet); iz_boy += printf("|D%s;", tur); iz_hex((const unsigned char *)r, boy < IZ_GOR ? (int)boy : 0); printf("\002"); fflush(stdout); iz_cik(); }
static void iz_son(int satir, int adet) { iz_kayit(satir, adet); printf("|P\002"); fflush(stdout); iz_cik(); }
static void *iz_malloc(size_t n) { unsigned char *p = (unsigned char *)malloc(n); if (!p) return p; if (iz_hn >= 128) iz_dur(); memset(p, 0xa5, n);
  iz_h[iz_hn].yer = p; iz_h[iz_hn].bos = 0; iz_h[iz_hn].yeni = 1; iz_h[iz_hn++].boy = (int)n; return p; }
static void *iz_calloc(size_t a, size_t b) { void *p = iz_malloc(a * b); if (p) memset(p, 0, a * b); return p; }
static void iz_free(void *p) { if (!p) return;
  for (int i = iz_hn - 1; i >= 0; i--) if (iz_h[i].yer == p) { iz_h[i].bos = iz_h[i].bos ? 3 : 1; return; }
  free(p); }
static void *iz_realloc(void *p, size_t n) { void *y = iz_malloc(n); if (!y || !p) return y;
  for (int i = iz_hn - 2; i >= 0; i--) if (iz_h[i].yer == p && !iz_h[i].bos) { memcpy(y, p, (size_t)iz_h[i].boy < n ? (size_t)iz_h[i].boy : n); break; }
  iz_free(p); return y; }
#define malloc iz_malloc
#define calloc iz_calloc
#define realloc iz_realloc
#define free iz_free
#pragma clang diagnostic pop
`;

export interface Sozcuk {
  s: string;
  tur: "ad" | "metin" | "im" | "yonerge";
  i: number;
  j: number;
  satir: number;
}
/** İzleme kurulamadı: anlaşılır neden ve varsa satır. */
export class IzlenemezC extends Error {
  readonly satir: number | null;
  constructor(ileti: string, satir: number | null = null) {
    super(ileti);
    this.satir = satir;
  }
}
/** Neden iletileri; ekran bunları kendi diline çevirir. */
export type IzNedeni =
  "goto" | "kosulluDerleme" | "mainYok" | "ayrac" | "sicrama";
export const dur = (n: IzNedeni, satir?: number): never => {
  throw new IzlenemezC(n, satir ?? null);
};

function sozcukler(kod: string): Sozcuk[] {
  const l: Sozcuk[] = [];
  const r =
    /(\n)|([ \t\r\f\v]+|\\\n|\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(#(?:\\\n|\/\*[\s\S]*?\*\/|[^\n])*)|((?:u8|[LuU])?R"([^\s()]*)\([\s\S]*?\)\5"|(?:u8|[LuU])?"(?:\\[\s\S]|[^"\\])*"|(?:[LuU])?'(?:\\[\s\S]|[^'\\])*')|([A-Za-z_]\w*)|(\.?\d(?:[eEpP][+-]|[\w.])*)|(\.\.\.|::|->|[-+*/%&|^=!<>]=|<<=?|>>=?|&&|\|\||\+\+|--|[\s\S])/g;
  let satir = 1;
  for (let m = r.exec(kod); m; m = r.exec(kod)) {
    const [s] = m;
    if (!m[1] && !m[2])
      l.push({
        s,
        tur: m[3] ? "yonerge" : m[4] ? "metin" : m[6] ? "ad" : "im",
        i: m.index,
        j: m.index + s.length,
        satir,
      });
    for (const c of s) if (c === "\n") satir++;
  }
  return l;
}

export const NITELIK =
  /^(?:const|volatile|static|register|extern|inline|_Noreturn|restrict|auto|typedef|_Thread_local)$/;
export const TEMEL =
  /^(?:int|char|float|double|void|long|short|unsigned|signed|_Bool|bool)$/;
export const DEYIM =
  /^(?:return|if|else|while|for|do|switch|case|default|break|continue|goto|sizeof)$/;
export const KAPAT: Record<string, string> = { "(": ")", "[": "]", "{": "}" };

export interface Bildirim {
  ad: string;
  tur: string;
  /** Dizi boyutu sayısı. */
  boyut: number;
  degersiz: boolean;
}
export interface Grup {
  bildirimler: Bildirim[];
  nitelikler: Set<string>;
  /** Türün metni; işaretçi yıldızları bildirimdedir. */
  tur: string;
  /** Tür içinde tanımlanan struct: ad ve gövdesinin sözcük aralığı. */
  yapi: { ad: string; i: number; j: number } | null;
}

export class Izleyici {
  protected readonly t: Sozcuk[];
  protected readonly ekler: { yer: number; metin: string; son: number }[] = [];
  protected readonly yapilar: string[] = [];
  protected readonly takma = new Map<string, string>();
  protected genel: string[] = [];
  protected donus = "int";
  protected anaVar = false;
  protected readonly kod: string;
  protected readonly izAdi: string;
  constructor(kod: string, izAdi = "iz") {
    this.kod = kod;
    this.izAdi = izAdi;
    this.t = sozcukler(kod);
  }
  protected s = (i: number) => this.t[i]?.s ?? "";
  protected satir = (i: number) => this.t[i]?.satir ?? 0;
  protected ekle(yer: number, metin: string, son = yer) {
    this.ekler.push({ yer, metin, son });
  }
  protected once = (i: number, m: string) => this.ekle(this.t[i]?.i ?? 0, m);
  protected sonra = (i: number, m: string) => this.ekle(this.t[i]?.j ?? 0, m);
  /** `i` açılan ayraçtır; eşinin yerini verir. */
  protected es(i: number): number {
    const a = this.s(i);
    const k = KAPAT[a];
    let d = 0;
    for (let j = i; j < this.t.length; j++) {
      if (this.s(j) === a) d++;
      else if (this.s(j) === k && --d === 0) return j;
    }
    return dur("ayrac", this.satir(i));
  }
  /** Ayraçların dışındaki ilk `imler` sözcüğü; bulunmazsa -1. */
  protected bul(i: number, son: number, ...imler: string[]): number {
    for (let j = i; j < son; j++) {
      if (imler.includes(this.s(j))) return j;
      if (KAPAT[this.s(j)]) j = this.es(j);
    }
    return -1;
  }
  /** [i, son) aralığını `tür ad, *ad2[3] = …` olarak okur; bildirim değilse null. */
  protected bildirim(i: number, son: number): Grup | null {
    const nitelikler = new Set<string>();
    const tur: string[] = [];
    let yapi: Grup["yapi"] = null;
    let n = i;
    for (; n < son; n++) {
      const s = this.s(n);
      if (NITELIK.test(s)) nitelikler.add(s);
      else if (TEMEL.test(s)) tur.push(s);
      else if (/^(?:struct|union|enum)$/.test(s)) {
        const adli = this.t[n + 1]?.tur === "ad";
        const ad = adli ? this.s(n + 1) : "";
        if (adli) n++;
        if (this.s(n + 1) === "{") {
          const j = this.es(n + 1);
          if (s !== "enum") yapi = { ad: ad && `${s} ${ad}`, i: n + 2, j };
          n = j;
        }
        tur.push(ad ? `${s} ${ad}` : s === "enum" ? "int" : "");
      } else if (
        !tur.length &&
        this.t[n]?.tur === "ad" &&
        !DEYIM.test(s) &&
        (this.t[n + 1]?.tur === "ad" || /^\*$/.test(this.s(n + 1)))
      )
        tur.push(this.takma.get(s) ?? s);
      else break;
    }
    if (!tur.length) return null;
    // `a * b;` gibi bir ifade ile `Tur *b;` ayırt edilir: ikincisinde yıldızdan sonra ad ve ardından , ; = [ gelir.
    if (!TEMEL.test(tur[0] ?? "") && !/ /.test(tur[0] ?? "") && !yapi) {
      let k = n;
      while (this.s(k) === "*" || this.s(k) === "const") k++;
      if (this.t[k]?.tur !== "ad" || !/^[,;=[()]?$/.test(this.s(k + 1)))
        return null;
    }
    const g: Grup = {
      bildirimler: [],
      nitelikler,
      tur: tur.filter(Boolean).join(" "),
      yapi,
    };
    while (n < son) {
      const v = this.bul(n, son, ",");
      const bit = v < 0 ? son : v;
      let k = n;
      let yildiz = "";
      while (this.s(k) === "*" || NITELIK.test(this.s(k))) {
        if (this.s(k) === "*") yildiz += "*";
        k++;
      }
      if (this.t[k]?.tur === "ad") {
        const ad = this.s(k++);
        let boyut = 0;
        while (this.s(k) === "[") {
          boyut++;
          k = this.es(k) + 1;
        }
        // Fonksiyon bildirimi ve fonksiyon işaretçisi değişken olarak gösterilmez.
        if (k === bit || this.s(k) === "=")
          g.bildirimler.push({
            ad,
            tur: `${g.tur}${yildiz ? ` ${yildiz}` : ""}`,
            boyut,
            degersiz: k === bit,
          });
      }
      n = bit + 1;
    }
    return g;
  }
  protected kayit(k: number, b: Bildirim, bosalt: boolean): string {
    const ic = b.boyut > 1 ? `sizeof ${b.ad}[0]` : "0";
    return `iz_var(${k}, "${b.ad}", "${b.tur}${b.boyut ? "[]" : ""}", &${b.ad}, sizeof ${b.ad}, ${ic}, ${bosalt ? 1 : 0})`;
  }
  protected yapiKaydi(ad: string, i: number, j: number) {
    const alanlar: string[] = [];
    for (let n = i; n < j; ) {
      const v = this.bul(n, j, ";");
      if (v < 0) break;
      for (const b of this.bildirim(n, v)?.bildirimler ?? [])
        if (this.bul(n, v, ":") < 0)
          alanlar.push(
            `iz_alan("${b.ad}", "${b.tur}${b.boyut ? "[]" : ""}", offsetof(${ad}, ${b.ad}), sizeof(((${ad} *)0)->${b.ad}), ${b.boyut > 1 ? `sizeof(((${ad} *)0)->${b.ad}[0])` : 0});`,
          );
      n = v + 1;
    }
    this.yapilar.push(`iz_tur("${ad}", sizeof(${ad}));${alanlar.join("")}`);
  }

  /** Tek deyimli gövdeyi süslü ayraca alır; kayıt çağrısı da gövdeye girer. */
  protected govde(i: number, n: number): number {
    if (this.s(i) === "{") return this.deyim(i, n).son;
    this.once(i, "{ ");
    const { son } = this.deyim(i, n);
    this.sonra(son - 1, " }");
    return son;
  }
  /** `n` o anda görünen değişken sayısıdır. */
  protected deyim(
    i: number,
    n: number,
    secim = false,
  ): { son: number; n: number } {
    const s = this.s(i);
    const no = this.satir(i);
    const iz = `${this.izAdi}(${no}, ${n}); `;
    const bitir = (son: number, yeni = n) => ({ son, n: yeni });
    if (this.t[i]?.tur === "yonerge") {
      if (/^#\s*(?:if|ifdef|ifndef|else|elif|endif)\b/.test(s))
        dur("kosulluDerleme", no);
      return bitir(i + 1);
    }
    if (s === "{") {
      const j = this.es(i);
      this.blok(i + 1, j, n, secim);
      return bitir(j + 1);
    }
    if (s === ";") return bitir(i + 1);
    if (s === "goto") dur("goto", no);
    if (s === "case" || s === "default") {
      // `case 'a': ` ile koşul işlecinin iki noktası karışmaz: etiketin içinde ? olmaz.
      const k = this.bul(i, this.t.length, ":");
      return bitir(k < 0 ? dur("ayrac", no) : k + 1);
    }
    if (this.t[i]?.tur === "ad" && this.s(i + 1) === ":" && !DEYIM.test(s))
      return dur("goto", no);
    if (s === "if" || s === "switch") {
      this.once(i, iz);
      const k = this.es(i + 1);
      if (s === "switch") return bitir(this.deyim(k + 1, n, true).son);
      let son = this.govde(k + 1, n);
      if (this.s(son) === "else") son = this.govde(son + 1, n);
      return bitir(son);
    }
    if (s === "while") {
      this.sonra(i + 1, `${this.izAdi}(${no}, ${n}), `);
      return bitir(this.govde(this.es(i + 1) + 1, n));
    }
    if (s === "do") {
      const w = this.govde(i + 1, n);
      this.sonra(w + 1, `${this.izAdi}(${this.satir(w)}, ${n}), `);
      return bitir(this.es(w + 1) + 2);
    }
    if (s === "for") {
      const k = this.es(i + 1);
      const a = this.bul(i + 2, k, ";");
      const b = this.bul(a + 1, k, ";");
      if (a < 0 || b < 0) dur("ayrac", no);
      const g = this.bildirim(i + 2, a);
      const l = g?.nitelikler.has("register") ? [] : (g?.bildirimler ?? []);
      const kayitlar = l.map((x, y) => `${this.kayit(n + y, x, false)}, `);
      const m = n + l.length;
      this.sonra(
        a,
        ` ${kayitlar.join("")}${this.izAdi}(${no}, ${m})${b > a + 1 ? "," : ""}`,
      );
      return bitir(this.govde(k + 1, m));
    }
    const son = this.bul(i, this.t.length, ";");
    if (son < 0) return dur("ayrac", no);
    if (s === "return") {
      if (son === i + 1 || this.donus === "void") {
        this.once(i, `{ iz_son(${no}, ${n}); `);
      } else {
        const cagri = this.t
          .slice(i + 1, son)
          .some((x, y) => x.tur === "ad" && this.s(i + 2 + y) === "(");
        this.ekle(
          this.t[i]?.i ?? 0,
          `{ ${cagri ? iz : ""}${this.donus} iz_r = (`,
          this.t[i]?.j,
        );
        this.once(
          son,
          `); iz_don(${no}, ${n}, "${this.donus.replace(/^const /, "")}", &iz_r, sizeof iz_r); return iz_r`,
        );
      }
      this.sonra(son, " }");
      return bitir(son + 1);
    }
    this.once(i, iz);
    const g = s === "break" || s === "continue" ? null : this.bildirim(i, son);
    // switch içinde etiketler tanımı atlayabilir; oradaki adlar gösterilmez.
    if (!g || secim || /typedef|extern|register/.test([...g.nitelikler].join()))
      return bitir(son + 1);
    this.sonra(
      son,
      g.bildirimler
        .map(
          (b, k) =>
            ` ${this.kayit(n + k, b, b.degersiz && !g.nitelikler.has("static"))};`,
        )
        .join(""),
    );
    return bitir(son + 1, n + g.bildirimler.length);
  }
  protected blok(i: number, son: number, n: number, secim = false): number {
    let m = n;
    for (let k = i; k < son; ) {
      const r = this.deyim(k, m, secim);
      m = r.n;
      k = r.son;
    }
    return m;
  }

  protected islev(i: number, ac: number) {
    const kapa = this.es(ac);
    const par = this.parametreYeri(i, ac);
    const ad = this.s(par - 1);
    const g = this.bildirim(i, par);
    this.donus = (g?.bildirimler[0]?.tur ?? "int").trim();
    if (
      this.t.slice(i, par).some((x) => x.s === "const") &&
      this.donus !== "void"
    )
      this.donus = `const ${this.donus}`;
    const l: Bildirim[] = [];
    for (let k = par + 1; k < ac - 1; ) {
      const v = this.bul(k, ac - 1, ",");
      const bit = v < 0 ? ac - 1 : v;
      const b = this.bildirim(k, bit)?.bildirimler[0];
      if (b)
        l.push(
          b.boyut
            ? {
                ...b,
                tur: `${b.tur}${b.tur.includes("*") ? "" : " "}*`,
                boyut: 0,
              }
            : b,
        );
      k = bit + 1;
    }
    const ana = ad === "main";
    if (ana) this.anaVar = true;
    this.sonra(
      ac,
      ` ${ana ? `${this.yapilar.join("")} iz_gir(""); ${this.genel.join("")} ` : ""}iz_gir("${ad}"); ${l.map((b, k) => `${this.kayit(k, b, false)};`).join("")}`,
    );
    const n = this.blok(ac + 1, kapa, l.length);
    this.once(kapa, ` iz_son(${this.satir(kapa)}, ${n}); `);
    return kapa + 1;
  }
  /** Gövdeden önceki parametre ayracının açıldığı yer. */
  protected parametreYeri(i: number, ac: number): number {
    for (let k = i; k < ac; k++)
      if (this.s(k) === "(") {
        const e = this.es(k);
        if (e === ac - 1) return k;
        k = e;
      }
    return -1;
  }

  /** Dosya düzeyini gezer: fonksiyonlar, genel değişkenler ve struct tanımları. */
  protected tara(): void {
    const { t } = this;
    for (let i = 0; i < t.length; ) {
      if (t[i]?.tur === "yonerge") {
        i++;
        continue;
      }
      let j = i;
      while (j < t.length && this.s(j) !== ";") {
        if (this.s(j) === "{") {
          if (this.s(j - 1) === ")" && this.parametreYeri(i, j) >= 0) break;
          j = this.es(j);
        } else if (KAPAT[this.s(j)]) j = this.es(j);
        j++;
      }
      if (this.s(j) === "{") {
        i = this.islev(i, j);
        continue;
      }
      const g = this.bildirim(i, j);
      if (g) {
        if (g.nitelikler.has("typedef")) {
          const b = g.bildirimler[0];
          if (b && g.yapi) this.yapiKaydi(b.ad, g.yapi.i, g.yapi.j);
          else if (b && !b.boyut) this.takma.set(b.ad, b.tur);
          if (b && g.yapi?.ad) this.takma.set(g.yapi.ad, b.ad);
        } else {
          if (g.yapi?.ad) this.yapiKaydi(g.yapi.ad, g.yapi.i, g.yapi.j);
          if (!this.anaVar && !g.nitelikler.has("extern"))
            for (const b of g.bildirimler)
              if (b.tur.trim())
                this.genel.push(`${this.kayit(this.genel.length, b, false)};`);
        }
      }
      i = j + 1;
    }
  }

  donustur(): string {
    if (this.t.some((x) => x.s === "setjmp" || x.s === "longjmp"))
      dur("sicrama");
    this.tara();
    if (!this.anaVar) dur("mainYok");
    let c = "";
    let yer = 0;
    // Aynı yerdeki ekler yazılış sırasını korur.
    for (const e of this.ekler
      .map((x, no) => ({ ...x, no }))
      .sort((a, b) => a.yer - b.yer || a.no - b.no)) {
      c += this.kod.slice(yer, e.yer) + e.metin;
      yer = Math.max(yer, e.son);
    }
    return c + this.kod.slice(yer);
  }
}

/** Kayıt çağrıları eklenmiş, derlenmeye hazır kaynak. Desteklenmeyen yazımda IzlenemezC fırlatır. */
export function izliC(kod: string): string {
  const k = kod.replace(/\r\n?/g, "\n");
  return `${ONSOZ}#line 1 "main.cpp"\n${new Izleyici(k).donustur()}`;
}
