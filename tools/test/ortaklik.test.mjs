import test from "node:test";
import assert from "node:assert/strict";
import { satir, sorun } from "../git/ortaklik.mjs";

test("Ortak yazar yalnız tek, tam ve ayrılmış satırla tanınır", () => {
	assert.equal(sorun("Özet\r\n\r\n" + satir + "\r\n"), undefined);
	for (const v of ["Özet", "Özet\n" + satir, "Özet\n\n" + satir + "\n" + satir,
		"Özet\n\n" + satir.replace("265383638", "0"), "Özet\n\n" + satir + "\n\nEk metin"])
		assert.ok(sorun(v));
});
