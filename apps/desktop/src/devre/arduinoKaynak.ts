/**
 * Öğrencinin Arduino taslağını derlenebilir C++ programına çevirir (0.9.7). Program hazır animasyon değildir:
 * gerçek derleyiciden geçer ve C++ laboratuvarının yalıtılmış ortamında çalışır. Kart yerine aşağıdaki küçük
 * kitaplık vardır: bacak değişikliklerini \x01 ile başlayan satırlarla bildirir, giriş gerilimlerini klavye
 * girdisinden okur. Zaman benzetimin saatidir; delay ekranla eşitlenince ilerler.
 *
 * İleti (program → ekran): "\x01MS anahtar…\n". Anahtarlar: 13O çıkış, 13I giriş, 13P çekmeli giriş, 13=1 değer,
 * 9~128 PWM, 9@90 servo, 8^440 ses, ! Serial.begin eksik, #12 çalışan satır, %3 loop turu (0 ise setup),
 * &900 delay içinde geçen toplam süre.
 * Yanıt (ekran → program): "2:1023 14:512 3:n|seri metin\n"; n boşta kalan giriştir. 40 ve üstü mesafe sensörünün
 * yankısıdır: "47:603498", 7 numaralı bacakta, 6 numaralı tetikten 3498 µs.
 */
import type { Bacaklar } from "./tip.ts";

const BASLIK = String.raw`#line 1 "Arduino.h"
#pragma clang diagnostic push
#pragma clang diagnostic ignored "-Weverything"
#include <cctype>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#define HIGH 1
#define LOW 0
#define INPUT 0
#define OUTPUT 1
#define INPUT_PULLUP 2
#define LED_BUILTIN 13
#define DEC 10
#define HEX 16
#define OCT 8
#define BIN 2
#define F(x) (x)
#define PI 3.1415926535897932
typedef uint8_t byte;
typedef bool boolean;
typedef unsigned int word;
const int A0 = 14, A1 = 15, A2 = 16, A3 = 17, A4 = 18, A5 = 19;
namespace pb {
inline int kip[20], cikis[20], pwm[20], servo[20], ses[20], giris[20], son[20];
/* Mesafe sensörü: tetik darbesinin başı ve sonu, yankının süresi. */
inline int yanki[20]; inline long long basla[20], tetik[20];
inline int ykip[20], ycikis[20], ypwm[20], yservo[20], yses[20];
inline long long us = 0, sonraki = 0, bekleme = 0, tur = 0;
inline int satir = 0, ysatir = 0;
/* Öğrencinin çağrıyı yazdığı satır. */
struct Yer { int n; explicit Yer(int n = __builtin_LINE()) : n(n) {} };
inline void burada(Yer l) { satir = l.n; }
inline bool kirli = true, seri = false, seriUyari = false;
inline std::string gelen;
inline int baud = 9600;
inline uint32_t tohum = 2463534242u;
inline uint32_t sayi() { tohum ^= tohum << 13; tohum ^= tohum >> 17; tohum ^= tohum << 5; return tohum; }
inline bool gecerli(int p) { return p >= 0 && p < 20; }
inline void esitle() {
  char t[64];
  std::string s = "\x01";
  snprintf(t, sizeof t, "%lld", us / 1000); s += t;
  for (int i = 0; i < 20; i++) {
    if (kip[i] != ykip[i]) { snprintf(t, sizeof t, " %d%c", i, "IOP"[kip[i]]); s += t; ykip[i] = kip[i]; }
    if (cikis[i] != ycikis[i] || pwm[i] != ypwm[i]) {
      if (pwm[i] >= 0) snprintf(t, sizeof t, " %d~%d", i, pwm[i]); else snprintf(t, sizeof t, " %d=%d", i, cikis[i]);
      s += t; ycikis[i] = cikis[i]; ypwm[i] = pwm[i];
    }
    if (servo[i] != yservo[i]) { snprintf(t, sizeof t, " %d@%d", i, servo[i]); s += t; yservo[i] = servo[i]; }
    if (ses[i] != yses[i]) { snprintf(t, sizeof t, " %d^%d", i, ses[i]); s += t; yses[i] = ses[i]; }
  }
  if (satir != ysatir) { snprintf(t, sizeof t, " #%d", satir); s += t; ysatir = satir; }
  snprintf(t, sizeof t, " %%%lld &%lld", tur, bekleme / 1000); s += t;
  if (seriUyari) { s += " !"; seriUyari = false; }
  s += "\n";
  fwrite(s.data(), 1, s.size(), stdout);
  fflush(stdout);
  int c, sayac = 0, isaret = -1;
  bool metin = false, bos = false;
  for (;;) {
    c = getchar();
    if (c == EOF) exit(0);
    if (metin) { if (c == '\n') break; gelen += c == 1 ? '\n' : (char)c; continue; }
    if (c >= '0' && c <= '9') { sayac = sayac * 10 + (c - '0'); continue; }
    if (c == ':') { isaret = sayac; sayac = 0; continue; }
    if (c == 'n') { bos = true; continue; }
    if (isaret >= 0 && gecerli(isaret)) giris[isaret] = bos ? -1 : sayac;
    if (isaret >= 40 && gecerli(isaret - 40)) yanki[isaret - 40] = bos ? 0 : sayac;
    isaret = -1; sayac = 0; bos = false;
    if (c == '|') { metin = true; continue; }
    if (c == '\n') break;
  }
  kirli = false;
  sonraki = us + 25000;
}
inline void harca(long long n) { us += n; if (us >= sonraki) esitle(); }
inline int oku(int p) {
  harca(4);
  if (kirli) esitle();
  return giris[p];
}
struct Baslat { Baslat() { for (int i = 0; i < 20; i++) { pwm[i] = ypwm[i] = servo[i] = yservo[i] = -1; giris[i] = -1; tetik[i] = -1; } } };
inline Baslat baslat;
}
inline void pinMode(int p, int k, pb::Yer l = pb::Yer()) {
  pb::burada(l);
  if (!pb::gecerli(p) || k < 0 || k > 2) return;
  if (pb::kip[p] != k) { pb::kip[p] = k; pb::kirli = true; }
  pb::harca(4);
}
inline void digitalWrite(int p, int d, pb::Yer l = pb::Yer()) {
  pb::burada(l);
  if (!pb::gecerli(p)) return;
  d = d ? 1 : 0;
  if (pb::kip[p] != OUTPUT) { pinMode(p, d ? INPUT_PULLUP : INPUT, l); return; }
  if (pb::cikis[p] != d) { if (d) pb::basla[p] = pb::us; else if (pb::us - pb::basla[p] >= 10) pb::tetik[p] = pb::us; }
  if (pb::cikis[p] != d || pb::pwm[p] >= 0) { pb::cikis[p] = d; pb::pwm[p] = -1; pb::kirli = true; }
  pb::harca(4);
}
inline int digitalRead(int p, pb::Yer l = pb::Yer()) {
  pb::burada(l);
  if (!pb::gecerli(p)) return LOW;
  if (pb::kip[p] == OUTPUT) { pb::harca(4); return pb::cikis[p]; }
  int g = pb::oku(p);
  if (g < 0) return (int)(pb::sayi() >> 16 & 1);
  if (g >= 614) pb::son[p] = 1; else if (g <= 307) pb::son[p] = 0;
  return pb::son[p];
}
inline int analogRead(int p, pb::Yer l = pb::Yer()) {
  pb::burada(l);
  if (p >= 0 && p < 6) p += 14;
  if (p < 14 || p > 19) return 0;
  pb::harca(108);
  int g = pb::oku(p);
  return g < 0 ? 250 + (int)(pb::sayi() % 300) : g;
}
inline void analogWrite(int p, int d, pb::Yer l = pb::Yer()) {
  pb::burada(l);
  if (!pb::gecerli(p)) return;
  pinMode(p, OUTPUT, l);
  d &= 255;
  bool var = p == 3 || p == 5 || p == 6 || p == 9 || p == 10 || p == 11;
  if (!var || d == 0 || d == 255) { digitalWrite(p, var ? d == 255 : d >= 128, l); return; }
  if (pb::pwm[p] != d) { pb::pwm[p] = d; pb::kirli = true; }
  pb::harca(4);
}
/* Yalnız mesafe sensörünün yankısı ölçülür. Tetik verilmediyse ya da geç kalındıysa gerçek kart gibi 0 döner. */
inline unsigned long pulseIn(int p, int d, unsigned long sure = 1000000UL, pb::Yer l = pb::Yer()) {
  pb::burada(l);
  if (!pb::gecerli(p)) return 0;
  if (pb::kirli) pb::esitle();
  int y = pb::yanki[p], t = y / 100000, w = y % 100000;
  if (d && y > 0 && pb::tetik[t] >= 0) {
    long long gecen = pb::us - pb::tetik[t];
    pb::tetik[t] = -1;
    if (gecen < 450 && (unsigned long)(450 - gecen + w) <= sure) { pb::harca(450 - gecen + w); return (unsigned long)w; }
  }
  pb::harca((long long)sure);
  return 0;
}
inline void analogReference(int) {}
inline unsigned long millis() { pb::harca(2); return (unsigned long)(pb::us / 1000); }
inline unsigned long micros() { pb::harca(4); return (unsigned long)pb::us; }
inline void delayMicroseconds(unsigned int n) { pb::harca(n); }
inline void delay(unsigned long ms, pb::Yer l = pb::Yer()) {
  pb::burada(l);
  pb::bekleme += (long long)ms * 1000;
  // Değişiklik beklemeden önce bildirilir; yoksa LED, bekleme bitince yanmış görünür.
  if (ms >= 25 && pb::kirli) pb::esitle();
  pb::harca((long long)ms * 1000);
}
inline void tone(int p, unsigned int f, pb::Yer l = pb::Yer()) { pb::burada(l); if (pb::gecerli(p) && pb::ses[p] != (int)f) { pinMode(p, OUTPUT, l); pb::ses[p] = (int)f; pb::kirli = true; } pb::harca(8); }
inline void noTone(int p, pb::Yer l = pb::Yer()) { pb::burada(l); if (pb::gecerli(p) && pb::ses[p]) { pb::ses[p] = 0; pb::kirli = true; } pb::harca(8); }
inline void tone(int p, unsigned int f, unsigned long ms, pb::Yer l = pb::Yer()) { tone(p, f, l); delay(ms, l); noTone(p, l); }
template <class T, class U> auto min(T a, U b) -> decltype(a + b) { return a < b ? a : b; }
template <class T, class U> auto max(T a, U b) -> decltype(a + b) { return a > b ? a : b; }
template <class T, class U, class V> auto constrain(T x, U a, V b) -> decltype(x + a + b) { return x < a ? a : x > b ? b : x; }
inline long map(long x, long a, long b, long c, long d) { return b == a ? c : (x - a) * (d - c) / (b - a) + c; }
template <class T> T sq(T x) { return x * x; }
inline void randomSeed(unsigned long n) { pb::tohum = n ? (uint32_t)n * 2654435761u | 1u : 1u; }
inline long random(long n) { return n > 0 ? (long)(pb::sayi() % (unsigned long)n) : 0; }
inline long random(long a, long b) { return b > a ? a + random(b - a) : a; }
inline int bitRead(long x, int n) { return (int)(x >> n & 1); }
inline bool isDigit(int c) { return isdigit(c) != 0; }
inline bool isAlpha(int c) { return isalpha(c) != 0; }
class String {
  std::string s;
public:
  String(const char *m = "") : s(m) {}
  String(char c) : s(1, c) {}
  String(int n) : s(std::to_string(n)) {}
  String(long n) : s(std::to_string(n)) {}
  String(unsigned int n) : s(std::to_string(n)) {}
  String(unsigned long n) : s(std::to_string(n)) {}
  String(double n, int k = 2) { char t[64]; snprintf(t, sizeof t, "%.*f", k, n); s = t; }
  unsigned int length() const { return (unsigned int)s.size(); }
  const char *c_str() const { return s.c_str(); }
  char charAt(unsigned int i) const { return i < s.size() ? s[i] : '\0'; }
  char operator[](unsigned int i) const { return charAt(i); }
  String &operator+=(const String &o) { s += o.s; return *this; }
  friend String operator+(String a, const String &b) { a += b; return a; }
  friend bool operator==(const String &a, const String &b) { return a.s == b.s; }
  friend bool operator!=(const String &a, const String &b) { return a.s != b.s; }
  bool equals(const String &o) const { return s == o.s; }
  bool startsWith(const String &o) const { return s.rfind(o.s, 0) == 0; }
  int indexOf(const String &o) const { auto i = s.find(o.s); return i == std::string::npos ? -1 : (int)i; }
  String substring(unsigned int a, unsigned int b = 1u << 30) const { return a >= s.size() || b <= a ? String() : String(s.substr(a, b - a).c_str()); }
  long toInt() const { return strtol(s.c_str(), nullptr, 10); }
  double toFloat() const { return strtod(s.c_str(), nullptr); }
  void trim() { while (!s.empty() && isspace((unsigned char)s.back())) s.pop_back(); size_t i = 0; while (i < s.size() && isspace((unsigned char)s[i])) i++; s.erase(0, i); }
  void toUpperCase() { for (char &c : s) c = (char)toupper((unsigned char)c); }
  void toLowerCase() { for (char &c : s) c = (char)tolower((unsigned char)c); }
};
class SeriPort {
  size_t yaz(const char *m, size_t n) {
    if (!pb::seri) { static bool dendi = false; if (!dendi) { dendi = true; pb::seriUyari = true; pb::kirli = true; } return 0; }
    fwrite(m, 1, n, stdout);
    pb::harca((long long)n * 10000000 / pb::baud);
    return n;
  }
  size_t yaz(const std::string &m) { return yaz(m.data(), m.size()); }
  size_t tam(long n, int t) {
    if (t == 10) return yaz(std::to_string(n));
    unsigned int u = (unsigned int)n; std::string s;
    do { s.insert(s.begin(), "0123456789ABCDEF"[u % (unsigned)t]); u /= (unsigned)t; } while (u);
    return yaz(s);
  }
public:
  void begin(unsigned long b) { pb::seri = true; pb::baud = b < 300 ? 300 : (int)b; pb::harca(10); }
  void end() { pb::seri = false; }
  void flush() {}
  void setTimeout(long) {}
  explicit operator bool() const { return true; }
  size_t print(const char *m) { return yaz(m, strlen(m)); }
  size_t print(char c) { return yaz(&c, 1); }
  size_t print(const String &m) { return print(m.c_str()); }
  size_t print(bool n) { return tam(n, 10); }
  size_t print(unsigned char n, int t = 10) { return tam(n, t); }
  size_t print(int n, int t = 10) { return tam(n, t); }
  size_t print(long n, int t = 10) { return tam(n, t); }
  size_t print(unsigned int n, int t = 10) { return t == 10 ? yaz(std::to_string(n)) : tam((long)n, t); }
  size_t print(unsigned long n, int t = 10) { return t == 10 ? yaz(std::to_string(n)) : tam((long)n, t); }
  size_t print(double n, int k = 2) { char t[64]; snprintf(t, sizeof t, "%.*f", k, n); return print(t); }
  size_t println() { return yaz("\n", 1); }
  template <class T> size_t println(T m) { return print(m) + println(); }
  template <class T> size_t println(T m, int k) { return print(m, k) + println(); }
  size_t write(int c) { return print((char)c); }
  int available() { pb::harca(4); if (pb::kirli) pb::esitle(); return (int)pb::gelen.size(); }
  int peek() { return pb::gelen.empty() ? -1 : (unsigned char)pb::gelen[0]; }
  int read() { pb::harca(4); if (pb::gelen.empty()) return -1; int c = (unsigned char)pb::gelen[0]; pb::gelen.erase(0, 1); return c; }
  long parseInt() {
    while (!pb::gelen.empty() && !isdigit((unsigned char)pb::gelen[0]) && pb::gelen[0] != '-') pb::gelen.erase(0, 1);
    size_t i = !pb::gelen.empty() && pb::gelen[0] == '-'; while (i < pb::gelen.size() && isdigit((unsigned char)pb::gelen[i])) i++;
    long n = strtol(pb::gelen.substr(0, i).c_str(), nullptr, 10); pb::gelen.erase(0, i); return n;
  }
  String readStringUntil(char b) { auto i = pb::gelen.find(b); std::string m = pb::gelen.substr(0, i); pb::gelen.erase(0, i == std::string::npos ? i : i + 1); return String(m.c_str()); }
  String readString() { std::string m; m.swap(pb::gelen); return String(m.c_str()); }
};
inline SeriPort Serial;
#ifdef PB_SERVO
class Servo {
  int bacak = -1, aci = 90;
public:
  int attach(int p, pb::Yer l = pb::Yer()) { if (pb::gecerli(p)) { bacak = p; pinMode(p, OUTPUT, l); pb::servo[p] = aci; pb::kirli = true; } return p; }
  void detach() { if (bacak >= 0) { pb::servo[bacak] = -1; pb::kirli = true; } bacak = -1; }
  bool attached() const { return bacak >= 0; }
  int read() const { return aci; }
  void write(int a, pb::Yer l = pb::Yer()) {
    pb::burada(l);
    if (a >= 544) a = (int)map(a, 544, 2400, 0, 180);
    aci = a < 0 ? 0 : a > 180 ? 180 : a;
    if (bacak >= 0 && pb::servo[bacak] != aci) { pb::servo[bacak] = aci; pb::kirli = true; }
    pb::harca(8);
  }
  void writeMicroseconds(int n, pb::Yer l = pb::Yer()) { write((int)map(n, 544, 2400, 0, 180), l); }
};
#endif
void setup();
void loop();
#pragma clang diagnostic pop
`;
const SON = String.raw`
#line 1 "son.cpp"
int main() {
  setup();
  pb::esitle();
  for (;;) { pb::tur++; loop(); pb::harca(4); }
}
`;

/** Yorumları ve metinleri boşluğa çevirir; satır sayısı korunur. */
const yalin = (s: string) =>
  s.replace(
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
    (m) => m.replace(/[^\n]/g, " "),
  );
const TUR =
  "(?:(?:const|static|unsigned|long|short|int|float|double|bool|boolean|byte|char|word|void|String|u?int(?:8|16|32)_t)[ \\t*&]+)+";
/** Arduino IDE gibi, aşağıda tanımlanan fonksiyonların bildirimini başa ekler. */
export function bildirimler(taslak: string): string[] {
  const s = yalin(taslak);
  const l: string[] = [];
  let derinlik = 0;
  let dis = "";
  for (const c of s) {
    if (c === "{" && derinlik++ === 0) dis += "{";
    else if (c === "}" && --derinlik === 0) dis += "}";
    else if (derinlik === 0) dis += c;
  }
  const kalip = new RegExp(
    `(?:^|[;}\\n])[ \\t]*(${TUR})(\\w+)[ \\t]*\\(([^(){};=]*)\\)\\s*\\{`,
    "g",
  );
  for (const m of dis.matchAll(kalip)) {
    const par = (m[3] ?? "").replace(/\s+/g, " ").trim();
    const temiz =
      !par ||
      par === "void" ||
      par
        .split(",")
        .every((x) => new RegExp(`^${TUR}\\w+(?:\\[\\])?$`).test(x.trim()));
    if (temiz && m[2] !== "setup" && m[2] !== "loop")
      l.push(`${m[1]?.replace(/\s+/g, " ").trim()} ${m[2]}(${par});`);
  }
  return l;
}

/** Derlenecek tam program. Öğrencinin satır numaraları değişmez. */
export function arduinoProgrami(taslak: string): string {
  const servo = /^[ \t]*#[ \t]*include[ \t]*<Servo\.h>/m.test(taslak);
  const kod = taslak.replace(
    /^[ \t]*#[ \t]*include[ \t]*[<"](?:Arduino|Servo)\.h[>"][ \t]*/gm,
    "",
  );
  return `${servo ? "#define PB_SERVO\n" : ""}${BASLIK}${bildirimler(taslak).join("\n")}\n#line 1 "main.cpp"\n${kod}${SON}`;
}

export interface ArduinoIletisi {
  ms: number;
  bacaklar: Bacaklar;
  seriYok: boolean;
  /** Son kart çağrısının yazıldığı satır; henüz yoksa 0. */
  satir: number;
  /** Kaçıncı loop turu; 0 ise setup çalışıyor. */
  tur: number;
  /** delay içinde geçen toplam süre, milisaniye. */
  bekleme: number;
}
/** Program çıktısını seri metin ile bacak iletilerine ayırır; parça parça gelen metni bekletir. */
export class IletiCozucu {
  private kalan = "";
  private b: Bacaklar = {};
  private satir = 0;
  private tur = 0;
  private bekleme = 0;
  ver(
    metin: string,
    seri: (s: string) => void,
    ileti: (i: ArduinoIletisi) => void,
  ) {
    this.kalan += metin;
    for (;;) {
      const i = this.kalan.indexOf("\u0001");
      if (i < 0) {
        if (this.kalan) seri(this.kalan);
        this.kalan = "";
        return;
      }
      if (i) seri(this.kalan.slice(0, i));
      const j = this.kalan.indexOf("\n", i);
      if (j < 0) {
        this.kalan = this.kalan.slice(i);
        return;
      }
      const satir = this.kalan.slice(i + 1, j);
      this.kalan = this.kalan.slice(j + 1);
      ileti(this.coz(satir));
    }
  }
  private coz(satir: string): ArduinoIletisi {
    const [ms, ...l] = satir.split(" ");
    const yeni = { ...this.b };
    let seriYok = false;
    for (const x of l) {
      if (x === "!") seriYok = true;
      const n = Number(x.slice(1));
      if (x[0] === "#") this.satir = n;
      else if (x[0] === "%") this.tur = n;
      else if (x[0] === "&") this.bekleme = n;
      const m = /^(\d+)([OIP=~@^])(-?\d*)$/.exec(x);
      if (!m) continue;
      const no = Number(m[1]);
      const d = Number(m[3]);
      const e = yeni[no] ?? { kip: "giris" as const, oran: 0 };
      yeni[no] =
        m[2] === "O"
          ? { ...e, kip: "cikis" }
          : m[2] === "I"
            ? { ...e, kip: "giris" }
            : m[2] === "P"
              ? { ...e, kip: "cekmeli" }
              : m[2] === "="
                ? { ...e, oran: d }
                : m[2] === "~"
                  ? { ...e, oran: d / 255 }
                  : m[2] === "@"
                    ? { ...e, aci: d < 0 ? undefined : d }
                    : { ...e, ses: d || undefined };
    }
    this.b = yeni;
    return {
      ms: Number(ms),
      bacaklar: yeni,
      seriYok,
      satir: this.satir,
      tur: this.tur,
      bekleme: Math.min(this.bekleme, Number(ms)),
    };
  }
}

/** Devrenin gerilimlerinden programa gidecek yanıt; yalnız değişen girişler yazılır. */
export function yanit(
  kart: string,
  bacaklar: Bacaklar,
  uclar: Record<string, number>,
  bosta: Set<string>,
  onceki: Record<number, string>,
  seri = "",
  yanki: Record<number, number> = {},
): string {
  const l: string[] = [];
  for (let i = 0; i < 20; i++) {
    if (bacaklar[i]?.kip === "cikis") continue;
    const uc = `${kart}.${i > 13 ? `A${i - 14}` : i}`;
    const v = bosta.has(uc)
      ? "n"
      : String(
          Math.max(
            0,
            Math.min(1023, Math.round(((uclar[uc] ?? 0) / 5) * 1023)),
          ),
        );
    if ((onceki[i] ?? "n") !== v) l.push(`${i}:${v}`);
    onceki[i] = v;
  }
  for (let i = 40; i < 60; i++) {
    const v = String(yanki[i - 40] ?? "n");
    if ((onceki[i] ?? "n") !== v) l.push(`${i}:${v}`);
    onceki[i] = v;
  }
  return `${l.join(" ")}${seri ? `|${seri.replaceAll("\n", "\u0001")}` : ""}\n`;
}
