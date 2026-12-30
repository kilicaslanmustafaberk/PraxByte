/**
 * Öğrencinin kendi C++ programını adım adım izleme (0.9.9). C izleyicisiyle (cIzle.ts) aynı yol: kaynağa kayıt
 * çağrıları eklenir, program aynı derleyicide ve aynı yalıtılmış ortamda çalışır. Değerler bayttan değil, türüne
 * göre C++ şablonlarıyla yazılır; string, vector, map ve öğrencinin sınıfları böylece okunabilir olur.
 *
 * Akış: "\x01S12;3|v0;=5\x02". Değer yazımı: "=5" düz değer, "*1048" adres, "[" öğeler (ad \x1f adres \x1f değer \x1e).
 * Heap yalnız görünen işaretçilerin gösterdiği bloklardır: "|K1048;16;değer", o adımda görünenler "|k1048,1064".
 */
import {
  type Bildirim,
  DEYIM,
  dur,
  type Grup,
  IZ_ADIM_EN_COK,
  IZ_BAYT,
  Izleyici,
  NITELIK,
  TEMEL,
} from "./cIzle.ts";

const ONSOZ = String.raw`#line 1 "iz.h"
#pragma clang diagnostic push
#pragma clang diagnostic ignored "-Weverything"
#include <charconv>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <iostream>
#include <map>
#include <memory>
#include <new>
#include <string>
#include <string_view>
#include <type_traits>
#include <vector>
namespace pbiz {
struct Blok { char *yer; int boy; };
inline Blok bloklar[2048]; inline int blokSayisi, icerde, adim, boy;
struct Kapi { Kapi() { icerde++; } ~Kapi() { icerde--; } };
struct Var { const void *yer; void (*yaz)(std::string &, const void *); std::string once; const char *ad; bool yeni; };
struct Cerceve;
inline std::vector<Var> &varlar() { static std::vector<Var> v; return v; }
inline std::vector<int> bas; inline int canli;
inline std::map<const void *, std::string> kutuOnce; inline std::vector<const void *> gorunen;
inline std::map<const void *, int> gorulen;
[[noreturn]] inline void dur() { std::cout.flush(); std::printf("\001L\002"); std::fflush(stdout); std::_Exit(0); }
inline int blokBoyu(const void *p) { for (int i = blokSayisi - 1; i >= 0; i--) if (bloklar[i].yer == p) return bloklar[i].boy; return 0; }
inline void kodla(std::string &s, std::string_view m, std::size_t en = 60) { static const char *H = "0123456789abcdef"; std::size_t n = 0;
  for (unsigned char c : m) { if (n++ >= en) { s += "…"; return; } if (c < 32 || c == '|' || c == '%' || c == ';') { s += '%'; s += H[c >> 4]; s += H[c & 15]; } else s += (char)c; } }
template <class T> concept Kap = requires(const T &x) { x.begin(); x.end(); x.size(); };
template <class T> concept Metin = std::is_convertible_v<const T &, std::string_view> && !std::is_pointer_v<T> && !std::is_array_v<T> && !std::is_same_v<T, std::nullptr_t>;
struct Bakan { template <class T> void operator()(const char *, const T &) const {} };
template <class T> concept Alanli = requires(const T &x) { iz_alanlar(x, Bakan{}); };
template <class T> concept Akilli = requires(const T &x) { x.get(); *x; typename T::element_type; };
template <class T> bool bos(const T &x) { const unsigned char *p = (const unsigned char *)&x; for (std::size_t i = 0; i < sizeof x; i++) if (p[i] != 0xa5) return false; return true; }
template <class T> void yaz(std::string &s, const T &x);
template <class T> void kutu(const T *p) {
  if constexpr (!std::is_void_v<T> && !std::is_function_v<T>) if constexpr (requires { sizeof(T); }) {
    int n = blokBoyu(p); if (!n || gorulen.count(p) || gorulen.size() > 23) return;
    gorulen[p] = 1; gorunen.push_back(p); std::string s; int adet = n / (int)sizeof(T);
    if (adet <= 1 && (Alanli<T> || Kap<T>)) yaz(s, *p);
    else { s = "["; char b[24]; for (int i = 0; i < adet && i < 32; i++) { std::snprintf(b, sizeof b, "%d\x1f%u\x1f", i, (unsigned)(std::size_t)(p + i)); s += b; yaz(s, p[i]); s += '\x1e'; } }
    std::string &e = kutuOnce[p]; if (e != s) { boy += std::printf("|K%u;%d;%s", (unsigned)(std::size_t)p, n, s.c_str()); e = s; } } }
template <class T> void isaret(std::string &s, const T *p) { if (!p) { s += "=nullptr"; return; } s += '*'; s += std::to_string((unsigned)(std::size_t)p); kutu(p); }
template <class T> std::string kisa(const T &x);
template <class T> void duz(std::string &s, const T &x) {
  if constexpr (std::is_same_v<T, bool>) { unsigned char c; std::memcpy(&c, &x, 1); s += c == 0xa5 ? "?" : c ? "true" : "false"; }
  else if constexpr (std::is_same_v<T, char>) { if (x == '\n') s += "'\\n'"; else if (x == 0) s += "'\\0'"; else if (bos(x)) s += "?"; else if (x > 31 && x < 127) { s += '\''; kodla(s, std::string_view(&x, 1)); s += '\''; } else s += std::to_string((int)x); }
  else if constexpr (std::is_enum_v<T>) duz(s, (std::underlying_type_t<T>)x);
  else if constexpr (std::is_arithmetic_v<T>) { if (bos(x)) s += "?"; else if constexpr (sizeof(T) == 1) s += std::to_string((int)x); else if constexpr (std::is_same_v<T, long double>) s += std::to_string((double)x); else if constexpr (std::is_floating_point_v<T>) { char b[64]; std::snprintf(b, sizeof b, "%.*g", sizeof(T) == 4 ? 7 : 15, (double)x); s += b; } else s += std::to_string(x); }
  else s += "…"; }
template <class T> void oge(std::string &s, const std::string &ad, const T &x) { s += ad; s += '\x1f'; s += std::to_string((unsigned)(std::size_t)std::addressof(x)); s += '\x1f'; if constexpr (Kap<T> && !Metin<T> || Alanli<T> || std::is_array_v<T>) { s += '='; s += kisa(x); } else yaz(s, x); s += '\x1e'; }
template <class T> void yaz(std::string &s, const T &x) {
  if constexpr (std::is_same_v<T, std::nullptr_t>) s += "=nullptr";
  else if constexpr (std::is_same_v<T, const char *>) { if (bos(x)) s += "=?"; else if (!x) s += "=nullptr"; else { std::size_t a = (std::size_t)x, son = __builtin_wasm_memory_size(0) * 65536, n = 0; while (n < 61 && a + n < son && x[n]) n++; s += "=\""; kodla(s, std::string_view(x, n)); s += '"'; } }
  else if constexpr (std::is_pointer_v<T>) { if (bos(x)) s += "=?"; else if constexpr (std::is_function_v<std::remove_pointer_t<T>>) s += "=…"; else isaret(s, x); }
  else if constexpr (Metin<T>) { s += "=\""; kodla(s, std::string_view(x)); s += '"'; }
  else if constexpr (std::is_array_v<T>) {
    if constexpr (std::is_same_v<std::remove_cv_t<std::remove_extent_t<T>>, char>) { if (!bos(x)) { std::size_t n = 0; while (n < std::extent_v<T> && x[n]) n++; s += "=\""; kodla(s, std::string_view(x, n)); s += '"'; return; } s += "=?"; return; }
    s += '['; int n = 0; for (const auto &y : x) { if (n == 32) { s += "…\x1f" "0\x1f=\x1e"; break; } oge(s, std::to_string(n++), y); } }
  else if constexpr (Akilli<T>) isaret(s, x.get());
  else if constexpr (Kap<T>) { s += '['; int n = 0;
    for (auto &&y : x) { if (n == 32) { s += "…\x1f" "0\x1f=\x1e"; break; }
      if constexpr (requires { typename T::mapped_type; }) oge(s, kisa(y.first), y.second); else if constexpr (requires { typename T::key_type; }) oge(s, "", y); else oge(s, std::to_string(n), y); n++; } }
  else if constexpr (Alanli<T>) { s += '['; iz_alanlar(x, [&](const char *ad, const auto &y) { oge(s, ad, y); }); }
  else if constexpr (requires { x.first; x.second; }) { s += '['; oge(s, "first", x.first); oge(s, "second", x.second); }
  else if constexpr (requires { x.has_value(); *x; }) { if (x.has_value()) yaz(s, *x); else s += "=(boş)"; }
  else { s += '='; duz(s, x); } }
template <class T> std::string kisa(const T &x) {
  std::string s;
  if constexpr (Metin<T>) { s = "\""; kodla(s, std::string_view(x), 24); s += '"'; }
  else if constexpr (std::is_pointer_v<T> || Akilli<T>) s = x ? "→" : "nullptr";
  else if constexpr (Kap<T> || std::is_array_v<T>) { s = "{"; int n = 0; for (auto &&y : x) { if (n) s += ", "; if (n++ == 8) { s += "…"; break; } if constexpr (requires { typename T::mapped_type; }) s += kisa(y.first) + ": " + kisa(y.second); else { std::remove_cvref_t<decltype(y)> const &z = y; s += kisa(z); } } s += "}"; }
  else if constexpr (Alanli<T>) { s = "{"; int n = 0; iz_alanlar(x, [&](const char *ad, const auto &y) { if (n++) s += ", "; s += ad; s += ": "; s += kisa(y); }); s += "}"; }
  else if constexpr (requires { x.first; x.second; }) s = "{" + kisa(x.first) + ", " + kisa(x.second) + "}";
  else duz(s, x);
  return s; }
struct Cerceve { Cerceve(const char *ad) { Kapi k; if (bas.size() >= 64) dur(); bas.push_back(canli); std::cout.flush(); boy += std::printf("\001E|C%s\002", ad); }
  Cerceve(const Cerceve &) = delete; ~Cerceve() { Kapi k; canli = bas.back(); bas.pop_back(); std::cout.flush(); boy += std::printf("\001P\002"); } };
template <class T> int var(int no, const char *ad, const char *tur, const T &x) {
  Kapi k; auto &v = varlar(); int n = bas.back() + no; if (n >= 400) dur(); if ((int)v.size() <= n) v.resize(n + 1);
  canli = n + 1; const void *yer = std::addressof(x); if (v[n].ad == ad && v[n].yer == yer) return 1;
  v[n] = {yer, [](std::string &s, const void *p) { yaz(s, *(const T *)p); }, "", ad, true};
  std::cout.flush(); boy += std::printf("\001E|V%d;%s;%s;%u\002", n, ad, tur, (unsigned)(std::size_t)yer); return 1; }
template <class T> void bosalt(T &x) { if constexpr (std::is_scalar_v<std::remove_all_extents_t<T>> && !std::is_const_v<T>) std::memset((void *)&x, 0xa5, sizeof x); }
inline void kayit(int satir, int adet) {
  canli = bas.back() + adet; if (++adim > ${IZ_ADIM_EN_COK} || boy > ${IZ_BAYT}) dur();
  std::cout.flush(); boy += std::printf("\001S%d;%d", satir, canli); gorulen.clear(); std::vector<const void *> eski = gorunen; gorunen.clear();
  auto &v = varlar(); for (int i = 0; i < canli; i++) { std::string s; v[i].yaz(s, v[i].yer); if (v[i].yeni || s != v[i].once) { v[i].yeni = false; boy += std::printf("|v%d;%s", i, s.c_str()); v[i].once = s; } }
  if (gorunen != eski) { boy += std::printf("|k"); for (auto p : gorunen) boy += std::printf("%u,", (unsigned)(std::size_t)p); } }
inline int iz(int satir, int adet) { Kapi k; kayit(satir, adet); std::printf("\002"); std::fflush(stdout); return 1; }
/** Dönen değeri yazıp olduğu gibi geçirir. */
template <class T> T &&don(int satir, int adet, T &&x) { Kapi k; kayit(satir, adet); std::string s = kisa((const std::remove_cvref_t<T> &)x); boy += std::printf("|D%s\002", s.c_str()); std::fflush(stdout); return static_cast<T &&>(x); }
}
void *operator new(std::size_t n) { void *p = std::malloc(n ? n : 1); if (!p) throw std::bad_alloc(); if (!pbiz::icerde && pbiz::blokSayisi < 2048) { std::memset(p, 0xa5, n); pbiz::bloklar[pbiz::blokSayisi++] = {(char *)p, (int)n}; } return p; }
void operator delete(void *p) noexcept { if (!p) return; for (int i = pbiz::blokSayisi - 1; i >= 0; i--) if (pbiz::bloklar[i].yer == p) { pbiz::bloklar[i] = pbiz::bloklar[--pbiz::blokSayisi]; break; } std::free(p); }
void operator delete(void *p, std::size_t) noexcept { operator delete(p); }
#pragma clang diagnostic pop
`;

const CPP_NITELIK = /^(?:constexpr|mutable|explicit|virtual|friend|consteval)$/;
const DEGIL =
  /^(?:delete|new|throw|using|try|catch|namespace|template|class|struct|enum|union|typedef|this|operator|static_assert|co_\w+|public|private|protected)$/;

class CppIzleyici extends Izleyici {
  /** Açılı ayraçların eşi; değilse -1. */
  private aci(i: number): number {
    let d = 0;
    for (let j = i; j < this.t.length; j++) {
      const s = this.s(j);
      if (s === "<") d++;
      else if (s === ">") d--;
      else if (s === ">>") d -= 2;
      else if (s === "(" || s === "[") j = this.es(j);
      else if (s === ";" || s === "{" || s === "&&" || s === "||") return -1;
      if (d <= 0) return j;
    }
    return -1;
  }
  private yazi = (i: number, j: number) => {
    let m = "";
    for (const x of this.t.slice(i, j)) {
      const k = m.at(-1) ?? "";
      m += (/\w/.test(k) && /^[\w*&]/.test(x.s)) || k === "," ? ` ${x.s}` : x.s;
    }
    return m.replaceAll("std::", "").replaceAll('"', "");
  };

  protected override bildirim(i: number, son: number): Grup | null {
    const nitelikler = new Set<string>();
    let n = i;
    const atla = () => {
      while (NITELIK.test(this.s(n)) || CPP_NITELIK.test(this.s(n))) {
        // C++'ta auto bir türdür; nitelik değil.
        if (this.s(n) === "auto") return;
        nitelikler.add(this.s(n++));
      }
    };
    atla();
    const bas = n;
    if (this.s(n) === "auto") n++;
    else if (TEMEL.test(this.s(n))) while (TEMEL.test(this.s(n))) n++;
    else {
      if (/^(?:struct|enum|class)$/.test(this.s(n)) && this.s(n + 2) !== "{")
        n++;
      if (this.s(n) === "::") n++;
      for (;;) {
        if (
          this.t[n]?.tur !== "ad" ||
          DEYIM.test(this.s(n)) ||
          DEGIL.test(this.s(n))
        )
          return null;
        n++;
        if (this.s(n) === "<") {
          const k = this.aci(n);
          if (k < 0) return null;
          n = k + 1;
        }
        if (this.s(n) !== "::") break;
        n++;
      }
    }
    const tur = this.yazi(bas, n);
    atla();
    const l: Bildirim[] = [];
    while (n < son) {
      const v = this.bul(n, son, ",");
      const bit = v < 0 ? son : v;
      let im = "";
      while (/^(?:\*|&|&&|const)$/.test(this.s(n))) {
        if (this.s(n) !== "const") im += this.s(n);
        n++;
      }
      // Yapılı bağlama: auto [a, b] = …
      if (this.s(n) === "[" && tur === "auto") {
        const k = this.es(n);
        for (let y = n + 1; y < k; y += 2)
          l.push({ ad: this.s(y), tur: "auto", boyut: 0, degersiz: false });
        n = bit + 1;
        continue;
      }
      if (
        this.t[n]?.tur !== "ad" ||
        DEYIM.test(this.s(n)) ||
        DEGIL.test(this.s(n))
      )
        return l.length
          ? { bildirimler: l, nitelikler, tur, yapi: null }
          : null;
      const ad = this.s(n++);
      let dizi = "";
      while (this.s(n) === "[") {
        dizi += "[]";
        n = this.es(n) + 1;
      }
      const s = this.s(n);
      if (n < bit && !/^(?:=|\(|\{|:)$/.test(s)) return null;
      // `Tur ad();` ve `Tur ad(int x);` fonksiyon bildirimidir.
      if (
        !(
          s === "(" &&
          (this.s(n + 1) === ")" || this.bildirim(n + 1, this.es(n)))
        )
      )
        l.push({
          ad,
          tur: `${tur}${im ? ` ${im}` : ""}${dizi}`,
          boyut: 0,
          degersiz: n >= bit,
        });
      n = bit + 1;
    }
    return { bildirimler: l, nitelikler, tur, yapi: null };
  }
  protected override kayit(k: number, b: Bildirim, bosalt: boolean): string {
    return `${bosalt ? `pbiz::bosalt(${b.ad}), ` : ""}pbiz::var(${k}, "${b.ad}", "${b.tur}", ${b.ad})`;
  }
  private govdeli(i: number, n: number, m: number, giris: string): number {
    if (this.s(i) === "{") {
      this.sonra(i, giris);
      const j = this.es(i);
      this.blok(i + 1, j, m);
      return j + 1;
    }
    this.once(i, `{${giris}`);
    const { son } = this.deyim(i, Math.max(n, m));
    this.sonra(son - 1, " }");
    return son;
  }
  protected override deyim(
    i: number,
    n: number,
    secim = false,
  ): { son: number; n: number } {
    const s = this.s(i);
    const no = this.satir(i);
    const iz = `pbiz::iz(${no}, ${n}); `;
    const kayitlar = (g: Grup | null) =>
      (g?.bildirimler ?? [])
        .map((b, k) => ` ${this.kayit(n + k, b, false)};`)
        .join("");
    if (s === "try") {
      let son = this.deyim(i + 1, n).son;
      while (this.s(son) === "catch") {
        const k = this.es(son + 1);
        const g = this.bildirim(son + 2, k);
        son = this.govdeli(
          k + 1,
          n,
          n + (g?.bildirimler.length ?? 0),
          kayitlar(g),
        );
      }
      return { son, n };
    }
    if (s === "if" && this.s(i + 1) === "constexpr") {
      this.once(i, iz);
      let son = this.govde(this.es(i + 2) + 1, n);
      if (this.s(son) === "else") son = this.govde(son + 1, n);
      return { son, n };
    }
    if (s === "for") {
      const k = this.es(i + 1);
      const iki = this.bul(i + 2, k, ";") < 0 ? this.bul(i + 2, k, ":") : -1;
      if (iki > 0) {
        this.once(i, iz);
        const g = this.bildirim(i + 2, iki);
        const m = n + (g?.bildirimler.length ?? 0);
        const son = this.govdeli(
          k + 1,
          n,
          m,
          `${kayitlar(g)} pbiz::iz(${no}, ${m});`,
        );
        return { son, n };
      }
    }
    if (s === "while" && this.bildirim(i + 2, this.es(i + 1))) {
      this.once(i, iz);
      const k = this.es(i + 1);
      const g = this.bildirim(i + 2, k);
      return {
        son: this.govdeli(
          k + 1,
          n,
          n + (g?.bildirimler.length ?? 0),
          kayitlar(g),
        ),
        n,
      };
    }
    if (s === "return") {
      const son = this.bul(i, this.t.length, ";");
      if (son < 0) return dur("ayrac", no);
      if (son === i + 1 || this.s(i + 1) === "{" || this.donus === "void")
        this.once(i, `{ ${iz}`);
      else {
        this.once(i, `{ ${iz}`);
        this.sonra(i, ` pbiz::don(${no}, ${n}, `);
        this.once(son, ")");
      }
      this.sonra(son, " }");
      return { son: son + 1, n };
    }
    // Yerel sınıf ve yerel using, olduğu gibi kalır.
    if (
      /^(?:struct|class|enum|using|static_assert)$/.test(s) &&
      !this.bildirim(i, this.bul(i, this.t.length, ";"))
    )
      return { son: this.bul(i, this.t.length, ";") + 1, n };
    return super.deyim(i, n, secim);
  }
  /** Sınıfın alanlarını, özel olanlar da görünsün diye sınıfın içinden yazan işlev. */
  private sinif(i: number, ac: number, sablon: boolean): number {
    const kapa = this.es(ac);
    let k = i;
    while (k < ac && !/^(?:struct|class)$/.test(this.s(k))) k++;
    const ad = this.s(k + 1);
    const alan: string[] = [];
    for (let n = ac + 1; n < kapa; ) {
      if (
        this.s(n + 1) === ":" &&
        /^(?:public|private|protected)$/.test(this.s(n))
      ) {
        n += 2;
        continue;
      }
      const j = this.uyeSonu(n, kapa);
      if (this.s(j) === "{" && this.islevMi(n, j)) {
        n =
          sablon || this.atlanir(n, j)
            ? this.es(j) + 1
            : this.islev(n, j, this.duragan(n, j) ? null : ad);
        if (this.s(n) === ";") n++;
        continue;
      }
      const g = this.bildirim(n, j);
      if (
        g &&
        !g.nitelikler.has("static") &&
        !g.nitelikler.has("friend") &&
        !g.nitelikler.has("virtual")
      )
        for (const b of g.bildirimler) alan.push(b.ad);
      n = j + 1;
    }
    if (ad && this.t[k + 1]?.tur === "ad")
      this.once(
        kapa,
        ` template <class IzF> friend void iz_alanlar(const ${ad} &iz_x, IzF iz_f) { ${alan.map((a) => `iz_f("${a}", iz_x.${a});`).join(" ")} (void)iz_x; (void)iz_f; } `,
      );
    return this.bul(kapa + 1, this.t.length, ";") + 1;
  }
  private uyeSonu(i: number, son: number): number {
    for (let j = i; j < son; j++) {
      const s = this.s(j);
      if (s === ";") return j;
      if (s === "{") {
        if (this.islevMi(i, j)) return j;
        j = this.es(j);
      } else if (s === "(" || s === "[") j = this.es(j);
    }
    return son;
  }
  private atlanir = (i: number, j: number) =>
    this.t
      .slice(i, j)
      .some((x) => /^(?:constexpr|consteval|operator)$/.test(x.s));
  private duragan = (i: number, j: number) =>
    this.t
      .slice(i, j)
      .some((x) => x.s === "static" || x.s === "friend" || x.s === "~");
  /** Kurucunun başlatma listesi de atlanır: ilk ayraç parametrelerdir. */
  private parametre(i: number, j: number): number {
    const k = this.bul(i, j, "=");
    for (let n = i; n < (k < 0 ? j : k); n++) {
      if (this.s(n) === "<") n = Math.max(n, this.aci(n));
      else if (this.s(n) === "(")
        return this.t[n - 1]?.tur === "ad" || this.s(n - 2) === "operator"
          ? n
          : -1;
    }
    return -1;
  }
  private islevMi(i: number, j: number): boolean {
    const p = this.parametre(i, j);
    if (p < 0) return false;
    // `Sınıf(int b) : bakiye{b} {` içindeki ilk süslü ayraç üyenindir.
    const e = this.es(p);
    if (this.s(e + 1) !== ":") return true;
    return this.t[j - 1]?.tur !== "ad" || this.s(j - 1) === "const";
  }
  protected override islev(
    i: number,
    ac: number,
    nesne: string | null = null,
  ): number {
    const kapa = this.es(ac);
    const par = this.parametre(i, ac);
    const e = this.es(par);
    let bas = par - 1;
    while (this.s(bas - 1) === "::" || this.s(bas - 1) === "~")
      bas -= this.s(bas - 1) === "~" ? 1 : 2;
    const ad = this.yazi(bas, par);
    this.donus = bas - 1 === i && this.s(i) === "void" ? "void" : "deger";
    if (this.s(bas - 1) === "void") this.donus = "void";
    const l: Bildirim[] = [];
    if (nesne) l.push({ ad: "*this", tur: nesne, boyut: 0, degersiz: false });
    for (let k = par + 1; k < e; ) {
      const v = this.bulVirgul(k, e);
      const b = this.bildirim(k, v)?.bildirimler[0];
      if (b) l.push({ ...b, tur: b.tur.replace(/\[\]$/, " *") });
      k = v + 1;
    }
    const ana = ad === "main";
    if (ana) this.anaVar = true;
    this.sonra(
      ac,
      ` ${ana ? `pbiz::Cerceve iz_g(""); ${this.genel.join("")} ` : ""}pbiz::Cerceve iz_k("${ad}"); ${l.map((b, k) => `${this.kayit(k, b, false)};`).join("")}`,
    );
    const n = this.blok(ac + 1, kapa, l.length);
    this.once(kapa, ` pbiz::iz(${this.satir(kapa)}, ${n}); `);
    return kapa + 1;
  }
  private bulVirgul(i: number, son: number): number {
    for (let j = i; j < son; j++) {
      if (this.s(j) === ",") return j;
      if (this.s(j) === "<") j = Math.max(j, this.aci(j));
      else if (/^[([{]$/.test(this.s(j))) j = this.es(j);
    }
    return son;
  }

  protected override tara(): void {
    const { t } = this;
    /** Açık ad alanlarının kapanışı. İçlerindeki değişken yalın adıyla main'den görünmez, bu yüzden izlenmez. */
    let alanSonu = -1;
    for (let i = 0; i < t.length; ) {
      const s = this.s(i);
      if (t[i]?.tur === "yonerge" || s === "}" || s === ";") {
        i++;
        continue;
      }
      if (s === "namespace") {
        const k = this.bul(i, t.length, ";");
        let j = i;
        while (j < t.length && this.s(j) !== "{") j++;
        if (k >= 0 && k < j) i = k + 1;
        else {
          alanSonu = Math.max(alanSonu, this.es(j));
          i = j + 1;
        }
        continue;
      }
      let n = i;
      const sablon = s === "template";
      if (sablon) n = this.aci(i + 1) + 1;
      if (/^(?:struct|class)$/.test(this.s(n))) {
        let j = n;
        while (j < t.length && this.s(j) !== "{" && this.s(j) !== ";") j++;
        if (this.s(j) === "{") {
          i = this.sinif(n, j, sablon);
          continue;
        }
      }
      const j = this.uyeSonu(n, t.length);
      if (this.s(j) === "{") {
        i = sablon || this.atlanir(n, j) ? this.es(j) + 1 : this.islev(n, j);
        continue;
      }
      const g =
        sablon || this.anaVar || i < alanSonu ? null : this.bildirim(n, j);
      if (g && !g.nitelikler.has("extern"))
        for (const b of g.bildirimler)
          this.genel.push(`${this.kayit(this.genel.length, b, false)};`);
      i = j + 1;
    }
  }
}

/** Kayıt çağrıları eklenmiş C++ kaynağı. Desteklenmeyen yazımda IzlenemezC fırlatır. */
export function izliCpp(kod: string): string {
  const k = kod.replace(/\r\n?/g, "\n");
  return `${ONSOZ}#line 1 "main.cpp"\n${new CppIzleyici(k, "pbiz::iz").donustur()}`;
}
