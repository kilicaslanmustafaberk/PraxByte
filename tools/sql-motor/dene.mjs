// Motor farkı örneklerini ve örnek veritabanlarını gerçek MySQL ya da SQL Server'da çalıştırır (0.9.7).
//   node tools/sql-motor/dene.mjs mysql [--yaz]
//   node tools/sql-motor/dene.mjs sqlserver [--yaz]
// --yaz: başarılı olanları apps/desktop/src/sqlortam/denendi.json dosyasına kaydeder. Motor önce uygulamadan
// (Laboratuvarlar > Gerçek veritabanı) kurulmuş olmalıdır; bu betik kurulum yapmaz.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { VERITABANLARI } from "../../apps/desktop/src/lessons/tsql/veri.ts";
import { kurulumBetigi } from "../../apps/desktop/src/sqlmotor/kurulum.ts";
import {
  MOTOR_FARKLARI,
  MYSQL_KURULUMU,
  SQLSERVER_KURULUMU,
} from "../../apps/desktop/src/sqlortam/motorFarklari.ts";

import { sinamaMi } from "../test/koruma.mjs";

const motor = process.argv[2];
// Öğrencinin kurduğu MySQL kullanılmaz; ayrı bir sınama klasörü gerekir (tools/test/koruma.mjs).
if (motor === "mysql" && !sinamaMi(process.env.PRAXBYTE_SQL_KLASORU || "."))
  throw Error("PRAXBYTE_SQL_KLASORU bir sınama alanı olmalı.");
if (!["mysql", "sqlserver"].includes(motor))
  throw Error("Motor: mysql ya da sqlserver");
const kok = fileURLToPath(new URL("../../apps/desktop/", import.meta.url));
const is = mkdtempSync(join(tmpdir(), "pb-sqlm-"));
const kurulum = motor === "mysql" ? MYSQL_KURULUMU : SQLSERVER_KURULUMU;
writeFileSync(
  join(is, "is.json"),
  JSON.stringify([
    ...MOTOR_FARKLARI.map((f) => ({
      id: f.id,
      kurulum,
      betik: f.yazim[motor],
    })),
    ...VERITABANLARI.map((v) => ({
      id: `vt:${v.kimlik}`,
      kurulum: kurulumBetigi(v.kimlik, motor),
      betik: v.tablolar.map((t) => `SELECT COUNT(*) FROM ${t.ad};`).join("\n"),
    })),
  ]),
);
const c = spawnSync(
  "cargo",
  // MySQL için kalıcılık, profil ayrımı, sıfırlama ve yedek de gerçek motorda denenir (gercek_mysql, 0136).
  ["test", "--bins", "--", "--ignored", "--test-threads=1", "betikleri_dene", ...(motor === "mysql" ? ["gercek_mysql"] : [])],
  {
    cwd: join(kok, "src-tauri"),
    encoding: "utf8",
    env: {
      ...process.env,
      PRAXBYTE_SQL_DENE: is,
      PRAXBYTE_SQL_MOTOR: motor,
    },
  },
);
if (c.status) throw Error(`${c.stdout}\n${c.stderr}`.slice(-3000));
const l = JSON.parse(readFileSync(join(is, "sonuc.json"), "utf8"));
rmSync(is, { recursive: true });
let kotu = 0;
for (const x of l) {
  const v = VERITABANLARI.find((v) => `vt:${v.kimlik}` === x.id);
  const eksik =
    v &&
    v.tablolar.filter(
      (t, i) =>
        Number(x.calisma?.ifadeler[i]?.sonuc?.satirlar[0][0].deger) !==
        t.satirlar.length,
    );
  const hata =
    x.acilis?.ileti ??
    x.calisma.hata?.ileti ??
    (eksik?.length ? `satır sayısı farklı: ${eksik.map((t) => t.ad)}` : null);
  if (hata) kotu++;
  const son = x.calisma?.ifadeler.findLast((i) => i.sonuc)?.sonuc;
  console.log(
    hata ? "KALDI" : "GEÇTİ",
    x.id,
    hata ??
      (son
        ? JSON.stringify(
            son.satirlar
              .slice(0, 5)
              .map((r) => r.map((h) => (h.tur === "bos" ? null : h.deger))),
          )
        : "sonuç tablosu yok"),
  );
  x.gecti = !hata;
}
if (process.argv.includes("--yaz")) {
  const yol = join(kok, "src/sqlortam/denendi.json");
  const d = JSON.parse(readFileSync(yol, "utf8"));
  d[motor] = {
    surum: l[0].surum,
    konular: l
      .filter((x) => x.gecti && !x.id.startsWith("vt:"))
      .map((x) => x.id),
  };
  writeFileSync(yol, `${JSON.stringify(d, null, 2)}\n`);
}
console.log(
  `${motor}: ${l.length - kotu}/${l.length} geçti (${l[0].surum ?? "açılmadı"})`,
);
process.exitCode = kotu ? 1 : 0;
