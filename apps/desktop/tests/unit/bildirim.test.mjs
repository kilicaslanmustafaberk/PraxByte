/** Geri bildirim (0131): metin yalnız öğrencinin yazdıklarını ve seçtiği bilgileri taşır. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  BOS_FORM,
  ekranAdi,
  hassasBul,
  KATEGORILER,
  kategoriBul,
  metinKur,
  taslakOku,
  taslakYaz,
} from "../../src/bildirim/bildirim.ts";
import { ARAYUZ_EN } from "../../src/dil/arayuz-en.ts";

const yer = {
  ekran: "Eğitimler",
  egitim: "cpp",
  ders: "cpp.c01-cout",
  soru: { id: "cpp.c01-cout.k1", surum: 2, kurgu: 417 },
};
const teknik = {
  surum: "0.9.9",
  pencere: "1366 × 768",
  olcek: "%125",
  editor: "codemirror",
  duzey: "hafif",
  tema: "koyu",
};
const dolu = {
  ...BOS_FORM,
  baslik: "  Yanıt\nyanlış  ",
  aciklama: "Şıklarda ğüşıöç var.\r\nİkinci satır.",
  adimlar: "1. Dersi aç",
  beklenen: "8",
  gerceklesen: "9",
};

test("metin; yazılanları, sürümü ve soruyu yeniden üretecek kimliği taşır", () => {
  const m = metinKur({ ...dolu, kategori: "soru" }, "0.9.9", yer, teknik);
  assert.ok(m.startsWith("# Yanıt yanlış\n"));
  assert.match(m, /Tür: Yanlış soru veya cevap/);
  assert.match(m, /PraxByte sürümü: 0\.9\.9/);
  assert.match(m, /Şıklarda ğüşıöç var\.\nİkinci satır\./);
  assert.match(m, /Ders: cpp\.c01-cout/);
  assert.match(m, /cpp\.c01-cout\.k1 \(sürüm 2, kurgu 417\)/);
  assert.ok(!m.includes("\r") && !/\n{3,}/.test(m));
});

test("yer ve teknik bilgi yalnız seçilince eklenir; teknik bilgi başta kapalıdır", () => {
  assert.equal(BOS_FORM.teknik, false);
  const m = metinKur({ ...dolu, yer: false }, "0.9.9", yer, teknik);
  for (const s of ["cpp.c01", "1366", "%125", "hafif", "Teknik", "Nerede"])
    assert.ok(!m.includes(s), s);
  const t = metinKur({ ...dolu, teknik: true }, "0.9.9", yer, teknik);
  assert.match(t, /Pencere: 1366 × 768/);
});

test("öneride hata alanları yazılmaz; boş alanın başlığı da yazılmaz", () => {
  const m = metinKur({ ...dolu, kategori: "oneri" }, "0.9.9", {}, null);
  assert.ok(!/Beklenen|Gerçekleşen|Yeniden oluşturma|Nerede/.test(m));
  const b = metinKur({ ...dolu, beklenen: " " }, "0.9.9", {}, null);
  assert.ok(!b.includes("Beklenen") && b.includes("Gerçekleşen"));
});

test("güvenlik sorununun herkese açık sayfası yoktur; diğer türlerin şablonu vardır", () => {
  assert.equal(kategoriBul("guvenlik").sablon, null);
  for (const k of KATEGORILER)
    if (k.sablon) {
      const dosya = readFileSync(
        new URL(
          `../../../../.github/ISSUE_TEMPLATE/${k.sablon}.md`,
          import.meta.url,
        ),
        "utf8",
      );
      assert.match(dosya, /^---\r?\nname: /);
    } else assert.equal(k.id, "guvenlik");
  assert.equal(new Set(KATEGORILER.map((k) => k.id)).size, 10);
});

test("dosya yolu, e-posta ve anahtar için uyarılır; kod ve ders kimliği uyarı vermez", () => {
  assert.deepEqual(hassasBul("C:\\Users\\Ayse\\odev.cpp açılmıyor"), ["yol"]);
  assert.deepEqual(hassasBul("D:/proje/x.c ve \\\\sunucu\\pay"), ["yol"]);
  assert.deepEqual(hassasBul("bana ayse.k@ornek.com yaz"), ["eposta"]);
  assert.deepEqual(hassasBul("parola: gizli123"), ["anahtar"]);
  assert.deepEqual(hassasBul(`ghp_${"a".repeat(20)}`), ["anahtar"]);
  assert.deepEqual(
    hassasBul(metinKur({ ...dolu, teknik: true }, "0.9.9", yer, teknik)),
    [],
  );
  for (const t of [
    "std::cout << a;",
    "int main() { return 0; }",
    "https://a.b/c",
    "@media (min-width: 1px)",
    "Parola alanı görünmüyor",
  ])
    assert.deepEqual(hassasBul(t), [], t);
});

test("taslak başka profile gösterilmez", () => {
  taslakYaz("a", dolu);
  assert.equal(taslakOku("b"), null);
  assert.equal(taslakOku("a"), dolu);
  taslakYaz("a", null);
  assert.equal(taslakOku("a"), null);
});

test("türlerin ve ekran adlarının İngilizcesi vardır", () => {
  const ekranlar =
    "home lessons editor lab labs gitlab map pylab clab devrelab donanimlab sqlmotor notes profile cpplab sqllab jslab weblab".split(
      " ",
    );
  for (const ad of [
    ...KATEGORILER.map((k) => k.ad),
    ...ekranlar.map((e) => {
      assert.notEqual(ekranAdi(e), e, e);
      return ekranAdi(e);
    }),
  ])
    assert.ok(ARAYUZ_EN[ad], ad);
});
