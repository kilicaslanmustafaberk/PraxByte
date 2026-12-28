import { cev } from "../dil/index.ts";
/**
 * Ders yardımcısı (0.9.5): hazır seçenekler ve serbest soru. Bu dosyada yapay zekâ yoktur. Her yanıt dersin kendi
 * metninden, hata rehberinden, soru bankasından ya da öğrencinin kaydından gelir ve dayandığı dersi gösterir.
 * Uygun içerik yoksa yanıt uydurulmaz, bunu söyler.
 */

import { hataMaddesi } from "../cpplab/hataRehberi.ts";
import {
  desteklenmeyenler,
  hedefOnerisi,
  yazimNotlari,
} from "../cpplab/yapi.ts";
import { gitHatasi } from "../gitdepo/hataRehberi.ts";
import { jsHatasi } from "../jslab/hataAciklama.ts";
import { asmHatasi } from "../lab/hataRehberi.ts";
import { cHatasi } from "../lessons/c/hataRehberi.ts";
import { CATALOG, dersDili, type LessonMeta } from "../lessons/catalog.ts";
import type { OnBilgi } from "../lessons/harita.ts";
import {
  KARSILASTIRMALAR,
  type KarsilastirmaDili,
} from "../lessons/karsilastirmalar.ts";
import { pyHatasi } from "../lessons/python/hataRehberi.ts";
import type { LessonContent, Section } from "../lessons/types.ts";
import { hataAcikla } from "../sqlortam/hataAciklama.ts";
import {
  type Bulgu,
  cssDenetle,
  htmlDenetle,
  tarayiciDestegi,
} from "../weblab/denetle.ts";
import type { Baglam, YardimDili } from "./baglam.ts";
import {
  adBolumleri,
  dersKaynaklari,
  type Kaynak,
  kaynakSec,
} from "./cekirdek.ts";
import { konusmaDersi } from "./konusma.ts";
import { satirAcikla } from "./satir.ts";

export const SECENEKLER = [
  "basit",
  "ayrinti",
  "gunluk",
  "satir",
  "tumu",
  "cikti",
  "hata",
  "ipucu",
  "ornek",
  "degerlendir",
  "soru",
  "benzer",
  "once",
  "tekrar",
  "fark",
] as const;
export type Secenek = (typeof SECENEKLER)[number];

export type Parca =
  | { tur: "metin"; metin: string }
  | { tur: "baslik"; metin: string }
  | { tur: "kod"; kod: string; dil: YardimDili };
export interface Yanit {
  parcalar: Parca[];
  /** Dayandığı dersler; ekranda bağlantı olur. */
  dersler: string[];
  /** Yanıtın nereden geldiği. */
  dayanak: "ders" | "rehber" | "kod" | "kayit" | "yok";
}

export const dilAdi: Record<YardimDili, string> = {
  cpp: "C++",
  c: "C",
  elektronik: "Arduino (C++) ve temel elektronik",
  donanim: "Bilgisayar donanımı",
  asm8086: "Assembly",
  tsql: "SQL",
  javascript: "JavaScript",
  web: "HTML ve CSS",
  git: "Git",
  python: "Python",
};
export const dersAdi = (id: string) =>
  CATALOG.find((l) => l.id === id)?.title ?? id;

const m = (metin: string): Parca => ({ tur: "metin", metin });
const b = (metin: string): Parca => ({ tur: "baslik", metin });
const yok = (metin: string): Yanit => ({
  parcalar: [m(metin)],
  dersler: [],
  dayanak: "yok",
});

/** Yazılan metin kod satırı mı, hata iletisi mi, soru mu olduğu anlaşılsın diye dili de dikkate alınır. */
export interface Istek {
  baglam: Baglam | null;
  ders: LessonContent | null;
  dil: YardimDili | undefined;
  /** Öğrencinin kutuya yazdığı metin; boş olabilir. */
  metin: string;
  /** Aynı seçeneğe kaçıncı kez basıldı (0'dan). Sıradaki örnek ya da ipucu bununla seçilir. */
  sira: number;
}

const kodluBolumler = (d: LessonContent): Section[] =>
  [...d.intro, ...d.details].filter((s) => s.code?.length && !s.compileError);

function basit(i: Istek): Yanit {
  const d = i.ders;
  if (!d)
    return yok(
      cev("Önce yukarıdan bir ders seç; o dersi sade biçimde özetleyeyim."),
    );
  const ilk = d.intro.find((s) => s.paragraphs.length);
  return {
    parcalar: [
      m(d.why),
      ...(ilk ? [b(ilk.heading), ...ilk.paragraphs.slice(0, 2).map(m)] : []),
      ...(d.terms.length ? [b(cev("Bilmen gereken sözcükler"))] : []),
      ...d.terms.slice(0, 4).map((t) => m(`${t.tr} (${t.en}): ${t.meaning}`)),
    ],
    dersler: [d.id],
    dayanak: "ders",
  };
}

/** Dersin ayrıntı bölümleri; her basışta sıradaki iki bölüm gelir. */
function ayrinti(i: Istek): Yanit {
  const d = i.ders;
  if (!d || !i.dil)
    return yok(
      cev("Önce yukarıdan bir ders seç; o dersi ayrıntılı biçimde anlatayım."),
    );
  const l = d.details.filter((s) => s.paragraphs.length);
  if (!l.length) return basit(i);
  const sayfa = Math.ceil(l.length / 2);
  const n = i.sira % sayfa;
  const { dil } = i;
  return {
    parcalar: [
      ...l
        .slice(n * 2, n * 2 + 2)
        .flatMap((s): Parca[] => [
          b(s.heading),
          ...s.paragraphs.map(m),
          ...(s.code?.length
            ? [{ tur: "kod", kod: s.code.join("\n"), dil } as const]
            : []),
        ]),
      ...(sayfa > 1
        ? [m(cev("{0} / {1}. Devamı için düğmeye yeniden bas.", n + 1, sayfa))]
        : []),
    ],
    dersler: [d.id],
    dayanak: "ders",
  };
}

/** Çıktıyı uydurmaz: kod çalıştırılmadan sonucu bilinemez. */
function cikti(i: Istek): Yanit {
  const kod = i.metin.trim() || i.baglam?.kod?.() || "";
  if (!kod.trim())
    return yok(
      cev(
        "Çıktısını konuşacağımız bir kod göremiyorum. Bir laboratuvar dosyası aç ya da kodu aşağıdaki kutuya yapıştır.",
      ),
    );
  return yok(
    cev(
      "Çıktıyı en güvenilir biçimde çalıştırmak gösterir. Önce değişkenleri satır satır kâğıda yazıp tahmin et, sonra laboratuvarda “Çalıştır” düğmesiyle karşılaştır. Satırların ne yaptığı için “Kodu satır satır anlat” seçeneğini kullanabilirsin.",
    ),
  );
}

function gunluk(i: Istek): Yanit {
  const d = i.ders;
  if (!d)
    return yok(
      cev(
        "Önce yukarıdan bir ders seç; konunun nerede kullanıldığını göstereyim.",
      ),
    );
  const l = d.realWorld;
  const s = l[i.sira % Math.max(1, l.length)];
  return {
    parcalar: [...(s ? [m(s)] : []), b(cev("Ne zaman işine yarar?")), m(d.use)],
    dersler: [d.id],
    dayanak: "ders",
  };
}

function satir(i: Istek): Yanit {
  const dil = i.dil;
  if (!dil)
    return yok(
      cev(
        "Satırın hangi dilde olduğunu anlamam için yukarıdan bir eğitim seç.",
      ),
    );
  const kod = i.baglam?.kod?.() ?? "";
  const no = i.baglam?.satir?.() ?? 1;
  const s = i.metin.trim() || (kod.split("\n")[no - 1] ?? "").trim();
  if (!s)
    return yok(
      kod
        ? cev(
            "İmleç boş bir satırda. İmleci açıklanmasını istediğin satıra koy ya da satırı aşağıdaki kutuya yaz.",
          )
        : cev(
            "Açıklanmasını istediğin kod satırını aşağıdaki kutuya yaz ve bu düğmeye yeniden bas.",
          ),
    );
  const a = satirAcikla(s.split("\n")[0] ?? "", dil);
  if (!a)
    return {
      parcalar: [
        { tur: "kod", kod: s, dil },
        m(
          cev(
            "Bu satır için hazır bir açıklamam yok. Satırdaki bir sözcüğü sorarsan ilgili dersi bulabilirim.",
          ),
        ),
      ],
      dersler: [],
      dayanak: "yok",
    };
  return {
    parcalar: [
      ...(i.metin.trim() ? [] : [b(cev("{0}. satır", no))]),
      { tur: "kod", kod: s.split("\n")[0] ?? "", dil },
      m(a.metin),
    ],
    dersler: [a.ders],
    dayanak: "kod",
  };
}

const TUM_EN_COK = 30;
/** Kodun tanınan her satırını sırayla anlatır; tanınmayan satırı atladığını söyler. */
function tumu(i: Istek): Yanit {
  const { dil } = i;
  const kod = i.metin.trim() || i.baglam?.kod?.() || "";
  if (!dil || !kod.trim())
    return yok(
      cev(
        "Satır satır anlatmam için bir kod dosyası aç ya da kodu aşağıdaki kutuya yapıştır.",
      ),
    );
  const l = kod
    .split("\n")
    .map((s, n) => ({ s: s.trim(), n: n + 1 }))
    .filter((x) => /[\p{L}\p{N}]/u.test(x.s));
  const bilinen = l.flatMap((x) => {
    const a = satirAcikla(x.s, dil);
    return a ? [{ ...x, a }] : [];
  });
  if (!bilinen.length)
    return yok(
      cev(
        "Bu kodda hazır açıklaması olan bir satır bulamadım. Bir sözcüğü tek başına sorarsan ilgili dersi gösterebilirim.",
      ),
    );
  const gosterilen = bilinen.slice(0, TUM_EN_COK);
  const kalan = l.length - gosterilen.length;
  return {
    parcalar: [
      ...gosterilen.flatMap((x): Parca[] => [
        { tur: "kod", kod: x.s, dil },
        m(cev("{0}. satır: {1}", x.n, x.a.metin)),
      ]),
      ...(kalan
        ? [
            m(
              cev(
                "{0} satır atlandı: hazır açıklaması yok ya da liste çok uzun. O satırları tek tek sorabilirsin.",
                kalan,
              ),
            ),
          ]
        : []),
    ],
    dersler: [...new Set(gosterilen.map((x) => x.a.ders))].slice(0, 4),
    dayanak: "kod",
  };
}

const webBulgulari = (kod: string): Bulgu[] =>
  /^\s*</.test(kod)
    ? htmlDenetle(kod)
    : typeof CSS === "undefined"
      ? []
      : cssDenetle(kod, tarayiciDestegi);

/** Uygulamanın kesin bildiği hata: satır, satırın kodu, neden, geçerli değerler ve küçük düzeltme. */
export function olguYaniti(
  g: Baglam | null,
  dil: YardimDili | undefined,
): Yanit | null {
  const o = g?.olgu?.();
  if (!o || !dil || !g?.hata?.()) return null;
  const no = g.hataSatiri?.();
  const s = no ? (g.kod?.().split("\n")[no - 1] ?? "").trim() : "";
  const ders =
    o.ders ??
    hataRehberinden({
      baglam: null,
      ders: null,
      dil,
      metin: g.hata() ?? "",
      sira: 0,
    }).dersler[0] ??
    (s ? satirAcikla(s, dil)?.ders : undefined);
  return {
    parcalar: [
      ...(no ? [b(cev("Hatanın bulunduğu satır: {0}", no))] : []),
      ...(s ? [{ tur: "kod", kod: s, dil } as const] : []),
      b(cev("Neden oldu?")),
      m(o.neden),
      ...(o.duzeltme
        ? [
            b(cev("Düzeltilmiş küçük örnek")),
            { tur: "kod", kod: o.duzeltme, dil } as const,
          ]
        : []),
    ],
    dersler: ders ? [ders] : [],
    dayanak: "kod",
  };
}

function hata(i: Istek): Yanit {
  const olgu = i.metin.trim() ? null : olguYaniti(i.baglam, i.dil);
  if (olgu) return olgu;
  const y = hataRehberinden(i);
  const no = i.metin.trim() ? null : i.baglam?.hataSatiri?.();
  const s = no ? (i.baglam?.kod?.().split("\n")[no - 1] ?? "").trim() : "";
  if (!no || !s || !i.dil || y.dayanak === "yok") return y;
  return {
    ...y,
    parcalar: [
      b(cev("Hatanın bulunduğu satır: {0}", no)),
      { tur: "kod", kod: s, dil: i.dil },
      ...y.parcalar,
    ],
  };
}
function hataRehberinden(i: Istek): Yanit {
  const ileti = i.metin.trim() || i.baglam?.hata?.() || "";
  if (i.dil === "web") {
    const kod = i.metin.trim() || i.baglam?.kod?.() || "";
    const l = webBulgulari(kod);
    if (l.length)
      return {
        parcalar: l
          .slice(0, 5)
          .flatMap((x) => [b(cev("{0}. satır", x.satir)), m(x.metin)]),
        dersler: ["web.w07-sayfayi-denetlemek"],
        dayanak: "kod",
      };
    if (!ileti)
      return yok(
        cev(
          "HTML ve CSS hata iletisi vermez; tarayıcı tanımadığını atlar. Yazımda sorun görmedim. Kuralın öğeyi seçtiğini ve başka bir kuralın onu geçmediğini denetle.",
        ),
      );
  }
  if (!ileti) {
    const kod = i.baglam?.kod?.() ?? "";
    const u = i.dil === "cpp" ? desteklenmeyenler(kod) : [];
    if (u.length)
      return {
        parcalar: u
          .slice(0, 3)
          .flatMap((x) => [
            b(cev("{0}. satır: {1}", x.satir, x.baslik)),
            m(x.metin),
          ]),
        dersler: [],
        dayanak: "kod",
      };
    return yok(
      cev(
        "Şu an görünen bir hata iletisi yok. Kodunu çalıştır ya da aldığın iletiyi aşağıdaki kutuya yapıştır.",
      ),
    );
  }
  if (i.dil === "javascript" || i.dil === "web") {
    const a = jsHatasi(ileti);
    if (a)
      return {
        parcalar: [b(a.ad), m(a.anlam), m(a.neden)],
        dersler: a.ders ? [a.ders] : [],
        dayanak: "rehber",
      };
  }
  if (i.dil === "git") {
    const a = gitHatasi(ileti);
    if (a)
      return {
        parcalar: [
          b(a.ad),
          m(a.anlam),
          m(a.neden),
          { tur: "kod", kod: a.dogru, dil: "git" },
        ],
        dersler: [a.ders],
        dayanak: "rehber",
      };
  }
  if (i.dil === "python") {
    const a = pyHatasi(ileti);
    if (a)
      return {
        parcalar: [
          b(a.ad),
          m(a.anlam),
          m(cev("Olası neden: {0}", a.neden)),
          b(cev("Hatalı ve doğru yazım")),
          { tur: "kod", kod: a.yanlis, dil: "python" },
          { tur: "kod", kod: a.dogru, dil: "python" },
        ],
        dersler: [a.ders],
        dayanak: "rehber",
      };
  }
  if (i.dil === "tsql") {
    const a = hataAcikla(
      { kod: "sql", ileti, satir: null, sutun: null },
      [],
      i.baglam?.kod?.() ?? "",
    );
    return {
      parcalar: [b(a.baslik), m(a.neden), m(a.oneri)],
      dersler: a.ders ? [a.ders] : [],
      dayanak: "rehber",
    };
  }
  const h = ileti
    .split("\n")
    .map((s) =>
      i.dil === "asm8086"
        ? asmHatasi(s)
        : i.dil === "cpp" || i.dil === "elektronik"
          ? hataMaddesi(s)
          : i.dil === "c"
            ? cHatasi(s)
            : undefined,
    )
    .find(Boolean);
  if (!h || !i.dil)
    return yok(
      cev(
        "Bu ileti hata rehberinde yok. İletide geçen satır numarasına git; o satırda ve bir üstünde eksik işaret ya da yanlış yazılmış ad ara.",
      ),
    );
  return {
    parcalar: [
      b(h.ad),
      m(h.anlam),
      m(cev("Olası neden: {0}", h.neden)),
      b(cev("Hatalı ve doğru yazım")),
      { tur: "kod", kod: h.yanlis, dil: i.dil },
      { tur: "kod", kod: h.dogru, dil: i.dil },
    ],
    dersler: [h.ders],
    dayanak: "rehber",
  };
}

/** İpuçları genelden özele sırayla açılır; çözüm bu yolla hiç gösterilmez. */
function ipucu(i: Istek): Yanit {
  const u = i.baglam?.uygulama;
  const l =
    i.baglam?.ipuclari ??
    u?.adimlar.flatMap((a) => a.ipuclari.map((x) => `${a.ad}: ${x}`));
  if (l?.length) {
    const n = Math.min(i.sira, l.length - 1);
    return {
      parcalar: [
        b(`${n + 1}. ipucu`),
        m(l[n] ?? ""),
        m(
          n === l.length - 1
            ? cev("Yazılmış ipuçlarının sonuncusu bu.")
            : cev("Yetmezse düğmeye yeniden bas."),
        ),
      ],
      dersler: u ? u.dersler.slice(0, 2).map(([id]) => id) : [],
      dayanak: "ders",
    };
  }
  const d = i.ders;
  if (!d?.mistakes.length)
    return yok(
      cev("İpucu verebilmem için bir uygulamayı, SQL görevini ya da dersi aç."),
    );
  const h = d.mistakes[i.sira % d.mistakes.length];
  return {
    parcalar: [
      m(cev("Bu konuda en çok şuna takılınıyor:")),
      b(h?.mistake ?? ""),
      m(h?.why ?? ""),
    ],
    dersler: [d.id],
    dayanak: "ders",
  };
}

function ornek(i: Istek): Yanit {
  const d = i.ders;
  if (!d || !i.dil)
    return yok(
      cev(
        "Önce yukarıdan bir ders seç; o dersin örneklerini sırayla göstereyim.",
      ),
    );
  const l = kodluBolumler(d);
  const s = l[i.sira % Math.max(1, l.length)];
  if (!s?.code) return yok(cev("Bu derste ayrı bir kod örneği yok."));
  return {
    parcalar: [
      b(s.heading),
      { tur: "kod", kod: s.code.join("\n"), dil: i.dil },
      ...s.paragraphs.slice(0, 2).map(m),
      ...(l.length > 1
        ? [
            m(
              cev(
                "Bu derste {0} örnek var; düğmeye yeniden basınca sıradaki gelir.",
                l.length,
              ),
            ),
          ]
        : []),
    ],
    dersler: [d.id],
    dayanak: "ders",
  };
}

function degerlendir(i: Istek): Yanit {
  const kod = i.metin.trim() || i.baglam?.kod?.() || "";
  if (!kod.trim())
    return yok(
      cev(
        "Değerlendirecek kod göremiyorum. Bir uygulama ya da laboratuvar dosyası aç veya kodunu kutuya yapıştır.",
      ),
    );
  const u = i.baglam?.uygulama;
  if (i.dil === "tsql")
    return yok(
      cev(
        "Sorgunun doğruluğunu ancak çalıştırmak gösterir. SQL çalışma alanında “Çözümümü değerlendir”, uygulamada “Örnek tablolarda dene” düğmesi sorgunu gerçek tablolarla sınar.",
      ),
    );
  if (i.dil === "asm8086")
    return yok(
      cev(
        "Assembly çözümünü “Çalıştır ve denetle” düğmesi eğitim modelinde gerçekten çalıştırır ve beklenen değerlerle karşılaştırır. Hata alırsan “Bu hatayı neden aldım?” seçeneğini kullan.",
      ),
    );
  if (i.dil === "javascript")
    return yok(
      u
        ? cev(
            "“Kodumu denetle” düğmesi kodunu ayrı bir motorda gerçekten çalıştırır ve beklenen sonuçlarla karşılaştırır. Geçmeyen sınama olursa iletisini bana sorabilirsin.",
          )
        : cev(
            "Kodunun sonucunu görmek için laboratuvarda “Çalıştır” düğmesini kullan. Beklediğin çıktıyla karşılaştır; farklıysa ilk ayrılan satırdan başla.",
          ),
    );
  if (i.dil === "web")
    return yok(
      cev(
        "Web laboratuvarındaki “Görevleri denetle” düğmesi sayfanı gerçekten çizip ölçer. Kendi sayfanda “Denetim” sekmesi yazım sorunlarını, “Öğeler ve ölçüler” sekmesi kutu ölçülerini gösterir.",
      ),
    );
  if (i.dil === "git")
    return yok(
      cev(
        "Komutun sonucunu Git laboratuvarında dene: sanal depo her komuttan sonra commit çizgisini ve dosyaların yerini gösterir. Görevlerde koşulların sağlanıp sağlanmadığını da görürsün.",
      ),
    );
  if (i.dil === "python")
    return yok(
      cev(
        "Kodunun sonucunu görmek için Python laboratuvarında “Çalıştır” düğmesini kullan; Python uygulamanın içindedir. Beklediğin çıktıyla karşılaştır. Farklıysa “Adım adım izle” ile değişkenlerin değerine bak. Hata çıkarsa iletinin son satırını buraya yapıştır.",
      ),
    );
  if (i.dil !== "cpp")
    return yok(
      cev("Bu dildeki kodu yalnız çalıştırarak değerlendirebilirsin."),
    );
  const uyari = desteklenmeyenler(kod);
  const oneri = u
    ? hedefOnerisi(kod, {
        dersler: u.dersler.map(([id]) => id),
        cozum: u.cozum.join("\n"),
        alternatif: u.alternatif.kod.join("\n"),
      })
    : null;
  const notlar = yazimNotlari(kod);
  return {
    parcalar: [
      m(
        cev(
          "Kodun çalıştırılmadı; yalnız yazımına bakıldı. Sonucunun doğru olduğunu bu inceleme göstermez.",
        ),
      ),
      ...uyari.flatMap((x) => [
        b(cev("{0}. satır: {1}", x.satir, x.baslik)),
        m(x.metin),
      ]),
      ...(oneri ? [b(cev("Bu çalışmanın konusu")), m(oneri)] : []),
      ...notlar.map(m),
      ...(uyari.length || oneri || notlar.length
        ? []
        : [
            m(
              cev(
                "Yazımda dikkat çekici bir şey görmedim. Örnek girişlerle deneyip çıktını karşılaştır.",
              ),
            ),
          ]),
    ],
    dersler: u ? u.dersler.slice(0, 2).map(([id]) => id) : [],
    dayanak: "kod",
  };
}

function fark(i: Istek): Yanit {
  const aranan = i.metin.trim();
  const l = KARSILASTIRMALAR;
  const kaynak = l.map((k) => ({
    kimlik: k.id,
    dersId: k.id,
    baslik: k.baslik,
    metin: `${k.amac} ${k.fark}`,
  }));
  const bulunan = aranan
    ? kaynakSec(kaynak, aranan, 1)[0]?.kimlik
    : l.find((k) => Object.values(k.diller).some((x) => x.ders === i.ders?.id))
        ?.id;
  const k = l.find((x) => x.id === bulunan);
  if (!k)
    return yok(
      aranan
        ? cev(
            "Bu konuda hazır bir karşılaştırma yok. Değişken, koşul, döngü, dizi ya da fonksiyon gibi bir konu yaz.",
          )
        : cev(
            "Karşılaştırmak istediğin konuyu kutuya yaz: örneğin “döngü” ya da “değişken”.",
          ),
    );
  const y = (d: KarsilastirmaDili): Parca[] => {
    const x = k.diller[d];
    if (!x) return [];
    return [
      b(dilAdi[d]),
      m(x.aciklama),
      ...(x.kod
        ? [{ tur: "kod", kod: x.kod.join("\n"), dil: d } as const]
        : []),
    ];
  };
  // Öğrencinin çalıştığı dil önce gelir; öteki diller karşılaştırma için ardından gösterilir.
  const diller = (
    ["cpp", "python", "javascript", "c", "asm8086", "tsql"] as const
  )
    .filter((d) => k.diller[d])
    .sort((a, c) => Number(c === i.dil) - Number(a === i.dil))
    .slice(0, 4);
  return {
    parcalar: [
      b(k.baslik),
      m(k.fark),
      ...diller.flatMap(y),
      m(cev("Sık yanılgı: {0}", k.yanilgi)),
    ],
    dersler: diller.flatMap((d) => k.diller[d]?.ders ?? []),
    dayanak: "ders",
  };
}

/** Kayda, haritaya ve soru bankasına bakan seçenekler (`soru`, `benzer`, `tekrar`, `once`) ekranda ayrı işlenir. */
export function yanitla(
  s: Exclude<Secenek, "soru" | "benzer" | "tekrar" | "once">,
  i: Istek,
): Yanit {
  return {
    basit,
    ayrinti,
    cikti,
    gunluk,
    satir,
    tumu,
    hata,
    ipucu,
    ornek,
    degerlendir,
    fark,
  }[s](i);
}

/** Dersin müfredattaki ön bilgileri; tamamlananlar ayrı yazılır. Hiçbir ders kilitli değildir. */
export function onceYaniti(
  ders: LessonContent | null,
  harita: OnBilgi,
  biten: ReadonlySet<string>,
): Yanit {
  if (!ders)
    return yok(
      cev(
        "Önce yukarıdan bir ders seç; o derse hazırlayan konuları söyleyeyim.",
      ),
    );
  const on = harita[ders.id] ?? [];
  const l = CATALOG.filter((x) => on.includes(x.id));
  if (!l.length)
    return {
      parcalar: [
        m(
          cev(
            "Bu ders için önceden bilmen gereken bir konu yok. Başlayabilirsin.",
          ),
        ),
      ],
      dersler: [ders.id],
      dayanak: "ders",
    };
  const eksik = l.filter((x) => !biten.has(x.id));
  const satirlar = (x: LessonMeta[]) =>
    x.map((d) => m(`${d.title}: ${d.summary}`));
  return {
    parcalar: [
      ...(eksik.length
        ? [b(cev("Önce şunlara bakman yararlı olur")), ...satirlar(eksik)]
        : [m(cev("Bu derse hazırlayan konuların hepsini tamamlamışsın."))]),
      ...(eksik.length && eksik.length < l.length
        ? [
            m(
              cev(
                "Tamamladıkların: {0}",
                l
                  .filter((x) => biten.has(x.id))
                  .map((x) => x.title)
                  .join(", "),
              ),
            ),
          ]
        : []),
      m(cev("Bu bir öneridir; istersen doğrudan bu dersle başlayabilirsin.")),
    ],
    dersler: (eksik.length ? eksik : l).map((x) => x.id).slice(0, 5),
    dayanak: "ders",
  };
}

const NIYET: [RegExp, Secenek][] = [
  [/(satır satır|her satırı)/, "tumu"],
  [
    /^(bu|şu|bu satır|bu kod|burası)( kod| satır)? (ne işe yarı|ne yapı|ne demek|nedir)/,
    "satir",
  ],
  [/(bu hata|neden hata|niye hata|hata neden|hatayı neden)/, "hata"],
  [/(ipucu ver|ipucu$|ipucu ister)/, "ipucu"],
  [/(başka|bir|yeni) örnek (ver|göster|yaz)/, "ornek"],
  [/((daha )?(basit|kolay|sade)( bir)? (anlat|açıkla|dil))/, "basit"],
  [/(daha )?ayrıntılı( bir)?( biçimde)? (anlat|açıkla)/, "ayrinti"],
  [
    /(bu kod|bunun|kodun)( ne)? (çıktısı|ekrana ne|çıktı)|ekrana ne yazar$/,
    "cikti",
  ],
  [/(önce|öncesinde) (hangi|ne) .*(ders|konu|öğren|çalış|bil)/, "once"],
  [/benzer (bir )?soru/, "benzer"],
  [/soru sor/, "soru"],
  [/(neyi|hangi konuyu|hangi dersi) tekrar/, "tekrar"],
];
/**
 * Kutuya yazılan cümle hazır seçeneklerden birini istiyorsa onu bulur. Yalnız kısa ve açık kalıplar tanınır;
 * konu adı geçen soru ders aramasına gider.
 */
export function niyet(soru: string): Secenek | null {
  const s = soru
    .trim()
    .toLocaleLowerCase("tr")
    .replace(/[?!.]+$/, "");
  if (s.length > 60 || s.includes("\n")) return null;
  return NIYET.find(([r]) => r.test(s))?.[1] ?? null;
}

const yuklenen = new Map<string, Promise<Kaynak[]>>();
/** Bir eğitimin bütün ders metni; ilk serbest soruda bir kez yüklenir. */
export function dilKaynaklari(dil: YardimDili): Promise<Kaynak[]> {
  const eski = yuklenen.get(dil);
  if (eski) return eski;
  const p = Promise.all(
    CATALOG.filter((l) => l.course.id === dil).map(async (l: LessonMeta) =>
      dersKaynaklari(await l.load(), l.title),
    ),
  ).then((l) => l.flat());
  p.catch(() => yuklenen.delete(dil));
  yuklenen.set(dil, p);
  return p;
}

/**
 * Soruya dayanak olacak bölümler. Terimin ya da dersin tam adı yazıldıysa önce onun tanımı; günlük söyleyiş
 * tanınırsa o dersin girişi ve en yakın bölümü; ikisi de değilse sözcük araması.
 */
export function soruKaynaklari(kaynaklar: Kaynak[], soru: string): Kaynak[] {
  const ad = adBolumleri(kaynaklar, soru).slice(0, 2);
  if (ad.length)
    return [
      ...ad,
      ...kaynakSec(kaynaklar, soru).filter((k) => !ad.includes(k)),
    ].slice(0, 3);
  const dil = kaynaklar[0] && dersDili(kaynaklar[0].dersId);
  const ders = dil && konusmaDersi(dil, soru);
  if (ders === "") return [];
  const l = ders ? kaynaklar.filter((k) => k.dersId === ders) : [];
  const giris = l[0];
  if (!giris) return kaynakSec(kaynaklar, soru);
  const yakin = kaynakSec(l, soru, 3, true).find((k) => k !== giris) ?? l[1];
  return yakin ? [giris, yakin] : [giris];
}

/**
 * Modele verilen bölümler: öğrenciye gösterilenlerden geniştir. İlk bölümün dersinin girişi de eklenir; tek
 * başına bir terim tanımı, "farkı ne" sorusuna yetmez.
 */
export function modelKaynaklari(
  kaynaklar: Kaynak[],
  soru: string,
  enCok = 6,
): Kaynak[] {
  const l = soruKaynaklari(kaynaklar, soru);
  const ilk = l[0];
  if (!ilk) return [];
  const ders = kaynaklar.filter((k) => k.dersId === ilk.dersId);
  return [
    ...new Set([
      ...l,
      ...kaynakSec(ders, soru, 2, true),
      ...kaynakSec(kaynaklar, soru, enCok - 2),
      ...ders.slice(0, 3),
    ]),
  ].slice(0, enCok);
}

/** Konunun öteki dillerdeki karşılıkları; model yalnız bu hazır ve denetlenmiş metni karşılaştırır. */
export function farkKaynaklari(yazilan: string, ders?: string): Kaynak[] {
  const y = yanitla("fark", {
    baglam: null,
    ders: ders ? ({ id: ders } as LessonContent) : null,
    dil: undefined,
    metin: yazilan,
    sira: 0,
  });
  if (y.dayanak === "yok") return [];
  const metin = y.parcalar
    .map((p) => (p.tur === "kod" ? p.kod : p.metin))
    .join("\n");
  return y.dersler.slice(0, 1).map((id) => ({
    kimlik: `${id}#karsilastirma`,
    dersId: id,
    baslik: cev("Diller arası karşılaştırma"),
    metin,
  }));
}

/** Serbest soru: en uygun ders bölümleri olduğu gibi gösterilir; yeni cümle üretilmez. */
export function soruYaniti(kaynaklar: Kaynak[], soru: string): Yanit {
  const l = soruKaynaklari(kaynaklar, soru);
  if (!l.length)
    return yok(
      cev(
        "Bu konu derslerde yok ya da sorunu tanıyamadım. Konunun adını tek başına yazmayı dene: örneğin “referans” ya da “LEFT JOIN”.",
      ),
    );
  return {
    parcalar: l.flatMap((k) => [
      b(k.baslik),
      m(
        k.metin.length > 700
          ? `${k.metin.slice(0, 700).replace(/\s+\S*$/, "")}…`
          : k.metin,
      ),
    ]),
    dersler: [...new Set(l.map((k) => k.dersId))],
    dayanak: "ders",
  };
}
