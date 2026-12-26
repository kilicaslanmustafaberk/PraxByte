import { cev } from "../dil/index.ts";
/**
 * "near X: syntax error" iletisinin olası nedeni (0.9.5). SQLite yalnız okuyamadığı sözcüğü söyler; burada o sözcüğün
 * önündeki yazıma bakılır. Yalnız kesin tanınan durumlar yanıtlanır, ötekilerde `null` döner ve genel açıklama kalır.
 * `sql` metinleri ve yorumları boşlukla örtülmüş olarak gelir.
 */
export interface YazimNedeni {
  neden: string;
  oneri: string;
  ders: string;
}

const KOMUTLAR =
  "SELECT FROM WHERE GROUP ORDER HAVING INSERT INTO VALUES UPDATE DELETE CREATE TABLE JOIN INNER LEFT DISTINCT LIMIT BETWEEN UNION SET".split(
    " ",
  );
/** Tek harf eksik, fazla, farklı ya da yan yana iki harf yer değiştirmiş mi? */
function benzer(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i);
  const y = b.slice(i);
  return (
    x.slice(1) === y ||
    x === y.slice(1) ||
    x.slice(1) === y.slice(1) ||
    (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
  );
}
const BOLUM = /^(FROM|WHERE|GROUP|ORDER|HAVING|LIMIT)$/;

/** Kapanmamış ve alt sorgu başlatmayan ayraç var mı? */
function acikAyrac(once: string): boolean {
  const yigin: number[] = [];
  for (let i = 0; i < once.length; i++) {
    if (once[i] === "(") yigin.push(i);
    else if (once[i] === ")") yigin.pop();
  }
  const son = yigin.at(-1);
  return son !== undefined && !/^\(\s*(SELECT|WITH)\b/i.test(once.slice(son));
}

/** `yer`: okunamayan sözcüğün metindeki yeri. */
export function yazimNedeni(
  sql: string,
  sozcuk: string,
  yer: number,
): YazimNedeni | null {
  const n = (neden: string, oneri: string, ders: string): YazimNedeni => ({
    neden,
    oneri,
    ders: `tsql.${ders}`,
  });
  // Yalnız içinde bulunulan komut.
  const once = sql
    .slice(0, yer)
    .replace(/^[\s\S]*;/, "")
    .toUpperCase();
  const s = sozcuk.toUpperCase();
  const onceki = once.match(/([\p{L}\d_*]+)\s*$/u)?.[1] ?? "";
  if ((s === ">" || s === "<") && /=\s*$/.test(once))
    return n(
      cev("Karşılaştırma işareti ters yazılmış: ={0}", s),
      cev("Eşittir sonda durur: {0}=", s),
      "t02-where",
    );
  if (/,\s*$/.test(once) && BOLUM.test(s))
    return n(
      cev("{0} sözcüğünden önce fazladan bir virgül var.", s),
      cev("Virgül yalnız iki sütun arasına konur. Sondaki virgülü sil."),
      "t01-select-from",
    );
  if (BOLUM.test(s) && acikAyrac(once))
    return n(
      cev("{0} sözcüğünden önce açılan bir ayraç kapanmamış.", s),
      cev("Eksik ) işaretini ekle: örneğin COUNT(*)."),
      "t05-count-sum-ve-avg",
    );
  if (onceki === "AS")
    return n(
      cev("AS sözcüğünden sonra ad yazılmamış."),
      cev("Takma adı yaz (AS Tutar) ya da AS sözcüğünü sil."),
      "t01-hesap-ve-takma-ad",
    );
  if (onceki === "SELECT" && s === "FROM")
    return n(
      cev("SELECT ile FROM arasında sütun yok."),
      cev("Görmek istediğin sütunları ya da bütün sütunlar için * yaz."),
      "t01-select-from",
    );
  if (onceki === "FROM" && BOLUM.test(s))
    return n(
      cev("FROM sözcüğünden sonra tablo adı yok."),
      cev("Satırların geleceği tabloyu yaz: FROM Urun."),
      "t01-select-from",
    );
  if ((onceki === "ORDER" || onceki === "GROUP") && s !== "BY")
    return n(
      cev("{0} sözcüğünden sonra BY gelmeli.", onceki),
      `${onceki} BY ${sozcuk}`,
      onceki === "ORDER" ? "t03-order-by" : "t05-group-by",
    );
  if (onceki === "DELETE" && s !== "FROM")
    return n(
      cev("DELETE sözcüğünden sonra FROM yazılır."),
      `DELETE FROM ${sozcuk} ...`,
      "t09-delete",
    );
  if (/^\s*UPDATE\s+[\p{L}\d_]+\s*$/u.test(once) && s !== "SET")
    return n(
      cev("UPDATE komutunda SET eksik."),
      cev("Tablo adından sonra SET yaz: UPDATE Urun SET Fiyat = 30 ..."),
      "t09-update",
    );
  if (onceki === "VALUES")
    return n(
      cev("VALUES sözcüğünden sonra değerler ayraç içinde yazılır."),
      "VALUES (1, 'Kalem')",
      "t09-insert",
    );
  // Sözcüğün kendisi ya da hemen önündeki sözcük yanlış yazılmış bir komut olabilir.
  for (const x of [s, onceki])
    if (x.length > 2 && !KOMUTLAR.includes(x)) {
      const k = KOMUTLAR.find((y) => y.length > 3 && benzer(x, y));
      if (k)
        return n(
          cev("“{0}” bir SQL sözcüğü değil.", x),
          cev("{0} yazmak istemiş olabilirsin.", k),
          "t01-select-from",
        );
    }
  if (
    /(?:[=<>]|\bLIKE)\s*$/.test(once) &&
    (BOLUM.test(s) || s === "AND" || s === "OR")
  )
    return n(
      cev("Karşılaştırmanın sağında değer yok."),
      cev("İşaretten sonra bir değer ya da sütun yaz: Fiyat > 20"),
      "t02-where",
    );
  if (/=\s*[\p{L}_][\p{L}\d_]*\s*$/u.test(once) && /^[\p{L}_]/u.test(sozcuk))
    return n(
      cev("Metin tek tırnak içine alınmamış."),
      cev("Metni 'Kırmızı kalem' biçiminde yaz."),
      "t02-where",
    );
  const eksikJoin = once.match(
    /\b(LEFT|RIGHT|FULL|INNER|CROSS)(?:\s+OUTER)?\s+(?!JOIN\b|OUTER\b)[\p{L}\d_]+[\s\S]*$/u,
  )?.[1];
  if (eksikJoin)
    return n(
      cev("{0} sözcüğünden sonra JOIN eksik.", eksikJoin),
      `${eksikJoin} JOIN`,
      eksikJoin === "LEFT" ? "t06-left-join" : "t06-inner-join",
    );
  const disKisim = once.replace(/\([^()]*\)/g, " ");
  if (
    (s === "WHERE" && /\b(GROUP|ORDER)\s+BY\b/.test(disKisim)) ||
    ((s === "GROUP" || s === "HAVING") && /\bORDER\s+BY\b/.test(disKisim))
  )
    return n(
      cev("{0} bölümü yanlış yerde.", s),
      cev("Yazım sırası: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY."),
      s === "WHERE" ? "t02-where" : "t05-group-by",
    );
  // SELECT listesinde art arda üç ad: ikincisi takma ad sayılır, üçüncüsü okunamaz.
  const liste = once.match(
    /\bSELECT\s+(?:DISTINCT\s+)?((?:(?!\bFROM\b)[\s\S])*)$/,
  )?.[1];
  if (
    liste !== undefined &&
    /^[\p{L}_][\p{L}\d_]*$/u.test(sozcuk) &&
    /(^|,)\s*[\p{L}\d_.]+\s+[\p{L}\d_]+\s*$/u.test(liste)
  )
    return n(
      cev("{0} sözcüğünden önce virgül eksik.", sozcuk),
      cev("Sütunların arasına virgül koy: SELECT Ad, Fiyat, Stok"),
      "t01-select-from",
    );
  return null;
}
