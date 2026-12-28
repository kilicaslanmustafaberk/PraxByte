import assert from "node:assert/strict";
import test from "node:test";
import { hassas, testDurumu } from "./bitir.mjs";
import { uygulamaDosyasi } from "./kaynak.mjs";

test("paylaşılmayacak dosya, anahtar ve kişisel yol yakalanır", () => {
	const v = (s) => Buffer.from(s);
	assert.deepEqual(hassas("apps/desktop/src/a.ts", v("C:/Users/Ayse/x, 1+a@users.noreply.github.com"), "Deneme"), []);
	assert.deepEqual(hassas("egitim/mufredat/donanim.json", v("{}")), []);
	for (const [ad, icerik] of [["DEVIR.md", ""], ["Mufredat/a.txt", ""], ["a/profiller.sqlite", ""], [".claude/settings.local.json", ""], ["x.exe", ""],
		["a.ts", `gh${"p_"}${"a".repeat(36)}`], ["a.md", `biri@${"gmail"}.com`], ["a.md", "C:\\Users\\Deneme\\Desktop"], ["a.json", "C:\\\\Users\\\\Deneme"], ["a.md", "/c/Users/deneme/"]])
		assert.equal(hassas(ad, v(icerik), "Deneme").length, 1, `${ad} ${icerik}`);
});

test("test sonucu yalnız aynı kaynak ve aynı EXE için sayılır; son koşu geçerlidir", () => {
	const t = (ad, grup, durum) => ({ ad, grup, durum });
	const o = (bitis, iz, exe, ...testler) => ({ bitis, iz, exe, testler });
	const l = [o("1", "k", null, t("a", "arka", "KALDI"), t("b", "arka", "ÇALIŞMADI")), o("2", "k", null, t("a", "arka", "GEÇTİ")), o("3", "k", "eski", t("c", "gizli", "GEÇTİ")), o("4", "baska", null, t("a", "arka", "KALDI"))];
	assert.deepEqual(testDurumu(l, "k", ["arka"], undefined), { sorunlar: [], gecti: 1, calismadi: ["b"] });
	assert.equal(testDurumu(l, "k", ["arka", "gizli"], "yeni").sorunlar.length, 1);
	assert.equal(testDurumu([o("1", "k", null, t("a", "arka", "KALDI"))], "k", ["arka"]).sorunlar.length, 2);
	assert.equal(testDurumu(l, null, ["arka"]).sorunlar.length, 1);
});

test("belge ve test değişikliği uygulamayı değiştirmez", () => {
	assert.ok(uygulamaDosyasi("apps/desktop/src/App.tsx") && uygulamaDosyasi("crates/cpplab/src/lib.rs"));
	assert.ok(!["README.md", "apps/desktop/tests/unit/a.test.mjs", "tools/x.mjs", "crates/lab8086/Cargo.lock"].some(uygulamaDosyasi));
});
