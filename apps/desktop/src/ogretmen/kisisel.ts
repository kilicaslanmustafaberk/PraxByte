import { cev } from "../dil/index.ts";
/**
 * Öğrencinin kendi çalışmasıyla ilgili sorular (0.9.9): "Bugün ne çalışmalıyım?", "Bu hafta ne yaptım?" gibi.
 * Yanıt modelden gelmez; bu bilgisayardaki kayıttan sayılır ve modele gönderilmez. Kayıt yoksa bunu söyler.
 */
import type { LessonMeta } from "../lessons/catalog.ts";
import { donemOzeti } from "../lessons/donem.ts";
import type { OgrenmeDurumu } from "../lessons/durum.ts";
import { zayifKonular } from "../lessons/zayif.ts";
import type { SoruKaydi } from "../sorular/kayit.ts";
import { type Oneri, tumOneriler } from "../start/oneri.ts";
import type { Yanit } from "./yardimci.ts";

export type KisiselSoru = "bugun" | "hafta" | "zayif" | "nerede" | "ilerleme";

const KALIP: [RegExp, KisiselSoru][] = [
  [
    /(bugün|şimdi|sırada|bundan sonra) (ne|hangi|neyi).*(çalış|öğren|yap|geç|var)|ne çalış(malı|ayım|sam)|nereden (başla|devam)/,
    "bugun",
  ],
  [
    /(bu|son|geçen) (hafta|yedi gün|7 gün).*(ne|kaç|nasıl)|haftalık (özet|rapor)/,
    "hafta",
  ],
  [
    /(zayıf|zorlandığım|zorlanıyorum|eksik) ?(olduğum|konu|yan|taraf|nokta)?|hangi konu.*(zorlan|kötü|eksiğ)|en çok (nerede|neyi|neyde|hangi).*(yanlış|hata|zorlan)/,
    "zayif",
  ],
  [
    /(nerede|hangi derste) kal(dım|mış)|en son (ne|hangi|neye|nerede)/,
    "nerede",
  ],
  [
    /kaç (ders|konu|soru) (bitir|tamam|çöz)|ne kadar ilerle|ilerlemem/,
    "ilerleme",
  ],
];
/** Yalnız öğrencinin kendisiyle ilgili kısa sorular; konu sorusu ders aramasına gider. */
export function kisiselNiyet(soru: string): KisiselSoru | null {
  const s = soru
    .trim()
    .toLocaleLowerCase("tr")
    .replace(/[?!.]+$/, "");
  if (s.length > 70 || s.includes("\n")) return null;
  // "eksik noktalı virgül" gibi teknik sorular kişisel değildir.
  const n = KALIP.find(([r]) => r.test(s))?.[1] ?? null;
  return n === "zayif" && !/(m|ım|im|um|üm|yım|yim)( |$)|zorlan/.test(s)
    ? null
    : n;
}

export interface KisiselGirdi {
  durum: OgrenmeDurumu;
  dersler: readonly LessonMeta[];
  /** Eğitim başına soru bankası kaydı. */
  banka: readonly SoruKaydi[];
  /** Kaldığı eğitimdeki sıradaki ders. */
  siradaki: LessonMeta | null;
  /** O eğitimde yeniden sorulma vakti gelen soru. */
  vakti: number;
  simdi: number;
}

function oneriMetni(o: Oneri): { metin: string; ders?: string } | null {
  switch (o.tur) {
    case "yanlis":
      return {
        metin: cev(
          "Son yanıtı yanlış kalan {0} sorun var. Kısa bir ısınma için önce onları yeniden çöz.",
          o.sayi,
        ),
      };
    case "vakti":
      return {
        metin: cev("Yeniden çözme vakti gelen {0} soru var.", o.sayi),
      };
    case "onkosul":
      return {
        metin: cev(
          "{0}: {1} dersinden önce geliyor ve tamamlanmamış.",
          o.ders.title,
          o.sonra.title,
        ),
        ders: o.ders.id,
      };
    case "tekrar":
      return {
        metin: cev("{0}: {1} gündür açmadın.", o.ders.title, o.gun),
        ders: o.ders.id,
      };
    case "yerimi":
      return {
        metin: cev("{0}: yer imi koymuş, bitirmemişsin.", o.ders.title),
        ders: o.ders.id,
      };
    default:
      return null;
  }
}

export function kisiselYanit(s: KisiselSoru, g: KisiselGirdi): Yanit {
  const { durum } = g;
  const ad = new Map(g.dersler.map((l) => [l.id, l.title]));
  const biten = durum.progress.filter((p) => p.completed && ad.has(p.lessonId));
  const yanit = (parcalar: string[], dersler: string[] = []): Yanit => ({
    parcalar: [
      ...parcalar.map((metin) => ({ tur: "metin" as const, metin })),
      {
        tur: "metin",
        metin: cev(
          "Bu yanıt yalnız bu bilgisayardaki çalışma kaydından hazırlandı.",
        ),
      },
    ],
    dersler: [...new Set(dersler)].slice(0, 5),
    dayanak: "kayit",
  });
  const bos = !durum.history.length && !durum.activity.length && !biten.length;
  const kayitYok = (metin: string): Yanit => ({
    parcalar: [{ tur: "metin", metin }],
    dersler: g.siradaki ? [g.siradaki.id] : [],
    dayanak: "yok",
  });
  if (bos)
    return kayitYok(
      cev(
        "Henüz bir çalışma kaydın yok; bu yüzden kişisel bir şey söyleyemem. Bir ders açıp birkaç soru çözünce buna yanıt verebilirim.",
      ),
    );
  if (s === "bugun") {
    const l = tumOneriler({
      durum,
      dersler: g.dersler,
      siradaki: g.siradaki?.id ?? null,
      uygulamalar: [],
      baslandi: () => false,
      vakti: g.vakti,
      simdi: g.simdi,
    })
      .flatMap((o) => oneriMetni(o) ?? [])
      .slice(0, 3);
    return yanit(
      [
        ...l.map((x) => x.metin),
        g.siradaki
          ? cev("Sıradaki dersin: {0}.", g.siradaki.title)
          : cev("Son çalıştığın eğitimin bütün derslerini tamamladın."),
        cev(
          "Süreni ana sayfadaki “Ne kadar vaktin var?” bölümünde seçersen sana sıralı bir plan çıkar.",
        ),
      ],
      [
        ...l.flatMap((x) => x.ders ?? []),
        ...(g.siradaki ? [g.siradaki.id] : []),
      ],
    );
  }
  if (s === "hafta") {
    const o = donemOzeti({
      durum,
      banka: g.banka,
      projeler: [],
      sure: {},
      simdi: g.simdi,
      gun: 7,
    });
    if (!o.ders.length && !o.soru)
      return kayitYok(cev("Son yedi günde kayıtlı bir çalışman yok."));
    return yanit(
      [
        cev(
          "Son yedi günde {0} ders açtın; bunların {1} tanesi tamamlandı işaretli.",
          o.ders.length,
          o.tamam,
        ),
        cev(
          "{0} soru çözdün; {1} tanesinin son yanıtı doğru. {2} soruda önceki yanlışını düzelttin.",
          o.soru,
          o.dogru,
          o.duzelen,
        ),
      ],
      o.ders.filter((x) => ad.has(x)),
    );
  }
  if (s === "zayif") {
    const l = zayifKonular(g.dersler, durum, g.banka).slice(0, 5);
    return l.length
      ? yanit(
          l.map((z) =>
            cev(
              "{0}: yanıtladığın {1} sorunun {2} tanesini en az bir kez yanlış yaptın; {3} tanesi hâlâ yanlış.",
              z.ders.title,
              z.soru,
              z.yanlis,
              z.acik,
            ),
          ),
          l.map((z) => z.ders.id),
        )
      : kayitYok(
          cev(
            "Kaydında öne çıkan zayıf bir konu yok. Bunu söyleyebilmem için bir dersten en az üç soru yanıtlamış olman gerekir.",
          ),
        );
  }
  if (s === "nerede") {
    const son = [...durum.activity]
      .filter((a) => a.lastAt && ad.has(a.lessonId))
      .sort((a, b) => (b.lastAt ?? "").localeCompare(a.lastAt ?? ""))[0];
    if (!son) return kayitYok(cev("Son açtığın ders kaydında görünmüyor."));
    return yanit(
      [
        cev("En son {0} dersini açtın.", ad.get(son.lessonId) ?? ""),
        ...(g.siradaki && g.siradaki.id !== son.lessonId
          ? [cev("Sıradaki dersin: {0}.", g.siradaki.title)]
          : []),
      ],
      [son.lessonId, ...(g.siradaki ? [g.siradaki.id] : [])],
    );
  }
  const soru =
    durum.history.length +
    g.banka.reduce((t, b) => t + Object.keys(b.sonuc).length, 0);
  return yanit(
    [
      cev(
        "{0} dersten {1} tanesini tamamladın, {2} farklı soru yanıtladın.",
        g.dersler.length,
        biten.length,
        soru,
      ),
      ...(g.siradaki ? [cev("Sıradaki dersin: {0}.", g.siradaki.title)] : []),
    ],
    g.siradaki ? [g.siradaki.id] : [],
  );
}
