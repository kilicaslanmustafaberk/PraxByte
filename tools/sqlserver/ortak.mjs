// SQL Server hazırlığı (0.8.6): ders verisinden T-SQL betikleri ve sınama listesi üretir. Sunucuya bağlanmaz.
import { TABLOLAR, VERITABANLARI } from "../../apps/desktop/src/lessons/tsql/veri.ts";

export const HARMANLAMA = "Turkish_CI_AS";
export const SINAMA_VT = "PraxByteSinama";
/** Betikler yalnız bu işareti taşıyan veritabanını değiştirir. */
const ISARET = "PraxByteEgitim";

const deger = (v, tur) => (v === null ? "NULL" : typeof v === "number" ? String(v) : `${/^n/.test(tur) ? "N" : ""}'${v.replaceAll("'", "''")}'`);
/** …Id biçimindeki birincil anahtar IDENTITY'dir; okul numarası gibi dışarıdan verilen anahtar değildir. */
const kimlikMi = (s) => s.anahtar === "PK" && s.ad.endsWith("Id");

/** Hedef tablo, onu gösteren tablodan önce gelir. */
export function sirala(tablolar) {
	const cikti = [], kalan = [...tablolar];
	while (kalan.length) {
		const i = kalan.findIndex((t) => t.sutunlar.every((s) => !s.hedef || s.hedef.tablo === t.ad || cikti.some((x) => x.ad === s.hedef.tablo)));
		if (i < 0) throw new Error("Tablolar arasında döngüsel bağ var");
		cikti.push(...kalan.splice(i, 1));
	}
	return cikti;
}

export function tabloBetigi(t) {
	const satir = t.sutunlar.map((s) => `    ${s.ad} ${s.tur}${kimlikMi(s) ? ` IDENTITY(${t.satirlar[0][0]},1)` : ""} ${s.bos ? "NULL" : "NOT NULL"}`);
	const pk = t.sutunlar.filter((s) => s.anahtar === "PK").map((s) => s.ad);
	satir.push(`    CONSTRAINT PK_${t.ad} PRIMARY KEY (${pk.join(", ")})`);
	for (const s of t.sutunlar) if (s.hedef) satir.push(`    CONSTRAINT FK_${t.ad}_${s.ad} FOREIGN KEY (${s.ad}) REFERENCES dbo.${s.hedef.tablo} (${s.hedef.sutun})`);
	return `CREATE TABLE dbo.${t.ad} (\n${satir.join(",\n")}\n);`;
}

export function veriBetigi(t) {
	const kimlik = t.sutunlar.some(kimlikMi);
	const ekle = `INSERT INTO dbo.${t.ad} (${t.sutunlar.map((s) => s.ad).join(", ")})\nVALUES\n${t.satirlar.map((r) => `    (${r.map((v, i) => deger(v, t.sutunlar[i].tur)).join(", ")})`).join(",\n")};`;
	return kimlik ? `SET IDENTITY_INSERT dbo.${t.ad} ON;\n${ekle}\nSET IDENTITY_INSERT dbo.${t.ad} OFF;` : ekle;
}

/** Yanlış veritabanında çalışmayı önleyen koruma. NOEXEC, sonraki yığınları da durdurur. */
const koruma = (ad) => `IF DB_NAME() <> N'${ad}' OR NOT EXISTS (SELECT 1 FROM sys.extended_properties WHERE class = 0 AND name = N'${ISARET}')
BEGIN
    RAISERROR(N'Bu veritabanı PraxByte eğitim veritabanı değil; hiçbir şey değiştirilmedi.', 16, 1);
    SET NOEXEC ON;
END;`;

/** Öğrencinin eklediği nesnelerle birlikte bütün tabloları kaldırır. Yalnız geçerli veritabanında etkilidir. */
const BOSALT = `DECLARE @s nvarchar(max) = N'';
SELECT @s = @s + N'ALTER TABLE ' + QUOTENAME(SCHEMA_NAME(schema_id)) + N'.' + QUOTENAME(OBJECT_NAME(parent_object_id)) + N' DROP CONSTRAINT ' + QUOTENAME(name) + N';'
FROM sys.foreign_keys;
EXEC sys.sp_executesql @s;
DECLARE @tur int = 0;
-- Birbirine bağlı görünüm ve fonksiyonlar için birkaç tur gerekir.
WHILE @tur < 5 AND EXISTS (SELECT 1 FROM sys.objects WHERE is_ms_shipped = 0 AND type IN ('V', 'P', 'FN', 'IF', 'TF', 'U'))
BEGIN
    DECLARE @k nvarchar(max);
    DECLARE c CURSOR LOCAL STATIC FOR
        SELECT N'DROP ' + CASE type WHEN 'V' THEN N'VIEW ' WHEN 'P' THEN N'PROCEDURE ' WHEN 'U' THEN N'TABLE ' ELSE N'FUNCTION ' END
            + QUOTENAME(SCHEMA_NAME(schema_id)) + N'.' + QUOTENAME(name)
        FROM sys.objects
        WHERE is_ms_shipped = 0 AND type IN ('V', 'P', 'FN', 'IF', 'TF', 'U')
        ORDER BY CASE type WHEN 'V' THEN 1 WHEN 'U' THEN 3 ELSE 2 END;
    OPEN c;
    FETCH NEXT FROM c INTO @k;
    WHILE @@FETCH_STATUS = 0
    BEGIN
        BEGIN TRY EXEC sys.sp_executesql @k; END TRY
        BEGIN CATCH IF @tur = 4 BEGIN; THROW; END; END CATCH;
        FETCH NEXT FROM c INTO @k;
    END;
    CLOSE c;
    DEALLOCATE c;
    SET @tur = @tur + 1;
END;`;

const icerik = (tablolar) => { const s = sirala(tablolar); return [...s.map(tabloBetigi), ...s.map(veriBetigi)]; };
const birlestir = (yiginlar) => `${yiginlar.join("\nGO\n")}\nGO\n`;

export const olusturYiginlari = (ad) => [
	`-- PraxByte eğitim veritabanı: ${ad}. Aynı adlı veritabanı varsa ona dokunulmaz.
IF DB_ID(N'${ad}') IS NOT NULL
BEGIN
    RAISERROR(N'${ad} zaten var; oluşturma atlandı. Sıfırlamak için sifirla betiğini kullan.', 16, 1);
    SET NOEXEC ON;
END;`,
	`CREATE DATABASE ${ad} COLLATE ${HARMANLAMA};`,
	`USE ${ad};`,
	`EXEC sys.sp_addextendedproperty @name = N'${ISARET}', @value = N'1';`,
];
export const sifirlaYiginlari = (ad, tablolar) => [koruma(ad), BOSALT, ...icerik(tablolar)];

/** Bir veritabanı için oluştur, sıfırla ve kaldır betikleri. */
export function betikler({ kimlik, tablolar }) {
	const kapa = "SET NOEXEC OFF;";
	return {
		olustur: birlestir([...olusturYiginlari(kimlik), ...icerik(tablolar), kapa]),
		sifirla: birlestir([`USE ${kimlik};`, ...sifirlaYiginlari(kimlik, tablolar), kapa]),
		kaldir: birlestir([`USE ${kimlik};`, koruma(kimlik), "USE master;", `ALTER DATABASE ${kimlik} SET SINGLE_USER WITH ROLLBACK IMMEDIATE;\nDROP DATABASE ${kimlik};`, kapa]),
	};
}
export { TABLOLAR, VERITABANLARI };

// ---- Sınama listesi ----
const HATA_NO = { "NOT NULL": [515], CHECK: [547], "FOREIGN KEY": [547], UNIQUE: [2627, 2601] };
export const KISIT = Object.values(HATA_NO).flat();
const kiyasMetni = /^(?:A, B’nin|B, A’nın|İki sorgunun sonucu|Her sonuçta|Her sorguda|İki sorgu aynı)/;
/** Beklenti elle mi okunacak? Liste, betiğin kendiliğinden karar veremediği denetimleri de saklar. */
export function denetimTuru({ sql, beklenti: b }) {
	if (/^-- \d+\. adım/m.test(sql)) return "iki oturum";
	if (/___/.test(sql) || !/^\s*(--|SELECT|WITH|INSERT|UPDATE|DELETE|MERGE|TRUNCATE|CREATE|ALTER|DROP|DECLARE|SET|IF|WHILE|BEGIN (TRY|TRAN)|PRINT|EXEC|THROW|RAISERROR)\b/i.test(sql)) return "metin";
	if (/kendiliğinden bitmez/.test(b.cevap ?? "")) return "sonsuz döngü";
	if (/\[Raf No\]|"Raf No"/.test(sql)) return "örnek şema gerekli";
	if (b.sonuc || b.anahtarlar || b.bosOlmamali || b.tablo || b.tablolar || b.iletiler || b.hata !== undefined || b.beklenen || b.degisen || b.yerSor) return "otomatik";
	if (b.alanlar?.every((x) => /^(satir|sonuc|h\d+_\d+)$/.test(x.key))) return "otomatik";
	if (kiyasMetni.test(b.cevap ?? "")) return "otomatik";
	return "elle okunacak";
}
export const yiginla = (sql) => sql.split(/^GO$/m).map((x) => x.trim()).filter(Boolean);
export const degistirirMi = (sql) => /^\s*(INSERT|UPDATE|DELETE|MERGE|TRUNCATE|CREATE|ALTER|DROP|EXEC|BEGIN TRAN)|\bINTO\s+[A-Za-z]/im.test(sql);

/** Envanteri, sina.ps1'in satır satır okuduğu sınama listesine çevirir. */
export function sinamaListesi(envanter) {
	return envanter.sorgular.map((s, no) => {
		const b = s.beklenti, tur = denetimTuru(s);
		const oku = Object.keys(b.tablolar ?? b.tablo ?? {});
		if (b.sonHal) oku.push(b.sonHal);
		if (b.degisen) oku.push(...projeTablolari(s.yerler[0]).map((t) => t.ad));
		return {
			no, tur, calistir: tur === "otomatik" || tur === "elle okunacak",
			yiginlar: [...(b.kur ? yiginla(b.kur.join("\n")) : []), ...yiginla(s.sql)],
			degisir: !!b.kur || degistirirMi(s.sql), oku: [...new Set(oku)], neden: s.neden, yerler: s.yerler, beklenti: b,
		};
	});
}
const PROJE = { "tsql.proje.ogrenci-raporlari": "PraxUniversite", "tsql.proje.satis-ve-stok": "PraxMarket", "tsql.proje.personel-yonetimi": "PraxPersonel" };
export const projeTablolari = (yer) => VERITABANLARI.find((v) => v.kimlik === PROJE[yer.split("/")[0]]).tablolar;

// ---- Karşılaştırma ----
const yaz = (r) => JSON.stringify(r.map((d) => (typeof d === "number" ? Math.round(d * 1e6) / 1e6 : d)));
const dizi = (r, sirali) => { const x = r.map(yaz); return JSON.stringify(sirali ? x : x.sort()); };
const siraliMi = (sql) => /ORDER BY [^()]*;?\s*$/.test(sql);
const kisaAd = (x) => x.split(".").at(-1);

/** Bir sınamanın ham çıktısını beklentiyle karşılaştırır. null: tuttu; metin: fark. */
export function fark(s, ham, { sonucFarki, denemeTablosu }) {
	const b = s.beklenti, sql = s.yiginlar.at(-1);
	const no = ham.hatalar.map((h) => h.no);
	const son = ham.sonuclar.at(-1);
	const beklenenHata = typeof b.hata === "string" ? HATA_NO[b.hata] : b.hata ? [b.hata.no] : (b.iletiler ?? []).map((x) => /^Hata (\d+):/.exec(x)?.[1]).filter(Boolean).map(Number);
	// Beklenti hatadan söz etmiyorsa kısıt hatası sorunun parçası olabilir; sonuç yine denetlenir ve karsilastir.mjs bunu ayrıca listeler.
	const farkli = beklenenHata.length ? !beklenenHata.some((x) => no.includes(x)) : no.some((x) => b.hata !== undefined || !KISIT.includes(x));
	// İki seçenekten yanlış olan sorgu hata da verebilir; o durumda sonuç zaten aynı değildir.
	if (farkli && b.ayniMi !== false) return `hata ${no.join(", ") || "yok"}, beklenen ${beklenenHata.join(" ya da ") || "yok"}${ham.hatalar[0] ? `: ${ham.hatalar[0].ileti}` : ""}`;
	if (b.hata?.ileti && !ham.hatalar.some((h) => h.ileti === b.hata.ileti)) return `hata iletisi farklı: ${ham.hatalar[0].ileti}`;
	if (b.beklenen) return son ? sonucFarki(b.beklenen, son, b.sirali) : "sonuç yok";
	if (b.degisen) {
		if (ham.acik) return "işlem açık kaldı";
		if (b.ileti && !ham.iletiler.includes(b.ileti)) return "ileti yok";
		for (const t of projeTablolari(s.yerler[0])) {
			const f = sonucFarki({ sutunlar: t.sutunlar.map((x) => [x.ad, x.tur]), satirlar: denemeTablosu(t, b.degisen[t.ad] ?? []).satirlar }, { sutunlar: t.sutunlar.map((x) => x.ad), satirlar: ham.tablolar[t.ad] });
			if (f) return `${t.ad}: ${f}`;
		}
		return null;
	}
	if (b.sonuc) {
		const satirlar = b.sonHal ? ham.tablolar[b.sonHal] : son?.satirlar;
		if (!satirlar) return b.ayniMi === false ? null : "sonuç yok";
		const ad = b.sonHal || !b.sutunlar || b.sutunlar.some((x) => x.includes("(")) || JSON.stringify(son.sutunlar) === JSON.stringify(b.sutunlar.map(kisaAd));
		const ayni = ad && dizi(satirlar, !b.sonHal && siraliMi(sql)) === dizi(b.sonuc, !b.sonHal && siraliMi(sql));
		if (ayni !== (b.ayniMi ?? true)) return `sonuç ${ayni ? "aynı çıktı" : "farklı"}: ${dizi(satirlar, true).slice(0, 300)}`;
	}
	if (b.anahtarlar) { const a = dizi([...new Set((son?.satirlar ?? []).map((r) => r[0]))].map((x) => [x])); if (a !== dizi(b.anahtarlar.map((x) => [x]))) return `satırlar farklı: ${a}`; }
	if (b.alanlar) for (const f of b.alanlar) {
		const m = /^h(\d+)_(\d+)$/.exec(f.key), r = son?.satirlar ?? [];
		const v = m ? r[+m[1]]?.[+m[2]] : f.key === "satir" ? r.length : r[0]?.at(-1);
		if (typeof v !== "number" || Math.abs(v - f.answer) > 1e-6) return `${f.label}: ${v}, beklenen ${f.answer}`;
	}
	if (b.bosOlmamali && !son?.satirlar.length) return "sonuç boş";
	if (b.yerSor) { const r = (son?.satirlar.at(b.yerSor === "ilk" ? 0 : -1) ?? []), c = b.cevap.split(" | "); if (r.length !== c.length || r.some((d, i) => (typeof d === "number" ? Number(c[i]) !== d : (d ?? "NULL") !== c[i]))) return `${b.yerSor} satır ${r.join(" | ")}, beklenen ${b.cevap}`; }
	for (const [t, r] of Object.entries(b.tablolar ?? b.tablo ?? {})) if (!ham.tablolar[t] || dizi(ham.tablolar[t]) !== dizi(r)) return `${t} tablosu farklı`;
	if (b.iletiler) { const x = b.iletiler.filter((y) => !/^Hata \d+:/.test(y)); if (JSON.stringify(x) !== JSON.stringify(ham.iletiler)) return `iletiler ${JSON.stringify(ham.iletiler)}, beklenen ${JSON.stringify(x)}`; }
	if (kiyasMetni.test(b.cevap ?? "")) {
		if (ham.sonuclar.length !== 2) return "iki sonuç gelmedi";
		const eksik = (x, y) => { const z = y.map(yaz); return x.map(yaz).filter((k) => { const i = z.indexOf(k); if (i >= 0) z.splice(i, 1); return i < 0; }).length; };
		const [p, q] = ham.sonuclar.map((x) => x.satirlar);
		const a = eksik(p, q), c = eksik(q, p);
		const bas = a && c ? /^Her (sonuçta|sorguda)/ : a ? /^A, B/ : c ? /^B, A/ : /^İki sorgu/;
		if (!bas.test(b.cevap)) return `karşılaştırma tutmadı (${a}/${c}): ${b.cevap}`;
	}
	return null;
}
