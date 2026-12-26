import { cev } from "../dil/index.ts";
import { maskele, satirNo } from "./metin.ts";

/** T-SQL ile SQLite arasındaki, öğrencinin karşılaşacağı farklar (0.9.5). */
export interface Fark {
  ad: string;
  desen: RegExp;
  /** SQLite'ta karşılığı. */
  sqlite: string;
  aciklama: string;
  /** SQLite'ta çalışır ama SQL Server'dan farklı davranır. */
  calisir?: true;
}

export const FARKLAR: readonly Fark[] = [
  {
    ad: "TOP",
    desen: /\bSELECT\s+(?:DISTINCT\s+)?TOP\b/i,
    sqlite: "SELECT ... ORDER BY Fiyat DESC LIMIT 3;",
    aciklama: cev(
      "SQL Server ilk satırları SELECT TOP (3) ile alır. SQLite'ta sorgunun en sonuna LIMIT 3 yazılır. TOP WITH TIES için doğrudan karşılık yoktur; RANK kullanılır.",
    ),
  },
  {
    ad: "OFFSET ... FETCH",
    desen: /\bFETCH\s+(?:NEXT|FIRST)\b/i,
    sqlite: "ORDER BY Ad LIMIT 10 OFFSET 20;",
    aciklama: cev(
      "SQL Server sayfalamayı OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY ile yapar. SQLite'ta LIMIT ve OFFSET yeter.",
    ),
  },
  {
    ad: "IDENTITY",
    desen: /\bIDENTITY\b/i,
    sqlite: "Id INTEGER PRIMARY KEY",
    aciklama: cev(
      "SQL Server numarayı IDENTITY(1,1) ile kendi üretir. SQLite'ta INTEGER PRIMARY KEY sütununa değer verilmezse numara kendiliğinden oluşur.",
    ),
  },
  {
    ad: "GETDATE",
    desen: /\b(?:GETDATE|SYSDATETIME|GETUTCDATE)\s*\(/i,
    sqlite: "datetime('now', 'localtime')",
    aciklama: cev(
      "SQL Server'da şimdiki zaman GETDATE() ile okunur. SQLite'ta datetime('now') evrensel saati, 'localtime' eki yerel saati verir.",
    ),
  },
  {
    ad: cev("DATEDIFF ve DATEADD"),
    desen:
      /\b(?:DATEDIFF|DATEADD|DATEPART|DATENAME|YEAR|MONTH|DAY|EOMONTH)\s*\(/i,
    sqlite:
      "julianday(b) - julianday(a), date(t, '+7 days'), strftime('%Y', t)",
    aciklama: cev(
      "SQLite'ın ayrı tarih türü yoktur; tarihler YYYY-AA-GG biçiminde metin olarak saklanır ve date, strftime, julianday fonksiyonlarıyla işlenir.",
    ),
  },
  {
    ad: "ISNULL",
    desen: /\bISNULL\s*\(/i,
    sqlite: "COALESCE(Telefon, 'Yok')",
    aciklama: cev(
      "ISNULL(a, b) yalnız SQL Server'da vardır. COALESCE ikisinde de çalışır; bu yüzden onu öğrenmek daha kullanışlıdır.",
    ),
  },
  {
    ad: "LEN, CHARINDEX, LEFT, RIGHT",
    desen: /\b(?:LEN|CHARINDEX|PATINDEX|LEFT|RIGHT|STUFF|REPLICATE)\s*\(/i,
    sqlite: "length(Ad), instr(Ad, 'a'), substr(Ad, 1, 3)",
    aciklama: cev(
      "Metin fonksiyonlarının adları farklıdır. LEN sondaki boşlukları saymaz, SQLite'taki length sayar. LEFT(Ad, 3) yerine substr(Ad, 1, 3) yazılır.",
    ),
  },
  {
    ad: "CONVERT",
    desen: /\b(?:CONVERT|TRY_CAST|TRY_CONVERT|FORMAT)\s*\(/i,
    sqlite: "CAST(Fiyat AS INTEGER)",
    aciklama: cev(
      "CONVERT SQL Server'a özgüdür. CAST ikisinde de vardır; ancak SQLite sayıya çevrilemeyen metinde hata vermez, 0 döndürür.",
    ),
  },
  {
    ad: cev("+ ile metin birleştirme"),
    desen: /'\s*\+|\+\s*'/,
    sqlite: "Ad || ' ' || Soyad",
    aciklama: cev(
      "SQL Server metinleri + ile birleştirir. SQLite'ta + yalnız toplamadır ve metinleri sayıya çevirmeye çalışır, sonuç çoğu zaman 0 olur. Birleştirme için || kullanılır.",
    ),
    calisir: true,
  },
  {
    ad: "N'metin'",
    desen: /(?<![\w])N'/,
    sqlite: "'Çağrı'",
    aciklama: cev(
      "SQL Server'da N öneki metnin Unicode olduğunu belirtir. SQLite'ta bütün metinler Unicode'dur; önek yazılmaz.",
    ),
  },
  {
    ad: cev("NVARCHAR ve VARCHAR uzunluğu"),
    desen: /\bN?VARCHAR\s*\(/i,
    sqlite: "Ad TEXT CHECK (length(Ad) <= 50)",
    aciklama: cev(
      "SQLite NVARCHAR(50) yazımını kabul eder ama uzunluğu denetlemez; 200 karakterlik metin de saklanır. Sınır gerekiyorsa CHECK yazılır.",
    ),
    calisir: true,
  },
  {
    ad: "DECIMAL",
    desen: /\b(?:DECIMAL|NUMERIC|MONEY)\b/i,
    sqlite: cev("Kuruş olarak INTEGER sakla ya da ROUND kullan"),
    aciklama: cev(
      "SQL Server'da DECIMAL(10,2) tam olarak iki basamak saklar. SQLite bunu kayan noktalı sayı olarak tutar ve yuvarlamaz; küçük kesir hataları görülebilir.",
    ),
    calisir: true,
  },
  {
    ad: cev("Değişken (DECLARE)"),
    desen: /\bDECLARE\b|@\w+/i,
    sqlite: "WITH Ayar AS (SELECT 100 AS Sinir) SELECT ...",
    aciklama: cev(
      "SQLite betiklerinde değişken yoktur. Değer sorguya doğrudan ya da CTE ile yazılır.",
    ),
  },
  {
    ad: cev("TRY ... CATCH ve THROW"),
    desen:
      /\b(?:BEGIN\s+(?:TRY|CATCH)|THROW|RAISERROR|XACT_ABORT|XACT_STATE)\b/i,
    sqlite: cev("Hata, sorguyu çalıştıran programda yakalanır"),
    aciklama: cev(
      "SQLite'ta yordam dili yoktur. Hata yakalama C++ ya da başka bir uygulama kodunun işidir.",
    ),
  },
  {
    ad: cev("Saklı yordam ve fonksiyon"),
    desen:
      /\b(?:EXEC|EXECUTE)\b|\bCREATE\s+(?:OR\s+ALTER\s+)?(?:PROC|PROCEDURE|FUNCTION)\b/i,
    sqlite: cev("CREATE VIEW ya da uygulama kodu"),
    aciklama: cev(
      "SQLite saklı yordam ve kullanıcı tanımlı SQL fonksiyonu desteklemez. Sık kullanılan sorgu görünüm olarak saklanabilir.",
    ),
  },
  {
    ad: "GO",
    desen: /^[ \t]*GO[ \t]*;?[ \t]*$/im,
    sqlite: cev("Komutları ; ile ayır"),
    aciklama: cev(
      "GO bir SQL komutu değildir; SSMS gibi araçların toplu iş ayırıcısıdır. SQLite'ta satırı silip komutları ; ile bitir.",
    ),
  },
  {
    ad: "BEGIN TRAN",
    desen: /\b(?:BEGIN|COMMIT|ROLLBACK)\s+TRAN\b/i,
    sqlite: "BEGIN TRANSACTION; ... COMMIT;",
    aciklama: cev("TRAN kısaltması yalnız SQL Server'da geçerlidir."),
  },
  {
    ad: "TRUNCATE TABLE",
    desen: /\bTRUNCATE\s+TABLE\b/i,
    sqlite: "DELETE FROM Tablo;",
    aciklama: cev(
      "SQLite'ta TRUNCATE yoktur. WHERE yazılmayan DELETE bütün satırları siler ve hızlı çalışacak biçimde ele alınır.",
    ),
  },
  {
    ad: "OUTPUT",
    desen: /\bOUTPUT\s+(?:INSERTED|DELETED)\b/i,
    sqlite: "DELETE FROM Tablo WHERE ... RETURNING *;",
    aciklama: cev(
      "Değişen satırları görmek için SQL Server OUTPUT, SQLite ise komutun sonunda RETURNING kullanır.",
    ),
  },
  {
    ad: cev("Geçici tablo (#)"),
    desen: /(?:\bTABLE|\bFROM|\bINTO|\bJOIN)\s+#\w+/i,
    sqlite: "CREATE TEMP TABLE Gecici (...);",
    aciklama: cev(
      "SQL Server geçici tabloyu # ile adlandırır. SQLite'ta CREATE TEMP TABLE yazılır.",
    ),
  },
  {
    ad: cev("APPLY, PIVOT ve MERGE"),
    desen: /\b(?:CROSS|OUTER)\s+APPLY\b|\bPIVOT\b|\bMERGE\s+INTO\b/i,
    sqlite: "JOIN, SUM(CASE ...) ya da INSERT ... ON CONFLICT",
    aciklama: cev(
      "Bu yapılar SQLite'ta yoktur; aynı sonuç birleştirme, koşullu toplama ya da ON CONFLICT ile kurulur.",
    ),
  },
  {
    ad: "SELECT ... INTO",
    desen: /\bSELECT\b[^;]*?\bINTO\s+\w+\s+FROM\b/i,
    sqlite: "CREATE TABLE Yeni AS SELECT ...;",
    aciklama: cev(
      "SQLite, sorgu sonucundan tabloyu CREATE TABLE ... AS ile kurar.",
    ),
  },
];

export interface BulunanFark extends Fark {
  satir: number;
}
/** Sorguda geçen T-SQL yazımları. Yorum ve metin içindeki sözcükler sayılmaz. */
export function tsqlFarklari(sql: string): BulunanFark[] {
  const m = maskele(sql);
  return FARKLAR.flatMap((f) => {
    const yer = m.search(f.desen);
    return yer < 0
      ? []
      : [
          {
            ...f,
            satir: satirNo(
              m,
              yer + (m.slice(yer).match(/^\s*/)?.[0].length ?? 0),
            ),
          },
        ];
  }).sort((a, b) => a.satir - b.satir);
}
