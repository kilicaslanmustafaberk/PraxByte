/**
 * Değişken, IF, WHILE, işlem (transaction) ve TRY…CATCH içeren T-SQL betiklerinin tanımı (0.8.3).
 * Yazar her ifadenin T-SQL metnini ve hesabını birlikte verir; buradan betik metni ile adım adım
 * izleme üretilir. T-SQL metni okunmaz, öğrencinin kodu çalıştırılmaz.
 */
import type { Adim, Betik, Gorunen } from "./genis.ts";
import type { Deger, Tablo } from "./tablo.ts";

export interface Durum {
  /** Değişkenler, @ işareti olmadan. */
  v: Record<string, Deger>;
  tablolar: Record<string, Tablo>;
  /** Son komutun etkilediği satır sayısı (@@ROWCOUNT). */
  satir: number;
  /** Açık işlem sayısı (@@TRANCOUNT). */
  acik: number;
  /** XACT_STATE() -1: işlem yalnız geri alınabilir. */
  bozuk: boolean;
  hata: { no: number; ileti: string } | null;
}
export interface Ifade {
  sql: string;
  f: (d: Durum) => Deger | boolean;
}
export const ifade = (sql: string, f: Ifade["f"]): Ifade => ({ sql, f });

export type Komut =
  | { k: "bildir"; ad: string; tur: string; deger?: Ifade }
  | { k: "ata"; ad: string; deger: Ifade; sorgu?: boolean }
  | { k: "yaz"; deger: Ifade }
  | { k: "eger"; kosul: Ifade; o: Komut[]; degilse?: Komut[] }
  | { k: "dongu"; kosul: Ifade; govde: Komut[] }
  | { k: "kes" | "gec" | "basla" | "onayla" | "geri" | "abort" | "yeniden" }
  | { k: "firlat"; no: number; ileti: string }
  | { k: "dene"; govde: Komut[]; yakala: Komut[] }
  /** Veri değiştiren komut: yeni satırları verir ya da kısıt hatası fırlatır. */
  | {
      k: "degis";
      sql: string[];
      tablo: string;
      f: (t: Tablo, d: Durum) => Deger[][] | { no: number; ileti: string };
      etki?: (once: Tablo, sonra: Deger[][]) => number;
    };

// Kısa yazım
export const bildir = (ad: string, tur: string, deger?: Ifade): Komut => ({
  k: "bildir",
  ad,
  tur,
  deger,
});
export const ata = (ad: string, deger: Ifade, sorgu = false): Komut => ({
  k: "ata",
  ad,
  deger,
  sorgu,
});
export const yaz = (deger: Ifade | string): Komut => ({
  k: "yaz",
  deger: typeof deger === "string" ? ifade(`N'${deger}'`, () => deger) : deger,
});
export const eger = (kosul: Ifade, o: Komut[], degilse?: Komut[]): Komut => ({
  k: "eger",
  kosul,
  o,
  degilse,
});
export const dongu = (kosul: Ifade, govde: Komut[]): Komut => ({
  k: "dongu",
  kosul,
  govde,
});
export const dene = (govde: Komut[], yakala: Komut[]): Komut => ({
  k: "dene",
  govde,
  yakala,
});
export const tek = (
  k: "kes" | "gec" | "basla" | "onayla" | "geri" | "abort" | "yeniden",
): Komut => ({ k });

const DUZ = {
  kes: "BREAK;",
  gec: "CONTINUE;",
  basla: "BEGIN TRANSACTION;",
  onayla: "COMMIT TRANSACTION;",
  geri: "ROLLBACK TRANSACTION;",
  abort: "SET XACT_ABORT ON;",
  yeniden: "THROW;",
} as const;

interface Satirli {
  c: Komut;
  no: number;
  a?: Satirli[];
  b?: Satirli[];
}
/** Betik metni ve her komutun başladığı satır. */
function dok(komutlar: Komut[], sql: string[], girinti: string): Satirli[] {
  const w = (s: string) => sql.push(girinti + s) - 1;
  const ic = `${girinti}    `;
  return komutlar.map((c): Satirli => {
    switch (c.k) {
      case "bildir":
        return {
          c,
          no: w(
            `DECLARE @${c.ad} ${c.tur}${c.deger ? ` = ${c.deger.sql}` : ""};`,
          ),
        };
      case "ata":
        return {
          c,
          no: w(
            c.sorgu
              ? `SELECT @${c.ad} = ${c.deger.sql};`
              : `SET @${c.ad} = ${c.deger.sql};`,
          ),
        };
      case "yaz":
        return { c, no: w(`PRINT ${c.deger.sql};`) };
      case "firlat":
        return { c, no: w(`THROW ${c.no}, N'${c.ileti}', 1;`) };
      case "degis": {
        const no = sql.length;
        for (const s of c.sql) w(s);
        return { c, no };
      }
      case "eger":
      case "dongu": {
        const no = w(`${c.k === "eger" ? "IF" : "WHILE"} ${c.kosul.sql}`);
        w("BEGIN");
        const a = dok(c.k === "eger" ? c.o : c.govde, sql, ic);
        w("END;");
        let b: Satirli[] | undefined;
        if (c.k === "eger" && c.degilse) {
          sql[sql.length - 1] = `${girinti}END`;
          w("ELSE");
          w("BEGIN");
          b = dok(c.degilse, sql, ic);
          w("END;");
        }
        return { c, no, a, b };
      }
      case "dene": {
        const no = w("BEGIN TRY");
        const a = dok(c.govde, sql, ic);
        w("END TRY");
        w("BEGIN CATCH");
        const b = dok(c.yakala, sql, ic);
        w("END CATCH;");
        return { c, no, a, b };
      }
      default:
        return { c, no: w(DUZ[c.k]) };
    }
  });
}

class Kacis extends Error {}
class SqlHatasi extends Error {
  no: number;
  constructor(no: number, ileti: string) {
    super(ileti);
    this.no = no;
  }
}

const metin = (x: Deger | boolean) => (x === null ? "NULL" : String(x));

/** Betiği izler. `goster`, her adımda ekranda durması istenen tablolardır. */
export function akis(
  komutlar: Komut[],
  tablolar: Tablo[] = [],
  secenek: { yalnizSunucu?: boolean } = {},
): Betik {
  const sql: string[] = [];
  const agac = dok(komutlar, sql, "");
  const d: Durum = {
    v: {},
    tablolar: Object.fromEntries(tablolar.map((t) => [t.ad, t])),
    satir: 0,
    acik: 0,
    bozuk: false,
    hata: null,
  };
  const turler: Record<string, string> = {};
  const iletiler: string[] = [];
  const adimlar: Adim[] = [];
  let yedek: Durum["tablolar"] | null = null;
  let abort = false;
  let denede = 0;
  const kayit = (no: number, asama: string, not: string, vurgu?: string) => {
    const g: Gorunen[] = [];
    if (Object.keys(d.v).length)
      g.push({
        ad: "Değişkenler",
        sutunlar: [
          { ad: "Ad", tur: "nvarchar" },
          { ad: "Tür", tur: "nvarchar" },
          { ad: "Değer", tur: "nvarchar" },
        ],
        satirlar: Object.entries(d.v).map(([a, x]) => [
          `@${a}`,
          turler[a] ?? "",
          x === null ? null : String(x),
        ]),
        vurgu: vurgu ? [Object.keys(d.v).indexOf(vurgu)] : [],
      });
    if (iletiler.length)
      g.push({
        ad: "İletiler",
        sutunlar: [{ ad: "PRINT", tur: "nvarchar" }],
        satirlar: iletiler.map((x) => [x]),
      });
    g.push(...Object.values(d.tablolar));
    if (adimlar.length > 200) throw new Error("Betik bitmiyor");
    adimlar.push({ asama, satir: [no], not, tablolar: g });
  };
  const geriAl = () => {
    if (yedek) d.tablolar = yedek;
    yedek = null;
    d.acik = 0;
    d.bozuk = false;
  };
  const hata = (no: number, h: SqlHatasi, asama: string) => {
    if (abort && d.acik) {
      // XACT_ABORT açıkken TRY içindeki hata işlemi yalnız geri alınabilir yapar; TRY yoksa geri alır.
      if (denede) d.bozuk = true;
      else geriAl();
    }
    kayit(no, asama, `Hata ${h.no}: ${h.message}`);
    // THROW ve XACT_ABORT ON betiği durdurur; yalnız kısıt hatasında sonraki komuta geçilir.
    if (denede || asama === "THROW" || abort) throw h;
  };
  const yurut = (liste: Satirli[]) => {
    for (const s of liste) {
      const c = s.c;
      switch (c.k) {
        case "bildir":
          turler[c.ad] = c.tur;
          d.v[c.ad] = c.deger ? (c.deger.f(d) as Deger) : null;
          kayit(
            s.no,
            "DECLARE",
            `@${c.ad} oluşturuldu; değeri ${metin(d.v[c.ad] ?? null)}.`,
            c.ad,
          );
          break;
        case "ata": {
          const eski = d.v[c.ad] ?? null;
          d.v[c.ad] = c.deger.f(d) as Deger;
          kayit(
            s.no,
            c.sorgu ? "SELECT ile atama" : "SET",
            `@${c.ad}: ${metin(eski)} yerine ${metin(d.v[c.ad] ?? null)}.`,
            c.ad,
          );
          break;
        }
        case "yaz":
          iletiler.push(metin(c.deger.f(d)));
          kayit(s.no, "PRINT", `İletiye “${iletiler.at(-1)}” yazılır.`);
          break;
        case "eger": {
          const x = c.kosul.f(d) === true;
          kayit(
            s.no,
            "IF",
            `Koşul ${x ? "doğru: BEGIN ile END arası çalışır" : c.degilse ? "doğru değil: ELSE bölümü çalışır" : "doğru değil: blok atlanır"}.`,
          );
          yurut((x ? s.a : s.b) ?? []);
          break;
        }
        case "dongu":
          for (;;) {
            const x = c.kosul.f(d) === true;
            kayit(
              s.no,
              "WHILE",
              x
                ? "Koşul doğru: gövde bir kez daha çalışır."
                : "Koşul doğru değil: döngü biter.",
            );
            if (!x) break;
            try {
              yurut(s.a ?? []);
            } catch (e) {
              if (!(e instanceof Kacis)) throw e;
              if (e.message === "kes") break;
            }
          }
          break;
        case "kes":
        case "gec":
          kayit(
            s.no,
            c.k === "kes" ? "BREAK" : "CONTINUE",
            c.k === "kes"
              ? "Döngüden hemen çıkılır."
              : "Gövdenin kalanı atlanır, koşula dönülür.",
          );
          throw new Kacis(c.k);
        case "basla":
          yedek ??= { ...d.tablolar };
          d.acik++;
          kayit(
            s.no,
            "BEGIN TRANSACTION",
            `İşlem başladı; @@TRANCOUNT ${d.acik}.`,
          );
          break;
        case "onayla":
          d.acik--;
          if (!d.acik) yedek = null;
          kayit(
            s.no,
            "COMMIT",
            d.acik
              ? `@@TRANCOUNT ${d.acik} oldu. Dıştaki işlem açık olduğu için değişiklikler henüz kalıcı değil.`
              : "Değişiklikler kalıcı oldu.",
          );
          break;
        case "geri":
          geriAl();
          kayit(
            s.no,
            "ROLLBACK",
            "Tablolar işlem başlamadan önceki hâline döndü.",
          );
          break;
        case "abort":
          abort = true;
          kayit(s.no, "SET", "Çalışma hatasında işlemin tamamı geri alınacak.");
          break;
        case "yeniden":
          kayit(s.no, "THROW", "Yakalanan hata çağırana yeniden iletilir.");
          throw new SqlHatasi(d.hata?.no ?? 0, d.hata?.ileti ?? "");
        case "firlat":
          hata(s.no, new SqlHatasi(c.no, c.ileti), "THROW");
          break;
        case "degis": {
          const t = d.tablolar[c.tablo] as Tablo;
          const y = c.f(t, d);
          const komut = c.sql[0]?.trim().split(" ")[0] ?? "";
          if (!Array.isArray(y)) {
            d.satir = 0;
            hata(s.no, new SqlHatasi(y.no, y.ileti), komut);
            break;
          }
          d.satir = c.etki
            ? c.etki(t, y)
            : Math.abs(y.length - t.satirlar.length) ||
              y.filter((r, i) => r !== t.satirlar[i]).length;
          d.tablolar = { ...d.tablolar, [c.tablo]: { ...t, satirlar: y } };
          kayit(s.no, komut, `Etkilenen satır sayısı: ${d.satir}.`);
          break;
        }
        case "dene":
          try {
            denede++;
            yurut(s.a ?? []);
            denede--;
          } catch (e) {
            denede--;
            if (!(e instanceof SqlHatasi)) throw e;
            d.hata = { no: e.no, ileti: e.message };
            yurut(s.b ?? []);
            d.hata = null;
          }
          break;
      }
    }
  };
  try {
    yurut(agac);
  } catch (e) {
    if (!(e instanceof SqlHatasi)) throw e;
    iletiler.push(`Hata ${e.no}: ${e.message}`);
    const son = adimlar.at(-1);
    kayit(
      son?.satir[0] ?? 0,
      "Betik durdu",
      "Hata yakalanmadığı için sonraki satırlar çalışmaz.",
    );
  }
  const ilk = tablolar[0];
  return {
    sql,
    adimlar,
    sonuc: null,
    iletiler,
    yalnizSunucu: secenek.yalnizSunucu,
    ...(ilk ? { degisen: d.tablolar[ilk.ad] } : {}),
  };
}
