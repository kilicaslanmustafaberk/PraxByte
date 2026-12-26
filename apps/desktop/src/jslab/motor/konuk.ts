/**
 * Yalıtılmış JavaScript motorunun içinde, öğrenci kodundan önce çalışan hazırlık kodu (0.9.5).
 *
 * QuickJS yalnız dilin kendisini getirir; `console`, `setTimeout`, `document`, `fetch` ve `localStorage`
 * tarayıcının işidir. Burada bunların derslerde kullanılan bölümü yeniden yazılmıştır. Hepsi motorun kendi
 * belleğinde yaşar: gerçek sayfaya, dosyaya, profile ve ağa ulaşan bir yol yoktur. Dışarıyla tek bağlantı
 * `__yaz` (metin satırı) ve `__oku` (hazır girdi) işlevleridir.
 */
export const KONUK = String.raw`
(() => {
"use strict";
const G = globalThis;
const yaz = G.__yaz, oku = G.__oku, izYaz = G.__iz;
delete G.__yaz; delete G.__oku; delete G.__iz;
const tanimla = (ad, deger) => Object.defineProperty(G, ad, { value: deger, writable: true, configurable: true, enumerable: false });

/* ---------- Konsol: değerler Node.js ve tarayıcı konsoluna benzer biçimde yazılır ---------- */
const adMi = (k) => /^[A-Za-z_$][\w$]*$/.test(k);
const tirnak = (s) => {
  const q = !s.includes("'") ? "'" : !s.includes('"') ? '"' : "'";
  return q + s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replaceAll(q === "'" ? "'" : "\u0000", "\\'") + q;
};
const sinifAdi = (o) => { const p = Object.getPrototypeOf(o); if (p === null) return null; const c = p.constructor; return typeof c === "function" && c.name ? c.name : "Object"; };
const hataMetni = (e) => {
  const ad = e.name === undefined ? "Error" : String(e.name);
  const ileti = e.message === undefined ? "" : String(e.message);
  return ileti ? ad + ": " + ileti : ad;
};
function bicim(v, derin = 0, gorulen = [], ust = true) {
  switch (typeof v) {
    case "string": return ust ? v : tirnak(v);
    case "number": return Object.is(v, -0) ? "-0" : String(v);
    case "bigint": return v + "n";
    case "undefined": return "undefined";
    case "boolean": return String(v);
    case "symbol": return v.toString();
  }
  if (v === null) return "null";
  if (typeof v === "function") {
    const metin = Function.prototype.toString.call(v);
    if (/^class\b/.test(metin)) { const u = Object.getPrototypeOf(v); return "[class " + (v.name || "(anonymous)") + (u && u.name ? " extends " + u.name : "") + "]"; }
    const tur = /^async\b/.test(metin) ? "AsyncFunction" : /^(?:async\s*)?function\s*\*/.test(metin) ? "GeneratorFunction" : "Function";
    return "[" + tur + (v.name ? ": " + v.name : " (anonymous)") + "]";
  }
  if (gorulen.includes(v)) return "[Circular *1]";
  if (v instanceof Dugum) return dugumMetni(v);
  if (v instanceof Error) return derin ? "[" + hataMetni(v) + "]" : hataMetni(v);
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? "Invalid Date" : v.toISOString();
  if (v instanceof RegExp) return String(v);
  const ad = sinifAdi(v);
  if (derin > 2) return Array.isArray(v) ? "[Array]" : "[" + (ad ?? "Object") + "]";
  const g = [...gorulen, v];
  const ic = (x) => bicim(x, derin + 1, g, false);
  const ozellikler = (atla) => Reflect.ownKeys(v).filter((k) => !atla(k) && Object.getOwnPropertyDescriptor(v, k).enumerable).map((k) => {
    const d = Object.getOwnPropertyDescriptor(v, k);
    const yazi = d.get || d.set ? (d.get && d.set ? "[Getter/Setter]" : d.get ? "[Getter]" : "[Setter]") : ic(d.value);
    return (typeof k === "symbol" ? "[" + k.toString() + "]" : adMi(k) ? k : tirnak(k)) + ": " + yazi;
  });
  let bas = "", ac = "{", kapa = "}", oge = [];
  if (Array.isArray(v)) {
    ac = "["; kapa = "]";
    if (ad !== "Array" && ad) bas = ad + "(" + v.length + ") ";
    let bos = 0;
    const bosYaz = () => { if (bos) oge.push("<" + bos + " empty item" + (bos > 1 ? "s" : "") + ">"); bos = 0; };
    for (let i = 0; i < Math.min(v.length, 100); i++) { if (i in v) { bosYaz(); oge.push(ic(v[i])); } else bos++; }
    bosYaz();
    if (v.length > 100) oge.push("... " + (v.length - 100) + " more item" + (v.length > 101 ? "s" : ""));
    oge.push(...ozellikler((k) => typeof k === "string" && /^\d+$/.test(k)));
  } else if (v instanceof Map) { bas = ad + "(" + v.size + ") "; oge = [...v].map(([a, b]) => ic(a) + " => " + ic(b)).concat(ozellikler(() => false)); }
  else if (v instanceof Set) { bas = ad + "(" + v.size + ") "; oge = [...v].map(ic).concat(ozellikler(() => false)); }
  else if (v instanceof Promise) { bas = "Promise "; oge = ["<durumu .then ile izlenir>"]; }
  else {
    const etiket = v[Symbol.toStringTag];
    if (ad === null) bas = "[Object: null prototype] ";
    else if (ad !== "Object") bas = ad + " ";
    if (typeof etiket === "string" && etiket && etiket !== ad) bas = (ad ?? "Object") + " [" + etiket + "] ";
    oge = ozellikler(() => false);
  }
  if (!oge.length) return bas + ac + kapa;
  const uzun = oge.reduce((t, x) => t + x.length + 1, 0) + oge.length + ac.length + bas.length;
  const girinti = "  ".repeat(derin + 1);
  if (oge.length > 6 && Array.isArray(v)) oge = kumele(oge, v, derin);
  else if (uzun + derin * 2 < 76 + 0 && !oge.some((x) => x.includes("\n"))) return bas + ac + " " + oge.join(", ") + " " + kapa;
  return bas + ac + "\n" + girinti + oge.join(",\n" + girinti) + "\n" + "  ".repeat(derin) + kapa;
}
/* Altıdan uzun diziler sütunlara bölünür (Node.js ile aynı kural). */
function kumele(oge, v, derin) {
  const son = oge.length;
  const uz = oge.map((x) => x.length + 2);
  const enUzun = Math.max(...uz), toplam = uz.reduce((a, b) => a + b, 0);
  if (enUzun * 3 + derin * 2 + 2 >= 80 || !(toplam / enUzun > 5 || enUzun <= 8)) return oge;
  const yan = Math.sqrt(enUzun - toplam / son), pay = Math.max(enUzun - 3 - yan + 0, 1);
  const sutun = Math.min(Math.round(Math.sqrt(2.5 * pay * son) / pay), Math.floor((80 - derin * 2 - 2) / enUzun), 4 * 4, 15);
  if (sutun <= 1) return oge;
  const gen = [];
  for (let i = 0; i < sutun; i++) { let m = 0; for (let j = i; j < son; j += sutun) m = Math.max(m, uz[j]); gen.push(m); }
  const sagda = v.every((x) => typeof x === "number" || typeof x === "bigint");
  const out = [];
  for (let i = 0; i < son; i += sutun) {
    const bit = Math.min(i + sutun, son); let s = "";
    for (let j = i; j < bit - 1; j++) { const p = oge[j] + ", "; s += sagda ? p.padStart(gen[j - i]) : p.padEnd(gen[j - i]); }
    s += sagda ? oge[bit - 1].padStart(gen[bit - 1 - i] - 2) : oge[bit - 1];
    out.push(s);
  }
  return out;
}
function birlestir(a) {
  if (typeof a[0] === "string" && a.length > 1 && /%[sdifoOj%]/.test(a[0])) {
    let i = 1;
    const ilk = a[0].replace(/%[sdifoOj%]/g, (m) => {
      if (m === "%%") return "%";
      if (i >= a.length) return m;
      const x = a[i++];
      if (m === "%s") return typeof x === "string" ? x : bicim(x, 1, [], false);
      if (m === "%d") return String(Number(x));
      if (m === "%i") return String(Number.parseInt(x, 10));
      if (m === "%f") return String(Number.parseFloat(x));
      if (m === "%j") return JSON.stringify(x);
      return bicim(x, 0, [], false);
    });
    return [ilk, ...a.slice(i).map((x) => bicim(x))].join(" ");
  }
  return a.map((x) => bicim(x)).join(" ");
}
let girinti = "";
const sayaclar = new Map(), saatler = new Map();
const satir = (tur) => (...a) => yaz(tur, birlestir(a).split("\n").map((s) => girinti + s).join("\n"));
const log = satir("log"), hataYaz = satir("hata"), uyariYaz = satir("uyari");
function tablo(v) {
  if (typeof v !== "object" || v === null) return log(v);
  const satirlar = Object.entries(v);
  const sut = [];
  let deger = false;
  for (const [, s] of satirlar) { if (typeof s === "object" && s !== null) { for (const k of Object.keys(s)) if (!sut.includes(k)) sut.push(k); } else deger = true; }
  const bas = ["(index)", ...sut, ...(deger ? ["Values"] : [])];
  const g = satirlar.map(([k, s]) => { const nesne = typeof s === "object" && s !== null; return [k, ...sut.map((c) => (nesne && c in s ? bicim(s[c], 1, [], false) : "")), ...(deger ? [nesne ? "" : bicim(s, 1, [], false)] : [])]; });
  const gen = bas.map((b, i) => Math.max(b.length, ...g.map((r) => r[i].length)) + 2);
  const cizgi = (a, b, c) => a + gen.map((n) => "─".repeat(n)).join(b) + c;
  const sat = (r) => "│" + r.map((x, i) => (" " + x).padEnd(gen[i])).join("│") + "│";
  log([cizgi("┌", "┬", "┐"), sat(bas), cizgi("├", "┼", "┤"), ...g.map(sat), cizgi("└", "┴", "┘")].join("\n"));
}
tanimla("console", {
  log, info: log, debug: log, error: hataYaz, warn: uyariYaz, table: tablo,
  dir: (v) => log(bicim(v, 0, [], false)),
  assert: (k, ...a) => { if (!k) hataYaz(["Assertion failed"].concat(a.length ? [": " + birlestir(a)] : []).join("")); },
  count: (ad = "default") => { sayaclar.set(ad, (sayaclar.get(ad) ?? 0) + 1); log(ad + ": " + sayaclar.get(ad)); },
  countReset: (ad = "default") => { sayaclar.set(ad, 0); },
  group: (...a) => { if (a.length) log(...a); girinti += "  "; },
  groupEnd: () => { girinti = girinti.slice(2); },
  time: (ad = "default") => { saatler.set(ad, simdi()); },
  timeEnd: (ad = "default") => { if (saatler.has(ad)) log(ad + ": " + (simdi() - saatler.get(ad)).toFixed(3) + "ms"); saatler.delete(ad); },
  trace: (...a) => log("Trace: " + birlestir(a)), clear: () => {},
});

/* ---------- Türkçe sıralama ve yazım: motorda Intl yoktur; derslerde kullanılan bölüm burada ---------- */
const ALFABE = "aâbcçdefgğhıiîjklmnoöpqrsştuûüvwxyz";
const trMi = (d) => typeof d === "string" ? /^tr\b/i.test(d) : Array.isArray(d) && trMi(d[0]);
const eskiKucuk = String.prototype.toLowerCase, eskiBuyuk = String.prototype.toUpperCase;
const yontem = (o, ad, f) => Object.defineProperty(o, ad, { value: f, writable: true, configurable: true });
yontem(String.prototype, "toLocaleLowerCase", function toLocaleLowerCase(d) { const s = String(this); return eskiKucuk.call(trMi(d) ? s.replace(/I/g, "ı").replace(/İ/g, "i") : s); });
yontem(String.prototype, "toLocaleUpperCase", function toLocaleUpperCase(d) { const s = String(this); return eskiBuyuk.call(trMi(d) ? s.replace(/i/g, "İ").replace(/ı/g, "I") : s); });
const trKucuk = (c) => (c === "I" ? "ı" : c === "İ" ? "i" : eskiKucuk.call(c));
const sira = (c) => { const i = ALFABE.indexOf(trKucuk(c)); return i >= 0 ? 1000 + i : /\d/.test(c) ? 500 + Number(c) : c.codePointAt(0) < 128 ? c.codePointAt(0) : 2000 + c.codePointAt(0); };
const kiyas = (a, b, sayisal, harfsiz) => {
  if (sayisal) {
    const pa = a.match(/\d+|\D+/g) ?? [], pb = b.match(/\d+|\D+/g) ?? [];
    for (let i = 0; i < Math.min(pa.length, pb.length); i++) {
      const s = /^\d/.test(pa[i]) && /^\d/.test(pb[i]);
      const f = s ? Math.sign(Number(pa[i]) - Number(pb[i])) : kiyas(pa[i], pb[i], false, harfsiz);
      if (f) return f;
    }
    return Math.sign(pa.length - pb.length);
  }
  const x = [...a], y = [...b];
  for (let i = 0; i < Math.min(x.length, y.length); i++) { const f = sira(x[i]) - sira(y[i]); if (f) return f < 0 ? -1 : 1; }
  if (x.length !== y.length) return x.length < y.length ? -1 : 1;
  if (!harfsiz) for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] === trKucuk(x[i]) ? -1 : 1;
  return 0;
};
yontem(String.prototype, "localeCompare", function localeCompare(b, d, s = {}) { return kiyas(String(this), String(b), !!s.numeric, s.sensitivity === "base" || s.sensitivity === "accent"); });
const grupla = (n, s = {}, d) => {
  const para = s.style === "currency", yuzde = s.style === "percent";
  const enAz = s.minimumFractionDigits ?? (para ? 2 : 0), enCok = Math.max(s.maximumFractionDigits ?? (para ? 2 : yuzde ? 0 : 3), enAz);
  if (!Number.isFinite(n)) return String(n);
  const [bin, ond] = trMi(d) || d === undefined ? [".", ","] : [",", "."];
  let [t, k = ""] = Math.abs(yuzde ? n * 100 : n).toFixed(enCok).split(".");
  while (k.length > enAz && k.endsWith("0")) k = k.slice(0, -1);
  if (s.useGrouping !== false) t = t.replace(/\B(?=(\d{3})+$)/g, bin);
  const eksi = n < 0 && /[1-9]/.test(t + k) ? "-" : "";
  const govde = t + (k ? ond + k : "");
  if (yuzde) return eksi + "%" + govde;
  if (para) { const im = { TRY: "₺", USD: "$", EUR: "€" }[s.currency] ?? s.currency + " "; return eksi + im + govde; }
  return eksi + govde;
};
yontem(Number.prototype, "toLocaleString", function toLocaleString(d, s) { return grupla(Number(this), s, d); });
const iki = (n) => String(n).padStart(2, "0");
const gunYaz = (t) => iki(t.getDate()) + "." + iki(t.getMonth() + 1) + "." + t.getFullYear();
const saatYaz = (t) => iki(t.getHours()) + ":" + iki(t.getMinutes()) + ":" + iki(t.getSeconds());
yontem(Date.prototype, "toLocaleDateString", function toLocaleDateString() { return gunYaz(this); });
yontem(Date.prototype, "toLocaleTimeString", function toLocaleTimeString() { return saatYaz(this); });
yontem(Date.prototype, "toLocaleString", function toLocaleString() { return gunYaz(this) + " " + saatYaz(this); });

/* ---------- Zamanlayıcılar: sıra motorda tutulur, beklemeyi dışarısı yapar ---------- */
const GercekTarih = Date, gercekSimdi = Date.now;
let gecen = 0, kayma = 0;
const simdi = () => gecen;
/* Bekleme atlanınca Date de ileri alınır; yoksa bitiş saatine bakan sayaçlar denetimde hiç bitmez. */
const yetis = (t) => { kayma += Math.max(0, t.an + t.sure - GercekTarih.now()); };
G.Date = new Proxy(GercekTarih, {
  construct: (T, a, yeni) => Reflect.construct(T, a.length ? a : [T.now()], yeni),
  apply: (T) => new T(T.now()).toString(),
});
GercekTarih.now = function now() { return gercekSimdi() + Math.round(kayma); };
GercekTarih.prototype.constructor = G.Date;
let sayac = 0;
const bekleyen = new Map();
const kur = (tekrar) => (f, ms = 0, ...a) => {
  if (typeof f !== "function") throw new TypeError("Zamanlayıcıya bir fonksiyon verilmeli.");
  const sure = Math.max(tekrar ? 1 : 0, Number(ms) || 0);
  bekleyen.set(++sayac, { no: sayac, f, a, sure, an: GercekTarih.now(), vakit: gecen + Math.max(1, sure), tekrar });
  return sayac;
};
tanimla("setTimeout", kur(false));
tanimla("setInterval", kur(true));
const sil = (no) => { bekleyen.delete(Number(no)); };
tanimla("clearTimeout", sil);
tanimla("clearInterval", sil);
tanimla("requestAnimationFrame", (f) => kur(false)(() => f(gecen), 16));
tanimla("cancelAnimationFrame", sil);
if (!G.queueMicrotask) tanimla("queueMicrotask", (f) => { Promise.resolve().then(f); });
tanimla("performance", { now: () => gecen });
const siradaki = () => { let e = null; for (const t of bekleyen.values()) if (!e || t.vakit < e.vakit || (t.vakit === e.vakit && t.no < e.no)) e = t; return e; };
if (!G.structuredClone) tanimla("structuredClone", (v) => {
  const m = new Map();
  const k = (x) => {
    if (typeof x === "function") throw new Error("DataCloneError: fonksiyon kopyalanamaz.");
    if (typeof x !== "object" || x === null) return x;
    if (m.has(x)) return m.get(x);
    if (x instanceof Date) return new Date(x);
    if (x instanceof Map) { const y = new Map(); m.set(x, y); for (const [a, b] of x) y.set(k(a), k(b)); return y; }
    if (x instanceof Set) { const y = new Set(); m.set(x, y); for (const a of x) y.add(k(a)); return y; }
    const y = Array.isArray(x) ? [] : {}; m.set(x, y);
    for (const a of Object.keys(x)) y[a] = k(x[a]);
    return y;
  };
  return k(v);
});

/* ---------- Sayfa modeli ---------- */
let degisti = 0, dugumNo = 0;
const DUGUMLER = new Map();
const BOS = new Set(["br", "hr", "img", "input", "meta", "link"]);
class Olay {
  #dur = false; #hemen = false;
  constructor(tur, s = {}) { this.type = String(tur); this.bubbles = !!s.bubbles; this.cancelable = s.cancelable ?? false; this.detail = s.detail ?? null; this.defaultPrevented = false; this.target = null; this.currentTarget = null; for (const k of ["key", "code", "ctrlKey", "shiftKey", "altKey", "metaKey"]) if (k in s) this[k] = s[k]; }
  preventDefault() { if (this.cancelable) this.defaultPrevented = true; }
  stopPropagation() { this.#dur = true; }
  stopImmediatePropagation() { this.#dur = this.#hemen = true; }
  get __dur() { return this.#dur; } get __hemen() { return this.#hemen; }
}
class Hedef {
  #d = new Map();
  addEventListener(tur, f, s) { if (typeof f !== "function") return; const l = this.#d.get(tur) ?? []; if (!l.some((x) => x.f === f)) l.push({ f, bir: typeof s === "object" && !!s?.once }); this.#d.set(tur, l); }
  removeEventListener(tur, f) { this.#d.set(tur, (this.#d.get(tur) ?? []).filter((x) => x.f !== f)); }
  __calistir(o) {
    o.currentTarget = this;
    const ozel = this["on" + o.type];
    if (typeof ozel === "function") guvenli(() => { if (ozel.call(this, o) === false) o.preventDefault(); });
    for (const x of [...(this.#d.get(o.type) ?? [])]) { if (o.__hemen) break; if (x.bir) this.removeEventListener(o.type, x.f); guvenli(() => x.f.call(this, o)); }
  }
  dispatchEvent(o) {
    o.target ??= this;
    for (let n = this; n; n = n.parentNode ?? (n === belge ? G : null)) { n.__calistir ? n.__calistir(o) : pencere.__calistir(o); if (o.__dur || !o.bubbles) break; }
    return !o.defaultPrevented;
  }
}
const bildir = (e) => hataYaz("Uncaught " + (e instanceof Error ? hataMetni(e) + yerMetni(e) : bicim(e, 0, [], false)));
const yerMetni = (e) => { const m = /(?:^|\n)[^\n]*?(ogrenci[^:\s)]*):(\d+)/.exec(String(e.stack ?? "")); return m ? " (satır " + m[2] + ")" : ""; };
const guvenli = (f) => { try { return f(); } catch (e) { bildir(e); } };
class Dugum extends Hedef {
  constructor() { super(); this.__no = ++dugumNo; this.parentNode = null; Object.defineProperty(this, "childNodes", { value: [], enumerable: false }); for (const k of ["__no", "parentNode"]) Object.defineProperty(this, k, { enumerable: false }); DUGUMLER.set(this.__no, this); }
  get parentElement() { return this.parentNode instanceof Eleman ? this.parentNode : null; }
  get firstChild() { return this.childNodes[0] ?? null; }
  get lastChild() { return this.childNodes.at(-1) ?? null; }
  get nextSibling() { const l = this.parentNode?.childNodes; return l?.[l.indexOf(this) + 1] ?? null; }
  remove() { const p = this.parentNode; if (!p) return; p.childNodes.splice(p.childNodes.indexOf(this), 1); this.parentNode = null; degisti++; }
}
class Yazi extends Dugum {
  #t; constructor(t) { super(); this.#t = String(t); }
  get textContent() { return this.#t; } set textContent(v) { this.#t = String(v); degisti++; }
  get data() { return this.#t; } set data(v) { this.textContent = v; }
  get nodeType() { return 3; } get nodeName() { return "#text"; }
  cloneNode() { return new Yazi(this.#t); }
}
const kebap = (s) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
/* CSS yazımıyla (background-color, --renk) çalışan style işlevleri. */
const stilAdi = (k) => String(k).startsWith("--") ? String(k) : String(k).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const STIL_ISLEVI = {
  setProperty: (t) => (k, v) => { if (v === "" || v == null) delete t[stilAdi(k)]; else t[stilAdi(k)] = String(v); degisti++; },
  getPropertyValue: (t) => (k) => t[stilAdi(k)] ?? "",
  removeProperty: (t) => (k) => { const e = t[stilAdi(k)] ?? ""; delete t[stilAdi(k)]; degisti++; return e; },
};
class Eleman extends Dugum {
  #ad; #oz = new Map(); #deger; #isaret; #stil = {};
  constructor(ad) {
    super(); this.#ad = String(ad).toLowerCase();
    if (!/^[a-z][a-z0-9-]*$/.test(this.#ad)) throw new Error("InvalidCharacterError: '" + ad + "' geçerli bir etiket adı değil.");
    const o = this;
    this.#stil = new Proxy({}, { set: (t, k, v) => { t[k] = String(v); degisti++; return true; }, get: (t, k) => t[k] ?? STIL_ISLEVI[k]?.(t) ?? (typeof k === "string" ? "" : undefined), deleteProperty: (t, k) => { delete t[k]; degisti++; return true; } });
    Object.defineProperty(this, "dataset", { enumerable: false, value: new Proxy({}, {
      get: (_, k) => (typeof k === "string" ? o.getAttribute("data-" + kebap(k)) ?? undefined : undefined),
      set: (_, k, v) => { o.setAttribute("data-" + kebap(k), v); return true; },
      has: (_, k) => o.hasAttribute("data-" + kebap(String(k))),
      deleteProperty: (_, k) => { o.removeAttribute("data-" + kebap(k)); return true; },
      ownKeys: () => [...o.__oz.keys()].filter((k) => k.startsWith("data-")).map((k) => k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())),
      getOwnPropertyDescriptor: (_, k) => ({ value: o.getAttribute("data-" + kebap(String(k))), enumerable: true, configurable: true }),
    }) });
    Object.defineProperty(this, "classList", { enumerable: false, value: {
      add: (...a) => { o.className = [...new Set([...o.__sinif, ...a])].join(" "); },
      remove: (...a) => { o.className = o.__sinif.filter((x) => !a.includes(x)).join(" "); },
      toggle: (x, z) => { const var_ = o.__sinif.includes(x); const ek = z ?? !var_; ek ? o.classList.add(x) : o.classList.remove(x); return ek; },
      contains: (x) => o.__sinif.includes(x),
      replace: (a, b) => { if (!o.__sinif.includes(a)) return false; o.classList.remove(a); o.classList.add(b); return true; },
      get length() { return o.__sinif.length; }, [Symbol.iterator]: () => o.__sinif[Symbol.iterator](),
    } });
  }
  get __oz() { return this.#oz; }
  get __sinif() { return this.className.split(/\s+/).filter(Boolean); }
  get nodeType() { return 1; } get nodeName() { return this.tagName; }
  get tagName() { return this.#ad.toUpperCase(); } get localName() { return this.#ad; }
  get style() { return this.#stil; }
  get children() { return this.childNodes.filter((n) => n instanceof Eleman); }
  get childElementCount() { return this.children.length; }
  get firstElementChild() { return this.children[0] ?? null; } get lastElementChild() { return this.children.at(-1) ?? null; }
  get nextElementSibling() { const l = this.parentNode?.children ?? []; return l[l.indexOf(this) + 1] ?? null; }
  get previousElementSibling() { const l = this.parentNode?.children ?? []; return l[l.indexOf(this) - 1] ?? null; }
  getAttribute(k) { return this.#oz.get(String(k).toLowerCase()) ?? null; }
  hasAttribute(k) { return this.#oz.has(String(k).toLowerCase()); }
  setAttribute(k, v) { this.#oz.set(String(k).toLowerCase(), String(v)); degisti++; }
  removeAttribute(k) { this.#oz.delete(String(k).toLowerCase()); degisti++; }
  toggleAttribute(k, z) { const ek = z ?? !this.hasAttribute(k); ek ? this.setAttribute(k, "") : this.removeAttribute(k); return ek; }
  get textContent() { return this.childNodes.map((n) => n.textContent).join(""); }
  set textContent(v) { this.__bosalt(); if (v !== null && String(v) !== "") this.append(String(v)); degisti++; }
  get innerText() { return this.textContent; } set innerText(v) { this.textContent = v; }
  get innerHTML() { return this.childNodes.map(htmlYaz).join(""); }
  set innerHTML(v) { this.__bosalt(); for (const n of htmlOku(String(v))) this.appendChild(n); degisti++; }
  get outerHTML() { return htmlYaz(this); }
  insertAdjacentHTML(yer, h) { const l = htmlOku(String(h)); if (yer === "beforeend") this.append(...l); else if (yer === "afterbegin") this.prepend(...l); else if (yer === "beforebegin") this.before(...l); else if (yer === "afterend") this.after(...l); }
  __bosalt() { if (this.childNodes.length) degisti++; for (const n of this.childNodes) n.parentNode = null; this.childNodes.length = 0; }
  __ekle(yer, l) {
    for (let n of l) {
      if (n instanceof Parca) { const c = [...n.childNodes]; this.__ekle(yer, c); yer += c.length; continue; }
      if (!(n instanceof Dugum)) n = new Yazi(n);
      for (let u = this; u; u = u.parentNode) if (u === n) throw new Error("HierarchyRequestError: Bir öğe kendi içine eklenemez.");
      if (n.parentNode === this && this.childNodes.indexOf(n) < yer) yer--;
      n.remove();
      // Bu motorda splice bütün listeyi dolaşır; sona ekleme bu yüzden ayrı yapılır.
      if (yer === this.childNodes.length) this.childNodes.push(n); else this.childNodes.splice(yer, 0, n);
      yer++; n.parentNode = this;
    }
    degisti++;
  }
  append(...l) { this.__ekle(this.childNodes.length, l); }
  prepend(...l) { this.__ekle(0, l); }
  before(...l) { const p = this.parentNode; p?.__ekle(p.childNodes.indexOf(this), l); }
  after(...l) { const p = this.parentNode; p?.__ekle(p.childNodes.indexOf(this) + 1, l); }
  replaceWith(...l) { this.before(...l); this.remove(); }
  replaceChildren(...l) { this.__bosalt(); this.append(...l); }
  appendChild(n) { if (!(n instanceof Dugum)) throw new TypeError("Failed to execute 'appendChild' on 'Node': parameter 1 is not of type 'Node'."); this.append(n); return n; }
  insertBefore(n, r) { this.__ekle(r ? this.childNodes.indexOf(r) : this.childNodes.length, [n]); return n; }
  removeChild(n) { if (n?.parentNode !== this) throw new Error("NotFoundError: Silinecek öğe bu öğenin çocuğu değil."); n.remove(); return n; }
  contains(n) { for (let u = n; u; u = u.parentNode) if (u === this) return true; return false; }
  cloneNode(derin) { const k = new Eleman(this.#ad); for (const [a, b] of this.#oz) k.setAttribute(a, b); if (derin) k.append(...this.childNodes.map((n) => n.cloneNode(true))); return k; }
  matches(s) { return secici(s).some((z) => uyar(this, z)); }
  closest(s) { const z = secici(s); for (let u = this; u instanceof Eleman; u = u.parentNode) if (z.some((x) => uyar(u, x))) return u; return null; }
  querySelectorAll(s) { const z = secici(s), out = []; const gez = (n) => { for (const c of n.children) { if (z.some((x) => uyar(c, x))) out.push(c); gez(c); } }; gez(this); return out; }
  /* İlk uyan öğede durur; döngü içinde aranan öğe için bütün sayfa gezilmez. */
  __ilk(f) { for (const c of this.childNodes) { if (!(c instanceof Eleman)) continue; if (f(c)) return c; const x = c.__ilk(f); if (x) return x; } return null; }
  querySelector(s) { const z = secici(s); return this.__ilk((c) => z.some((x) => uyar(c, x))); }
  getElementsByClassName(s) { return this.querySelectorAll("." + s); }
  getElementsByTagName(s) { return this.querySelectorAll(s); }
  get value() {
    if (this.#ad === "select") { const o = this.querySelectorAll("option"); return (o.find((x) => x.__secili) ?? o.find((x) => x.hasAttribute("selected")) ?? o[0])?.value ?? ""; }
    if (this.#ad === "option") return this.getAttribute("value") ?? this.textContent;
    if (this.#ad === "textarea") return this.#deger ?? this.textContent;
    if (this.#ad === "input" && /^(checkbox|radio)$/.test(this.type)) return this.getAttribute("value") ?? "on";
    return ["input"].includes(this.#ad) ? this.#deger ?? this.getAttribute("value") ?? "" : this.getAttribute("value") ?? undefined;
  }
  set value(v) {
    if (this.#ad === "select") for (const o of this.querySelectorAll("option")) o.__secili = o.value === String(v);
    else if (["input", "textarea"].includes(this.#ad)) this.#deger = v === null ? "" : String(v);
    else this.setAttribute("value", v);
    degisti++;
  }
  get valueAsNumber() { return this.value === "" ? Number.NaN : Number(this.value); }
  get checked() { return this.#isaret ?? this.hasAttribute("checked"); }
  set checked(v) {
    if (v && this.type === "radio" && this.name) for (const r of belge.querySelectorAll("input")) if (r.type === "radio" && r.name === this.name && r !== this) r.checked = false;
    this.#isaret = !!v; degisti++;
  }
  get type() { return this.#ad === "input" ? (this.getAttribute("type") ?? "text").toLowerCase() : this.#ad === "button" ? (this.getAttribute("type") ?? "submit") : this.getAttribute("type") ?? undefined; }
  set type(v) { this.setAttribute("type", v); }
  get form() { return this.closest("form"); }
  get elements() { const l = this.querySelectorAll("input, select, textarea, button"); for (const e of l) if (e.name && !(e.name in l)) l[e.name] = e; return l; }
  get options() { return this.querySelectorAll("option"); }
  get selectedIndex() { return this.options.findIndex((o) => o.value === this.value); }
  reset() { for (const e of this.elements) e.__sifirla(); degisti++; }
  __sifirla() { this.#deger = undefined; this.#isaret = undefined; for (const o of this.#ad === "select" ? this.options : []) o.__secili = false; }
  checkValidity() { return this.#ad === "form" ? this.elements.every((e) => e.checkValidity()) : !gecersiz(this); }
  reportValidity() { return this.checkValidity(); }
  requestSubmit() { formGonder(this); }
  submit() {}
  getContext(tur) { if (this.#ad !== "canvas" || tur !== "2d") return null; return this.__cizim ??= cizimKur(this); }
  get width() { return Number(this.getAttribute("width") ?? (this.#ad === "canvas" ? 300 : 0)); } set width(v) { this.setAttribute("width", v); if (this.__cizim) this.__cizim.__l.length = 0; }
  get height() { return Number(this.getAttribute("height") ?? (this.#ad === "canvas" ? 150 : 0)); } set height(v) { this.setAttribute("height", v); if (this.__cizim) this.__cizim.__l.length = 0; }
  show() { this.setAttribute("open", ""); } showModal() { if (this.#ad !== "dialog") throw new TypeError("showModal yalnız dialog öğesinde vardır."); this.setAttribute("open", ""); }
  close(v) { if (this.#ad !== "dialog" || !this.hasAttribute("open")) return; if (v !== undefined) this.returnValue = String(v); this.removeAttribute("open"); this.dispatchEvent(new Olay("close", {})); }
  click() { tikla(this); }
  focus() { belge.activeElement = this; degisti++; } blur() { if (belge.activeElement === this) belge.activeElement = belge.body; } select() {} scrollIntoView() {}
}
for (const [js, oz] of [["id", "id"], ["className", "class"], ["name", "name"], ["placeholder", "placeholder"], ["title", "title"], ["href", "href"], ["src", "src"], ["alt", "alt"], ["htmlFor", "for"], ["min", "min"], ["max", "max"], ["step", "step"], ["role", "role"]])
  Object.defineProperty(Eleman.prototype, js, { configurable: true, get() { return this.getAttribute(oz) ?? ""; }, set(v) { this.setAttribute(oz, v); } });
for (const js of ["disabled", "hidden", "required", "readOnly", "selected", "multiple"])
  Object.defineProperty(Eleman.prototype, js, { configurable: true, get() { return this.hasAttribute(js); }, set(v) { this.toggleAttribute(js, !!v); } });
/* Çizim alanı: komutlar burada yalnız saklanır, çizimi önizleme yapar. Liste sınırlıdır; tam silmede kısalır. */
const CIZIM_EN_COK = 4000;
const CIZIM_OZ = { fillStyle: "#000000", strokeStyle: "#000000", lineWidth: 1, font: "10px sans-serif", textAlign: "start", textBaseline: "alphabetic", lineCap: "butt", lineJoin: "miter", globalAlpha: 1 };
const cizimKur = (e) => {
  const l = [], oz = { ...CIZIM_OZ }, c = {};
  const yigin = [];
  const ekle = (k) => { if (l.length >= CIZIM_EN_COK) { if (!l.dolu) { l.dolu = true; uyariYaz("[laboratuvar] Çizim alanında en çok " + CIZIM_EN_COK + " komut tutulur. Yeniden çizmeden önce clearRect ile alanı temizle."); } return; } l.push(k); degisti++; };
  Object.defineProperty(c, "__l", { value: l }); Object.defineProperty(c, "canvas", { value: e, enumerable: true });
  for (const ad of ["fillRect", "strokeRect", "clearRect", "beginPath", "closePath", "moveTo", "lineTo", "arc", "rect", "fill", "stroke", "fillText", "strokeText", "save", "restore", "translate", "rotate", "scale"])
    c[ad] = (...a) => {
      if (ad === "save") yigin.push({ ...oz }); if (ad === "restore" && yigin.length) Object.assign(oz, yigin.pop());
      if (ad === "clearRect" && !yigin.length && a[0] <= 0 && a[1] <= 0 && a[2] >= e.width && a[3] >= e.height && !l.some((k) => /^(translate|rotate|scale)$/.test(k[0]))) { l.length = 0; l.dolu = false; for (const k of Object.keys(oz)) if (oz[k] !== CIZIM_OZ[k]) l.push(["=", k, oz[k]]); degisti++; return; }
      ekle([ad, ...a.slice(0, 6).map((x) => typeof x === "boolean" ? Number(x) : typeof x === "number" ? (Number.isFinite(x) ? x : 0) : String(x))]);
    };
  for (const k of Object.keys(oz)) Object.defineProperty(c, k, { enumerable: true, get: () => oz[k], set: (v) => { oz[k] = typeof oz[k] === "number" ? Number(v) : String(v); ekle(["=", k, oz[k]]); } });
  return c;
};
class Parca extends Eleman { constructor() { super("parca"); } get nodeType() { return 11; } }
const gecersiz = (e) => {
  if (!["input", "select", "textarea"].includes(e.localName) || e.disabled) return "";
  const v = e.type === "checkbox" ? (e.checked ? "x" : "") : e.value;
  if (e.required && !v) return "Bu alan zorunlu.";
  if (!v) return "";
  if (e.type === "email" && !/^[^\s@]+@[^\s@]+$/.test(v)) return "Bir e-posta adresi yaz.";
  if (e.type === "number") { const n = Number(v); if (Number.isNaN(n)) return "Bir sayı yaz."; if (e.min !== "" && n < Number(e.min)) return "En az " + e.min + " olmalı."; if (e.max !== "" && n > Number(e.max)) return "En çok " + e.max + " olabilir."; }
  const enAz = Number(e.getAttribute("minlength")); if (enAz && v.length < enAz) return "En az " + enAz + " karakter yaz.";
  return "";
};
const formGonder = (f) => {
  if (!f.hasAttribute("novalidate")) { const e = f.elements.find(gecersiz); if (e) { uyariYaz("[tarayıcı] Form gönderilmedi: " + (e.name || e.id || e.localName) + " alanı. " + gecersiz(e)); return; } }
  const o = new Olay("submit", { bubbles: true, cancelable: true });
  if (f.dispatchEvent(o)) uyariYaz("[tarayıcı] Form gönderildi ve sayfa yenilenecekti. Bunu istemiyorsan submit olayında preventDefault() çağır.");
};
const tikla = (e) => {
  if (e.disabled) return;
  const kutu = e.localName === "input" && /^(checkbox|radio)$/.test(e.type), eski = e.checked;
  if (kutu) e.checked = e.type === "radio" ? true : !eski;
  const o = new Olay("click", { bubbles: true, cancelable: true });
  if (!e.dispatchEvent(o)) { if (kutu) e.checked = eski; return; }
  if (kutu) { if (e.checked !== eski) for (const t of ["input", "change"]) e.dispatchEvent(new Olay(t, { bubbles: true })); return; }
  if (e.localName === "label") { const h = e.htmlFor ? belge.getElementById(e.htmlFor) : e.querySelector("input"); if (h && /^(checkbox|radio)$/.test(h.type ?? "")) tikla(h); return; }
  const bag = e.closest("a[href]"), gider = /^(?:\.\/)?[\w-]+\.html?(?:#[\w-]*)?$/i.test(bag?.getAttribute("href") ?? "");
  if (gider) { uyariYaz("[tarayıcı] Bağlantı açılıyor: " + bag.getAttribute("href")); return; }
  const f = e.closest("form");
  if (f && e.localName === "button" && e.type === "submit") formGonder(f);
  else if (f && e.type === "reset") f.reset();
};
/* Seçici: etiket, #kimlik, .sinif, [oznitelik], [oznitelik="deger"], :checked, :disabled, :first-child, :last-child, :not(...), boşluk, > ve virgül. */
const secici = (s) => String(s).split(",").map((p) => {
  const l = [];
  const kalan = p.trim().replace(/\s*>\s*/g, " > ").split(/\s+(?![^[]*\])/);
  let cocuk = false;
  for (const x of kalan) {
    if (x === ">") { cocuk = true; continue; }
    const k = []; let r = x;
    const kural = /^(?:([a-zA-Z][\w-]*|\*)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:([\^$*]?)=["']?([^"'\]]*)["']?)?\]|:(checked|disabled|first-child|last-child|empty)|:not\(([^)]*)\))/u;
    while (r) { const m = kural.exec(r); if (!m) throw new SyntaxError("'" + s + "' geçerli bir seçici değil ya da eğitim ortamında desteklenmiyor."); k.push(m); r = r.slice(m[0].length); }
    if (!k.length) throw new SyntaxError("'" + s + "' geçerli bir seçici değil.");
    l.push({ k, cocuk }); cocuk = false;
  }
  return l;
});
const basit = (e, k) => k.every(([, ad, id, sinif, oz, tur, deger, sozde, degil]) => {
  if (ad) return ad === "*" || e.localName === ad.toLowerCase();
  if (id) return e.id === id;
  if (sinif) return e.classList.contains(sinif);
  if (oz) { const v = e.getAttribute(oz); return v !== null && (deger === undefined || (tur === "^" ? v.startsWith(deger) : tur === "$" ? v.endsWith(deger) : tur === "*" ? v.includes(deger) : v === deger)); }
  if (sozde) return sozde === "checked" ? e.checked : sozde === "disabled" ? e.disabled : sozde === "empty" ? !e.childNodes.length : sozde === "first-child" ? !e.previousElementSibling : !e.nextElementSibling;
  return !e.matches(degil);
});
const uyar = (e, z, i = z.length - 1) => {
  if (!basit(e, z[i].k)) return false;
  if (!i) return true;
  for (let u = e.parentElement; u; u = u.parentElement) { if (uyar(u, z, i - 1)) return true; if (z[i].cocuk) return false; }
  return false;
};
const KAC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }, COZ = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: "\u00a0", "#39": "'" };
const htmlYaz = (n) => n instanceof Yazi ? n.textContent.replace(/[&<>]/g, (c) => KAC[c]) : "<" + n.localName + [...n.__oz].map(([k, v]) => " " + k + '="' + v.replace(/[&"]/g, (c) => KAC[c]) + '"').join("") + ">" + (BOS.has(n.localName) ? "" : n.childNodes.map(htmlYaz).join("") + "</" + n.localName + ">");
const coz = (s) => s.replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (_, k) => COZ[k]);
const htmlOku = (h) => {
  const kok = new Parca(); let ust = kok;
  for (const m of h.matchAll(/<!--[^]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|[^<]+|</gi)) {
    if (m[1]) { const ad = m[1].toLowerCase(); for (let u = ust; u !== kok && u; u = u.parentNode) if (u.localName === ad) { ust = u.parentNode; break; } continue; }
    if (m[2]) {
      const e = new Eleman(m[2]);
      for (const a of m[3].matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) e.setAttribute(a[1], coz(a[2] ?? a[3] ?? a[4] ?? ""));
      ust.append(e);
      if (!m[4] && !BOS.has(e.localName)) ust = e;
      continue;
    }
    if (m[0].startsWith("<!")) continue;
    ust.append(new Yazi(coz(m[0])));
  }
  return [...kok.childNodes];
};
const dugumMetni = (n) => n === belge ? "#document" : n instanceof Yazi ? "#text " + tirnak(n.textContent) : "<" + n.localName + (n.id ? "#" + n.id : "") + n.__sinif.map((x) => "." + x).join("") + ">";
class Belge extends Eleman {
  title = "Öğrenci sayfası"; readyState = "complete"; activeElement = null;
  constructor() { super("belge"); }
  get nodeType() { return 9; }
  get documentElement() { return this.children[0]; } get body() { return this.documentElement?.children.find((e) => e.localName === "body") ?? null; } get head() { return this.documentElement?.children.find((e) => e.localName === "head") ?? null; }
  getElementById(id) { return this.__ilk((e) => e.id === String(id)); }
  createElement(ad) { return new Eleman(ad); } createTextNode(t) { return new Yazi(t); } createDocumentFragment() { return new Parca(); }
}
const belge = new Belge(), pencere = new Hedef();
const html = new Eleman("html"), govde = new Eleman("body");
html.append(new Eleman("head"), govde); belge.append(html);
tanimla("document", belge); tanimla("window", G); tanimla("self", G);
for (const [ad, s] of [["Event", Olay], ["CustomEvent", Olay], ["KeyboardEvent", Olay], ["HTMLElement", Eleman], ["Element", Eleman], ["Node", Dugum]]) tanimla(ad, s);
tanimla("addEventListener", (t, f, s) => { pencere.addEventListener(t, f, s); if (t === "load" || t === "DOMContentLoaded") kur(false)(() => f(new Olay(t)), 0); });
belge.addEventListener = function (t, f, s) { if (t === "DOMContentLoaded") kur(false)(() => f(new Olay(t)), 0); else Hedef.prototype.addEventListener.call(this, t, f, s); };
tanimla("removeEventListener", (t, f) => pencere.removeEventListener(t, f));
tanimla("dispatchEvent", (o) => pencere.dispatchEvent(o));
tanimla("FormData", class FormData {
  #l = [];
  constructor(f) { for (const e of f?.elements ?? []) if (e.name && !e.disabled && e.localName !== "button" && (!/^(checkbox|radio)$/.test(e.type ?? "") || e.checked)) this.#l.push([e.name, e.value]); }
  get(k) { return this.#l.find((x) => x[0] === k)?.[1] ?? null; } getAll(k) { return this.#l.filter((x) => x[0] === k).map((x) => x[1]); } has(k) { return this.#l.some((x) => x[0] === k); }
  append(k, v) { this.#l.push([k, String(v)]); } set(k, v) { this.#l = this.#l.filter((x) => x[0] !== k); this.append(k, v); } delete(k) { this.#l = this.#l.filter((x) => x[0] !== k); }
  entries() { return this.#l.map((x) => [...x])[Symbol.iterator](); } [Symbol.iterator]() { return this.entries(); }
});

/* ---------- Pencere işlevleri, yerel kayıt ve örnek sunucu ---------- */
tanimla("alert", (m = "") => { yaz("pencere", "[alert] " + m); });
tanimla("prompt", (m = "", v = null) => { const y = oku(); const s = y === undefined ? null : y; yaz("girdi", (m ? m + " " : "") + (s ?? "(girdi yok)")); return s ?? v; });
tanimla("confirm", (m = "") => { const y = oku(); const e = y !== undefined && /^(e|evet|y|yes|true|1|tamam)$/i.test(y.trim()); yaz("girdi", m + " " + (e ? "Tamam" : "İptal")); return e; });
const depoYap = () => {
  const d = new Map();
  const ic = { getItem: (k) => d.get(String(k)) ?? null, setItem: (k, v) => { if (JSON.stringify([...d]).length + String(v).length > 200000) throw new Error("QuotaExceededError: Yerel kayıt alanı doldu."); d.set(String(k), String(v)); }, removeItem: (k) => { d.delete(String(k)); }, clear: () => d.clear(), key: (i) => [...d.keys()][i] ?? null };
  return [new Proxy(ic, { get: (t, k) => (k === "length" ? d.size : k in t ? t[k] : d.get(k)), set: (t, k, v) => { t.setItem(k, v); return true; }, deleteProperty: (t, k) => { d.delete(k); return true; }, ownKeys: () => [...d.keys()], getOwnPropertyDescriptor: (_, k) => ({ value: d.get(k), enumerable: true, configurable: true }) }), d];
};
const [yerel, yerelVeri] = depoYap();
tanimla("localStorage", yerel); tanimla("sessionStorage", depoYap()[0]);
let sunucu = {};
class Yanit {
  #g; #okundu = false;
  constructor(durum, g, url) { this.status = durum; this.ok = durum >= 200 && durum < 300; this.statusText = { 200: "OK", 201: "Created", 400: "Bad Request", 404: "Not Found", 500: "Internal Server Error" }[durum] ?? ""; this.url = url; this.#g = g; }
  async text() { if (this.#okundu) throw new TypeError("body stream already read"); this.#okundu = true; return this.#g; }
  async json() { return JSON.parse(await this.text()); }
}
tanimla("fetch", (url, s = {}) => new Promise((tamam, red) => {
  const adres = String(url), y = String(s.method ?? "GET").toUpperCase();
  s.signal?.addEventListener?.("abort", () => red(iptalHatasi()));
  if (s.signal?.aborted) return red(iptalHatasi());
  const k = sunucu[y + " " + adres] ?? (y === "GET" ? sunucu[adres] : undefined);
  kur(false)(() => {
    if (k) tamam(new Yanit(k.durum ?? 200, k.yanki ? String(s.body ?? "") : typeof k.govde === "string" ? k.govde : JSON.stringify(k.govde), adres));
    else if (/^https:\/\/ornek\.praxbyte\//.test(adres)) tamam(new Yanit(404, '{"hata":"Bulunamadı"}', adres));
    else red(new TypeError("Failed to fetch"));
  }, k?.sure ?? 300);
}));
const iptalHatasi = () => { const e = new Error("The operation was aborted."); e.name = "AbortError"; return e; };
tanimla("AbortController", class AbortController { signal = Object.assign(new Hedef(), { aborted: false }); abort() { if (this.signal.aborted) return; this.signal.aborted = true; this.signal.dispatchEvent(new Olay("abort")); } });

/* ---------- Adım adım izleme: iz.ts'nin eklediği çağrılar. Yalnız izleme istenince vardır ---------- */
let izSon = () => {};
if (izYaz) {
  const nolar = new WeakMap(); let no = 0, cagri = 0; const yigin = []; let dis = [];
  const kisa = (s) => s.length > 60 ? s.slice(0, 59) + "…" : s;
  const durum = (satir, adlar) => {
    const nesneler = [], gorulen = new Set();
    const deger = (v) => {
      if (typeof v === "function") return { f: kisa(v.name || "=>") };
      if (v === null || typeof v !== "object" || v instanceof Dugum || v instanceof Error || v instanceof Date || v instanceof RegExp) return { m: kisa(bicim(v, 1, [], false)) };
      if (!nolar.has(v)) nolar.set(v, ++no);
      if (!gorulen.has(v) && gorulen.size < 24) { gorulen.add(v); nesneler.push(v); }
      return { r: nolar.get(v) };
    };
    const d = [];
    for (const [ad, uzak, al] of adlar) {
      let v; try { v = al(); } catch { if (ad !== "this") d.push({ ad, uzak, yok: 1 }); continue; }
      if (ad === "this" && (v === undefined || v === G)) continue;
      d.push({ ad, uzak, ...deger(v) });
    }
    const n = [];
    for (let i = 0; i < nesneler.length; i++) {
      const v = nesneler[i], u = []; let boy = 0;
      if (v instanceof Map) { boy = v.size; for (const [k, x] of v) { if (u.length >= 20) break; u.push([kisa(bicim(k, 1, [], false)), deger(x)]); } }
      else if (v instanceof Set) { boy = v.size; for (const x of v) { if (u.length >= 20) break; u.push(["", deger(x)]); } }
      else {
        const l = Object.keys(v); boy = l.length;
        for (const k of l.slice(0, 20)) { const t = Object.getOwnPropertyDescriptor(v, k); u.push([kisa(k), t.get ? { m: "[Getter]" } : deger(t.value)]); }
      }
      n.push({ no: nolar.get(v), tur: sinifAdi(v) ?? "Object", u, fazla: boy - u.length });
    }
    izYaz(JSON.stringify({ s: satir, y: yigin.map((c) => ({ ad: c.ad, s: c.s })), d, n, z: [...bekleyen.values()].map((t) => ({ ad: t.f.name || "=>", ms: Math.max(0, t.vakit - gecen) })).sort((a, b) => a.ms - b.ms).slice(0, 12) }));
  };
  tanimla("__pbG", (ad, s) => { const c = { ad, s, no: ++cagri }; yigin.push(c); return c; });
  tanimla("__pbK", (c) => { const i = yigin.lastIndexOf(c); if (i >= 0) yigin.splice(i); });
  tanimla("__pbB", (c, v) => { const i = yigin.lastIndexOf(c); if (i >= 0) yigin.splice(i, 1); return v; });
  tanimla("__pbI", (c, s, adlar) => { if (c) { if (!yigin.includes(c)) yigin.push(c); c.s = s; } durum(s, adlar); });
  tanimla("__pbS", (adlar) => { dis = adlar; });
  izSon = () => { yigin.length = 0; durum(null, dis); };
}

/* ---------- Dışarının çağırdığı işlevler; öğrenci kodu bunları göremez ---------- */
const GORUNUR = ["class", "id", "placeholder", "title", "type", "for", "min", "max", "step", "role", "href", "alt", "colspan", "rowspan", "aria-label", "aria-live"];
/* Ekrana en çok bu kadar öğe gider; binlerce öğe arayüzü yavaşlatmasın. */
const OGE_EN_COK = 3000;
let cizilen = 0;
let tamSayfa = false;
const agaclar = (l, derin) => { const o = []; for (const n of l) { if (++cizilen > OGE_EN_COK || derin > 100) { cizilen = OGE_EN_COK + 1; break; } o.push(agac(n, derin)); } return o; };
const agac = (n, derin) => n instanceof Yazi ? n.textContent : {
  n: n.__no, e: n.localName, o: Object.fromEntries((tamSayfa ? [...n.__oz.keys()] : GORUNUR).filter((k) => n.hasAttribute(k)).map((k) => [k, n.getAttribute(k)])), s: { ...n.style },
  ...(["input", "textarea", "select"].includes(n.localName) ? { v: n.value, c: n.checked } : n.localName === "option" ? { v: n.value } : {}),
  ...(n.__cizim ? { z: n.__cizim.__l } : {}), ...(n.disabled ? { d: true } : {}), ...(n.hidden ? { g: true } : {}),
  k: agaclar(n.childNodes, derin + 1),
};
const IC = {
  hazirla: (j) => { const a = JSON.parse(j); tamSayfa = !!a.tam; if (a.html) govde.innerHTML = a.html; for (const [k, v] of Object.entries(a.govdeNitelik ?? {})) govde.setAttribute(k, v); if (a.baslik) belge.title = a.baslik; for (const [k, v] of Object.entries(a.yerel ?? {})) yerelVeri.set(k, String(v)); sunucu = a.sunucu ?? {}; degisti = 0; },
  sonraki: () => { const t = siradaki(); return t ? t.vakit - gecen : -1; },
  ilerle: (ms) => { gecen += ms; },
  zamanla: () => { const t = siradaki(); if (!t || t.vakit > gecen) return; yetis(t); t.an = GercekTarih.now(); if (t.tekrar) t.vakit = Math.max(gecen, t.vakit) + t.sure; else bekleyen.delete(t.no); t.f(...t.a); },
  sayfa: () => { cizilen = 0; const l = tamSayfa ? agaclar([govde], 0) : agaclar(govde.childNodes, 0); return JSON.stringify({ surum: degisti, govde: l, kesik: cizilen > OGE_EN_COK }); },
  surum: () => degisti,
  yerel: () => JSON.stringify(Object.fromEntries(yerelVeri)),
  olay: (j) => {
    const { no, tur, deger, tus } = JSON.parse(j); const e = no ? DUGUMLER.get(no) : govde;
    if (!e || !belge.contains(e)) return;
    if (tur === "tikla") tikla(e);
    else if (tur === "yaz") { e.value = deger; e.dispatchEvent(new Olay("input", { bubbles: true })); }
    else if (tur === "degisti") { if (deger !== undefined) e.value = deger; e.dispatchEvent(new Olay("change", { bubbles: true })); }
    else if (tur === "tus") { const v = e.dispatchEvent(new Olay("keydown", { bubbles: true, cancelable: true, key: tus })); if (v && tus === "Enter" && e.localName === "input" && e.closest("form")) formGonder(e.closest("form")); if (v) e.dispatchEvent(new Olay("keyup", { bubbles: true, cancelable: true, key: tus })); }
  },
  bildir,
  izSon: () => izSon(),
};
return IC;
})()
`;
