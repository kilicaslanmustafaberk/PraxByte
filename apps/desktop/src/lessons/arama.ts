/**
 * Eğitim ve sözlük araması (0.8.8). Tümü çevrimdışıdır; dizindeki başlık, özet, bölüm ve terimlere
 * bakar. Türkçe harfler sadeleştirilir: "isaretci" ile "işaretçi" aynı sonucu verir.
 */
import type { LessonMeta } from "./catalog.ts";
import type { Dizin } from "./dizin.ts";
import type { Terim } from "./terimler.ts";

/** Küçük harf, Türkçe harflerin sade karşılığı, noktalama yerine boşluk ("C++" ve "::" korunur). */
export function sade(s: string): string {
  return s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^\p{L}\p{N}+#&*<>=_@:]+/gu, " ")
    .trim();
}

/** Dersler arası eş anlamlılar; her satır aynı kavramdır. Terimlerin iki dildeki adı ayrıca eşleşir. */
const ESLER = [
  ["dizi", "array", "vector", "vektor"],
  ["isaretci", "pointer", "gosterge"],
  ["referans", "reference", "basvuru"],
  ["birlestirme", "join"],
  ["dongu", "loop", "while", "for"],
  ["kosul", "if", "karar", "condition"],
  ["fonksiyon", "function", "islev"],
  ["yordam", "procedure", "subroutine", "alt program"],
  ["yigin", "stack"],
  ["kuyruk", "queue"],
  ["bellek", "memory", "hafiza"],
  ["yazmac", "register", "kaydedici"],
  ["bayrak", "flag"],
  ["kesme", "interrupt"],
  ["kaydirma", "shift"],
  ["carpma", "mul"],
  ["bolme", "div"],
  ["toplama", "add"],
  ["cikarma", "sub"],
  ["sinif", "class"],
  ["nesne", "object"],
  ["kurucu", "constructor", "yapici"],
  ["yikici", "destructor"],
  ["kalitim", "inheritance", "miras"],
  ["cok bicimlilik", "polymorphism", "polimorfizm"],
  ["kapsulleme", "encapsulation"],
  ["sablon", "template"],
  ["istisna", "exception", "try catch"],
  ["metin", "string"],
  ["degisken", "variable"],
  ["sabit", "const", "constant"],
  ["ozyineleme", "recursion", "rekursif"],
  ["agac", "tree"],
  ["bagli liste", "linked list"],
  ["siralama", "sort", "order by"],
  ["dizin", "index", "indeks"],
  ["gorunum", "view"],
  ["tetikleyici", "trigger"],
  ["sakli yordam", "stored procedure"],
  ["anahtar", "key"],
  ["birincil anahtar", "primary key"],
  ["yabanci anahtar", "foreign key"],
  ["sorgu", "query"],
  ["gruplama", "group by"],
  ["alt sorgu", "subquery"],
  ["kilitlenme", "deadlock"],
  ["normallestirme", "normalization", "normalizasyon"],
  ["tarih", "date"],
  ["ortalama", "avg", "average"],
  ["javascript", "js"],
  // Öğrencinin gündelik sözcüğü ile derste geçen ad (0.9.5).
  ["buton", "dugme", "button"],
  ["font", "yazi tipi"],
  ["renk", "arka plan", "color", "background"],
  ["telefon", "mobil", "duyarli", "responsive"],
  ["animasyon", "gecis", "hareket", "animation", "transition"],
  ["resim", "gorsel", "image"],
  ["menu", "nav", "gezinme"],
  ["link", "baglanti", "url"],
  ["ortala", "ortalamak", "flexbox", "margin auto"],
  ["kullanicidan veri alma", "kullanicidan veri okuma", "klavye girisi", "cin"],
  ["ekrana yazdirma", "ekrana yazma", "cout", "konsol"],
  ["rastgele", "random", "sayi uretme"],
  ["settimeout", "bekletme", "zamanlayici", "asenkron"],
  ["internet", "fetch", "api istegi", "sunucudan veri"],
  ["olay", "event", "tiklama", "click", "addeventlistener"],
  ["mod alma", "mod", "bolumunden kalan", "kalan"],
  ["sql injection", "sql enjeksiyonu", "enjeksiyon", "guvenli kod"],
  ["performans", "hizlandirma", "karmasiklik", "yavas kod", "sorgu plani"],
  ["split", "metin bolme", "metin islemleri"],
  ["limit", "top", "ilk n satir", "sayfalama"],
  ["donanim", "port", "led", "buzzer", "mikrodenetleyici", "arduino"],
];

/** Sözcük başı çakışan ama farklı kavramlar: "dizi" araması "dizin"i (index) getirmesin. */
const AYRI = new Map([["dizi", /^dizin/]]);

/** Sözcüğün metindeki en iyi eşleşmesi: alanın tamamı 1.2, sözcük 1, baştan 0.7, içeriden 0.3. */
function eslesme(metin: string, aranan: string): number {
  if (!metin || !aranan) return 0;
  if (metin === aranan) return 1.2;
  if (` ${metin} `.includes(` ${aranan} `)) return 1;
  let en = 0;
  if (aranan.includes(" "))
    return aranan.length >= 4 && metin.includes(aranan) ? 0.7 : 0;
  for (const s of metin.split(" ")) {
    if (AYRI.get(aranan)?.test(s)) continue;
    if (aranan.length >= 2 && s.startsWith(aranan)) return 0.7;
    if (aranan.length >= 3 && s.includes(aranan)) en = 0.3;
  }
  return en;
}

/** Sorgunun parçaları; her parça kendisi ve (daha düşük ağırlıkla) eş anlamlılarıyla aranır. */
function parcalar(sorgu: string): [string, number][][] {
  const q = sade(sorgu);
  if (!q) return [];
  const genislet = (x: string): [string, number][] => [
    [x, 1],
    ...ESLER.filter((g) => g.includes(x)).flatMap((g) =>
      g.filter((y) => y !== x).map((y): [string, number] => [y, 0.8]),
    ),
  ];
  if (ESLER.some((g) => g.includes(q))) return [genislet(q)];
  return q.split(" ").map(genislet);
}

/** Bütün parçalar bir alanda bulunmalıdır; bulunamazsa 0. */
function puanla(
  alanlar: [string, number][],
  aranan: [string, number][][],
): number {
  let toplam = 0;
  for (const secenekler of aranan) {
    let en = 0;
    for (const [metin, agirlik] of alanlar)
      for (const [s, katsayi] of secenekler)
        en = Math.max(en, agirlik * katsayi * eslesme(metin, s));
    if (!en) return 0;
    toplam += en;
  }
  return toplam;
}

export interface AramaKaydi {
  ders: LessonMeta;
  alanlar: [string, number][];
}

export function aramaDizini(
  dersler: LessonMeta[],
  dizin: Dizin,
  terimler: Terim[],
): AramaKaydi[] {
  const dersTerimleri = new Map<string, string[]>();
  for (const t of terimler)
    for (const id of t.dersler) {
      const l = dersTerimleri.get(id) ?? [];
      l.push(t.en, t.tr, ...(t.es ?? []));
      dersTerimleri.set(id, l);
    }
  return dersler.map((ders) => ({
    ders,
    alanlar: [
      [sade(ders.title), 10],
      ...(dersTerimleri.get(ders.id) ?? []).map((x): [string, number] => [
        sade(x),
        6,
      ]),
      [sade(ders.module.title), 5],
      ...(dizin.dersler[ders.id]?.basliklar ?? []).map(
        (x): [string, number] => [sade(x), 4],
      ),
      [sade(ders.summary), 3],
      [sade(ders.course.title), 2],
    ],
  }));
}

/** Uyan dersler; eşit puanda öğretim sırası korunur. */
export function dersAra(kayitlar: AramaKaydi[], sorgu: string): LessonMeta[] {
  const p = parcalar(sorgu);
  if (!p.length) return kayitlar.map((k) => k.ders);
  // "c++ dizi" gibi eğitim adı taşıyan sorgu yalnız o eğitimde arar; başka dersin karşılaştırma cümlesi araya girmez.
  const q = ` ${sade(sorgu)} `;
  const egitim = kayitlar.find((k) =>
    q.includes(` ${sade(k.ders.course.title)} `),
  )?.ders.course.id;
  return kayitlar
    .map((k, i) => ({ k, i, puan: puanla(k.alanlar, p) }))
    .filter((x) => x.puan > 0 && (!egitim || x.k.ders.course.id === egitim))
    .sort((a, b) => b.puan - a.puan || a.i - b.i)
    .map((x) => x.k.ders);
}

export type SozlukSirasi = "tr" | "en";

/** Uyan terimler. Sorgu yoksa alfabetik; varsa adı en iyi uyan önce, eşitlerde alfabetik. */
export function terimAra(
  terimler: Terim[],
  sorgu: string,
  dil: string,
  sira: SozlukSirasi,
): Terim[] {
  const p = parcalar(sorgu);
  return terimler
    .filter((t) => !dil || t.dil === dil)
    .map((t) => ({
      t,
      puan: p.length
        ? puanla(
            [
              [sade(t.tr), 10],
              [sade(t.en), 10],
              // Anahtar, İngilizce adın parantezsiz hâlidir: "foreign key (FK)" → "foreign key".
              [sade(t.anahtar.slice(t.dil.length + 1)), 10],
              ...(t.es ?? []).map((x): [string, number] => [sade(x), 9]),
              [sade(t.anlam), 2],
            ],
            p,
          )
        : 1,
    }))
    .filter((x) => x.puan > 0)
    .sort(
      (a, b) =>
        b.puan - a.puan ||
        a.t[sira].localeCompare(b.t[sira], sira, { sensitivity: "base" }) ||
        a.t.dil.localeCompare(b.t.dil),
    )
    .map((x) => x.t);
}
