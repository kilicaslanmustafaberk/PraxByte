/**
 * SQL etkileşimli konuları, üçüncü bölüm (0.9.3). Sonuçlar örnek tablolar üzerinde burada hesaplanır.
 * SQLite ile karşılaştırılabilenler sınamada karşılaştırılır; kilitlenme ve TRY…CATCH gibi yalnız
 * SQL Server’a özgü davranışlar belgelere göre anlatılır.
 */
import {
  Calisan,
  Musteri,
  Ogrenci,
  Siparis,
  SiparisDetay,
  Urun,
} from "../tsql/veri.ts";
import { type Hucre, type Parca, type SatirIsareti, sahneci } from "./parca.ts";
import { yazHucre as yaz } from "./sql.ts";
import { al, type K, kutu, NOT, type Satir, T, tablo } from "./sql-ek.ts";
import { type Degerler, sayi } from "./tip.ts";

const secenek = (
  id: string,
  ad: string,
  v: string,
  ...sec: [string, string][]
) => ({ id, ad, tur: "sec" as const, v, sec });
const adet = (id: string, ad: string, v: number, min: number, max: number) => ({
  id,
  ad,
  tur: "sayi" as const,
  v,
  min,
  max,
});
const isaret = (n: number, f: (i: number) => SatirIsareti | null) =>
  Array.from({ length: n }, (_, i) => f(i));
const evet = (b: boolean) => (b ? "evet" : "hayır");

const MAAS = [...al(Calisan, "AdSoyad", "Maas")].sort(
  (a, b) => Number(b[1]) - Number(a[1]),
);
const topla = (p: Degerler) => {
  const n = sayi(p, "n");
  const sinir = MAAS[n - 1]?.[1];
  return MAAS.filter((r, i) => i < n || (p.t === true && r[1] === sinir));
};
const top: K = {
  ad: "TOP ve WITH TIES",
  not: NOT,
  girdiler: [
    adet("n", "TOP", 3, 1, 5),
    { id: "t", ad: "WITH TIES ekle", tur: "kutu", v: false },
  ],
  tahmin: (p) => ({
    soru: "Kaç satır döner?",
    cevap: String(topla(p).length),
    neden: p.t
      ? "WITH TIES, son sıradaki değere eşit olan satırları da ekler."
      : "TOP yalnız istenen sayıda satır alır; eşit değer olsa bile fazlası gelmez.",
  }),
  gorevler: [
    {
      metin: "TOP (3) dört satır döndürsün.",
      ipucu: "Üçüncü ve dördüncü maaş eşit.",
      tamam: (p) => p.n === 3 && p.t === true,
    },
    {
      metin: "WITH TIES açıkken fazladan satır gelmesin.",
      ipucu: "Kesme noktası eşit iki satırın arasına düşmemeli.",
      tamam: (p) => p.t === true && topla(p).length === p.n,
    },
  ],
  hesapla(p) {
    const n = sayi(p, "n");
    const son = topla(p);
    const esit = MAAS[n]?.[1] === MAAS[n - 1]?.[1];
    const g = (f: (i: number) => SatirIsareti | null) =>
      T(
        tablo(
          "Maaşa göre sıralı",
          ["AdSoyad", "Maas"],
          MAAS,
          isaret(MAAS.length, f),
        ),
      );
    const { ek, bitir } = sahneci();
    ek(
      2,
      "Önce satırlar maaşa göre **büyükten küçüğe** dizilir. ORDER BY olmadan “ilk üç” sözünün anlamı yoktur.",
      [g(() => null)],
    );
    ek(
      0,
      `Baştan **${n}** satır alınır. Son alınan maaş ${yaz(MAAS[n - 1]?.[1] ?? null)}.`,
      [g((i) => (i < n ? "gecti" : null))],
    );
    ek(
      0,
      !esit
        ? "Sonraki satırın maaşı farklı; kesme noktasında eşitlik yok."
        : p.t
          ? "Sonraki satırın maaşı aynı. **WITH TIES** onu da alır."
          : "Sonraki satırın maaşı aynı ama alınmaz. Eşit iki kişiden **hangisinin geleceği garanti değildir**; bunu ORDER BY’a ikinci sütun ekleyerek belirlersin.",
      [
        g((i) =>
          i < son.length ? "gecti" : i === n && esit ? "etkin" : "elendi",
        ),
      ],
    );
    ek([0, 1, 2], `Sonuç ${son.length} satır.`, [
      T(tablo("Sonuç", ["AdSoyad", "Maas"], son)),
    ]);
    return {
      kod: [
        `SELECT TOP (${n})${p.t ? " WITH TIES" : ""} AdSoyad, Maas`,
        "FROM Calisan",
        "ORDER BY Maas DESC;",
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

const CAL = al(Calisan, "CalisanId", "AdSoyad", "YoneticiId");
const kendi: K = {
  ad: "Tabloyu kendisiyle birleştirme",
  not: NOT,
  girdiler: [
    secenek(
      "tur",
      "Birleştirme",
      "INNER",
      ["INNER", "INNER JOIN"],
      ["LEFT", "LEFT JOIN"],
    ),
    adet("m", "Yönetici no (0: hepsi)", 0, 0, 3),
  ],
  tahmin: (p) => ({
    soru: "Kaç satır döner?",
    cevap: String(kendiSonuc(p).length),
    neden:
      "Her çalışanın YoneticiId değeri, aynı tablonun ikinci kopyasında aranır. Nur Aksoy’un yöneticisi yoktur; onu yalnız LEFT JOIN korur.",
  }),
  gorevler: [
    {
      metin: "Yöneticisi olmayan çalışan da listede görünsün.",
      ipucu: "Eşi olmayan satırı koruyan birleştirmeyi seç; süzme.",
      tamam: (p) => p.tur === "LEFT" && p.m === 0,
    },
    {
      metin: "Yalnız Nur Aksoy’a bağlı çalışanlar gelsin.",
      ipucu: "Nur Aksoy’un CalisanId değeri 1.",
      tamam: (p) => p.m === 1,
    },
  ],
  hesapla(p) {
    const m = sayi(p, "m");
    const { ek, bitir } = sahneci();
    const son: Satir[] = [];
    const goster = (i: number, j: number): Parca => ({
      t: "esle",
      sol: tablo(
        "c: çalışan olarak",
        ["CalisanId", "AdSoyad", "YoneticiId"],
        CAL,
        isaret(6, (k) => (k === i ? "etkin" : null)),
      ),
      sag: tablo(
        "y: yönetici olarak",
        ["CalisanId", "AdSoyad"],
        CAL.map((r) => r.slice(0, 2)),
        isaret(6, (k) => (k === j ? "gecti" : null)),
      ),
      c: CAL.slice(0, i + 1).flatMap((r, a) => {
        if (m && r[2] !== m) return [];
        const b = CAL.findIndex((y) => y[0] === r[2]);
        return [{ a, b: b < 0 ? null : b, e: a === i }];
      }),
    });
    ek(
      [1, 2],
      "Tek tablo var, ama sorguda iki adla geçiyor: **c** çalışanı, **y** yöneticisini gösterir. Ad vermezsen hangi sütunun kastedildiği anlaşılmaz.",
      [goster(-1, -1)],
    );
    CAL.forEach((r, i) => {
      if (m && r[2] !== m) return;
      const j = CAL.findIndex((y) => y[0] === r[2]);
      const y = CAL[j];
      if (y || p.tur === "LEFT") son.push([r[1] ?? null, y?.[1] ?? null]);
      ek(
        3,
        y
          ? `${r[1]}: YoneticiId = ${r[2]}. Diğer kopyada ${r[2]} numara **${y[1]}**.`
          : `${r[1]}: YoneticiId NULL, eşi yok. ${p.tur === "LEFT" ? "LEFT JOIN satırı korur, yönetici NULL yazılır." : "INNER JOIN satırı **atar**."}`,
        [
          goster(i, j),
          T(
            tablo(
              "Sonuç",
              ["Calisan", "Yonetici"],
              son,
              undefined,
              "Henüz satır yok",
            ),
          ),
        ],
      );
    });
    ek([0, 1, 2, 3], `Sonuç ${son.length} satır.`, [
      T(tablo("Sonuç", ["Calisan", "Yonetici"], son)),
    ]);
    return {
      kod: [
        "SELECT c.AdSoyad AS Calisan, y.AdSoyad AS Yonetici",
        "FROM Calisan AS c",
        `${p.tur} JOIN Calisan AS y`,
        `  ON y.CalisanId = c.YoneticiId${m ? "" : ";"}`,
        ...(m ? [`WHERE c.YoneticiId = ${m};`] : []),
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};
function kendiSonuc(p: Degerler) {
  return CAL.filter(
    (r) => (p.m ? r[2] === p.m : true) && (r[2] !== null || p.tur === "LEFT"),
  );
}

const SIP = al(Siparis, "SiparisId", "MusteriId");
const DET = al(SiparisDetay, "SiparisId", "UrunId", "Adet");
const cogalan: K = {
  ad: "Birleştirmede çoğalan satırlar",
  not: NOT,
  girdiler: [
    secenek(
      "y",
      "Sayım",
      "yildiz",
      ["yildiz", "COUNT(*)"],
      ["farkli", "COUNT(DISTINCT s.SiparisId)"],
    ),
    secenek(
      "m",
      "Müşteri",
      "1",
      ["1", "1 (iki sipariş)"],
      ["2", "2 (bir sipariş)"],
      ["3", "3 (bir sipariş)"],
      ["5", "5 (bir sipariş)"],
    ),
  ],
  tahmin: (p) => ({
    soru: "SiparisSayisi kaç çıkar?",
    cevap: String(cogalanSay(p)),
    neden:
      p.y === "yildiz"
        ? "COUNT(*) birleşmiş satırları sayar. Siparişin her ürünü ayrı satırdır."
        : "DISTINCT aynı sipariş numarasını bir kez sayar.",
  }),
  gorevler: [
    {
      metin: "1 numaralı müşterinin sipariş sayısı doğru çıksın.",
      ipucu: "Tekrar eden numaralar bir kez sayılmalı.",
      tamam: (p) => p.m === "1" && p.y === "farkli",
    },
    {
      metin: "Tek siparişi olan bir müşteri için yanlış sonuç üret.",
      ipucu: "COUNT(*) ürün satırlarını sayar.",
      tamam: (p) => p.m !== "1" && p.y === "yildiz",
    },
  ],
  hesapla(p) {
    const m = Number(p.m);
    const s = SIP.filter((r) => r[1] === m);
    const b = s.flatMap((r) =>
      DET.filter((d) => d[0] === r[0]).map(
        (d) => [r[1], r[0], d[1], d[2]] as Satir,
      ),
    );
    const S = ["MusteriId", "SiparisId", "UrunId", "Adet"];
    const no = [...new Set(b.map((r) => r[1]))];
    const n = cogalanSay(p);
    const { ek, bitir } = sahneci();
    ek(
      [1, 3],
      `${m} numaralı müşterinin Siparis tablosunda **${s.length}** satırı var. Doğru cevap budur.`,
      [T(tablo("Siparis", ["SiparisId", "MusteriId"], s))],
    );
    ek(
      2,
      `SiparisDetay ile birleşince her **ürün** için bir satır oluşur: ${b.length} satır. Aynı renk ve grup numarası aynı siparişi gösterir.`,
      [
        T({
          ...tablo("Birleşmiş satırlar", S, b),
          g: b.map((r) => no.indexOf(r[1] ?? null)),
        }),
      ],
    );
    ek(
      0,
      p.y === "yildiz"
        ? `**COUNT(*)** satırları sayar: ${n}. Sipariş değil, **ürün satırı** sayıldı.`
        : `**COUNT(DISTINCT s.SiparisId)** her numarayı bir kez sayar: ${no.join(", ")} → ${n}.`,
      [
        T({
          ...tablo("Birleşmiş satırlar", S, b),
          g: b.map((r) => no.indexOf(r[1] ?? null)),
        }),
        kutu(
          { ad: "gerçek sipariş", v: s.length },
          { ad: "SiparisSayisi", v: n, rol: "hedef" },
        ),
      ],
    );
    ek(
      [0, 4],
      n === s.length
        ? "Sayı doğru. Birleştirmeden sonra toplam alırken “bu satır neyi temsil ediyor?” diye sor."
        : "Sorgu hata vermedi ama sonuç **yanlış**. Bu hatanın tehlikesi sessiz olmasıdır.",
      [T(tablo("Sonuç", ["MusteriId", "SiparisSayisi"], [[m, n]]))],
    );
    return {
      kod: [
        `SELECT s.MusteriId, ${p.y === "yildiz" ? "COUNT(*)" : "COUNT(DISTINCT s.SiparisId)"} AS SiparisSayisi`,
        "FROM Siparis AS s",
        "INNER JOIN SiparisDetay AS d ON d.SiparisId = s.SiparisId",
        `WHERE s.MusteriId = ${m}`,
        "GROUP BY s.MusteriId;",
      ],
      adimlar: bitir({ sonuc: [[m, n]] }),
    };
  },
};
function cogalanSay(p: Degerler) {
  const s = SIP.filter((r) => r[1] === Number(p.m));
  return p.y === "farkli"
    ? s.length
    : DET.filter((d) => s.some((r) => r[0] === d[0])).length;
}

const MUS = al(Musteri, "MusteriId", "AdSoyad");
const SDUR = al(Siparis, "SiparisId", "MusteriId", "Durum");
const varlik = (p: Degerler) => {
  const alt = SDUR.filter((r) => p.d === "hepsi" || r[2] === p.d);
  const f = (id: Hucre) => {
    const e = alt.some((r) => r[1] === id);
    return p.y === "exists"
      ? e
      : p.y === "notexists"
        ? !e
        : !e && !alt.some((r) => r[1] === null);
  };
  return { alt, son: MUS.filter((r) => f(r[0] ?? null)) };
};
const exists: K = {
  ad: "EXISTS, NOT EXISTS ve NOT IN",
  not: NOT,
  girdiler: [
    secenek(
      "y",
      "Koşul",
      "notexists",
      ["exists", "EXISTS"],
      ["notexists", "NOT EXISTS"],
      ["notin", "NOT IN"],
    ),
    secenek(
      "d",
      "Sipariş durumu",
      "hepsi",
      ["hepsi", "Hepsi"],
      ["Teslim edildi", "Teslim edildi"],
      ["Hazırlanıyor", "Hazırlanıyor"],
    ),
  ],
  tahmin: (p) => ({
    soru: "Kaç müşteri döner?",
    cevap: String(varlik(p).son.length),
    neden:
      p.y === "notin" && varlik(p).alt.some((r) => r[1] === null)
        ? "Listede NULL varsa NOT IN hiçbir satır için “doğru” olamaz; sonuç boş kalır."
        : p.y === "exists"
          ? "EXISTS, alt sorgu en az bir satır bulursa doğrudur."
          : "Alt sorguda eşi bulunmayan müşteriler döner.",
  }),
  gorevler: [
    {
      metin: "NOT IN’in boş sonuç verdiği durumu bul.",
      ipucu: "105 numaralı siparişin müşterisi NULL.",
      tamam: (p) => p.y === "notin" && varlik(p).son.length === 0,
    },
    {
      metin: "NOT IN kullan ama sonuç boş olmasın.",
      ipucu: "NULL içeren siparişi dışarıda bırakan durumu seç.",
      tamam: (p) => p.y === "notin" && varlik(p).son.length > 0,
    },
  ],
  hesapla(p) {
    const { alt, son } = varlik(p);
    const bosVar = alt.some((r) => r[1] === null);
    const { ek, bitir } = sahneci();
    const S = ["SiparisId", "MusteriId", "Durum"];
    const notin = p.y === "notin";
    ek(
      notin ? [3, 4] : [3, 4, 5],
      `Alt sorgunun baktığı siparişler: ${alt.length} satır.${bosVar ? " Birinin müşterisi **NULL**, yani bilinmiyor." : ""}`,
      [
        T(
          tablo(
            "Siparis",
            S,
            alt,
            alt.map((r) => (r[1] === null ? "etkin" : null)),
          ),
        ),
      ],
    );
    const d: (SatirIsareti | null)[] = MUS.map(() => null);
    MUS.forEach((m, i) => {
      const es = alt.map((r) => r[1] === m[0]);
      const v = es.includes(true);
      const kal = son.includes(m);
      d[i] = kal ? "gecti" : "elendi";
      ek(
        2,
        `${m[1]} (${m[0]}): ${v ? "siparişi **var**" : notin && bosVar ? `eşit olan yok, ama ${m[0]} ile NULL karşılaştırması **bilinmiyor**` : "siparişi **yok**"}. Satır ${kal ? "kalır" : "elenir"}.`,
        [
          T(
            tablo("Musteri", ["MusteriId", "AdSoyad"], MUS, [...d]),
            tablo(
              "Siparis",
              S,
              alt,
              es.map((x) => (x ? "gecti" : null)),
            ),
          ),
        ],
      );
    });
    ek(
      [0, 1],
      son.length
        ? `${son.length} müşteri döner.${notin ? " Listede NULL olmadığı için NOT IN doğru çalıştı." : ""}`
        : "Hiçbir satır dönmedi. Bu yüzden eşi olmayanı ararken **NOT EXISTS** daha güvenlidir.",
      [
        T(
          tablo("Sonuç", ["MusteriId", "AdSoyad"], son, undefined, "Satır yok"),
        ),
      ],
    );
    const durum = p.d === "hepsi" ? null : `Durum = N'${p.d}'`;
    return {
      kod: [
        "SELECT m.MusteriId, m.AdSoyad",
        "FROM Musteri AS m",
        notin
          ? "WHERE m.MusteriId NOT IN"
          : `WHERE ${p.y === "exists" ? "EXISTS" : "NOT EXISTS"}`,
        notin
          ? "  (SELECT s.MusteriId FROM Siparis AS s"
          : "  (SELECT 1 FROM Siparis AS s",
        ...(notin
          ? [`   ${durum ? `WHERE s.${durum}` : ""});`]
          : [
              "   WHERE s.MusteriId = m.MusteriId",
              `   ${durum ? `AND s.${durum}` : ""});`,
            ]),
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

const OSEHIR = al(Ogrenci, "Sehir").map((r) => r[0] ?? null);
const MSEHIR = al(Musteri, "Sehir").map((r) => r[0] ?? null);
const kumeSonuc = (p: Degerler) => {
  const [a, b] = p.t ? [MSEHIR, OSEHIR] : [OSEHIR, MSEHIR];
  const tek = (l: Hucre[]) => [...new Set(l)];
  return {
    a,
    b,
    son:
      p.op === "UNION ALL"
        ? [...a, ...b]
        : p.op === "UNION"
          ? tek([...a, ...b])
          : tek(a).filter((x) => b.includes(x) === (p.op === "INTERSECT")),
  };
};
const kume: K = {
  ad: "UNION, INTERSECT ve EXCEPT",
  not: NOT,
  girdiler: [
    secenek(
      "op",
      "İşlem",
      "UNION",
      ["UNION", "UNION"],
      ["UNION ALL", "UNION ALL"],
      ["INTERSECT", "INTERSECT"],
      ["EXCEPT", "EXCEPT"],
    ),
    { id: "t", ad: "Tabloların yerini değiştir", tur: "kutu", v: false },
  ],
  tahmin: (p) => ({
    soru: "Kaç satır döner?",
    cevap: String(kumeSonuc(p).son.length),
    neden:
      p.op === "UNION ALL"
        ? "UNION ALL hiçbir satırı atmaz; iki listenin satır sayısı toplanır."
        : "Bu işlem aynı değeri bir kez verir. Küme işlemleri iki NULL’u aynı sayar.",
  }),
  gorevler: [
    {
      metin: "Yalnız öğrencilerin yaşadığı, müşterisi olmayan şehirleri bul.",
      ipucu: "İlk listeden ikinciyi çıkar.",
      tamam: (p) => p.op === "EXCEPT" && !p.t,
    },
    {
      metin: "EXCEPT hiç satır döndürmesin.",
      ipucu: "EXCEPT’te sıra önemlidir.",
      tamam: (p) => p.op === "EXCEPT" && p.t === true,
    },
  ],
  hesapla(p) {
    const { a, b, son } = kumeSonuc(p);
    const [ad1, ad2] = p.t ? ["Musteri", "Ogrenci"] : ["Ogrenci", "Musteri"];
    const op = String(p.op);
    const l = (
      ad: string,
      v: Hucre[],
      f?: (x: Hucre, i: number) => SatirIsareti | null,
    ) =>
      tablo(
        ad,
        ["Sehir"],
        v.map((x) => [x]),
        f ? v.map(f) : undefined,
      );
    const { ek, bitir } = sahneci();
    ek(
      [0, 2],
      "İki sorgu ayrı ayrı çalışır. Sütun sayıları ve türleri uyuşmalıdır. Sonuçlar yan yana değil, **alt alta** ele alınır.",
      [T(l(`1. ${ad1}`, a), l(`2. ${ad2}`, b))],
    );
    const ilk = (v: Hucre[], x: Hucre, i: number) => v.indexOf(x) === i;
    ek(
      1,
      {
        UNION: "**UNION** listeleri birleştirir ve tekrarları atar.",
        "UNION ALL":
          "**UNION ALL** her satırı alır. Tekrar aramadığı için daha az iş yapar.",
        INTERSECT:
          "**INTERSECT** yalnız iki listede de bulunan değerleri bırakır.",
        EXCEPT: "**EXCEPT** birinci listede olup ikincide olmayanları bırakır.",
      }[op] ?? "",
      [
        T(
          l(`1. ${ad1}`, a, (x, i) =>
            op === "UNION ALL" || (ilk(a, x, i) && son.includes(x))
              ? "gecti"
              : "elendi",
          ),
          l(`2. ${ad2}`, b, (x, i) =>
            op === "UNION ALL" ||
            (op === "UNION" && ilk(b, x, i) && !a.includes(x))
              ? "gecti"
              : "elendi",
          ),
        ),
      ],
    );
    ek(
      [0, 1, 2],
      `Sonuç ${son.length} satır.${op === "EXCEPT" ? " Yerleri değişirse sonuç da değişir." : ""} Sıra garanti değildir; gerekiyorsa en sona ORDER BY yazılır.`,
      [
        T(
          tablo(
            "Sonuç",
            ["Sehir"],
            son.map((x) => [x]),
            undefined,
            "Satır yok",
          ),
        ),
      ],
    );
    return {
      kod: [`SELECT Sehir FROM ${ad1}`, op, `SELECT Sehir FROM ${ad2};`],
      adimlar: bitir({ sonuc: son.map((x) => [x]) }),
    };
  },
};

const CMAAS = al(Calisan, "AdSoyad", "DepartmanId", "Maas");
const ORT = [...new Set(CMAAS.map((r) => r[1]))].map((d) => {
  const l = CMAAS.filter((r) => r[1] === d).map((r) => Number(r[2]));
  return [d ?? null, l.reduce((a, b) => a + b, 0) / l.length] as Satir;
});
const cteSonuc = (p: Degerler) =>
  CMAAS.filter((r) => {
    const o = ORT.find((x) => x[0] === r[1] && x[0] !== null)?.[1];
    if (o === undefined) return false;
    const [m, n] = [Number(r[2]), Number(o)];
    return p.op === ">" ? m > n : p.op === "<" ? m < n : m === n;
  });
const cte: K = {
  ad: "WITH ile adım adım sorgu",
  not: NOT,
  girdiler: [
    secenek(
      "op",
      "Maaş, ortalamanın",
      ">",
      [">", "> (üstünde)"],
      ["<", "< (altında)"],
      ["=", "= (tam üzerinde)"],
    ),
  ],
  tahmin: (p) => ({
    soru: "Kaç çalışan döner?",
    cevap: String(cteSonuc(p).length),
    neden:
      "Önce her departmanın ortalaması bulunur, sonra her çalışan kendi departmanının ortalamasıyla karşılaştırılır. Departmanı NULL olan eşleşmez.",
  }),
  gorevler: [
    {
      metin: "Departman ortalamasının altında kazananları bul.",
      ipucu: "Karşılaştırma işaretini çevir.",
      tamam: (p) => p.op === "<",
    },
    {
      metin: "Departmanında tek kişi olduğu için ortalamaya eşit kazananı bul.",
      ipucu: "Tek kişinin ortalaması kendi maaşıdır.",
      tamam: (p) => p.op === "=",
    },
  ],
  hesapla(p) {
    const son = cteSonuc(p);
    const S = ["AdSoyad", "DepartmanId", "Maas"];
    const grup = CMAAS.map((r) => ORT.findIndex((o) => o[0] === r[1]));
    const { ek, bitir } = sahneci();
    ek(
      [0, 1, 2, 3, 4],
      "**WITH** ile başlayan bölüme ortak tablo ifadesi (CTE) denir: bir ara sonuca ad verirsin. Önce satırlar departmana göre gruplanır.",
      [T({ ...tablo("Calisan", S, CMAAS), g: grup })],
    );
    ek(
      [2, 3, 4],
      "Her grubun ortalaması alınır ve **Ort** adıyla anılır. Ort diskte saklanmaz; yalnız bu sorgu boyunca geçerlidir.",
      [T(tablo("Ort", ["DepartmanId", "OrtMaas"], ORT))],
    );
    ek(
      [6, 7],
      "Her çalışan kendi departmanının ortalamasıyla yan yana getirilir. Tolga Bal’ın departmanı NULL; NULL, NULL’a **eşit sayılmaz**, eşleşme olmaz.",
      [
        T(
          tablo(
            "Birleşmiş",
            [...S, "OrtMaas"],
            CMAAS.filter((r) => r[1] !== null).map((r) => [
              ...r,
              ORT.find((o) => o[0] === r[1])?.[1] ?? null,
            ]),
          ),
        ),
      ],
    );
    ek(8, `Koşul: Maas ${p.op} OrtMaas.`, [
      T(
        tablo(
          "Süzme",
          S,
          CMAAS,
          CMAAS.map((r) => (son.includes(r) ? "gecti" : "elendi")),
        ),
      ),
    ]);
    const c = son.map((r) => [r[0], r[2]] as Satir);
    ek(
      5,
      `${son.length} çalışan döner. Aynı işi iç içe alt sorguyla da yazabilirdin; CTE adımları yukarıdan aşağı okutur.`,
      [T(tablo("Sonuç", ["AdSoyad", "Maas"], c))],
    );
    return {
      kod: [
        "WITH Ort AS (",
        "  SELECT DepartmanId, AVG(Maas) AS OrtMaas",
        "  FROM Calisan",
        "  GROUP BY DepartmanId",
        ")",
        "SELECT c.AdSoyad, c.Maas",
        "FROM Calisan AS c",
        "INNER JOIN Ort AS o ON o.DepartmanId = c.DepartmanId",
        `WHERE c.Maas ${p.op} o.OrtMaas;`,
      ],
      adimlar: bitir({ sonuc: c }),
    };
  },
};

const URUN = al(Urun, "UrunId", "Ad", "Fiyat");
const sayfaSatir = (p: Degerler) => {
  const at = (sayi(p, "s") - 1) * sayi(p, "b");
  return { at, son: URUN.slice(at, at + sayi(p, "b")) };
};
const sayfalama: K = {
  ad: "OFFSET ve FETCH ile sayfalama",
  not: NOT,
  girdiler: [
    adet("s", "Sayfa no", 2, 1, 5),
    adet("b", "Sayfadaki satır", 3, 1, 5),
  ],
  tahmin: (p) => ({
    soru: "Bu sayfada kaç satır var?",
    cevap: String(sayfaSatir(p).son.length),
    neden:
      "Atlanacak satır sayısı (sayfa − 1) × sayfadaki satırdır. Tabloda 8 ürün var; geriye kalan kadar satır gelebilir.",
  }),
  gorevler: [
    {
      metin: "Dolmayan bir son sayfa bul.",
      ipucu: "8 ürünü, tam bölünmeyen bir sayfa boyuyla sonuna kadar götür.",
      tamam: (p) => {
        const n = sayfaSatir(p).son.length;
        return n > 0 && n < sayi(p, "b");
      },
    },
    {
      metin: "Boş gelen bir sayfa iste.",
      ipucu: "Atlanan satır sayısı 8 ya da daha çok olmalı.",
      tamam: (p) => sayfaSatir(p).son.length === 0,
    },
  ],
  hesapla(p) {
    const { at, son } = sayfaSatir(p);
    const [s, b] = [sayi(p, "s"), sayi(p, "b")];
    const S = ["UrunId", "Ad", "Fiyat"];
    const g = (f: (i: number) => SatirIsareti | null): Parca =>
      T({
        ...tablo("Urun", S, URUN, isaret(8, f)),
        g: URUN.map((_, i) => Math.floor(i / b)),
      });
    const { ek, bitir } = sahneci();
    ek(
      2,
      "Satırlar **benzersiz** bir sütuna göre sıralanır. Sıra belirsiz olsaydı bir ürün iki sayfada görünebilir ya da hiç görünmeyebilirdi.",
      [g(() => null)],
    );
    ek(
      3,
      `**OFFSET**: önceki sayfalar atlanır. (${s} − 1) × ${b} = **${at}** satır.`,
      [g((i) => (i < at ? "elendi" : null))],
    );
    ek(4, `**FETCH NEXT**: sıradaki en çok ${b} satır alınır.`, [
      g((i) => (i < at ? "elendi" : i < at + b ? "gecti" : null)),
    ]);
    ek(
      0,
      son.length === 0
        ? "Atlanacak satır sayısı tabloyu aştı. Hata olmaz, **boş sonuç** gelir."
        : son.length < b
          ? `Son sayfa: yalnız ${son.length} satır kalmıştı.`
          : `Sayfa dolu: ${b} satır.`,
      [T(tablo(`${s}. sayfa`, S, son, undefined, "Satır yok"))],
    );
    return {
      kod: [
        "SELECT UrunId, Ad, Fiyat",
        "FROM Urun",
        "ORDER BY UrunId",
        `OFFSET ${at} ROWS`,
        `FETCH NEXT ${b} ROWS ONLY;`,
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

const metinSonuc = (p: Degerler): string | number => {
  const m = String(p.m);
  const [n, u] = [sayi(p, "n"), sayi(p, "u")];
  return p.f === "LEN"
    ? m.length
    : p.f === "LEFT"
      ? m.slice(0, n)
      : p.f === "RIGHT"
        ? m.slice(-n)
        : m.slice(n - 1, n - 1 + u);
};
const metinfonk: K = {
  ad: "Metinden parça alma",
  not: NOT,
  girdiler: [
    secenek(
      "m",
      "Metin",
      "Bilgisayar",
      ["Bilgisayar", "Bilgisayar"],
      ["Muhasebe", "Muhasebe"],
      ["Kitap", "Kitap"],
    ),
    secenek(
      "f",
      "Fonksiyon",
      "LEFT",
      ["LEFT", "LEFT"],
      ["RIGHT", "RIGHT"],
      ["SUBSTRING", "SUBSTRING"],
      ["LEN", "LEN"],
    ),
    adet("n", "Sayı (konum ya da uzunluk)", 3, 1, 5),
    adet("u", "SUBSTRING uzunluğu", 2, 1, 5),
  ],
  tahmin: (p) => ({
    soru: "Sonuç ne olur?",
    cevap: String(metinSonuc(p)),
    neden:
      p.f === "SUBSTRING"
        ? "SQL’de ilk karakterin konumu 1’dir. Başlangıçtan itibaren istenen uzunluk kadar alınır."
        : p.f === "LEN"
          ? "LEN karakter sayısını verir; sondaki boşlukları saymaz."
          : "LEFT baştan, RIGHT sondan istenen sayıda karakter alır.",
  }),
  gorevler: [
    {
      metin: "“Kitap” sözcüğünden “tap” parçasını al.",
      ipucu: "Son üç karakter.",
      tamam: (p) => p.m === "Kitap" && metinSonuc(p) === "tap",
    },
    {
      metin: "SUBSTRING ile “gi” parçasını al.",
      ipucu: "Bilgisayar’da g kaçıncı karakter? Saymaya 1’den başla.",
      tamam: (p) => p.f === "SUBSTRING" && metinSonuc(p) === "gi",
    },
  ],
  hesapla(p) {
    const m = String(p.m);
    const [n, u] = [sayi(p, "n"), sayi(p, "u")];
    const f = String(p.f);
    const r = metinSonuc(p);
    const [bas, bit] =
      f === "LEN"
        ? [0, m.length]
        : f === "LEFT"
          ? [0, n]
          : f === "RIGHT"
            ? [m.length - n, m.length]
            : [n - 1, n - 1 + u];
    const g = (sec: boolean): Parca => ({
      t: "sira",
      ad: "Karakterler ve konumları",
      o: [...m].map((c, i) => ({
        v: c,
        alt: String(i + 1),
        rol: sec && i >= bas && i < bit ? "kaynak" : null,
        soluk: sec && (i < bas || i >= bit),
      })),
    });
    const { ek, bitir } = sahneci();
    ek(
      0,
      "Metnin her karakterinin bir konumu var. SQL saymaya **1’den** başlar; C++’ta ilk konum 0’dır.",
      [g(false)],
    );
    ek(
      1,
      {
        LEFT: `**LEFT** baştan ${n} karakter alır.`,
        RIGHT: `**RIGHT** sondan ${n} karakter alır; sıra değişmez, metin ters dönmez.`,
        SUBSTRING: `**SUBSTRING** ${n}. karakterden başlar ve ${u} karakter alır. İkinci sayı bitiş yeri değil, **uzunluktur**.`,
        LEN: "**LEN** karakterleri sayar.",
      }[f] ?? "",
      [g(true)],
    );
    ek(1, `Sonuç: **${r}**. Değişkendeki asıl metin değişmez.`, [
      T(tablo("Sonuç", ["Sonuc"], [[r]])),
    ]);
    const cagri =
      f === "LEN"
        ? "LEN(@m)"
        : f === "SUBSTRING"
          ? `SUBSTRING(@m, ${n}, ${u})`
          : `${f}(@m, ${n})`;
    return {
      kod: [`DECLARE @m nvarchar(30) = N'${m}';`, `SELECT ${cagri} AS Sonuc;`],
      adimlar: bitir({ sonuc: [[r]] }),
    };
  },
};

const gun = (s: Hucre) => Date.parse(`${s}T00:00:00Z`) / 864e5;
const farkHesap = (p: Degerler) => {
  const [a, b] = [String(p.a), String(p.b)];
  const y = (s: string) => Number(s.slice(0, 4));
  const ay = (s: string) => y(s) * 12 + Number(s.slice(5, 7));
  return p.f === "YEAR"
    ? y(b) - y(a)
    : p.f === "MONTH"
      ? ay(b) - ay(a)
      : gun(b) - gun(a);
};
const tarih: K = {
  ad: "DATEDIFF neyi sayar?",
  not: NOT,
  girdiler: [
    secenek(
      "f",
      "Birim",
      "DAY",
      ["DAY", "DAY (gün)"],
      ["MONTH", "MONTH (ay)"],
      ["YEAR", "YEAR (yıl)"],
    ),
    secenek(
      "a",
      "Başlangıç",
      "2026-12-31",
      ["2026-01-01", "2026-01-01"],
      ["2026-12-01", "2026-12-01"],
      ["2026-12-31", "2026-12-31"],
    ),
    secenek(
      "b",
      "Bitiş",
      "2027-01-01",
      ["2026-12-31", "2026-12-31"],
      ["2027-01-01", "2027-01-01"],
      ["2027-12-31", "2027-12-31"],
    ),
  ],
  tahmin: (p) => ({
    soru: "Sonuç kaç olur?",
    cevap: String(farkHesap(p)),
    neden:
      "DATEDIFF geçen tam süreyi değil, iki tarih arasında geçilen birim sınırlarını sayar. Yıl için sınır 1 Ocak’tır.",
  }),
  gorevler: [
    {
      metin: "Aralarında bir gün olan iki tarih için “1 yıl” sonucu al.",
      ipucu: "Yılbaşının iki yanı.",
      tamam: (p) =>
        p.f === "YEAR" &&
        farkHesap(p) === 1 &&
        gun(p.b as string) - gun(p.a as string) === 1,
    },
    {
      metin: "364 gün geçtiği hâlde yıl farkı 0 olsun.",
      ipucu: "Aynı yılın ilk ve son günü.",
      tamam: (p) =>
        p.f === "YEAR" && p.a === "2026-01-01" && p.b === "2026-12-31",
    },
  ],
  hesapla(p) {
    const [a, b] = [String(p.a), String(p.b)];
    const f = String(p.f);
    const r = farkHesap(p);
    const kes = (s: string) =>
      f === "YEAR" ? s.slice(0, 4) : f === "MONTH" ? s.slice(0, 7) : s;
    const ad = { YEAR: "yıl", MONTH: "ay", DAY: "gün" }[f] ?? "";
    const g = gun(b) - gun(a);
    const { ek, bitir } = sahneci();
    ek([1, 2], `İki tarih arasında gerçekte **${g} gün** var.`, [
      kutu({ ad: "başlangıç", v: a }, { ad: "bitiş", v: b }),
    ]);
    ek(
      0,
      `Birim **${f}**: tarihin yalnız ${ad} düzeyine kadar olan bölümüne bakılır, daha küçük bölüm **yok sayılır**.`,
      [
        kutu(
          { ad: "başlangıç", v: kes(a), rol: "kaynak" },
          { ad: "bitiş", v: kes(b), rol: "kaynak" },
        ),
      ],
    );
    ek(0, `Arada geçilen ${ad} sınırı: **${r}**.`, [
      kutu(
        { ad: "geçen gün", v: g },
        { ad: `DATEDIFF(${f})`, v: r, rol: "hedef" },
      ),
    ]);
    ek(
      0,
      f === "YEAR"
        ? "Bu yüzden yaş hesabı yalnız DATEDIFF(YEAR, …) ile yapılmaz; doğum günü henüz gelmemişse sonuç bir fazla çıkar."
        : f === "MONTH"
          ? "Ayın kaçı olduğu sonucu etkilemez; yalnız ay sınırları sayılır."
          : "Gün biriminde sınır gece yarısıdır. Saat içermeyen tarihlerde sonuç beklediğin gün farkıdır.",
      [T(tablo("Sonuç", ["Fark"], [[r]]))],
    );
    return {
      kod: [
        `SELECT DATEDIFF(${f},`,
        `  CAST('${a}' AS date),`,
        `  CAST('${b}' AS date)) AS Fark;`,
      ],
      adimlar: bitir({ sonuc: [[r]] }),
    };
  },
};

const donusum: K = {
  ad: "CAST nereye yazılır?",
  not: NOT,
  girdiler: [
    adet("a", "Toplam", 7, 1, 100),
    adet("b", "Kişi", 2, 1, 10),
    secenek(
      "y",
      "Yazım",
      "yok",
      ["yok", "Dönüştürme yok"],
      ["once", "Bölmeden önce CAST"],
      ["sonra", "Bölmeden sonra CAST"],
    ),
  ],
  tahmin: (p) => ({
    soru: "Sonucun ondalık bölümü sıfırdan farklı mı? (evet / hayır)",
    cevap: evet(p.y === "once" && sayi(p, "a") % sayi(p, "b") !== 0),
    neden:
      p.y === "once"
        ? "Bölmeden önce bir taraf ondalıklı türe çevrildi; bölme ondalıklı yapılır."
        : "İki tam sayı bölününce ondalık bölüm atılır. Sonradan yapılan CAST onu geri getiremez.",
  }),
  gorevler: [
    {
      metin: "Bölmenin kesirli sonucunu doğru al.",
      ipucu: "Bölünen sayı, bölmeden önce ondalıklı olmalı.",
      tamam: (p) => p.y === "once" && sayi(p, "a") % sayi(p, "b") !== 0,
    },
    {
      metin: "CAST yazdığın hâlde kesirli bölüm kaybolsun.",
      ipucu: "CAST’in parantezi bölmeyi de içine alırsa ne olur?",
      tamam: (p) => p.y === "sonra" && sayi(p, "a") % sayi(p, "b") !== 0,
    },
  ],
  hesapla(p) {
    const [a, b] = [sayi(p, "a"), sayi(p, "b")];
    const tam = Math.trunc(a / b);
    const once = p.y === "once";
    const r = once ? a / b : tam;
    const ifade = once
      ? `CAST(${a} AS decimal(6,2)) / ${b}`
      : p.y === "sonra"
        ? `CAST(${a} / ${b} AS decimal(6,2))`
        : `${a} / ${b}`;
    const goster = (x: number) => String(Number(x.toFixed(4)));
    const { ek, bitir } = sahneci();
    ek(
      0,
      `${a} ve ${b} **int** türündedir. Hesap makinesinde ${a} ÷ ${b} = ${goster(a / b)}.`,
      [kutu({ ad: "bölünen (int)", v: a }, { ad: "bölen (int)", v: b })],
    );
    if (once) {
      ek(
        0,
        `Önce CAST çalışır: ${a}, **decimal(6,2)** olur ve ${a.toFixed(2)} yazılır.`,
        [
          kutu(
            { ad: "bölünen (decimal)", v: a.toFixed(2), rol: "hedef" },
            { ad: "bölen (int)", v: b },
          ),
        ],
      );
      ek(0, "Taraflardan biri decimal olunca bölme de **ondalıklı** yapılır.", [
        kutu({ ad: "sonuç", v: goster(r), rol: "hedef" }),
      ]);
    } else {
      ek(
        0,
        `Önce bölme yapılır. İki int bölündüğü için sonuç da int’tir: **${tam}**. ${a % b ? "Kesirli bölüm burada kaybolur." : "Tam bölündüğü için kayıp olmaz."}`,
        [kutu({ ad: "a / b (int)", v: tam, rol: "hedef" })],
      );
      if (p.y === "sonra")
        ek(
          0,
          `CAST geç kaldı: ${tam}, ${tam.toFixed(2)} biçimine çevrilir. Yalnız **görünüş** değişti.`,
          [kutu({ ad: "CAST sonrası", v: tam.toFixed(2), rol: "hedef" })],
        );
    }
    ek(
      0,
      once
        ? `Sonuç ${goster(r)}. SQL Server sona ek sıfırlar yazabilir; değer aynıdır.`
        : `Sonuç ${p.y === "sonra" ? tam.toFixed(2) : tam}. Ortalama ve oran hesaplarında türü bölmeden **önce** değiştir.`,
      [
        kutu(
          { ad: "beklenen", v: goster(a / b) },
          { ad: "çıkan", v: goster(r) },
        ),
      ],
    );
    return {
      kod: [`SELECT ${ifade} AS Sonuc;`],
      adimlar: bitir({ sonuc: [[r]] }),
    };
  },
};

const KISIT: Satir[] = [
  [1, "Ayran", 12.5, 40],
  [2, "Süt", 34.25, 18],
];
const kisitHata = (p: Degerler) =>
  p.ad === "Kefir" ? (sayi(p, "f") > 0 ? null : "CHECK") : "UNIQUE";
const kisit: K = {
  ad: "CHECK, UNIQUE ve DEFAULT",
  not: NOT,
  girdiler: [
    secenek(
      "ad",
      "Ürün adı",
      "Ayran",
      ["Ayran", "Ayran"],
      ["Süt", "Süt"],
      ["Kefir", "Kefir"],
    ),
    adet("f", "Fiyat", 20, -5, 100),
    { id: "s", ad: "Stok değerini de yaz (10)", tur: "kutu", v: true },
  ],
  tahmin: (p) => ({
    soru: "Satır eklenir mi? (evet / hayır)",
    cevap: evet(!kisitHata(p) && sayi(p, "f") > 0),
    neden: kisitHata(p)
      ? "Kısıtlardan biri sağlanmadı. Tek kısıtın bozulması bütün satırı reddettirir."
      : "Ad tabloda yok ve fiyat sıfırdan büyük; iki kısıt da sağlandı.",
  }),
  gorevler: [
    {
      metin: "Satır eklensin ve stok değerini DEFAULT versin.",
      ipucu: "Tabloda olmayan bir ad seç, stoğu yazma.",
      tamam: (p) => !kisitHata(p) && p.s === false,
    },
    {
      metin: "Ad benzersiz olduğu hâlde satır reddedilsin.",
      ipucu: "CHECK kuralı fiyata bakar.",
      tamam: (p) => kisitHata(p) === "CHECK",
    },
  ],
  hesapla(p) {
    const f = sayi(p, "f");
    const var_ = p.ad !== "Kefir";
    const kotu = f <= 0;
    const satir: Satir = [3, String(p.ad), f, p.s ? 10 : 0];
    const S = ["UrunId", "Ad", "Fiyat", "Stok"];
    const son = var_ || kotu ? KISIT : [...KISIT, satir];
    const kural = (n: number): Parca => ({
      t: "yol",
      ad: "Tablonun kuralları",
      o: [
        {
          m: "DEFAULT 0: Stok yazılmazsa 0 olur",
          d: n > 0 ? "gecti" : null,
          yazi: n > 0 ? (p.s ? "gerekmedi" : "0 yazıldı") : undefined,
        },
        {
          m: "UNIQUE (Ad): aynı ad iki kez olamaz",
          d: n > 1 ? (var_ ? "elendi" : "gecti") : null,
          yazi: n > 1 ? (var_ ? "bozuldu" : "sağlandı") : undefined,
        },
        {
          m: "CHECK (Fiyat > 0): fiyat sıfırdan büyük olmalı",
          d: n > 1 ? (kotu ? "elendi" : "gecti") : null,
          yazi: n > 1 ? (kotu ? "bozuldu" : "sağlandı") : undefined,
        },
      ],
    });
    const { ek, bitir } = sahneci();
    ek(
      0,
      "Kurallar tabloyu oluştururken bir kez yazılır. Sonra **hangi program** kayıt eklerse eklesin veritabanı onları denetler.",
      [T(tablo("Urun", S, KISIT)), kural(0)],
    );
    ek(
      [0, 1],
      p.s
        ? "Stok değeri yazıldı; DEFAULT devreye girmez."
        : "Stok yazılmadı. **DEFAULT** eksik değeri 0 ile doldurur.",
      [T(tablo("Eklenmek istenen satır", S, [satir])), kural(1)],
    );
    ek(
      [0, 1],
      `Ad ${var_ ? "tabloda **zaten var**" : "benzersiz"}. Fiyat ${f}: ${kotu ? "sıfırdan büyük **değil**" : "kurala uygun"}.`,
      [
        T(
          tablo(
            "Eklenmek istenen satır",
            S,
            [satir],
            [var_ || kotu ? "elendi" : "gecti"],
          ),
        ),
        kural(2),
      ],
    );
    ek(
      [0, 1],
      son.length === 3
        ? "Bütün kurallar sağlandı, satır eklendi."
        : `Satır **reddedildi**, tablo değişmedi.${var_ && kotu ? " İki kural birden bozuk; SQL Server hatada bunlardan yalnız birini söyler." : ""}`,
      [
        T(
          tablo(
            "Urun",
            S,
            son,
            isaret(son.length, (i) => (i === 2 ? "gecti" : null)),
          ),
        ),
      ],
    );
    return {
      kod: [
        `INSERT INTO Urun (UrunId, Ad, Fiyat${p.s ? ", Stok" : ""})`,
        `VALUES (3, N'${p.ad}', ${f}${p.s ? ", 10" : ""});`,
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

const STAR = al(Siparis, "Tarih", "SiparisId");
const dizin: K = {
  ad: "Dizin (index) ne zaman işe yarar?",
  not: `${NOT} Okunan satır sayısı mantığı gösterir; bu kadar küçük bir tabloda SQL Server taramayı seçebilir.`,
  girdiler: [
    { id: "d", ad: "Tarih sütununda dizin var", tur: "kutu", v: false },
    secenek(
      "k",
      "Koşul",
      "aralik",
      ["aralik", "Tarih aralığı"],
      ["fonk", "MONTH(Tarih) = 12"],
    ),
  ],
  tahmin: (p) => ({
    soru: "Kaç satır okunur?",
    cevap: p.d && p.k === "aralik" ? "3" : "6",
    neden: !p.d
      ? "Dizin yoksa her satıra bakmak gerekir."
      : p.k === "aralik"
        ? "Dizin sıralıdır; aralığın başına gidilir ve sonunda durulur."
        : "Dizin tarihe göre sıralı, MONTH sonucuna göre değil. Her değer için fonksiyon hesaplanır.",
  }),
  gorevler: [
    {
      metin: "En az satır okunan durumu kur.",
      ipucu: "Dizin olsun ve koşul sütunu fonksiyona sokmasın.",
      tamam: (p) => p.d === true && p.k === "aralik",
    },
    {
      metin: "Dizin olduğu hâlde bütün satırlar okunsun.",
      ipucu: "Sütunu bir fonksiyonun içine al.",
      tamam: (p) => p.d === true && p.k === "fonk",
    },
  ],
  hesapla(p) {
    const d = p.d === true;
    const ara = d && p.k === "aralik";
    const son = STAR.filter((r) => String(r[0]).slice(5, 7) === "12");
    const S = ["Tarih", "SiparisId"];
    // Dizin yokken satırların saklanma sırası SiparisId'dir; örnek veride iki sıra aynıdır.
    const g = (f: (i: number) => SatirIsareti | null): Parca =>
      T(
        tablo(
          d ? "Tarih dizini (sıralı)" : "Siparis tablosu",
          S,
          STAR,
          isaret(6, f),
        ),
      );
    const uygun = (i: number) => son.includes(STAR[i] ?? []);
    const { ek, bitir } = sahneci();
    /** Dizin ağaç biçimindedir: kökteki ayraç hangi yaprağa gidileceğini söyler. */
    const agac = (adim: 0 | 1 | 2): Parca => ({
      t: "agac",
      ad: "Tarih dizini: kökten yaprağa",
      o: [
        {
          v: "2026-12-01 ve sonrası?",
          x: 50,
          y: 0,
          w: 290,
          d: adim ? "etkin" : null,
        },
        {
          v: "hayır",
          alt: "11-02, 11-05, 11-20",
          x: 24,
          y: 1,
          ust: 0,
          w: 270,
          d: adim ? "elendi" : null,
        },
        {
          v: "evet",
          alt: "12-01, 12-01, 12-10",
          x: 76,
          y: 1,
          ust: 0,
          w: 270,
          d: adim === 1 ? "etkin" : adim ? "gecti" : null,
        },
      ],
    });
    ek(
      [0, 1],
      d
        ? "**Dizin**, kitabın arkasındaki dizin gibi sıralı bir listedir: tarih ve satırın yeri. Buna karşılık yer kaplar, ekleme ve güncellemede de yenilenir."
        : "Tarih için sıralı bir liste yok. SQL Server aradığı tarihlerin nerede olduğunu bilemez.",
      ara ? [agac(0), g(() => null)] : [g(() => null)],
    );
    if (ara) {
      ek(
        2,
        "Koşul doğrudan **Tarih** değerine bakıyor. Sıralı listede ilk uygun yere **atlanır** (index seek).",
        [agac(1), g((i) => (i === 3 ? "etkin" : null))],
      );
      ek(
        3,
        "Buradan sırayla okunur; aralık bitince durulur. Öndeki üç satıra hiç bakılmadı.",
        [
          agac(2),
          g((i) => (uygun(i) ? "gecti" : null)),
          kutu({ ad: "okunan satır", v: 3, rol: "hedef" }),
        ],
      );
    } else {
      ek(
        2,
        p.k === "fonk"
          ? "Her satır için MONTH(Tarih) **hesaplanmalı**. Liste ay numarasına göre sıralı olmadığından atlanacak bir yer yoktur."
          : "Her satırın tarihine tek tek bakılır; buna **tarama** (scan) denir.",
        [
          g((i) => (i < 3 ? "elendi" : null)),
          kutu({ ad: "okunan satır", v: 3 }),
        ],
      );
      ek(2, "Son satıra kadar gidilir.", [
        g((i) => (uygun(i) ? "gecti" : "elendi")),
        kutu({ ad: "okunan satır", v: 6, rol: "hedef" }),
      ]);
    }
    ek(
      [0, 1],
      `Sonuç her durumda aynı ${son.length} satırdır; değişen **yapılan iştir**. ${p.k === "fonk" ? "Üstelik MONTH bütün yılların aralığını getirir; burada tek yıl var." : "Milyonlarca satırda bu fark belirginleşir."}`,
      [
        {
          t: "sira",
          ad: "Okunan satır sayısı",
          o: [
            {
              v: 6,
              alt: "tablo taraması",
              rol: ara ? null : "hedef",
              not: ara ? undefined : "bu sorgu",
            },
            {
              v: 3,
              alt: "dizinde arama",
              rol: ara ? "hedef" : null,
              not: ara ? "bu sorgu" : undefined,
            },
          ],
        },
        T(tablo("Sonuç", S, son)),
      ],
    );
    return {
      kod: [
        "SELECT Tarih, SiparisId",
        "FROM Siparis",
        ...(p.k === "fonk"
          ? ["WHERE MONTH(Tarih) = 12;"]
          : ["WHERE Tarih >= '2026-12-01'", "  AND Tarih < '2027-01-01';"]),
      ],
      adimlar: bitir({ sonuc: son, kayit: { okunan: ara ? 3 : 6 } }),
    };
  },
};

const TEK: Satir[] = [
  [1, "Ayla Demir", "Ankara", "Ayran"],
  [2, "Kaan Yurt", "İzmir", "Süt"],
  [3, "Ayla Demir", "Ankara", "Pirinç"],
  [4, "Ayla Demir", "Ankara", "Makarna"],
];
const NMUS: Satir[] = [
  [1, "Ayla Demir", "Ankara"],
  [2, "Kaan Yurt", "İzmir"],
];
const normal: K = {
  ad: "Tekrar eden bilgiyi ayırma",
  not: NOT,
  girdiler: [
    secenek(
      "y",
      "Tasarım ve güncelleme",
      "bir",
      ["bir", "Tek tablo, tek sipariş güncellenir"],
      ["hepsi", "Tek tablo, bütün siparişler güncellenir"],
      ["iki", "İki tablo"],
    ),
  ],
  tahmin: (p) => ({
    soru: "Kaç satır güncellenir?",
    cevap: p.y === "hepsi" ? "3" : "1",
    neden:
      p.y === "iki"
        ? "Şehir yalnız Musteri tablosunda, tek satırda durur."
        : p.y === "hepsi"
          ? "Aynı bilgi üç satırda tekrar ediyor; üçü de değişmeli."
          : "Yalnız 1 numaralı siparişin satırı değişir, diğer kopyalar eski kalır.",
  }),
  gorevler: [
    {
      metin: "Tek satır güncelle, yine de çelişki olmasın.",
      ipucu: "Şehir tek yerde dursun.",
      tamam: (p) => p.y === "iki",
    },
    {
      metin: "Tek tabloda kal ama çelişki bırakma.",
      ipucu: "Bütün kopyalar değişmeli.",
      tamam: (p) => p.y === "hepsi",
    },
  ],
  hesapla(p) {
    const { ek, bitir } = sahneci();
    const S = ["SiparisId", "Musteri", "Sehir", "Urun"];
    if (p.y === "iki") {
      const sema: Parca = {
        t: "sema",
        ad: "İki tablo ve aralarındaki bağ",
        l: [
          {
            ad: "Musteri",
            s: [
              { ad: "MusteriId", a: "PK" },
              { ad: "AdSoyad" },
              { ad: "Sehir" },
            ],
            e: true,
          },
          {
            ad: "Siparis",
            s: [
              { ad: "SiparisId", a: "PK" },
              { ad: "MusteriId", a: "FK" },
              { ad: "Urun" },
            ],
          },
        ],
        b: ["Siparis.MusteriId → Musteri.MusteriId"],
      };
      const sip: Satir[] = [
        [1, 1, "Ayran"],
        [2, 2, "Süt"],
        [3, 1, "Pirinç"],
        [4, 1, "Makarna"],
      ];
      const son = NMUS.map((r) =>
        r[0] === 1 ? [r[0], r[1] ?? null, "Bursa"] : r,
      );
      const m = (r: Satir[], d?: (SatirIsareti | null)[]) =>
        tablo("Musteri", ["MusteriId", "AdSoyad", "Sehir"], r, d);
      const s = tablo("Siparis", ["SiparisId", "MusteriId", "Urun"], sip);
      ek(
        0,
        "Müşteri bilgisi **kendi tablosuna** ayrıldı. Sipariş, müşterinin yalnız numarasını tutar.",
        [sema],
      );
      ek(
        [0, 1, 2],
        "Ayla Demir taşındı. Şehir tek satırda durduğu için **tek satır** değişir.",
        [T(m(son, ["gecti", null]), s)],
      );
      ek(
        [0, 1, 2],
        "Üç sipariş de 1 numaralı müşteriye bağlı; JOIN yapınca hepsi **Bursa** görür. Çelişki oluşamaz.",
        [T(m(son), s)],
      );
      return {
        kod: ["UPDATE Musteri", "SET Sehir = N'Bursa'", "WHERE MusteriId = 1;"],
        adimlar: bitir({ sonuc: son }),
      };
    }
    const hepsi = p.y === "hepsi";
    const deg = TEK.map((r) => (hepsi ? r[1] === "Ayla Demir" : r[0] === 1));
    const son = TEK.map((r, i) =>
      deg[i] ? [r[0] ?? null, r[1] ?? null, "Bursa", r[3] ?? null] : r,
    );
    ek(
      0,
      "Her siparişte müşterinin adı ve şehri yeniden yazılmış. Ayla Demir’in şehri **üç kez** duruyor.",
      [T({ ...tablo("SiparisListesi", S, TEK), g: [0, 1, 0, 0] })],
    );
    ek(
      [0, 1, 2],
      `Ayla Demir Bursa’ya taşındı. Koşula uyan ${hepsi ? "üç satırın hepsi" : "**yalnız bir** satır"} değişir.`,
      [
        T(
          tablo(
            "SiparisListesi",
            S,
            son,
            deg.map((x) => (x ? "gecti" : null)),
          ),
        ),
      ],
    );
    ek(
      [0, 1, 2],
      hepsi
        ? "Bu kez çelişki yok, ama doğruluk her güncellemede bütün kopyaların bulunmasına bağlı. Aynı adlı başka bir müşteri olsaydı o da değişirdi."
        : "Şimdi aynı kişi için hem Bursa hem Ankara yazıyor. **Hangisi doğru?** Tablo artık bunu söyleyemez.",
      [
        T(
          tablo(
            "SiparisListesi",
            S,
            son,
            TEK.map((r) =>
              r[1] === "Ayla Demir" ? (hepsi ? "gecti" : "etkin") : null,
            ),
          ),
        ),
      ],
    );
    return {
      kod: [
        "UPDATE SiparisListesi",
        "SET Sehir = N'Bursa'",
        hepsi ? "WHERE Musteri = N'Ayla Demir';" : "WHERE SiparisId = 1;",
      ],
      adimlar: bitir({ sonuc: son }),
    };
  },
};

const kilit: K = {
  ad: "Kilitlenme (deadlock) nasıl oluşur?",
  not: `${NOT} Varsayılan yalıtım düzeyi ve iki ayrı bağlantı (A ve B) varsayılır.`,
  girdiler: [
    secenek(
      "s",
      "B’nin sırası",
      "ters",
      ["ters", "Önce 2, sonra 1"],
      ["ayni", "Önce 1, sonra 2"],
    ),
    { id: "e", ad: "A ve B aynı anda çalışsın", tur: "kutu", v: true },
  ],
  tahmin: (p) => ({
    soru: "Kilitlenme olur mu? (evet / hayır)",
    cevap: evet(p.s === "ters" && p.e === true),
    neden:
      p.s === "ters" && p.e
        ? "A 2 numarayı, B 1 numarayı bekler; ikisi de birbirinin elindekini istiyor."
        : p.e
          ? "İkisi de aynı sırayla ilerler. B baştan bekler, A’nın önünü kesmez."
          : "A bitip kilitlerini bıraktıktan sonra B başlar.",
  }),
  gorevler: [
    {
      metin: "Aynı anda çalışsınlar ama kilitlenmesinler.",
      ipucu: "Bütün işlemler hesapları aynı sırayla güncellesin.",
      tamam: (p) => p.e === true && p.s === "ayni",
    },
    {
      metin: "Ters sırada kalsınlar, yine de kilitlenme olmasın.",
      ipucu: "Biri bitmeden öbürü başlamasın.",
      tamam: (p) => p.e === false && p.s === "ters",
    },
  ],
  hesapla(p) {
    const ters = p.s === "ters";
    const [b1, b2] = ters ? [2, 1] : [1, 2];
    const kod = [
      "-- A bağlantısı",
      "BEGIN TRANSACTION;",
      "UPDATE Hesap SET Bakiye -= 10 WHERE HesapNo = 1;",
      "UPDATE Hesap SET Bakiye += 10 WHERE HesapNo = 2;",
      "COMMIT;",
      "-- B bağlantısı",
      "BEGIN TRANSACTION;",
      `UPDATE Hesap SET Bakiye -= 5 WHERE HesapNo = ${b1};`,
      `UPDATE Hesap SET Bakiye += 5 WHERE HesapNo = ${b2};`,
      "COMMIT;",
    ];
    const { ek, bitir } = sahneci();
    const H = "çalışıyor";
    const g = (
      k1: string | null,
      k2: string | null,
      a: string,
      b: string,
    ): Parca[] => [
      {
        t: "bekle",
        ad: "Düz ok: kilidi tutuyor. Kesik ok: kilidi bekliyor.",
        islem: [
          { ad: "A işlemi", v: a, d: a === H ? "etkin" : null },
          { ad: "B işlemi", v: b, d: b === H ? "etkin" : null },
        ],
        kaynak: ["Hesap 1", "Hesap 2"],
        dongu: a.includes("bekliyor") && b.includes("bekliyor"),
        ok: [
          ...[k1, k2].flatMap((x, k) =>
            x === "A" || x === "B"
              ? [{ i: x === "A" ? 0 : 1, k, tur: "tutuyor" as const }]
              : [],
          ),
          ...[a, b].flatMap((x, i) =>
            x.includes("bekliyor")
              ? [{ i, k: x.startsWith("2") ? 1 : 0, tur: "bekliyor" as const }]
              : [],
          ),
        ],
      },
    ];
    ek(
      [2, 3, 7, 8],
      "Bir satırı güncelleyen işlem onu **kilitler**. Kilit, COMMIT ya da ROLLBACK’e kadar bırakılmaz.",
      g(null, null, "hazır", "hazır"),
    );
    ek(
      2,
      "A, 1 numaralı hesabı günceller ve kilidini alır.",
      g("A", null, H, "hazır"),
    );
    if (!p.e) {
      ek(
        [3, 4],
        "A, 2 numarayı da günceller ve COMMIT ile **bütün kilitleri bırakır**.",
        g(null, null, "bitti", "hazır"),
      );
      ek(
        [7, 8, 9],
        "B ancak şimdi başlar; iki kilit de boştur. Sıra ters olsa da kimse beklemez.",
        g(null, null, "bitti", "bitti"),
      );
    } else if (ters) {
      ek(
        7,
        "B, 2 numaralı hesabı günceller ve onun kilidini alır.",
        g("A", "B", H, H),
      );
      ek(
        3,
        "A şimdi 2 numarayı ister. Kilit B’de: A **bekler**.",
        g("A", "B", "2’yi bekliyor", H),
      );
      ek(
        8,
        "B de 1 numarayı ister. Kilit A’da: B de **bekler**. İkisi de birbirini bekliyor; kendi kendine çözülmez.",
        g("A", "B", "2’yi bekliyor", "1’i bekliyor"),
      );
      ek(
        [3, 8],
        "SQL Server döngüyü fark eder, işlemlerden birini **kurban** seçip geri alır (hata 1205). Öbürü devam eder. Kurbanın hangisi olacağına güvenme; uygulama işlemi yeniden denemelidir.",
        [
          ...g(null, null, "kurban ya da kalan", "kalan ya da kurban"),
          {
            t: "not",
            v: "Kurban geri alınınca bütün kilitleri bırakılır; kalan işlem ilerler.",
          },
        ],
      );
    } else {
      ek(
        7,
        "B de önce 1 numarayı ister. Kilit A’da: B **bekler**, ama elinde A’nın isteyeceği bir şey yok.",
        g("A", null, H, "1’i bekliyor"),
      );
      ek(
        [3, 4],
        "A, 2 numarayı rahatça alır, bitirir ve kilitleri bırakır.",
        g(null, null, "bitti", "1’i bekliyor"),
      );
      ek(
        [7, 8, 9],
        "B sırası gelince ilerler. Kısa bir bekleme oldu, **kilitlenme olmadı**.",
        g(null, null, "bitti", "bitti"),
      );
    }
    return {
      kod,
      adimlar: bitir({ kayit: { kilitlenme: ters && p.e ? 1 : 0 } }),
    };
  },
};

const trycatch: K = {
  ad: "TRY ve CATCH ile hata yakalama",
  not: `${NOT} XACT_ABORT ayarının varsayılan hâli (OFF) anlatılır.`,
  girdiler: [
    adet("b", "@b", 0, 0, 5),
    { id: "t", ad: "TRY…CATCH kullan", tur: "kutu", v: true },
  ],
  tahmin: (p) => ({
    soru: "“Bölme satırı geçildi” yazılır mı? (evet / hayır)",
    cevap: evet(!(p.t && p.b === 0)),
    neden:
      p.b !== 0
        ? "Hata yok; satırlar sırayla çalışır."
        : p.t
          ? "TRY içinde hata olunca kalan satırlar atlanır ve CATCH bölümüne geçilir."
          : "Sıfıra bölme hatası yalnız o komutu durdurur. TRY yoksa sonraki satır yine çalışır.",
  }),
  gorevler: [
    {
      metin: "TRY…CATCH kalsın ama CATCH hiç çalışmasın.",
      ipucu: "Hata oluşmazsa CATCH atlanır.",
      tamam: (p) => p.t === true && p.b !== 0,
    },
    {
      metin: "Hata oluştuğu hâlde sonraki satır çalışsın.",
      ipucu: "Hatayı yakalayan yapıyı kaldır.",
      tamam: (p) => p.t === false && p.b === 0,
    },
  ],
  hesapla(p) {
    const b = sayi(p, "b");
    const t = p.t === true;
    const ic = ["SET @s = 10 / @b;", "PRINT N'Bölme satırı geçildi';"];
    const kod = [
      `DECLARE @b int = ${b}, @s int;`,
      ...(t
        ? [
            "BEGIN TRY",
            ...ic.map((x) => `  ${x}`),
            "END TRY",
            "BEGIN CATCH",
            "  PRINT CONCAT(N'Hata: ', ERROR_NUMBER());",
            "END CATCH;",
          ]
        : ic),
    ];
    const n = t ? 2 : 1;
    const { ek, bitir } = sahneci();
    const yol = (c: number): Parca => ({
      t: "yol",
      ad: "Çalışma yolu",
      o: [
        {
          m: "Bölme",
          d: c > 0 ? (b ? "gecti" : "elendi") : "etkin",
          yazi: c > 0 ? (b ? "tamam" : "hata 8134") : undefined,
        },
        {
          m: "Sonraki PRINT",
          d: c > 1 ? (t && !b ? "elendi" : "gecti") : null,
          yazi: c > 1 ? (t && !b ? "atlandı" : "çalıştı") : undefined,
        },
        ...(t
          ? [
              {
                m: "CATCH bölümü",
                d:
                  c > 1 ? (b ? ("elendi" as const) : ("gecti" as const)) : null,
                yazi: c > 1 ? (b ? "atlandı" : "çalıştı") : undefined,
              },
            ]
          : []),
      ],
    });
    const s = b ? Math.trunc(10 / b) : null;
    ek(0, `@b = ${b}. @s henüz NULL.`, [
      kutu({ ad: "@b", v: b }, { ad: "@s", v: null }),
      yol(0),
    ]);
    ek(
      n,
      b
        ? `10 / ${b} hesaplanır; @s = **${s}**.`
        : "10 / 0 hesaplanamaz: **hata 8134**, sıfıra bölme. @s değişmez, NULL kalır.",
      [
        kutu({ ad: "@b", v: b }, { ad: "@s", v: s, rol: b ? "hedef" : null }),
        yol(1),
      ],
    );
    const satirlar = b
      ? ["Bölme satırı geçildi"]
      : t
        ? ["Hata: 8134"]
        : ["Msg 8134: sıfıra bölme hatası", "Bölme satırı geçildi"];
    ek(
      b || !t ? n + 1 : n + 4,
      b
        ? "Hata olmadığı için sonraki satır çalışır."
        : t
          ? "Kalan TRY satırları **atlanır**. CATCH çalışır; ERROR_NUMBER() hatanın numarasını verir."
          : "Hatayı yakalayan yok. Hata iletisi çıkar, ama program **sonraki satırdan sürer**. Yarım kalan bir işin üstüne devam etmek veriyi bozabilir.",
      [yol(2), { t: "cikti", v: satirlar.join("\n") }],
    );
    ek(
      t ? [n + 2, n + 5] : n + 1,
      t
        ? "Gerçek işlerde CATCH içinde açık işlem varsa ROLLBACK yapılır ve hata THROW ile yukarı bildirilir. Hatayı sessizce yutma."
        : "TRY…CATCH ekleyip aynı değerle yeniden dene ve iki yolu karşılaştır.",
      [{ t: "cikti", v: satirlar.join("\n") }],
    );
    return { kod, adimlar: bitir({ cikti: satirlar.join("\n") }) };
  },
};

export const SQL_EK2 = {
  top,
  kendi,
  cogalan,
  exists,
  kume,
  cte,
  sayfalama,
  metinfonk,
  tarih,
  donusum,
  kisit,
  dizin,
  normal,
  kilit,
  trycatch,
};
