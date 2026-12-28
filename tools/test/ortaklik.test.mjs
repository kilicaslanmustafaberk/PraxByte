import test from "node:test";
import assert from "node:assert/strict";
import { aracAtfi, satir, sorun } from "../git/ortaklik.mjs";

test("Ortak yazar yalnız tek, tam ve ayrılmış satırla tanınır", () => {
	assert.equal(sorun("Özet\r\n\r\n" + satir + "\r\n"), undefined);
	for (const v of ["Özet", "Özet\n" + satir, "Özet\n\n" + satir + "\n" + satir,
		"Özet\n\n" + satir.replace("265383638", "0"), "Özet\n\n" + satir + "\n\nEk metin"])
		assert.ok(sorun(v));
});

test("Yapay zekâ aracı yazar veya ortak yazar olamaz, adının geçmesi serbesttir", () => {
	const kisi = ["Ada <ada@example.com>"];
	assert.equal(aracAtfi(kisi, "Claude Code kurallarını düzenle\n\n" + satir), undefined);
	for (const v of ["Co-Authored-By: Claude <noreply@anthropic.com>", "Co-authored-by: Codex <codex@openai.com>",
		"co-authored-by: Copilot <1+Copilot@users.noreply.github.com>", "🤖 Generated with [Claude Code](https://claude.com/claude-code)"])
		assert.ok(aracAtfi(kisi, "Özet\n\n" + v), v);
	assert.ok(aracAtfi(["Claude <noreply@anthropic.com>"], "Özet"));
});
