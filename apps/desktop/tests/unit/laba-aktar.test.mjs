/** Kod editöründeki örneğin laboratuvara aktarılması (0130): açık çalışma ezilmez. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  nasmYazimi,
  SQL_VT,
  sqlSekmesi,
} from "../../src/prototype/labaCevir.ts";
import { SEKME_EN_COK, sekmeYeri } from "../../src/sqlortam/duzen.ts";
import { BOS } from "../../src/sqlortam/kayit.ts";
import { ORTAM_VT } from "../../src/sqlortam/vt/index.ts";

const ornek = (ad) =>
  readFileSync(
    new URL(`../../src/prototype/samples/${ad}`, import.meta.url),
    "utf8",
  ).replace(/\r\n?/g, "\n");

test("Sorgu boş sekmeye yazılır, ilk sekme ve açık taslaklar ezilmez", () => {
  const sql = ornek("ornek.sql");
  const dolu = {
    ...BOS,
    taslak: { [sekmeYeri(SQL_VT, 1)]: "a", [sekmeYeri(SQL_VT, 2)]: "b" },
  };
  const y = sqlSekmesi(dolu, sql);
  assert.equal(y.no, 3);
  assert.equal(y.kayit.taslak[sekmeYeri(SQL_VT, 1)], "a");
  assert.equal(y.kayit.taslak[sekmeYeri(SQL_VT, 2)], "b");
  assert.equal(y.kayit.taslak[sekmeYeri(SQL_VT, 3)], sql);
  // İkinci kez basınca kopya birikmez.
  assert.deepEqual(sqlSekmesi(y.kayit, sql), { kayit: y.kayit, no: 3 });
  // İlk sekme boş görünse de kullanıcının henüz saklanmamış yeri sayılır.
  assert.equal(sqlSekmesi(BOS, sql).no, 2);
  const hepsi = {
    ...BOS,
    taslak: Object.fromEntries(
      Array.from({ length: SEKME_EN_COK }, (_, i) => [
        sekmeYeri(SQL_VT, i + 1),
        `s${i}`,
      ]),
    ),
  };
  assert.equal(sqlSekmesi(hepsi, sql), null);
});

test("SQL örneğinin kurduğu tablolar seçilen veritabanında yoktur", () => {
  const vt = ORTAM_VT.find((v) => v.id === SQL_VT);
  assert.ok(vt);
  const kurulum = JSON.stringify(vt).toLocaleLowerCase("en");
  for (const [, ad] of ornek("ornek.sql").matchAll(/CREATE TABLE (\w+)/g))
    assert.doesNotMatch(
      kurulum,
      new RegExp(`create table (if not exists )?${ad}\\b`),
    );
});

test("8086 örneği NASM yazımına çevrilir, yorumlar ve komutlar korunur", () => {
  const n = nasmYazimi(ornek("ornek.asm"));
  assert.match(n, /MOV {2}SI, DIZI {3}; SI: dizinin/);
  assert.equal(n.split("\n").length, ornek("ornek.asm").split("\n").length);
  assert.equal(
    nasmYazimi("ORG 100h\n; OFFSET kalır\n"),
    "ORG 100h\n; OFFSET kalır\n",
  );
  assert.equal(
    nasmYazimi("MOV AX, 10\n"),
    "        ORG 100h\nMOV AX, 10\nHLT\n",
  );
});
