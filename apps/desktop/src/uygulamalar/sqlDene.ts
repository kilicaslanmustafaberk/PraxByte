/**
 * SQL çalışmalarının uygulamadaki SQLite motorunda denenmesi (0.9.5). Çalışmalar SQL Server için yazılmıştır;
 * yalnız iki çözümü de SQLite'ta beklenen sonucu veren çalışmalar denenebilir. Liste birim testiyle denetlenir.
 */
import { sabit } from "../lessons/tsql/tablo.ts";
import { maskele } from "../sqlortam/metin.ts";
import type { DegerlendirmeIstegi } from "../sqlortam/motor.ts";
import { kurulum, type Uygulama } from "./tip.ts";

/** SQL Server'a özgü tür, fonksiyon ya da işlem denetimi isteyen çalışmalar. */
const YALNIZ_SQL_SERVER: Record<string, string> = {
  kutuphane: "tarih farkını hesaplayan DATEDIFF",
  otel: "tarih farkını hesaplayan DATEDIFF",
  arac: "tarih farkını hesaplayan DATEDIFF",
  "aylik-satis": "tarihin yılını ve ayını veren YEAR ve MONTH",
  rehber: "metin içinde arayan CHARINDEX",
  haber: "satır atlatan OFFSET ve FETCH",
  "hesap-bolme": "virgüllü sayının basamaklarını koruyan decimal hesabı",
  "kargo-fonksiyonu": "CREATE FUNCTION",
  "taksit-plani": "DECLARE ile tanımlanan değişkenler",
  "ya-hep-ya-hic": "CREATE PROCEDURE",
};

export const sqlServerNedeni = (id: string): string | undefined =>
  YALNIZ_SQL_SERVER[id.split(".").at(-1) ?? ""];

/** N'…' öneki ve tek başına GO satırı SQLite'ta yoktur; ikisi de anlam değişmeden kaldırılır. */
export function sqliteYazimi(sql: string): string {
  const m = maskele(sql);
  // Maskede örtülmüşse yazının ya da yorumun içindedir; oraya dokunulmaz.
  return sql.replace(/\b[Nn](?=')|^[ \t]*GO[ \t]*$/gim, (x, yer: number) =>
    m.slice(yer, yer + x.length) === x ? "" : x,
  );
}

/**
 * Değerlendirme isteği. Çözüm yalnız görünen satırlara uymasın diye satırları silinmiş veriler de
 * denenir.
 */
export function denemeIstegi(
  u: Uygulama,
  ogrenci: string,
): DegerlendirmeIstegi | null {
  if (!u.tablolar || !u.sonuc || sqlServerNedeni(u.id)) return null;
  const degisiklikler = u.tablolar.flatMap((t) => {
    const s = t.sutunlar[0];
    // Başka tablodan bağlanılan satır silinemez (yabancı anahtar); silinebilenlerin ilki ve sonu denenir.
    const bagli = new Set(
      (u.tablolar ?? []).flatMap((x) =>
        x.sutunlar.flatMap((c, i) =>
          c.hedef?.tablo === t.ad ? x.satirlar.map((r) => r[i]) : [],
        ),
      ),
    );
    const l = t.satirlar.filter((r) => !bagli.has(r[0]));
    if (!s || !l.length || t.satirlar.length < 2) return [];
    return [...new Set([l[0], l.at(-1)])].map((r) =>
      sqliteYazimi(
        `DELETE FROM ${t.ad} WHERE ${s.ad} = ${sabit(r?.[0] ?? null, s.tur)};`,
      ),
    );
  });
  return {
    kurulum: sqliteYazimi(kurulum(u.tablolar).join("\n")),
    // Belirli satırları değiştiren işlem çalışmasında o satırların silinmesi görevi bozar.
    degisiklikler: /\bBEGIN\s+TRAN/i.test(maskele(u.cozum.join("\n")))
      ? []
      : degisiklikler.slice(0, 6),
    cevap: sqliteYazimi(u.cozum.join("\n")),
    ogrenci: sqliteYazimi(ogrenci),
    kontrol: null,
    sirali: /\bORDER\s+BY\b[^()]*$/i.test(maskele(u.cozum.join("\n"))),
  };
}
