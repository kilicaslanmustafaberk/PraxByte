/**
 * Sanal Git deposu (0.9.6). Komutları bellekte işler; diske, ağa ve gerçek depolara hiç dokunmaz.
 * Çıktılar gerçek Git'in çıktısıyla karşılaştırılarak doğrulanır (tools/egitim/git-dogrula.mjs).
 * Desteklenmeyen komut tahmin edilmez; açıkça söylenir.
 */
import { cev } from "../dil/index.ts";
import {
  type Agac,
  agacKimligi,
  birlesikFark,
  commitKimligi,
  etiketKimligi,
  sayim,
  ucluBirlestir,
} from "./nesne.ts";

export interface Kisi {
  ad: string;
  eposta: string;
}
export interface Commit {
  kimlik: string;
  agac: Agac;
  ebeveyn: string[];
  mesaj: string;
  yazar: Kisi;
  /** Yazılma anı (saniye); `git commit --amend` bunu korur. */
  yazma: number;
}
interface Birlesme {
  kimlik: string;
  ad: string;
  /** Henüz çözülmemiş dosyalar ve çakışmanın türü. */
  acik: Record<
    string,
    "both modified" | "both added" | "deleted by us" | "deleted by them"
  >;
}
export interface Etiket {
  /** Gösterdiği commit. */
  commit: string;
  /** Açıklamalı etiketin kendi kimliği, iletisi ve anı; hafif etikette yoktur. */
  aciklama?: { kimlik: string; mesaj: string; kisi: Kisi; saat: number };
}
/** `git stash` ile kenara konmuş iş. */
export interface Zula {
  kimlik: string;
  baslik: string;
  taban: string;
  dosyalar: Agac;
  hazirlik: Agac;
}
export interface Sunucu {
  adres: string;
  dallar: Record<string, string>;
  etiketler?: Record<string, Etiket>;
}
export interface Depo {
  /** `git init` ya da `git clone` yapıldı mı? */
  kurulu: boolean;
  dosyalar: Agac;
  hazirlik: Agac;
  commitler: Record<string, Commit>;
  dallar: Record<string, string>;
  /** Dal adı ya da doğrudan bir commit (ayrık HEAD). */
  bas: { dal: string } | { commit: string };
  birlesme: Birlesme | null;
  kimlik: Partial<Kisi>;
  /** Uzak depo; internetteki kopyanın yerine geçer. */
  sunucu: Sunucu | null;
  origin: string | null;
  uzakDallar: Record<string, string>;
  /** `origin/HEAD` biliniyor mu? Kopyalama ve ilk getirme yazar. */
  uzakBas: boolean;
  izlenen: Record<string, string>;
  etiketler: Record<string, Etiket>;
  /** En yenisi önce. */
  zula: Zula[];
  /** Kopyalanan ama içine girilmemiş klasör. */
  kopya: string | null;
  saat: number;
}
export interface Sonuc {
  depo: Depo;
  cikti: string[];
  /** Komut başarısız mı? Gerçek Git'te çıkış kodu sıfırdan farklıdır. */
  hata: boolean;
  /** Çıktı Git'ten değil, uygulamadan gelir. */
  bilgi?: boolean;
}

export const ADA: Kisi = { ad: "Ada", eposta: "ada@ornek.com" };
export const DENIZ: Kisi = { ad: "Deniz", eposta: "deniz@ornek.com" };
export const ADRES = "https://github.com/ornek/proje.git";

export const bosDepo = (ek: Partial<Depo> = {}): Depo => ({
  kurulu: false,
  dosyalar: {},
  hazirlik: {},
  commitler: {},
  dallar: {},
  bas: { dal: "main" },
  birlesme: null,
  kimlik: { ...ADA },
  sunucu: null,
  origin: null,
  uzakDallar: {},
  uzakBas: false,
  izlenen: {},
  etiketler: {},
  zula: [],
  kopya: null,
  // 5 Ocak 2026 11.00 (Türkiye saati)
  saat: 1767600000,
  ...ek,
});

const kisa = (k: string) => k.slice(0, 7);
const sirali = (l: Iterable<string>) => [...l].sort((a, b) => (a < b ? -1 : 1));
const birlesim = (...a: Agac[]) =>
  sirali(new Set(a.flatMap((x) => Object.keys(x))));

export const basDali = (d: Depo) => ("dal" in d.bas ? d.bas.dal : null);
export const basCommit = (d: Depo): string | null =>
  "dal" in d.bas ? (d.dallar[d.bas.dal] ?? null) : d.bas.commit;
export const agacAl = (d: Depo, k: string | null): Agac =>
  k ? (d.commitler[k]?.agac ?? {}) : {};

/** Commit ve bütün ataları. */
export function atalar(d: Depo, k: string | null): Set<string> {
  const s = new Set<string>();
  const l = k ? [k] : [];
  while (l.length) {
    const x = l.pop() as string;
    if (s.has(x)) continue;
    s.add(x);
    l.push(...(d.commitler[x]?.ebeveyn ?? []));
  }
  return s;
}
/** `git log` sırası: en yeni önce, çocuk her zaman atasından önce. */
export function gecmis(d: Depo, baslar: (string | null)[]): Commit[] {
  const kume = new Set(baslar.flatMap((k) => [...atalar(d, k)]));
  const cocuk = new Map<string, number>();
  for (const k of kume)
    for (const e of d.commitler[k]?.ebeveyn ?? [])
      cocuk.set(e, (cocuk.get(e) ?? 0) + 1);
  const hazir = [...kume].filter((k) => !cocuk.get(k));
  const l: Commit[] = [];
  while (hazir.length) {
    hazir.sort(
      (a, b) => (d.commitler[b]?.yazma ?? 0) - (d.commitler[a]?.yazma ?? 0),
    );
    const c = d.commitler[hazir.shift() as string];
    if (!c) continue;
    l.push(c);
    for (const e of c.ebeveyn) {
      const n = (cocuk.get(e) ?? 1) - 1;
      cocuk.set(e, n);
      if (!n) hazir.push(e);
    }
  }
  return l;
}

/** `.gitignore` kuralları: ad, `*.uzanti`, `klasor/`, `/kok`, `!istisna`, `# yorum`. */
export function yokSayilir(kurallar: string | undefined, yol: string): boolean {
  if (!kurallar) return false;
  const parca = yol.split("/");
  const esit = (kural: string, klasorMu: boolean, ad: string, tam: string) => {
    let k = kural;
    const yalnizKlasor = k.endsWith("/");
    if (yalnizKlasor) k = k.slice(0, -1);
    if (yalnizKlasor && !klasorMu) return false;
    const kokte = k.includes("/");
    k = k.replace(/^\//, "");
    const r = new RegExp(
      `^${k
        .replace(/[.+^${}()|\\]/g, "\\$&")
        .replace(/\*\*\/?/g, "\0")
        .replace(/\*/g, "[^/]*")
        .replace(/\?/g, "[^/]")
        .replace(/\0/g, ".*")}$`,
    );
    return r.test(kokte ? tam : ad);
  };
  const l = kurallar
    .split("\n")
    .map((x) => x.trimEnd())
    .filter((x) => x && !x.startsWith("#"));
  for (let i = 0; i < parca.length; i++) {
    const klasorMu = i < parca.length - 1;
    const tam = parca.slice(0, i + 1).join("/");
    let sonuc = false;
    for (const x of l) {
      const ters = x.startsWith("!");
      if (esit(ters ? x.slice(1) : x, klasorMu, parca[i] ?? "", tam))
        sonuc = !ters;
    }
    // Üst klasör yok sayıldıysa içindeki dosya geri alınamaz.
    if (sonuc) return true;
  }
  return false;
}

export type DosyaDurumu = "new file" | "modified" | "deleted";
export interface Durum {
  hazir: [yol: string, durum: DosyaDurumu][];
  degisen: [yol: string, durum: DosyaDurumu][];
  izlenmeyen: string[];
}
export function durum(d: Depo): Durum {
  const bas = agacAl(d, basCommit(d));
  const acik = d.birlesme?.acik ?? {};
  const kiyas = (a: Agac, b: Agac) =>
    birlesim(a, b).flatMap((y): [string, DosyaDurumu][] =>
      acik[y] || a[y] === b[y]
        ? []
        : [
            [
              y,
              a[y] === undefined
                ? "new file"
                : b[y] === undefined
                  ? "deleted"
                  : "modified",
            ],
          ],
    );
  return {
    hazir: kiyas(bas, d.hazirlik),
    degisen: kiyas(d.hazirlik, d.dosyalar).filter(([, x]) => x !== "new file"),
    izlenmeyen: birlesim(d.dosyalar).filter(
      (y) =>
        d.hazirlik[y] === undefined &&
        !acik[y] &&
        !yokSayilir(d.dosyalar[".gitignore"], y),
    ),
  };
}
/** İçinde izlenen dosya olmayan klasör tek satırda gösterilir. */
const klasorle = (d: Depo, l: string[]) => [
  ...new Set(
    l.map((y) => {
      const p = y.split("/");
      for (let i = 1; i < p.length; i++) {
        const k = `${p.slice(0, i).join("/")}/`;
        if (!Object.keys(d.hazirlik).some((x) => x.startsWith(k))) return k;
      }
      return y;
    }),
  ),
];

class GitHatasi extends Error {
  readonly satirlar: string[];
  readonly bilgi: boolean;
  constructor(satirlar: string | string[], bilgi = false) {
    super("git");
    this.satirlar = [satirlar].flat();
    this.bilgi = bilgi;
  }
}
const dur = (s: string | string[]): never => {
  throw new GitHatasi(s);
};
const destekYok = (s: string): never => {
  throw new GitHatasi(s, true);
};

/** Komut satırını sözcüklere ayırır; tırnak içindeki boşluk korunur. */
export function sozcukle(s: string): string[] {
  const l: string[] = [];
  let x = "";
  let acik = "";
  let var_ = false;
  for (const c of s) {
    if (acik) {
      if (c === acik) acik = "";
      else x += c;
    } else if (c === '"' || c === "'") {
      acik = c;
      var_ = true;
    } else if (/\s/.test(c)) {
      if (x || var_) l.push(x);
      x = "";
      var_ = false;
    } else x += c;
  }
  if (acik)
    destekYok(cev("Açılan tırnak kapanmamış. Metni {0} ile bitir.", acik));
  if (x || var_) l.push(x);
  return l;
}

/** Commit, dal, `HEAD`, `HEAD~1`, `HEAD^` ya da kısa kimlik. */
function cozumle(d: Depo, ad: string): string {
  const m = /^(.*?)((?:~\d*|\^)*)$/.exec(ad) as RegExpExecArray;
  const kok = m[1] ?? "";
  let k: string | null | undefined =
    kok === "HEAD" || kok === "@"
      ? basCommit(d)
      : (d.etiketler[kok]?.commit ??
        d.dallar[kok] ??
        d.uzakDallar[kok] ??
        d.zula[Number(/^stash@\{(\d+)\}$/.exec(kok)?.[1] ?? -1)]?.taban);
  if (!k && /^[0-9a-f]{4,40}$/.test(kok)) {
    const l = Object.keys(d.commitler).filter((x) => x.startsWith(kok));
    if (l.length === 1) k = l[0];
  }
  for (const [, n] of (m[2] ?? "").matchAll(/[~^](\d*)/g))
    for (let i = 0; i < Number(n || 1); i++)
      k = k ? d.commitler[k]?.ebeveyn[0] : k;
  return (
    k ??
    dur([
      `fatal: ambiguous argument '${ad}': unknown revision or path not in the working tree.`,
      "Use '--' to separate paths from revisions, like this:",
      "'git <command> [<revision>...] -- [<file>...]'",
    ])
  );
}

function commitYaz(
  d: Depo,
  agac: Agac,
  ebeveyn: string[],
  mesaj: string,
  yazar: Kisi,
  yazma = d.saat,
  // Başkasının commit'i yeniden yazılırken yazar korunur, kaydeden sen olursun.
  kaydeden: Kisi = yazar === DENIZ ? DENIZ : kimlikAl(d),
): Commit {
  const kisi = (k: Kisi, t: number) => `${k.ad} <${k.eposta}> ${t} +0300`;
  const kimlik = commitKimligi(
    [
      `tree ${agacKimligi(agac)}`,
      ...ebeveyn.map((e) => `parent ${e}`),
      `author ${kisi(yazar, yazma)}`,
      `committer ${kisi(kaydeden, d.saat)}`,
      "",
      `${mesaj}\n`,
    ].join("\n"),
  );
  const c: Commit = { kimlik, agac, ebeveyn, mesaj, yazar, yazma };
  d.commitler = { ...d.commitler, [kimlik]: c };
  d.saat += 60;
  return c;
}
function kimlikAl(d: Depo): Kisi {
  const { ad, eposta } = d.kimlik;
  if (ad && eposta) return { ad, eposta };
  return dur([
    `${ad ? "Committer" : "Author"} identity unknown`,
    "",
    "*** Please tell me who you are.",
    "",
    "Run",
    "",
    '  git config --global user.email "you@example.com"',
    '  git config --global user.name "Your Name"',
    "",
    "to set your account's default identity.",
    "Omit --global to set the identity only in this repository.",
  ]);
}
const basTasi = (d: Depo, k: string) => {
  if ("dal" in d.bas) d.dallar = { ...d.dallar, [d.bas.dal]: k };
  else d.bas = { commit: k };
};

const cogul = (n: number, ad: string) => `${n} ${ad}${n === 1 ? "" : "s"}`;
function ozet(a: Agac, b: Agac, ayrintili = false): string[] {
  const l = birlesim(a, b).filter((y) => a[y] !== b[y]);
  if (!l.length) return [];
  const s = l.map((y) => ({ y, ...sayim(a[y] ?? "", b[y] ?? "") }));
  const arti = s.reduce((t, x) => t + x.arti, 0);
  const eksi = s.reduce((t, x) => t + x.eksi, 0);
  const en = Math.max(...l.map((y) => y.length));
  const basamak = Math.max(...s.map((x) => String(x.arti + x.eksi).length));
  return [
    ...(ayrintili
      ? s.map((x) =>
          ` ${x.y.padEnd(en)} | ${String(x.arti + x.eksi).padStart(basamak)} ${"+".repeat(x.arti)}${"-".repeat(x.eksi)}`.trimEnd(),
        )
      : []),
    ` ${cogul(l.length, "file")} changed${arti || !eksi ? `, ${cogul(arti, "insertion")}(+)` : ""}${eksi || !arti ? `, ${cogul(eksi, "deletion")}(-)` : ""}`,
    ...l.flatMap((y) =>
      a[y] === undefined
        ? [` create mode 100644 ${y}`]
        : b[y] === undefined
          ? [` delete mode 100644 ${y}`]
          : [],
    ),
  ];
}
const tarih = (t: number) => {
  const x = new Date((t + 3 * 3600) * 1000);
  const iki = (n: number) => String(n).padStart(2, "0");
  const g = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][x.getUTCDay()];
  const a = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[
    x.getUTCMonth()
  ];
  return `${g} ${a} ${x.getUTCDate()} ${iki(x.getUTCHours())}:${iki(x.getUTCMinutes())}:${iki(x.getUTCSeconds())} ${x.getUTCFullYear()} +0300`;
};

/** Başka bir commit'e geçerken üzerine yazılacak, kaydedilmemiş dosyalar. */
function engelleyen(d: Depo, hedef: Agac) {
  const bas = agacAl(d, basCommit(d));
  const l = birlesim(bas, hedef).filter((y) => bas[y] !== hedef[y]);
  return {
    degisen: l.filter(
      (y) =>
        d.hazirlik[y] !== undefined &&
        // Klasörden silinmiş dosyada kaybolacak bir değişiklik yoktur.
        ((d.dosyalar[y] !== undefined && d.dosyalar[y] !== d.hazirlik[y]) ||
          d.hazirlik[y] !== bas[y]) &&
        !(d.dosyalar[y] === hedef[y] && d.hazirlik[y] === hedef[y]),
    ),
    izlenmeyen: l.filter(
      (y) =>
        d.hazirlik[y] === undefined &&
        d.dosyalar[y] !== undefined &&
        hedef[y] !== undefined,
    ),
  };
}
function engelVarsaDur(d: Depo, hedef: Agac, is: "checkout" | "merge") {
  const e = engelleyen(d, hedef);
  const once = is === "merge" ? "merge" : "switch branches";
  if (e.degisen.length)
    dur([
      `error: Your local changes to the following files would be overwritten by ${is}:`,
      ...e.degisen.map((y) => `\t${y}`),
      `Please commit your changes or stash them before you ${once}.`,
      "Aborting",
    ]);
  if (e.izlenmeyen.length)
    dur([
      `error: The following untracked working tree files would be overwritten by ${is}:`,
      ...e.izlenmeyen.map((y) => `\t${y}`),
      `Please move or remove them before you ${once}.`,
      "Aborting",
    ]);
}
/** Çalışma klasörünü ve hazırlık alanını yeni ağaca taşır; dokunulmayan yerel değişiklik kalır. */
function agacaGec(d: Depo, hedef: Agac) {
  const bas = agacAl(d, basCommit(d));
  const dosyalar: Record<string, string> = { ...d.dosyalar };
  const hazirlik: Record<string, string> = { ...d.hazirlik };
  for (const y of birlesim(bas, hedef)) {
    if (bas[y] === hedef[y]) continue;
    const v = hedef[y];
    if (v === undefined) {
      delete dosyalar[y];
      delete hazirlik[y];
    } else dosyalar[y] = hazirlik[y] = v;
  }
  d.dosyalar = dosyalar;
  d.hazirlik = hazirlik;
}

function izlemeMetni(d: Depo): string[] {
  const dal = basDali(d);
  const u = dal ? d.izlenen[dal] : undefined;
  const k = dal ? d.dallar[dal] : undefined;
  if (!dal || !u || !k) return [];
  const uzak = d.uzakDallar[u];
  if (!uzak) return [];
  const biz = atalar(d, k);
  const onlar = atalar(d, uzak);
  const ileri = [...biz].filter((x) => !onlar.has(x)).length;
  const geri = [...onlar].filter((x) => !biz.has(x)).length;
  if (!ileri && !geri) return [`Your branch is up to date with '${u}'.`];
  if (!geri)
    return [
      `Your branch is ahead of '${u}' by ${cogul(ileri, "commit")}.`,
      '  (use "git push" to publish your local commits)',
    ];
  if (!ileri)
    return [
      `Your branch is behind '${u}' by ${cogul(geri, "commit")}, and can be fast-forwarded.`,
      '  (use "git pull" to update your local branch)',
    ];
  return [
    `Your branch and '${u}' have diverged,`,
    `and have ${ileri} and ${geri} different commits each, respectively.`,
    '  (use "git pull" if you want to integrate the remote branch with yours)',
  ];
}

function durumMetni(d: Depo): string[] {
  const s = durum(d);
  const l: string[] = [];
  const dal = basDali(d);
  const bas = basCommit(d);
  l.push(dal ? `On branch ${dal}` : `HEAD detached at ${kisa(bas ?? "")}`);
  const iz = izlemeMetni(d);
  if (iz.length) l.push(...iz, "");
  if (!bas) l.push("", "No commits yet", "");
  const acik = Object.entries(d.birlesme?.acik ?? {});
  if (d.birlesme)
    l.push(
      ...(acik.length
        ? [
            "You have unmerged paths.",
            '  (fix conflicts and run "git commit")',
            '  (use "git merge --abort" to abort the merge)',
          ]
        : [
            "All conflicts fixed but you are still merging.",
            '  (use "git commit" to conclude merge)',
          ]),
      "",
    );
  const liste = (x: [string, string][]) =>
    x.map(([y, t]) => `\t${`${t}:`.padEnd(12)}${y}`);
  if (s.hazir.length)
    l.push(
      "Changes to be committed:",
      ...(d.birlesme
        ? []
        : [
            bas
              ? '  (use "git restore --staged <file>..." to unstage)'
              : '  (use "git rm --cached <file>..." to unstage)',
          ]),
      ...liste(s.hazir),
      "",
    );
  if (acik.length)
    l.push(
      "Unmerged paths:",
      acik.some(([, t]) => t.startsWith("deleted"))
        ? '  (use "git add/rm <file>..." as appropriate to mark resolution)'
        : '  (use "git add <file>..." to mark resolution)',
      ...acik.map(([y, t]) => `\t${`${t}:`.padEnd(17)}${y}`),
      "",
    );
  if (s.degisen.length)
    l.push(
      "Changes not staged for commit:",
      s.degisen.some(([, t]) => t === "deleted")
        ? '  (use "git add/rm <file>..." to update what will be committed)'
        : '  (use "git add <file>..." to update what will be committed)',
      '  (use "git restore <file>..." to discard changes in working directory)',
      ...liste(s.degisen),
      "",
    );
  if (s.izlenmeyen.length)
    l.push(
      "Untracked files:",
      '  (use "git add <file>..." to include in what will be committed)',
      ...klasorle(d, s.izlenmeyen).map((y) => `\t${y}`),
      "",
    );
  if (!s.hazir.length) {
    if (s.degisen.length || acik.length)
      l.push(
        'no changes added to commit (use "git add" and/or "git commit -a")',
      );
    else if (s.izlenmeyen.length)
      l.push(
        'nothing added to commit but untracked files present (use "git add" to track)',
      );
    else if (!bas)
      l.push(
        'nothing to commit (create/copy files and use "git add" to track)',
      );
    else if (!d.birlesme) l.push("nothing to commit, working tree clean");
  }
  while (l.at(-1) === "") l.pop();
  return l;
}

/** Yol ya da klasör ya da `.` ile eşleşen dosyalar. */
const eslesen = (yollar: string[], y: string) =>
  yollar.some((x) => {
    const t = x.replace(/^\.\//, "").replace(/\/$/, "");
    return t === "." || t === y || y.startsWith(`${t}/`);
  });
const bilinmiyor = (yol: string): never =>
  dur(`error: pathspec '${yol}' did not match any file(s) known to git`);

function ekle(d: Depo, a: string[]) {
  const yollar = a.filter((x) => !["-A", "--all"].includes(x));
  if (a.some((x) => x.startsWith("-") && !["-A", "--all"].includes(x)))
    destekYok(cev("Burada git add yalnız dosya adı, nokta ya da -A alır."));
  if (!a.length)
    return [
      "Nothing specified, nothing added.",
      "hint: Maybe you wanted to say 'git add .'?",
      'hint: Disable this message with "git config set advice.addEmptyPathspec false"',
    ];
  const hepsi = yollar.length ? yollar : ["."];
  const h: Record<string, string> = { ...d.hazirlik };
  const kural = d.dosyalar[".gitignore"];
  const acik = { ...d.birlesme?.acik };
  const gizli: string[] = [];
  for (const y of hepsi) {
    const l = birlesim(d.dosyalar, d.hazirlik, acik).filter((x) =>
      eslesen([y], x),
    );
    if (!l.length && y !== ".")
      dur(`fatal: pathspec '${y}' did not match any files`);
    for (const x of l) {
      const v = d.dosyalar[x];
      if (h[x] === undefined && !acik[x] && yokSayilir(kural, x)) {
        if (y !== ".") gizli.push(y);
        continue;
      }
      if (v === undefined) delete h[x];
      else h[x] = v;
      delete acik[x];
    }
  }
  d.hazirlik = h;
  if (d.birlesme) d.birlesme = { ...d.birlesme, acik };
  if (gizli.length)
    dur([
      "The following paths are ignored by one of your .gitignore files:",
      ...new Set(gizli),
      "hint: Use -f if you really want to add them.",
      'hint: Disable this message with "git config set advice.addIgnoredFile false"',
    ]);
  return [];
}

function kaydet(d: Depo, a: string[]): string[] {
  const mesaj: string[] = [];
  let hepsi = false;
  let duzelt = false;
  let sessiz = false;
  for (let i = 0; i < a.length; i++) {
    const x = a[i] as string;
    if (x === "-m" || x === "-am") {
      if (x === "-am") hepsi = true;
      const m = a[++i];
      if (m === undefined) dur("error: switch `m' requires a value");
      else mesaj.push(m);
    } else if (x === "-a") hepsi = true;
    else if (x === "--amend") duzelt = true;
    else if (x === "--no-edit") sessiz = true;
    else if (!x.startsWith("-") && d.hazirlik[x] === undefined)
      // Tırnaksız iletinin ikinci sözcüğü buraya düşer; Git onu dosya adı sanır.
      bilinmiyor(x);
    else
      destekYok(
        cev(
          "Sanal depo git commit için -m, -am, --amend ve --no-edit seçeneklerini tanır.",
        ),
      );
  }
  const acik = Object.keys(d.birlesme?.acik ?? {});
  if (hepsi) {
    const h: Record<string, string> = { ...d.hazirlik };
    for (const y of [...Object.keys(h), ...acik]) {
      const v = d.dosyalar[y];
      if (v === undefined) delete h[y];
      else h[y] = v;
    }
    d.hazirlik = h;
    if (d.birlesme) d.birlesme = { ...d.birlesme, acik: {} };
  } else if (acik.length)
    dur([
      ...acik.map((y) => `U\t${y}`),
      "error: Committing is not possible because you have unmerged files.",
      "hint: Fix them up in the work tree, and then use 'git add/rm <file>'",
      "hint: as appropriate to mark resolution and make a commit.",
      "fatal: Exiting because of an unresolved conflict.",
    ]);
  const bas = basCommit(d);
  const onceki = bas ? d.commitler[bas] : undefined;
  if (duzelt && !onceki) dur("fatal: You have nothing yet to amend.");
  if (duzelt && d.birlesme)
    dur("fatal: You are in the middle of a merge -- cannot amend.");
  const metin =
    mesaj.length > 0
      ? mesaj.join("\n\n").trim()
      : duzelt
        ? (onceki?.mesaj ?? "")
        : d.birlesme
          ? `Merge branch '${d.birlesme.ad}'`
          : null;
  if (metin === null || (duzelt && !sessiz && !mesaj.length))
    return destekYok(
      cev(
        'Gerçek Git burada ileti yazman için bir düzenleyici açar. Burada iletiyi -m ile ver: git commit -m "Ne yaptın".',
      ),
    );
  if (metin === "") dur("Aborting commit due to empty commit message.");
  const taban = duzelt ? agacAl(d, onceki?.ebeveyn[0] ?? null) : agacAl(d, bas);
  const degisti = birlesim(taban, d.hazirlik).some(
    (y) => taban[y] !== d.hazirlik[y],
  );
  if (!degisti && !d.birlesme && !duzelt) {
    // Commit yapılamayınca Git, ayrışma ipucunu yazmaz.
    const ipucu = "want to integrate the remote branch";
    // Gerçek Git, ilk commit denemesinde durum başlığını farklı yazar.
    dur(
      durumMetni(d)
        .filter((x) => !x.includes(ipucu))
        .map((x) => (x === "No commits yet" ? "Initial commit" : x)),
    );
  }
  if (!degisti && duzelt && (onceki?.ebeveyn.length ?? 0) < 2)
    destekYok(
      cev(
        "Bu düzeltme son commit'i boş bırakır; Git de bunu geri çevirir. Commit'i tümüyle kaldırmak için: git reset HEAD~1",
      ),
    );
  const yazar = kimlikAl(d);
  const c = commitYaz(
    d,
    { ...d.hazirlik },
    duzelt
      ? (onceki?.ebeveyn ?? [])
      : [...(bas ? [bas] : []), ...(d.birlesme ? [d.birlesme.kimlik] : [])],
    metin,
    duzelt ? (onceki?.yazar ?? yazar) : yazar,
    duzelt ? onceki?.yazma : undefined,
  );
  const birlesti = d.birlesme !== null;
  basTasi(d, c.kimlik);
  d.birlesme = null;
  return [
    `[${basDali(d) ?? "detached HEAD"}${c.ebeveyn.length || duzelt ? "" : " (root-commit)"} ${kisa(c.kimlik)}] ${c.mesaj.split("\n")[0]}`,
    ...(duzelt ? [` Date: ${tarih(c.yazma)}`] : []),
    ...(birlesti || c.ebeveyn.length > 1 ? [] : ozet(taban, c.agac)),
  ];
}

const susleme = (d: Depo, k: string) => {
  const dal = basDali(d);
  const l = [
    ...(basCommit(d) === k ? [dal ? `HEAD -> ${dal}` : "HEAD"] : []),
    ...sirali(Object.keys(d.etiketler))
      .filter((x) => d.etiketler[x]?.commit === k)
      .reverse()
      .map((x) => `tag: ${x}`),
    ...sirali(Object.keys(d.uzakDallar))
      .filter((x) => d.uzakDallar[x] === k)
      .reverse(),
    ...(d.uzakBas && d.uzakDallar["origin/main"] === k ? ["origin/HEAD"] : []),
    ...sirali(Object.keys(d.dallar))
      .filter((x) => x !== dal && d.dallar[x] === k)
      .reverse(),
  ];
  return l.length ? ` (${l.join(", ")})` : "";
};
function gunluk(d: Depo, a: string[]): string[] {
  let tek = false;
  let n = Number.POSITIVE_INFINITY;
  const baslar: (string | null)[] = [];
  for (let i = 0; i < a.length; i++) {
    const x = a[i] as string;
    if (x === "--oneline") tek = true;
    else if (/^-\d+$/.test(x)) n = Number(x.slice(1));
    else if (x === "-n") n = Number(a[++i]);
    else if (x === "--all")
      baslar.push(...Object.values(d.dallar), ...Object.values(d.uzakDallar));
    else if (x === "--graph")
      destekYok(
        cev(
          "Commit çizgisi zaten ekranda duruyor. Metin listesi için git log --oneline yaz.",
        ),
      );
    else if (x.startsWith("-"))
      destekYok(
        cev("Sanal depo git log için --oneline, --all ve -3 gibi sayı tanır."),
      );
    else baslar.push(cozumle(d, x));
  }
  if (!baslar.length) {
    const b = basCommit(d);
    if (!b)
      dur(
        `fatal: your current branch '${basDali(d)}' does not have any commits yet`,
      );
    baslar.push(b);
  }
  const l = gecmis(d, baslar).slice(0, n);
  if (tek)
    return l.map(
      (c) =>
        `${kisa(c.kimlik)}${susleme(d, c.kimlik)} ${c.mesaj.split("\n")[0]}`,
    );
  return l.flatMap((c, i) => [...(i ? [""] : []), ...commitMetni(d, c)]);
}
const commitMetni = (d: Depo, c: Commit): string[] => [
  `commit ${c.kimlik}${susleme(d, c.kimlik)}`,
  ...(c.ebeveyn.length > 1 ? [`Merge: ${c.ebeveyn.map(kisa).join(" ")}`] : []),
  `Author: ${c.yazar.ad} <${c.yazar.eposta}>`,
  `Date:   ${tarih(c.yazma)}`,
  "",
  ...c.mesaj.split("\n").map((x) => (x ? `    ${x}` : "    ")),
];

/** `git show`: bir commit'in ya da etiketin bilgisi ve getirdiği fark. */
function goster(d: Depo, a: string[]): string[] {
  if (a.length > 1 || a[0]?.startsWith("-"))
    destekYok(
      cev("Burada git show tek bir commit ya da etiket alır: git show HEAD"),
    );
  const ad = a[0] ?? "HEAD";
  if (ad === "HEAD" && !basCommit(d))
    dur(
      `fatal: your current branch '${basDali(d)}' does not have any commits yet`,
    );
  const c = d.commitler[cozumle(d, ad)] as Commit;
  if (c.ebeveyn.length > 1)
    destekYok(
      cev(
        "Bu bir birleştirme commit'i. İki ebeveynini git log ile gör; farkı git diff ile iste.",
      ),
    );
  const e = d.etiketler[ad]?.aciklama;
  const once = agacAl(d, c.ebeveyn[0] ?? null);
  const fark = birlesim(once, c.agac)
    .filter((y) => once[y] !== c.agac[y])
    .flatMap((y) => birlesikFark(y, once[y], c.agac[y]));
  return [
    ...(e
      ? [
          `tag ${ad}`,
          `Tagger: ${e.kisi.ad} <${e.kisi.eposta}>`,
          `Date:   ${tarih(e.saat)}`,
          "",
          ...e.mesaj.split("\n"),
          "",
        ]
      : []),
    ...commitMetni(d, c),
    ...(fark.length ? ["", ...fark] : []),
  ];
}

function etiket(d: Depo, a: string[]): string[] {
  if (!a.length || a[0] === "-l" || a[0] === "--list")
    return sirali(Object.keys(d.etiketler));
  if (a[0] === "-d") {
    const ad = a[1] ?? dur("fatal: tag name required");
    const e = d.etiketler[ad];
    if (!e) return dur(`error: tag '${ad}' not found.`);
    const { [ad]: _, ...kalan } = d.etiketler;
    d.etiketler = kalan;
    return [
      `Deleted tag '${ad}' (was ${kisa(e.aciklama?.kimlik ?? e.commit)})`,
    ];
  }
  let mesaj: string | null = null;
  let aciklamali = false;
  const kalan: string[] = [];
  for (let i = 0; i < a.length; i++) {
    const x = a[i] as string;
    if (x === "-a") aciklamali = true;
    else if (x === "-m" || x === "-am") {
      aciklamali = true;
      mesaj = a[++i] ?? dur("error: switch `m' requires a value");
    } else if (x.startsWith("-"))
      destekYok(cev("Sanal depo git tag için -a, -m, -l ve -d tanır."));
    else kalan.push(x);
  }
  const ad = kalan[0] ?? dur("fatal: tag name required");
  if (!DAL_ADI.test(ad)) dur(`fatal: '${ad}' is not a valid tag name.`);
  if (d.etiketler[ad]) dur(`fatal: tag '${ad}' already exists`);
  if (!kalan[1] && !basCommit(d))
    dur("fatal: Failed to resolve 'HEAD' as a valid ref.");
  if (aciklamali && mesaj === null)
    destekYok(
      cev(
        'Gerçek Git burada açıklama yazman için bir düzenleyici açar. Burada açıklamayı -m ile ver: git tag -a v1.0.0 -m "İlk sürüm".',
      ),
    );
  const commit = cozumle(d, kalan[1] ?? "HEAD");
  if (mesaj === null) {
    d.etiketler = { ...d.etiketler, [ad]: { commit } };
    return [];
  }
  const kisi = kimlikAl(d);
  const kimlik = etiketKimligi(
    `object ${commit}\ntype commit\ntag ${ad}\ntagger ${kisi.ad} <${kisi.eposta}> ${d.saat} +0300\n\n${mesaj}\n`,
  );
  d.etiketler = {
    ...d.etiketler,
    [ad]: { commit, aciklama: { kimlik, mesaj, kisi, saat: d.saat } },
  };
  return [];
}

/** `git stash`: izlenen dosyalardaki değişiklikleri kenara koyar ve geri getirir. */
function zula(d: Depo, a: string[]): string[] {
  const [alt = "push", ...ek] = a[0]?.startsWith("-") ? ["push", ...a] : a;
  if (alt === "list") return d.zula.map((z, i) => `stash@{${i}}: ${z.baslik}`);
  if (alt === "push") {
    let mesaj = "";
    for (let i = 0; i < ek.length; i++)
      if (ek[i] === "-m" || ek[i] === "--message")
        mesaj = ek[++i] ?? dur("error: switch `m' requires a value");
      else
        destekYok(
          cev(
            "Sanal depo git stash push için yalnız -m tanır. Yeni dosyayı da kaldırmak için önce git add yaz.",
          ),
        );
    const bas = basCommit(d);
    if (!bas) return dur("You do not have the initial commit yet");
    if (d.birlesme)
      destekYok(
        cev("Birleştirme sürerken stash kullanma; önce çakışmayı çöz."),
      );
    const s = durum(d);
    if (!s.hazir.length && !s.degisen.length)
      return ["No local changes to save"];
    const c = d.commitler[bas] as Commit;
    const yer = basDali(d) ?? "(no branch)";
    const son = `${yer}: ${kisa(bas)} ${c.mesaj.split("\n")[0]}`;
    const baslik = mesaj ? `On ${yer}: ${mesaj}` : `WIP on ${son}`;
    // Kenara konan dosyalar: izlenenlerin çalışma klasöründeki hâli.
    const izlenen = birlesim(agacAl(d, bas), d.hazirlik);
    const dosyalar = Object.fromEntries(
      izlenen.flatMap((y) => {
        const v = d.dosyalar[y];
        return d.hazirlik[y] === undefined || v === undefined ? [] : [[y, v]];
      }),
    );
    const kisi = kimlikAl(d);
    const imza = `${kisi.ad} <${kisi.eposta}> ${d.saat} +0300`;
    const nesne = (agac: Agac, ebeveyn: string[], ileti: string) =>
      commitKimligi(
        [
          `tree ${agacKimligi(agac)}`,
          ...ebeveyn.map((e) => `parent ${e}`),
          `author ${imza}`,
          `committer ${imza}`,
          "",
          ileti,
        ].join("\n"),
      );
    const dizin = nesne(d.hazirlik, [bas], `index on ${son}\n`);
    const kimlik = nesne(dosyalar, [bas, dizin], baslik);
    d.zula = [
      { kimlik, baslik, taban: bas, dosyalar, hazirlik: d.hazirlik },
      ...d.zula,
    ];
    sifirla(d, ["--hard"]);
    return [`Saved working directory and index state ${baslik}`];
  }
  if (!["pop", "apply", "drop"].includes(alt) || ek.length > 1)
    destekYok(
      cev("Sanal depo git stash için push, list, pop, apply ve drop tanır."),
    );
  if (!d.zula.length) return dur("No stash entries found.");
  const no = Number(/^(?:stash@\{)?(\d+)\}?$/.exec(ek[0] ?? "0")?.[1] ?? -1);
  const z = d.zula[no];
  if (!z)
    return dur(
      no < 0
        ? `error: ${ek[0]} is not a valid reference`
        : `error: stash@{${no}} is not a valid reference`,
    );
  const birak = () => {
    d.zula = d.zula.filter((x) => x !== z);
    return `Dropped ${ek[0]?.startsWith("stash@") ? `stash@{${no}}` : `refs/stash@{${no}}`} (${z.kimlik})`;
  };
  if (alt === "drop") return [birak()];
  if (d.birlesme)
    destekYok(cev("Birleştirme sürerken stash kullanma; önce çakışmayı çöz."));
  const bas = agacAl(d, basCommit(d));
  if (birlesim(bas, d.hazirlik).some((y) => bas[y] !== d.hazirlik[y]))
    destekYok(
      cev(
        "Hazırlık alanı doluyken kenardaki işi getirme. Önce bu değişikliği commit et.",
      ),
    );
  const m = agacBirlestir(d, agacAl(d, z.taban), z.dosyalar, [
    "Updated upstream",
    "Stashed changes",
  ]);
  if (Object.keys(m.acik).length)
    destekYok(
      cev(
        "Kenardaki iş, bu daldaki yeni satırlarla çakışıyor. Sanal depo stash çakışmasını göstermez; iş kenarda duruyor. Önce kendi değişikliğini aldığın commit'e dön.",
      ),
    );
  try {
    engelVarsaDur(d, m.sonuc, "merge");
  } catch (e) {
    if (e instanceof GitHatasi && !e.bilgi)
      dur([
        ...e.satirlar,
        ...durumMetni(d),
        ...(durum(d).hazir.length ? [""] : []),
        "The stash entry is kept in case you need it again.",
      ]);
    throw e;
  }
  agacaGec(d, m.sonuc);
  // Yeni dosya hazır kalır; değişen dosya hazırlıktan çıkar.
  d.hazirlik = Object.fromEntries([
    ...Object.entries(bas),
    ...Object.entries(m.sonuc).filter(([y]) => bas[y] === undefined),
  ]);
  // git status, hazır dosya varken özet satırı yazmaz ve boş satırla biter.
  const l = [
    ...m.iletiler,
    ...durumMetni(d),
    ...(durum(d).hazir.length ? [""] : []),
  ];
  return alt === "pop" ? [...l, birak()] : l;
}

/** Yeniden tabanlamadan önce klasör temiz olmalıdır; değilse Git başlamadan durur. */
function temizMi(d: Depo, is: "rebase" | "pull with rebase") {
  const s = durum(d);
  if (s.degisen.length || s.hazir.length)
    dur([
      s.degisen.length
        ? `error: cannot ${is}: You have unstaged changes.`
        : `error: cannot ${is}: Your index contains uncommitted changes.`,
      ...(s.degisen.length && s.hazir.length
        ? ["error: additionally, your index contains uncommitted changes."]
        : []),
      "error: Please commit or stash them.",
    ]);
}

/** Çakışmasız, düz bir dalın commit'lerini başka bir tabanın üstüne yeniden yazar. */
function yenidenTabanla(d: Depo, a: string[]): string[] {
  const [ad] = a;
  if (!ad || a.length > 1 || ad.startsWith("-"))
    return destekYok(
      cev("Burada git rebase tek bir dal adı alır: git rebase main"),
    );
  const bu = basDali(d);
  const bas = basCommit(d);
  if (!bu || !bas)
    return destekYok(cev("Yeniden tabanlama için önce bir dala geç."));
  if (d.birlesme)
    destekYok(cev("Birleştirme sürerken rebase yapılmaz; önce onu bitir."));
  let k: string;
  try {
    k = cozumle(d, ad);
  } catch {
    return dur(`fatal: invalid upstream '${ad}'`);
  }
  temizMi(d, "rebase");
  const benim = atalar(d, bas);
  if (benim.has(k)) return [`Current branch ${bu} is up to date.`];
  const onlar = atalar(d, k);
  const tasinan = gecmis(d, [bas])
    .filter((c) => !onlar.has(c.kimlik))
    .reverse();
  if (tasinan.some((c) => c.ebeveyn.length !== 1))
    destekYok(
      cev(
        "Dalda birleştirme commit'i var. Sanal depo yalnız düz bir dalı yeniden tabanlar.",
      ),
    );
  // Çakışma çıkarsa hiçbir şey değişmesin diye önce kopyada denenir.
  const y: Depo = { ...d };
  engelVarsaDur(y, agacAl(d, k), "checkout");
  agacaGec(y, agacAl(d, k));
  y.bas = { commit: k };
  const saat = d.saat;
  for (const c of tasinan) {
    const m = agacBirlestir(y, agacAl(d, c.ebeveyn[0] ?? null), c.agac, [
      "HEAD",
      c.kimlik,
    ]);
    if (Object.keys(m.acik).length)
      destekYok(
        cev(
          "Bu rebase çakışıyor. Gerçek Git burada durur; dosyayı düzeltip git rebase --continue ya da git rebase --abort yazarsın. Sanal depo hiçbir şeyi değiştirmedi; aynı işi git merge ile dene.",
        ),
      );
    // Gerçek Git, içeriği hedefte zaten bulunan commit'i atlar; sanal depo bunu taklit etmez.
    if (agacKimligi(m.sonuc) === agacKimligi(agacAl(y, basCommit(y))))
      destekYok(
        cev(
          "“{0}” commit'inin getirdiği değişiklik hedef dalda zaten var. Gerçek Git bu commit'i atlar. Sanal depo atlamayı göstermez ve hiçbir şeyi değiştirmedi.",
          c.mesaj.split("\n")[0] ?? "",
        ),
      );
    agacaGec(y, m.sonuc);
    y.saat = saat;
    const yeni = commitYaz(
      y,
      m.sonuc,
      [basCommit(y) as string],
      c.mesaj,
      c.yazar,
      c.yazma,
      kimlikAl(y),
    );
    y.bas = { commit: yeni.kimlik };
  }
  const son = basCommit(y) as string;
  Object.assign(d, y, { bas: { dal: bu }, dallar: { ...d.dallar, [bu]: son } });
  return [`Successfully rebased and updated refs/heads/${bu}.`];
}

function farkGoster(d: Depo, a: string[]): string[] {
  const hazir = a.includes("--staged") || a.includes("--cached");
  const kalan = a.filter((x) => !["--staged", "--cached", "--"].includes(x));
  if (kalan.some((x) => x.startsWith("-")))
    destekYok(cev("Sanal depo git diff için --staged seçeneğini tanır."));
  let eski: Agac = hazir ? agacAl(d, basCommit(d)) : d.hazirlik;
  let yeni: Agac = hazir ? d.hazirlik : d.dosyalar;
  const yollar: string[] = [];
  const baslar: string[] = [];
  for (const x of kalan)
    if (d.dosyalar[x] !== undefined || d.hazirlik[x] !== undefined)
      yollar.push(x);
    else baslar.push(cozumle(d, x));
  if (baslar[0]) eski = agacAl(d, baslar[0]);
  if (baslar[1]) yeni = agacAl(d, baslar[1]);
  if (!hazir && Object.keys(d.birlesme?.acik ?? {}).length)
    destekYok(
      cev(
        "Çakışma çözülürken dosyanın kendisine bak: cat ile aç, işaretleri sil, doğru metni bırak.",
      ),
    );
  return birlesim(eski, yeni)
    .filter(
      (y) =>
        eski[y] !== yeni[y] &&
        (!yollar.length || eslesen(yollar, y)) &&
        // İzlenmeyen dosya farka girmez.
        (baslar[1] || hazir || d.hazirlik[y] !== undefined),
    )
    .flatMap((y) => birlesikFark(y, eski[y], yeni[y]));
}

const DAL_ADI = /^(?![-/.])(?!.*(?:\.\.|\/\/|@\{))[^\s~^:?*[\\]+(?<![/.])$/;
function dalAc(d: Depo, ad: string, nereden?: string) {
  if (!DAL_ADI.test(ad)) dur(`fatal: '${ad}' is not a valid branch name`);
  if (d.dallar[ad]) dur(`fatal: a branch named '${ad}' already exists`);
  const k = nereden ? cozumle(d, nereden) : basCommit(d);
  if (k) d.dallar = { ...d.dallar, [ad]: k };
  return k;
}
function dal(d: Depo, a: string[]): string[] {
  const [x, y] = a;
  if (!x || x === "-a") {
    const k = basCommit(d);
    const bu = basDali(d);
    return [
      ...(bu ? [] : [`* (HEAD detached at ${kisa(k ?? "")})`]),
      ...sirali(Object.keys(d.dallar)).map(
        (b) => `${b === bu ? "*" : " "} ${b}`,
      ),
      ...(x && d.uzakBas ? ["  remotes/origin/HEAD -> origin/main"] : []),
      ...(x
        ? sirali(Object.keys(d.uzakDallar)).map((b) => `  remotes/${b}`)
        : []),
    ];
  }
  if (x === "-d" || x === "-D") {
    const ad = y ?? dur("fatal: branch name required");
    const k = d.dallar[ad];
    if (!k) return dur(`error: branch '${ad}' not found`);
    if (ad === basDali(d))
      dur(
        `error: cannot delete branch '${ad}' used by worktree at '${"/c/Users/Ada/proje"}'`,
      );
    // Dal bir uzak dalla eşleşiyorsa Git önce oraya gönderilip gönderilmediğine bakar.
    const uzakAd = d.izlenen[ad] ?? "";
    const uzak = d.uzakDallar[uzakAd];
    const bastaVar = atalar(d, basCommit(d)).has(k);
    const birlesti = uzak ? atalar(d, uzak).has(k) : bastaVar;
    if (x === "-d" && !birlesti)
      dur([
        ...(bastaVar
          ? [
              `warning: not deleting branch '${ad}' that is not yet merged to`,
              `         'refs/remotes/${uzakAd}', even though it is merged to HEAD`,
            ]
          : []),
        `error: the branch '${ad}' is not fully merged`,
        `hint: If you are sure you want to delete it, run 'git branch -D ${ad}'`,
        'hint: Disable this message with "git config set advice.forceDeleteBranch false"',
      ]);
    const { [ad]: _, ...kalan } = d.dallar;
    d.dallar = kalan;
    return [
      ...(x === "-d" && !bastaVar
        ? [
            `warning: deleting branch '${ad}' that has been merged to`,
            `         'refs/remotes/${uzakAd}', but not yet merged to HEAD`,
          ]
        : []),
      `Deleted branch ${ad} (was ${kisa(k)}).`,
    ];
  }
  if (x === "-m" || x === "-M") {
    const bu = basDali(d);
    const yeni = a[2] ?? y;
    const eski = a[2] ? y : bu;
    if (!yeni || !eski)
      return destekYok(cev("Kullanım: git branch -m yeni-ad"));
    if (d.dallar[yeni] && yeni !== eski && x === "-m")
      dur(`fatal: a branch named '${yeni}' already exists`);
    const { [eski]: k, ...kalan } = d.dallar;
    d.dallar = k ? { ...kalan, [yeni]: k } : kalan;
    if (eski === bu) d.bas = { dal: yeni };
    return [];
  }
  if (x.startsWith("-"))
    destekYok(cev("Sanal depo git branch için -a, -d, -D ve -m tanır."));
  if (!dalAc(d, x, y)) dur(`fatal: not a valid object name: '${basDali(d)}'`);
  return [];
}

function gecis(d: Depo, a: string[], komut: "switch" | "checkout"): string[] {
  const yeniMi = a[0] === (komut === "switch" ? "-c" : "-b");
  const ad = (yeniMi ? a[1] : a[0]) ?? "";
  if (!ad)
    dur(
      yeniMi
        ? `error: switch \`${komut === "switch" ? "c" : "b"}' requires a value`
        : "fatal: missing branch or commit argument",
    );
  const acik = Object.keys(d.birlesme?.acik ?? {});
  if (komut === "switch" && d.birlesme)
    dur([
      "fatal: cannot switch branch while merging",
      'Consider "git merge --quit" or "git worktree add".',
    ]);
  if (acik.length)
    dur([
      ...acik.map((y) => `${y}: needs merge`),
      "error: you need to resolve your current index first",
    ]);
  if (yeniMi) {
    dalAc(d, ad, a[2]);
    if (a[2]) {
      const hedef = agacAl(d, d.dallar[ad] ?? null);
      engelVarsaDur(d, hedef, "checkout");
      agacaGec(d, hedef);
      d.bas = { dal: ad };
      return [...degisenler(d), `Switched to a new branch '${ad}'`];
    }
    d.bas = { dal: ad };
    return [`Switched to a new branch '${ad}'`];
  }
  if (
    a.length > 1 &&
    a[0] !== "--detach" &&
    !(komut === "checkout" && a[0] === "--")
  )
    destekYok(cev("Tek bir dal adı yaz. Yeni dal için: git switch -c ad"));
  if (komut === "checkout" && a[0] === "--") return geriYukle(d, a.slice(1));
  const ayrik = a[0] === "--detach";
  const hedefAd = ayrik ? (a[1] ?? "HEAD") : ad;
  const uzakAd = `origin/${hedefAd}`;
  let ek: string[] = [];
  if (!ayrik && !d.dallar[hedefAd] && d.uzakDallar[uzakAd]) {
    d.dallar = { ...d.dallar, [hedefAd]: d.uzakDallar[uzakAd] };
    d.izlenen = { ...d.izlenen, [hedefAd]: uzakAd };
    ek = [`branch '${hedefAd}' set up to track '${uzakAd}'.`];
  }
  const dalMi = !ayrik && d.dallar[hedefAd] !== undefined;
  if (komut === "checkout" && hedefAd === "HEAD" && basDali(d))
    return degisenler(d);
  if (!dalMi && !ayrik && hedefAd === basDali(d))
    dur(`fatal: invalid reference: ${hedefAd}`);
  if (dalMi && hedefAd === basDali(d))
    return [...degisenler(d), `Already on '${hedefAd}'`, ...izlemeMetni(d)];
  if (!dalMi && komut === "checkout" && d.hazirlik[hedefAd] !== undefined) {
    const n = d.dosyalar[hedefAd] === d.hazirlik[hedefAd] ? 0 : 1;
    geriYukle(d, [hedefAd]);
    return [`Updated ${n} path${n === 1 ? "" : "s"} from the index`];
  }
  let k: string;
  try {
    k = dalMi ? (d.dallar[hedefAd] as string) : cozumle(d, hedefAd);
  } catch {
    return dur(
      komut === "switch"
        ? `fatal: invalid reference: ${hedefAd}`
        : `error: pathspec '${hedefAd}' did not match any file(s) known to git`,
    );
  }
  if (!dalMi && !ayrik && komut === "switch")
    dur([
      `fatal: a branch is expected, got ${d.etiketler[hedefAd] ? "tag" : "commit"} '${hedefAd}'`,
      "hint: If you want to detach HEAD at the commit, try again with the --detach option.",
    ]);
  const hedef = agacAl(d, k);
  engelVarsaDur(d, hedef, "checkout");
  const onceki = basCommit(d);
  const ayrikti = !basDali(d);
  agacaGec(d, hedef);
  d.bas = dalMi ? { dal: hedefAd } : { commit: k };
  const baslik = (x: string | null) =>
    `${kisa(x ?? "")} ${(x && d.commitler[x]?.mesaj.split("\n")[0]) || ""}`;
  const tasinan = degisenler(d);
  if (dalMi)
    return [
      ...tasinan,
      ...(ayrikti && onceki !== k
        ? [`Previous HEAD position was ${baslik(onceki)}`]
        : []),
      ...ek,
      `Switched to ${ek.length ? "a new " : ""}branch '${hedefAd}'`,
      ...(ek.length ? [] : izlemeMetni(d)),
    ];
  return [
    ...tasinan,
    ...(ayrikti
      ? onceki === k
        ? []
        : [`Previous HEAD position was ${baslik(onceki)}`]
      : komut === "checkout"
        ? [
            `Note: switching to '${hedefAd}'.`,
            "",
            "You are in 'detached HEAD' state. You can look around, make experimental",
            "changes and commit them, and you can discard any commits you make in this",
            "state without impacting any branches by switching back to a branch.",
            "",
            "If you want to create a new branch to retain commits you create, you may",
            "do so (now or later) by using -c with the switch command. Example:",
            "",
            "  git switch -c <new-branch-name>",
            "",
            "Or undo this operation with:",
            "",
            "  git switch -",
            "",
            "Turn off this advice by setting config variable advice.detachedHead to false",
            "",
          ]
        : []),
    `HEAD is now at ${baslik(k)}`,
  ];
}
/** Geçişte yanında taşınan yerel değişiklikler. */
function degisenler(d: Depo) {
  const bas = agacAl(d, basCommit(d));
  return birlesim(bas, d.hazirlik).flatMap((y) =>
    bas[y] === d.hazirlik[y] && d.hazirlik[y] === d.dosyalar[y]
      ? []
      : [
          `${d.dosyalar[y] === undefined || d.hazirlik[y] === undefined ? "D" : bas[y] === undefined ? "A" : "M"}\t${y}`,
        ],
  );
}

function geriYukle(d: Depo, a: string[]): string[] {
  let hazir = false;
  let calisma = false;
  let kaynak: string | null = null;
  const yollar: string[] = [];
  for (let i = 0; i < a.length; i++) {
    const x = a[i] as string;
    if (x === "--staged" || x === "-S") hazir = true;
    else if (x === "--worktree" || x === "-W") calisma = true;
    else if (x.startsWith("--source=")) kaynak = cozumle(d, x.slice(9));
    else if (x === "--source" || x === "-s") kaynak = cozumle(d, a[++i] ?? "");
    else if (x.startsWith("-") && x !== "--")
      destekYok(cev("Sanal depo git restore için --staged ve --source tanır."));
    else if (x !== "--") yollar.push(x);
  }
  if (!yollar.length) dur("fatal: you must specify path(s) to restore");
  if (!hazir) calisma = true;
  if (hazir && !basCommit(d)) dur("fatal: could not resolve 'HEAD'");
  const k: Agac = kaynak
    ? agacAl(d, kaynak)
    : hazir
      ? agacAl(d, basCommit(d))
      : d.hazirlik;
  const h: Record<string, string> = { ...d.hazirlik };
  const c: Record<string, string> = { ...d.dosyalar };
  const acik = d.birlesme?.acik ?? {};
  for (const y of yollar) {
    const l = birlesim(k, d.hazirlik).filter((x) => eslesen([y], x));
    if (!l.length) {
      if (acik[y] && !hazir) dur(`error: path '${y}' is unmerged`);
      if (y !== ".") bilinmiyor(y);
    }
    for (const x of l) {
      const v = k[x];
      if (hazir) {
        if (v === undefined) delete h[x];
        else h[x] = v;
      }
      if (calisma) {
        if (v === undefined) delete c[x];
        else c[x] = v;
      }
    }
  }
  d.hazirlik = h;
  d.dosyalar = c;
  return [];
}

function sifirla(d: Depo, a: string[]): string[] {
  const kip = a.find((x) => /^--(soft|mixed|hard)$/.test(x)) ?? "--mixed";
  const kalan = a.filter((x) => !/^--(soft|mixed|hard)$/.test(x) && x !== "--");
  if (kalan.some((x) => x.startsWith("-")))
    destekYok(
      cev("Sanal depo git reset için --soft, --mixed ve --hard tanır."),
    );
  // `git reset dosya`: dosyayı hazırlık alanından çıkarır.
  const dosya = kalan.filter((x) => d.hazirlik[x] !== undefined);
  if (dosya.length) {
    if (basCommit(d)) geriYukle(d, ["--staged", ...dosya]);
    else
      d.hazirlik = Object.fromEntries(
        Object.entries(d.hazirlik).filter(([y]) => !dosya.includes(y)),
      );
  } else {
    if (d.birlesme && kip === "--soft")
      dur("fatal: Cannot do a soft reset in the middle of a merge.");
    const bas = basCommit(d);
    if (!bas && !kalan[0]) {
      d.hazirlik = {};
      return [];
    }
    const k = cozumle(d, kalan[0] ?? "HEAD");
    const hedef = agacAl(d, k);
    if (kip === "--hard") {
      const c: Record<string, string> = { ...d.dosyalar };
      for (const y of birlesim(
        d.hazirlik,
        agacAl(d, bas),
        d.birlesme?.acik ?? {},
      ))
        delete c[y];
      d.dosyalar = { ...c, ...hedef };
    }
    if (kip !== "--soft") d.hazirlik = { ...hedef };
    d.birlesme = null;
    basTasi(d, k);
    if (kip === "--hard")
      return [
        `HEAD is now at ${kisa(k)} ${d.commitler[k]?.mesaj.split("\n")[0]}`,
      ];
    if (kip === "--soft") return [];
  }
  const l = durum(d).degisen;
  return l.length
    ? [
        "Unstaged changes after reset:",
        ...l.map(([y, t]) => `${t === "deleted" ? "D" : "M"}\t${y}`),
      ]
    : [];
}

/** Üç ağacı birleştirir; çakışan dosyalara işaret koyar. */
function agacBirlestir(
  d: Depo,
  taban: Agac,
  onlar: Agac,
  adlar: [string, string],
) {
  const biz = agacAl(d, basCommit(d));
  const sonuc: Record<string, string> = { ...biz };
  const hazirlik: Record<string, string> = { ...biz };
  const acik: Birlesme["acik"] = {};
  const l: string[] = [];
  for (const y of birlesim(taban, biz, onlar)) {
    const [t, b, o] = [taban[y], biz[y], onlar[y]];
    if (b === o || t === o) continue;
    if (t === b) {
      if (o === undefined) {
        delete sonuc[y];
        delete hazirlik[y];
      } else sonuc[y] = hazirlik[y] = o;
      continue;
    }
    if (b === undefined || o === undefined) {
      const [silen, tutan] = b === undefined ? adlar : [adlar[1], adlar[0]];
      acik[y] = b === undefined ? "deleted by us" : "deleted by them";
      sonuc[y] = (b ?? o) as string;
      delete hazirlik[y];
      l.push(
        `CONFLICT (modify/delete): ${y} deleted in ${silen} and modified in ${tutan}.  Version ${tutan} of ${y} left in tree.`,
      );
      continue;
    }
    const m = ucluBirlestir(t ?? "", b, o, adlar);
    l.push(`Auto-merging ${y}`);
    sonuc[y] = m.metin;
    if (m.cakisma) {
      acik[y] = t === undefined ? "both added" : "both modified";
      delete hazirlik[y];
      l.push(
        `CONFLICT (${t === undefined ? "add/add" : "content"}): Merge conflict in ${y}`,
      );
    } else hazirlik[y] = m.metin;
  }
  return { sonuc, hazirlik, acik, iletiler: l };
}
/** En yakın ortak ata. */
function ortakAta(d: Depo, a: string, b: string): string | null {
  const x = atalar(d, a);
  return gecmis(d, [b]).find((c) => x.has(c.kimlik))?.kimlik ?? null;
}
function birlestirmeyeUygunMu(d: Depo, hedef: Agac) {
  const bas = agacAl(d, basCommit(d));
  const h = birlesim(bas, d.hazirlik).filter((y) => bas[y] !== d.hazirlik[y]);
  if (h.length)
    dur([
      "error: Your local changes to the following files would be overwritten by merge:",
      `  ${h.join(" ")}`,
      "Merge with strategy ort failed.",
    ]);
  engelVarsaDur(d, hedef, "merge");
}

function birlestir(d: Depo, secenekler: string[], uzakAd?: string): string[] {
  // Sanal depoda ileti düzenleyicisi açılmaz; --no-edit yazılsa da sonuç aynıdır.
  const a = secenekler.filter((x) => x !== "--no-edit");
  if (a[0] === "--abort") {
    if (!d.birlesme)
      dur("fatal: There is no merge to abort (MERGE_HEAD missing).");
    sifirla(d, ["--hard"]);
    return [];
  }
  const ffYok = a[0] === "--no-ff";
  // Ad verilmezse dalın eşleştiği uzak dal birleştirilir.
  const dal = basDali(d);
  const ust = dal && d.izlenen[dal] ? `origin/${dal}` : "";
  const ad = (ffYok ? a[1] : a[0]) ?? ust;
  if (!ad)
    dur(
      dal
        ? "fatal: No remote for the current branch."
        : "fatal: No commit specified and merge.defaultToUpstream not set.",
    );
  if (ad.startsWith("-") || a.length > (ffYok ? 2 : 1))
    destekYok(
      cev("Sanal depo git merge için tek dal adı, --no-ff ve --abort tanır."),
    );
  if (d.birlesme)
    dur(
      Object.keys(d.birlesme.acik).length
        ? [
            `error: ${uzakAd ? "Pulling" : "Merging"} is not possible because you have unmerged files.`,
            "hint: Fix them up in the work tree, and then use 'git add/rm <file>'",
            "hint: as appropriate to mark resolution and make a commit.",
            "fatal: Exiting because of an unresolved conflict.",
          ]
        : [
            "fatal: You have not concluded your merge (MERGE_HEAD exists).",
            "Please, commit your changes before you merge.",
          ],
    );
  let k: string;
  try {
    k = cozumle(d, ad);
  } catch {
    return dur(`merge: ${ad} - not something we can merge`);
  }
  const bas = basCommit(d);
  if (!bas) {
    agacaGec(d, agacAl(d, k));
    basTasi(d, k);
    return [];
  }
  if (atalar(d, bas).has(k)) return ["Already up to date."];
  const eski = agacAl(d, bas);
  const hedef = agacAl(d, k);
  if (!ffYok && atalar(d, k).has(bas)) {
    try {
      engelVarsaDur(d, hedef, "merge");
    } catch (e) {
      if (e instanceof GitHatasi)
        dur([`Updating ${kisa(bas)}..${kisa(k)}`, ...e.satirlar]);
      throw e;
    }
    agacaGec(d, hedef);
    basTasi(d, k);
    return [
      `Updating ${kisa(bas)}..${kisa(k)}`,
      "Fast-forward",
      ...ozet(eski, hedef, true),
    ];
  }
  const ata = ortakAta(d, bas, k);
  if (!ata) dur("fatal: refusing to merge unrelated histories");
  const mesaj = uzakAd
    ? `Merge branch '${ad.replace(/^origin\//, "")}' of ${uzakAd}`
    : d.dallar[ad]
      ? `Merge branch '${ad}'`
      : d.uzakDallar[ad]
        ? `Merge remote-tracking branch '${ad}'`
        : `Merge commit '${ad}'`;
  const m = agacBirlestir(d, agacAl(d, ata), hedef, ["HEAD", uzakAd ? k : ad]);
  birlestirmeyeUygunMu(d, m.sonuc);
  const once = { ...d.hazirlik };
  agacaGec(d, m.sonuc);
  if (Object.keys(m.acik).length) {
    d.hazirlik = m.hazirlik;
    d.birlesme = {
      kimlik: k,
      ad: mesaj.replace(/^Merge branch '|'$/g, ""),
      acik: m.acik,
    };
    return dur([
      ...m.iletiler,
      "Automatic merge failed; fix conflicts and then commit the result.",
    ]);
  }
  void once;
  const hedefDal = basDali(d);
  const son =
    hedefDal && hedefDal !== "main" && hedefDal !== "master"
      ? `${mesaj} into ${hedefDal}`
      : mesaj;
  const c = commitYaz(d, m.sonuc, [bas, k], son, kimlikAl(d));
  basTasi(d, c.kimlik);
  return [
    ...m.iletiler,
    "Merge made by the 'ort' strategy.",
    ...ozet(eski, m.sonuc, true),
  ];
}

function geriAl(d: Depo, a: string[]): string[] {
  const ad = a.find((x) => !x.startsWith("-"));
  if (!ad || a.some((x) => x.startsWith("-") && x !== "--no-edit"))
    return destekYok(
      cev("Burada git revert için commit kimliğini yaz: git revert HEAD"),
    );
  const k = cozumle(d, ad);
  const c = d.commitler[k] as Commit;
  if (c.ebeveyn.length > 1)
    dur([
      `error: commit ${k} is a merge but no -m option was given.`,
      "fatal: revert failed",
    ]);
  const bas = basCommit(d) as string;
  const eski = agacAl(d, bas);
  if (birlesim(eski, d.hazirlik).some((y) => eski[y] !== d.hazirlik[y]))
    dur([
      "error: your local changes would be overwritten by revert.",
      "hint: commit your changes or stash them to proceed.",
      "fatal: revert failed",
    ]);
  const konu = c.mesaj.split("\n")[0] ?? "";
  const m = agacBirlestir(d, c.agac, agacAl(d, c.ebeveyn[0] ?? null), [
    "HEAD",
    `parent of ${kisa(k)} (${konu})`,
  ]);
  if (Object.keys(m.acik).length)
    destekYok(
      cev(
        "Bu değişikliğin üstüne aynı satırda başka değişiklik yapılmış; geri alma çakışıyor. Sanal depo geri alma çakışmasını göstermez. Önce son değişikliği geri al.",
      ),
    );
  try {
    engelVarsaDur(d, m.sonuc, "merge");
  } catch (e) {
    if (e instanceof GitHatasi) dur([...e.satirlar, "fatal: revert failed"]);
    throw e;
  }
  agacaGec(d, m.sonuc);
  const y = commitYaz(
    d,
    m.sonuc,
    [bas],
    `${/^Revert "/.test(konu) ? `Reapply "${konu.slice(8)}` : `Revert "${konu}"`}\n\nThis reverts commit ${k}.`,
    kimlikAl(d),
  );
  basTasi(d, y.kimlik);
  return [
    ...m.iletiler,
    `[${basDali(d) ?? "detached HEAD"} ${kisa(y.kimlik)}] ${y.mesaj.split("\n")[0]}`,
    ` Date: ${tarih(y.yazma)}`,
    ...ozet(eski, m.sonuc),
  ];
}

/** Tek bir commit'in değişikliğini bulunduğun dala yeni bir commit olarak uygular. */
function sec(d: Depo, a: string[]): string[] {
  const [ad] = a;
  if (!ad || a.length > 1 || ad.startsWith("-"))
    return destekYok(
      cev("Burada git cherry-pick tek bir commit alır: git cherry-pick kimlik"),
    );
  if (d.birlesme)
    destekYok(
      cev("Birleştirme sürerken cherry-pick yapılmaz; önce onu bitir."),
    );
  let k: string;
  try {
    k = cozumle(d, ad);
  } catch {
    return dur(`fatal: bad revision '${ad}'`);
  }
  const c = d.commitler[k] as Commit;
  const bas = basCommit(d);
  if (!bas) return destekYok(cev("Önce bu dalda bir commit oluştur."));
  if (c.ebeveyn.length > 1)
    dur([
      `error: commit ${k} is a merge but no -m option was given.`,
      "fatal: cherry-pick failed",
    ]);
  const eski = agacAl(d, bas);
  if (birlesim(eski, d.hazirlik).some((y) => eski[y] !== d.hazirlik[y]))
    dur([
      "error: your local changes would be overwritten by cherry-pick.",
      "hint: commit your changes or stash them to proceed.",
      "fatal: cherry-pick failed",
    ]);
  const konu = c.mesaj.split("\n")[0] ?? "";
  const m = agacBirlestir(d, agacAl(d, c.ebeveyn[0] ?? null), c.agac, [
    "HEAD",
    `${kisa(k)} (${konu})`,
  ]);
  if (Object.keys(m.acik).length)
    destekYok(
      cev(
        "Bu commit bulunduğun daldaki satırlarla çakışıyor. Gerçek Git burada durur; dosyayı düzeltip git cherry-pick --continue ya da --abort yazarsın. Sanal depo hiçbir şeyi değiştirmedi.",
      ),
    );
  if (agacKimligi(m.sonuc) === agacKimligi(eski))
    destekYok(
      cev(
        "Bu commit'in getirdiği değişiklik bulunduğun dalda zaten var; eklenecek bir şey yok. Sanal depo hiçbir şeyi değiştirmedi.",
      ),
    );
  try {
    engelVarsaDur(d, m.sonuc, "merge");
  } catch (e) {
    if (e instanceof GitHatasi)
      dur([...e.satirlar, "fatal: cherry-pick failed"]);
    throw e;
  }
  agacaGec(d, m.sonuc);
  const ben = kimlikAl(d);
  const y = commitYaz(d, m.sonuc, [bas], c.mesaj, c.yazar, c.yazma, ben);
  basTasi(d, y.kimlik);
  return [
    ...m.iletiler,
    `[${basDali(d) ?? "detached HEAD"} ${kisa(y.kimlik)}] ${konu}`,
    ...(c.yazar.ad !== ben.ad || c.yazar.eposta !== ben.eposta
      ? [` Author: ${c.yazar.ad} <${c.yazar.eposta}>`]
      : []),
    ` Date: ${tarih(y.yazma)}`,
    ...ozet(eski, m.sonuc),
  ];
}

const uzakYok = () =>
  dur([
    "fatal: 'origin' does not appear to be a git repository",
    "fatal: Could not read from remote repository.",
    "",
    "Please make sure you have the correct access rights",
    "and the repository exists.",
  ]);
function cek(d: Depo): string[] {
  const s = d.sunucu;
  if (!d.origin || !s) return uzakYok();
  const l = sirali(Object.keys(s.dallar)).flatMap((b) => {
    const eski = d.uzakDallar[`origin/${b}`];
    const yeni = s.dallar[b] as string;
    if (eski === yeni) return [];
    return [
      eski
        ? `   ${kisa(eski)}..${kisa(yeni)}  ${b.padEnd(10)} -> origin/${b}`
        : ` * [new branch]      ${b.padEnd(10)} -> origin/${b}`,
    ];
  });
  d.uzakDallar = Object.fromEntries(
    Object.entries(s.dallar).map(([b, k]) => [`origin/${b}`, k]),
  );
  d.uzakBas = Boolean(s.dallar.main);
  return l.length ? [`From ${s.adres.replace(/\.git$/, "")}`, ...l] : [];
}
function gonder(d: Depo, a: string[]): string[] {
  const izle = a.includes("-u") || a.includes("--set-upstream");
  if (a.some((x) => x === "-f" || x.startsWith("--force")))
    destekYok(
      cev(
        "Zorla gönderme (--force) arkadaşlarının commit'lerini silebilir. Sanal depo bunu yapmaz; önce git pull ile birleştir.",
      ),
    );
  const etiketAdlari = a.includes("--tags")
    ? sirali(Object.keys(d.etiketler))
    : a.slice(1).filter((x) => d.etiketler[x] && !d.dallar[x]);
  if (etiketAdlari.length || a.includes("--tags")) {
    const s = d.sunucu;
    if (!d.origin || !s) return uzakYok();
    if (a.some((x) => !["origin", "--tags", ...etiketAdlari].includes(x)))
      destekYok(
        cev("Etiketi tek başına gönder: git push origin v1.0.0 ya da --tags"),
      );
    const yeni = etiketAdlari.filter((x) => !s.etiketler?.[x]);
    if (!yeni.length) return ["Everything up-to-date"];
    d.sunucu = {
      ...s,
      etiketler: {
        ...s.etiketler,
        ...Object.fromEntries(yeni.map((x) => [x, d.etiketler[x] as Etiket])),
      },
    };
    return [
      `To ${s.adres}`,
      ...yeni.map((x) => ` * [new tag]         ${x} -> ${x}`),
    ];
  }
  const kalan = a.filter((x) => !x.startsWith("-"));
  if (kalan[1]?.includes(":"))
    destekYok(
      cev(
        "İki nokta (yerel:uzak) dalı uzakta başka bir adla gönderir. Sanal depo bunu yapmaz; dal adını tek başına yaz.",
      ),
    );
  const bu = basDali(d);
  if (!bu) return dur("fatal: You are not currently on a branch.");
  if (!d.origin && !kalan.length)
    dur([
      "fatal: No configured push destination.",
      "Either specify the URL from the command-line or configure a remote repository using",
      "",
      "    git remote add <name> <url>",
      "",
      "and then push using the remote name",
      "",
      "    git push <name>",
      "",
      "To push to multiple remotes at once, configure a remote group using",
      "",
      '    git config remotes.<groupname> "<remote1> <remote2>"',
      "",
      "and then push using the group name",
      "",
      "    git push <groupname>",
    ]);
  const s = d.sunucu;
  if (!d.origin || !s) return uzakYok();
  const hedef = kalan[1] ?? bu;
  if (kalan.length < 2 && !izle && !d.izlenen[bu])
    dur([
      `fatal: The current branch ${bu} has no upstream branch.`,
      "To push the current branch and set the remote as upstream, use",
      "",
      `    git push --set-upstream origin ${bu}`,
      "",
      "To have this happen automatically for branches without a tracking",
      "upstream, see 'push.autoSetupRemote' in 'git help config'.",
    ]);
  const k = d.dallar[hedef];
  if (!k)
    return dur([
      `error: src refspec ${hedef} does not match any`,
      `error: failed to push some refs to '${s.adres}'`,
    ]);
  const eski = s.dallar[hedef];
  const izler = () => {
    if (!izle) return [];
    d.izlenen = { ...d.izlenen, [hedef]: `origin/${hedef}` };
    return [`branch '${hedef}' set up to track 'origin/${hedef}'.`];
  };
  if (eski === k) return [...izler(), "Everything up-to-date"];
  if (eski && !atalar(d, k).has(eski)) {
    const biliniyor = d.uzakDallar[`origin/${hedef}`] === eski;
    dur([
      `To ${s.adres}`,
      ` ! [rejected]        ${hedef} -> ${hedef} (${biliniyor ? "non-fast-forward" : "fetch first"})`,
      `error: failed to push some refs to '${s.adres}'`,
      ...(biliniyor && hedef !== basDali(d)
        ? [
            "hint: Updates were rejected because a pushed branch tip is behind its remote",
            "hint: counterpart. If you want to integrate the remote changes, use 'git pull'",
            "hint: before pushing again.",
          ]
        : biliniyor
          ? [
              "hint: Updates were rejected because the tip of your current branch is behind",
              "hint: its remote counterpart. If you want to integrate the remote changes,",
              "hint: use 'git pull' before pushing again.",
            ]
          : [
              "hint: Updates were rejected because the remote contains work that you do not",
              "hint: have locally. This is usually caused by another repository pushing to",
              "hint: the same ref. If you want to integrate the remote changes, use",
              "hint: 'git pull' before pushing again.",
            ]),
      "hint: See the 'Note about fast-forwards' in 'git push --help' for details.",
    ]);
  }
  d.sunucu = { ...s, dallar: { ...s.dallar, [hedef]: k } };
  d.uzakDallar = { ...d.uzakDallar, [`origin/${hedef}`]: k };
  return [
    `To ${s.adres}`,
    eski
      ? `   ${kisa(eski)}..${kisa(k)}  ${hedef} -> ${hedef}`
      : ` * [new branch]      ${hedef} -> ${hedef}`,
    ...izler(),
  ];
}
function getir(d: Depo, a: string[]): string[] {
  const birlesik = a.includes("--no-rebase");
  const yalnizIleri = a.includes("--ff-only");
  const tabanla = a.includes("--rebase") || a.includes("-r");
  const secenek = a.filter((x) => x.startsWith("-"));
  if (
    secenek.length > 1 ||
    secenek.some(
      (x) => !["--no-rebase", "--ff-only", "--rebase", "-r"].includes(x),
    )
  )
    destekYok(
      cev(
        "Sanal depo git pull için --rebase, --no-rebase ve --ff-only tanır; birini seç.",
      ),
    );
  const bu = basDali(d);
  const kalan = a.filter((x) => !x.startsWith("-"));
  if (!d.origin) uzakYok();
  // Süren birleştirme varken Git uzak depoya hiç bakmaz.
  if (d.birlesme) birlestir(d, ["HEAD"], d.sunucu?.adres ?? "origin");
  if (tabanla) temizMi(d, "pull with rebase");
  const l = cek(d);
  const u = kalan[1] ? `origin/${kalan[1]}` : bu ? d.izlenen[bu] : undefined;
  if (!u || !bu)
    return dur([
      ...l,
      "There is no tracking information for the current branch.",
      "Please specify which branch you want to merge with.",
      "See git-pull(1) for details.",
      "",
      "    git pull <remote> <branch>",
      "",
      "If you wish to set tracking information for this branch you can do so with:",
      "",
      `    git branch --set-upstream-to=origin/<branch> ${bu}`,
    ]);
  const uzak = d.uzakDallar[u] as string;
  const bas = basCommit(d);
  const ayrisik = bas && !atalar(d, uzak).has(bas) && !atalar(d, bas).has(uzak);
  if (ayrisik && yalnizIleri)
    dur([
      ...l,
      "hint: Diverging branches can't be fast-forwarded, you need to either:",
      "hint:",
      "hint: \tgit merge --no-ff",
      "hint:",
      "hint: or:",
      "hint:",
      "hint: \tgit rebase",
      "hint:",
      'hint: Disable this message with "git config set advice.diverging false"',
      "fatal: Not possible to fast-forward, aborting.",
    ]);
  // Yalnız yeni commit varsa Git, --rebase yazılsa da dalı ileri sarar.
  if (tabanla && bas && !atalar(d, uzak).has(bas))
    return [...l, ...yenidenTabanla(d, [u])];
  if (ayrisik && !birlesik)
    dur([
      ...l,
      "hint: You have divergent branches and need to specify how to reconcile them.",
      "hint: You can do so by running one of the following commands sometime before",
      "hint: your next pull:",
      "hint:",
      "hint:   git config pull.rebase false  # merge",
      "hint:   git config pull.rebase true   # rebase",
      "hint:   git config pull.ff only       # fast-forward only",
      "hint:",
      'hint: You can replace "git config" with "git config --global" to set a default',
      "hint: preference for all repositories. You can also pass --rebase, --no-rebase,",
      "hint: or --ff-only on the command line to override the configured default per",
      "hint: invocation.",
      "fatal: Need to specify how to reconcile divergent branches.",
    ]);
  try {
    return [
      ...l,
      ...birlestir(d, [u], (d.sunucu?.adres ?? "").replace(/\.git$/, "")),
    ];
  } catch (e) {
    if (e instanceof GitHatasi && !e.bilgi) return dur([...l, ...e.satirlar]);
    throw e;
  }
}

function uzak(d: Depo, a: string[]): string[] {
  if (!a.length) return d.origin ? ["origin"] : [];
  if (a[0] === "-v")
    return d.origin
      ? [`origin\t${d.origin} (fetch)`, `origin\t${d.origin} (push)`]
      : [];
  if (a[0] === "add" && a[1] && a[2]) {
    if (a[1] !== "origin")
      destekYok(cev("Burada uzak deponun adı origin olmalı."));
    if (d.origin) dur("error: remote origin already exists.");
    d.origin = a[2];
    d.sunucu ??= { adres: a[2], dallar: {} };
    return [];
  }
  return destekYok(
    cev("Burada git remote -v ve git remote add origin adres kullanılır."),
  );
}

function ayar(d: Depo, a: string[]): string[] {
  const k = a.filter((x) => x !== "--global" && x !== "set" && x !== "get");
  const alan =
    k[0] === "user.name" ? "ad" : k[0] === "user.email" ? "eposta" : null;
  if (!alan)
    return destekYok(cev("Burada yalnız user.name ve user.email ayarlanır."));
  if (k[1] === undefined) {
    const v = d.kimlik[alan];
    return v ? [v] : dur([]);
  }
  d.kimlik = { ...d.kimlik, [alan]: k[1] };
  return [];
}

function cikar(d: Depo, a: string[]): string[] {
  const yalnizHazirlik = a.includes("--cached");
  // -f, kaydedilmemiş değişikliği olan dosyayı da siler; denetimler atlanır.
  const denetle =
    !yalnizHazirlik && !a.includes("-f") && !a.includes("--force");
  const yollar = a.filter((x) => !x.startsWith("-"));
  if (!yollar.length)
    dur("fatal: No pathspec was given. Which files should I remove?");
  const bas = agacAl(d, basCommit(d));
  const h: Record<string, string> = { ...d.hazirlik };
  const c: Record<string, string> = { ...d.dosyalar };
  const acik = { ...d.birlesme?.acik };
  const l: string[] = [];
  for (const y of yollar) {
    if (acik[y]) {
      // Bir tarafın sildiği dosyada Git ek uyarı yazmaz.
      if (acik[y].startsWith("both")) l.push(`${y}: needs merge`);
      l.push(`rm '${y}'`);
      delete acik[y];
      if (!yalnizHazirlik) delete c[y];
      continue;
    }
    if (h[y] === undefined)
      dur(`fatal: pathspec '${y}' did not match any files`);
    if (denetle && h[y] !== bas[y] && c[y] !== undefined && c[y] !== h[y])
      dur([
        "error: the following file has staged content different from both the",
        "file and the HEAD:",
        `    ${y}`,
        "(use -f to force removal)",
      ]);
    if (denetle && h[y] !== bas[y])
      dur([
        "error: the following file has changes staged in the index:",
        `    ${y}`,
        "(use --cached to keep the file, or -f to force removal)",
      ]);
    if (denetle && c[y] !== undefined && c[y] !== h[y])
      dur([
        "error: the following file has local modifications:",
        `    ${y}`,
        "(use --cached to keep the file, or -f to force removal)",
      ]);
    delete h[y];
    if (!yalnizHazirlik) delete c[y];
    l.push(`rm '${y}'`);
  }
  d.hazirlik = h;
  d.dosyalar = c;
  if (d.birlesme) d.birlesme = { ...d.birlesme, acik };
  return l;
}

function kopyala(d: Depo, a: string[]): string[] {
  const [adres, ad = (adres ?? "").replace(/^.*\//, "").replace(/\.git$/, "")] =
    a;
  if (!adres) dur("fatal: You must specify a repository to clone.");
  const s = d.sunucu;
  if (d.kurulu)
    destekYok(
      cev("Zaten bir deponun içindesin. Kopyalamayı boş bir klasörde dene."),
    );
  if (!s || adres !== s.adres)
    return destekYok(
      cev(
        "Burada internet yok; yalnız örnek adres kopyalanır: {0}",
        s?.adres ?? ADRES,
      ),
    );
  if (d.kopya)
    dur(
      `fatal: destination path '${d.kopya}' already exists and is not an empty directory.`,
    );
  d.kopya = ad;
  return [`Cloning into '${ad}'...`];
}
function klasoreGir(d: Depo, ad: string | undefined): string[] {
  const s = d.sunucu;
  if (!d.kopya || !s || ad?.replace(/\/$/, "") !== d.kopya)
    return dur(`bash: cd: ${ad ?? ""}: No such file or directory`);
  const ana = s.dallar.main ? "main" : (Object.keys(s.dallar)[0] ?? "main");
  const k = s.dallar[ana];
  d.kopya = null;
  d.kurulu = true;
  d.origin = s.adres;
  d.uzakDallar = Object.fromEntries(
    Object.entries(s.dallar).map(([b, x]) => [`origin/${b}`, x]),
  );
  d.uzakBas = ana === "main" && k !== undefined;
  d.dallar = k ? { [ana]: k } : {};
  d.bas = { dal: ana };
  d.izlenen = { [ana]: `origin/${ana}` };
  d.etiketler = { ...s.etiketler };
  d.dosyalar = { ...agacAl(d, k ?? null) };
  d.hazirlik = { ...d.dosyalar };
  return [];
}

type Islem = (d: Depo, a: string[]) => string[];
const GIT: Record<string, Islem> = {
  status: (d, a) => {
    if (a.length) destekYok(cev("Burada git status seçeneksiz kullanılır."));
    return durumMetni(d);
  },
  add: ekle,
  commit: kaydet,
  log: gunluk,
  diff: farkGoster,
  branch: dal,
  switch: (d, a) => gecis(d, a, "switch"),
  checkout: (d, a) => gecis(d, a, "checkout"),
  merge: (d, a) => birlestir(d, a),
  restore: geriYukle,
  reset: sifirla,
  revert: geriAl,
  "cherry-pick": sec,
  show: goster,
  tag: etiket,
  stash: zula,
  rebase: yenidenTabanla,
  rm: cikar,
  remote: uzak,
  push: gonder,
  fetch: (d) => cek(d),
  pull: getir,
};
export const GIT_KOMUTLARI = [
  "init",
  "clone",
  "config",
  ...Object.keys(GIT),
] as const;
export const KABUK_KOMUTLARI = [
  "pwd",
  "ls",
  "cat",
  "echo",
  "touch",
  "cp",
  "mv",
  "rm",
  "cd",
];

/** Uzun yazılan seçenekler; ikisi de aynı işi yapar. */
const UZUN_SECENEK: Record<string, Record<string, string>> = {
  switch: { "--create": "-c" },
  branch: { "--delete": "-d", "--move": "-m", "--all": "-a" },
  remote: { "--verbose": "-v" },
  tag: { "--annotate": "-a", "--message": "-m", "--delete": "-d" },
  commit: { "--message": "-m", "--all": "-a" },
};

function git(d: Depo, a: string[]): string[] {
  const [alt = "", ...uzun] = a;
  const kalan = uzun.map((x) => UZUN_SECENEK[alt]?.[x] ?? x);
  if (alt === "--version") return ["git version 2.56.1.windows.1"];
  if (alt === "config") return ayar(d, kalan);
  if (alt === "clone") return kopyala(d, kalan);
  if (alt === "init") {
    const yeni = !d.kurulu;
    const i = kalan.indexOf("-b");
    if (kalan.length && i !== 0)
      destekYok(
        cev("Burada git init seçeneksiz ya da -b main ile kullanılır."),
      );
    if (yeni && kalan[1]) d.bas = { dal: kalan[1] };
    d.kurulu = true;
    return [
      `${yeni ? "Initialized empty" : "Reinitialized existing"} Git repository in C:/Users/Ada/proje/.git/`,
    ];
  }
  const f = GIT[alt];
  if (!f)
    return destekYok(
      cev(
        "Sanal depo “git {0}” komutunu tanımıyor. Tanıdıkları: {1}",
        alt,
        GIT_KOMUTLARI.join(", "),
      ),
    );
  if (!d.kurulu)
    dur("fatal: not a git repository (or any of the parent directories): .git");
  return f(d, kalan);
}

/** Bir satırlık komutu işler. Verilen depo değişmez; yeni durum döner. */
export function calistir(depo: Depo, satir: string): Sonuc {
  const d: Depo = { ...depo };
  try {
    const s = satir.trim();
    if (!s || s.startsWith("#")) return { depo, cikti: [], hata: false };
    // Yönlendirme yalnız tırnak dışındaysa sayılır.
    const y = /^((?:[^"'>]|"[^"]*"|'[^']*')*?)(>>?)\s*(\S+)\s*$/.exec(s);
    const [komut = "", ...a] = sozcukle(y ? (y[1] ?? "") : s);
    if (
      !y &&
      /(^|\s)(&&|\|\||\||;)(\s|$)/.test(s.replace(/"[^"]*"|'[^']*'/g, ""))
    )
      destekYok(cev("Komutları tek tek yaz; her satırda bir komut."));
    if (y && komut !== "echo")
      destekYok(cev("Burada dosyaya yalnız echo ile yazılır."));
    const yaz = (yol: string, metin: string) => {
      d.dosyalar = { ...d.dosyalar, [yol]: metin };
      return [] as string[];
    };
    let l: string[];
    if (komut === "git") l = git(d, a);
    else if (komut === "ls") {
      const gizli = a.includes("-a") || a.includes("-A");
      l = [
        ...new Set(
          birlesim(d.dosyalar).map((x) => {
            const i = x.indexOf("/");
            return i < 0 ? x : `${x.slice(0, i)}/`;
          }),
        ),
        ...(d.kopya ? [`${d.kopya}/`] : []),
      ].filter((x) => gizli || !x.startsWith("."));
      if (gizli && d.kurulu) l.unshift(".git/");
    } else if (komut === "pwd") l = ["/c/Users/Ada/proje"];
    else if (komut === "cat") {
      l = a.flatMap((x) => {
        const v = d.dosyalar[x];
        return v === undefined
          ? dur(`cat: ${x}: No such file or directory`)
          : v.replace(/\n$/, "").split("\n");
      });
    } else if (komut === "echo") {
      const m = `${a.join(" ")}\n`;
      const yol = y?.[3]?.replace(/^["']|["']$/g, "") ?? "";
      l = y
        ? yaz(yol, y[2] === ">>" ? (d.dosyalar[yol] ?? "") + m : m)
        : [m.trimEnd()];
    } else if (komut === "touch") {
      for (const x of a) yaz(x, d.dosyalar[x] ?? "");
      l = [];
    } else if (komut === "cp" || komut === "mv") {
      const [kaynak = "", hedef = ""] = a;
      if (a.length !== 2 || a.some((x) => x.startsWith("-") || x === "."))
        destekYok(
          cev("Burada {0} iki dosya adı alır: {0} eski.txt yeni.txt", komut),
        );
      const v = d.dosyalar[kaynak];
      if (v === undefined) {
        if (Object.keys(d.dosyalar).some((x) => x.startsWith(`${kaynak}/`)))
          destekYok(cev("Burada {0} klasörle değil, dosyayla çalışır.", komut));
        dur(`${komut}: cannot stat '${kaynak}': No such file or directory`);
      }
      // Hedef var olan bir klasörse dosya adıyla onun içine konur.
      const klasor = hedef.replace(/\/$/, "");
      const yeni = Object.keys(d.dosyalar).some((x) =>
        x.startsWith(`${klasor}/`),
      )
        ? `${klasor}/${kaynak.split("/").at(-1)}`
        : hedef;
      if (yeni.endsWith("/"))
        destekYok(cev("Burada hedef olarak bir dosya adı yaz."));
      if (yeni === kaynak)
        dur(
          komut === "cp"
            ? `cp: '${kaynak}' and '${yeni}' are the same file`
            : `mv: '${kaynak}' and '${yeni}' are the same file`,
        );
      const c: Record<string, string> = { ...d.dosyalar, [yeni]: v as string };
      if (komut === "mv") delete c[kaynak];
      d.dosyalar = c;
      l = [];
    } else if (komut === "rm") {
      const c: Record<string, string> = { ...d.dosyalar };
      for (const x of a.filter((z) => !z.startsWith("-"))) {
        const v = Object.keys(c).filter((z) => eslesen([x], z));
        if (!v.length || x === ".")
          dur(`rm: cannot remove '${x}': No such file or directory`);
        for (const z of v) delete c[z];
      }
      d.dosyalar = c;
      l = [];
    } else if (komut === "cd") l = klasoreGir(d, a[0]);
    else
      return {
        depo,
        cikti: [
          cev(
            "“{0}” burada yok. git ile başlayan komutları ve şunları yazabilirsin: {1}",
            komut,
            KABUK_KOMUTLARI.join(", "),
          ),
        ],
        hata: true,
        bilgi: true,
      };
    return { depo: d, cikti: l, hata: false };
  } catch (e) {
    if (!(e instanceof GitHatasi)) throw e;
    // Çakışma gibi durumlarda komut hata verir ama deponun durumu değişir.
    return {
      depo: e.bilgi ? depo : d,
      cikti: e.satirlar,
      hata: true,
      ...(e.bilgi ? { bilgi: true } : {}),
    };
  }
}

/** Takım arkadaşı aynı uzak depoya bir commit gönderir. */
export function arkadasGonder(
  depo: Depo,
  yol: string,
  icerik: string,
  mesaj: string,
  dalAdi = "main",
): Depo {
  const d: Depo = { ...depo };
  const s = d.sunucu ?? { adres: ADRES, dallar: {} };
  const bas = s.dallar[dalAdi] ?? s.dallar.main;
  const c = commitYaz(
    d,
    { ...agacAl(d, bas ?? null), [yol]: icerik },
    bas ? [bas] : [],
    mesaj,
    DENIZ,
  );
  d.sunucu = { ...s, dallar: { ...s.dallar, [dalAdi]: c.kimlik } };
  return d;
}

/** Ders ve soru betiği: komut satırı ya da arkadaşın commit'i. */
export type Adim =
  | string
  | { arkadas: [yol: string, icerik: string, mesaj: string, dal?: string] };
/** Betikteki adımın ekranda görünen hâli. */
export const adimMetni = (a: Adim): string =>
  typeof a === "string"
    ? a
    : `# Deniz uzak depoya gönderdi: “${a.arkadas[2]}” (${a.arkadas[0]})`;
export function adimIsle(d: Depo, a: Adim): Sonuc {
  if (typeof a === "string") return calistir(d, a);
  return { depo: arkadasGonder(d, ...a.arkadas), cikti: [], hata: false };
}
export const isle = (l: readonly Adim[], bas = bosDepo()): Depo =>
  l.reduce((d, a) => adimIsle(d, a).depo, bas);
