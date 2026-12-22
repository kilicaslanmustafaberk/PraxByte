/* Prototip: durum yalnız bellekte tutulur; kapatılınca sıfırlanır. */
const $ = (s) => document.querySelector(s);
const kac = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const ik = (ad, b = 18) => `<svg class="ik" viewBox="0 0 24 24" width="${b}" height="${b}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${SIMGE[ad]}"/></svg>`;
const LOGO = `<svg viewBox="14 6 100 118" width="26" height="30" aria-hidden="true"><path fill="#A6EE91" fill-rule="evenodd" d="M22 26 37 11H91L106 26V63L90 79H47V99L22 120ZM51 23V36L68 46L51 56V69L85 49V43Z"/></svg>`;

const BILGI = {
	asm8086: { kisa: "Assembly 8086", simge: "chip", tanim: "İşlemcinin içini gör: yazmaçlar, bellek ve komutlar.", lab: "Assembly laboratuvarı" },
	cpp: { kisa: "C++", simge: "code", tanim: "İlk programından sınıflara ve veri yapılarına adım adım.", lab: "C++ laboratuvarı" },
	tsql: { kisa: "SQL ve T-SQL", simge: "tablo", tanim: "Tablolardan doğru bilgiyi getir, tablo tasarla.", lab: "Görsel SQL" },
};
SIMGE.tablo = "M4 5h16v14H4zM4 10h16M4 14.5h16M10 10v9";
SIMGE.yerimi = "M6 4h12v16l-6-4.5L6 20z";
SIMGE.liste = "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01";
SIMGE.tekrar = "M20 12a8 8 0 1 1-2.4-5.7M20 4v4.5h-4.5";
SIMGE.klasor = "M3 6h7l2 2.5h9V19H3z";
const SEVIYE = ["Temel", "Orta", "İleri"];
const E = Object.fromEntries(VERI.egitimler.map((e) => [e.id, e]));
const DERS = {};
for (const e of VERI.egitimler) {
	e.dersler = e.moduller.flatMap((m) => m.dersler.map((d) => ({ ...d, modul: m, egitim: e.id })));
	e.dersler.forEach((d, i) => { DERS[d.id] = { ...d, sira: i }; });
}
const ORNEK_DERS = VERI.ders.id;

/* ---------------------------------------------------------------- Durum */
const durum = { tasarim: "B", ekran: "egitimler", egitim: "cpp", ders: ORNEK_DERS, sekme: "genel", kim: "devam", arama: "", suz: "tumu", adim: 5, acikModul: null, secModul: null, liste: false, mesaj: "", soru: 0, gelecek: false, kisi: false };
let biten = new Set(), sonDers = {}, yerimi = new Set(), notlar = {}, yanit = {};
function kisiKur(kim) {
	biten = new Set(); sonDers = {}; yerimi = new Set(); notlar = {}; yanit = {};
	if (kim === "yeni") return;
	const a = E.asm8086.dersler, c = E.cpp.dersler;
	for (const d of a.slice(0, 15)) biten.add(d.id);
	for (const d of c.slice(0, DERS[ORNEK_DERS].sira)) biten.add(d.id);
	sonDers = { asm8086: a[15].id, cpp: ORNEK_DERS };
	yerimi.add(c[DERS[ORNEK_DERS].sira - 1].id);
	notlar[ORNEK_DERS] = "Sınırı <= ile yazınca son değer de işleniyor.";
}
const sayac = (id) => E[id].dersler.filter((d) => biten.has(d.id)).length;
const siradaki = (id) => DERS[sonDers[id] ?? E[id].dersler.find((d) => !biten.has(d.id))?.id ?? E[id].dersler[0].id];
const basladi = (id) => !!sonDers[id] || sayac(id) > 0;
const modulBitti = (m) => m.dersler.every((d) => biten.has(d.id));
const modulSayi = (m) => m.dersler.filter((d) => biten.has(d.id)).length;

/* ---------------------------------------------------------------- Ortak parçalar */
const git = (ek, metin, sinif = "", nit = "") => `<button type="button" class="${sinif}" data-git='${kac(JSON.stringify(ek)).replaceAll("'", "&#39;")}' ${nit}>${metin}</button>`;
const is = (ad, metin, sinif = "", deger = "", nit = "") => `<button type="button" class="${sinif}" data-is="${ad}" data-deger="${kac(deger)}" ${nit}>${metin}</button>`;
const derseGit = (id, metin, sinif) => git({ ekran: "ders", ders: id, egitim: DERS[id].egitim, adim: 0, liste: false }, metin, sinif);
const ilerleme = (id) => {
	const n = sayac(id), t = E[id].sayi;
	return n ? `<div class="ilerleme"><progress value="${n}" max="${t}" aria-label="${BILGI[id].kisa} ilerlemesi"></progress><span>${n} / ${t} ders</span></div>` : `<div class="ilerleme bos"><span>${t} ders · henüz başlamadın</span></div>`;
};
const aramaKutusu = (ad = "Ders veya konu ara") => `<label class="ara">${ik("search", 17)}<input id="ara" type="search" placeholder="${ad}" aria-label="${ad}" value="${kac(durum.arama)}" autocomplete="off"></label>`;
const sade = (s) => s.toLocaleLowerCase("tr").replaceAll("ı", "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function aramaSonucu(egitim) {
	const q = sade(durum.arama.trim());
	if (!q) return "";
	const l = Object.values(DERS).filter((d) => (!egitim || d.egitim === egitim) && sade(`${d.ad} ${d.ozet} ${d.modul.ad}`).includes(q)).slice(0, 8);
	return `<section class="sonuc" aria-label="Arama sonuçları"><h2>“${kac(durum.arama)}” için ${l.length ? "dersler" : "sonuç yok"}</h2>${l.length ? "" : "<p>Daha kısa bir sözcük dene, ör. “döngü”.</p>"}
	${l.map((d) => derseGit(d.id, `<b>${kac(d.ad)}</b><span>${BILGI[d.egitim].kisa} · ${kac(d.modul.ad)}</span>`, "satir")).join("")}</section>`;
}
const isaret = (id) => biten.has(id) ? `<span class="im tamam" title="Tamamlandı">${ik("check", 14)}<span class="gizli">Tamamlandı</span></span>` : Object.values(sonDers).includes(id) ? `<span class="im burada" title="Kaldığın yer">${ik("play", 13)}<span class="gizli">Kaldığın yer</span></span>` : `<span class="im"></span>`;
const dersSatiri = (d, ek = "") => derseGit(d.id, `${isaret(d.id)}<span class="ders-ad">${kac(d.ad)}</span>${Object.values(sonDers).includes(d.id) ? '<span class="etiket">Kaldığın yer</span>' : ek}${yerimi.has(d.id) ? `<span class="etiket" title="Yer imi">${ik("yerimi", 14)}</span>` : ""}`, "ders-satir");
/** Basit C++ renklendirme. */
const renk = (s) => kac(s).replace(/(&quot;.*?&quot;)|(\/\/.*$)|(#include)|\b(int|long|for|if|return|while|double|const|bool)\b|\b(\d+)\b|(std::\w+)/g, (m, a, b, c, d, e, f) => `<span class="${a ? "r-m" : b ? "r-y" : c || d ? "r-a" : e ? "r-s" : "r-k"}">${m}</span>`);
const kod = (l, vurgu = -1) => `<pre class="kod" tabindex="0"><code>${l.map((s, i) => `<span class="ks${i === vurgu ? " vurgu" : ""}"><i>${i + 1}</i>${renk(s) || " "}</span>`).join("")}</code></pre>`;
const cikti = (l) => `<div class="cikti"><span>Beklenen çıktı</span><pre>${kac(l.join("\n"))}</pre></div>`;
const tabloHtml = (t) => `<table><thead><tr>${t.head.map((h) => `<th scope="col">${kac(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((h, i) => (i ? `<td><code>${kac(h)}</code></td>` : `<th scope="row">${kac(h)}</th>`)).join("")}</tr>`).join("")}</tbody></table>`;
const bolum = (b) => `<h3>${kac(b.heading)}</h3>${b.paragraphs.map((p) => `<p>${kac(p)}</p>`).join("")}${b.table ? tabloHtml(b.table) : ""}${b.code ? kod(b.code) : ""}${b.output ? cikti(b.output) : ""}`;

function izleme({ akis = false } = {}) {
	const z = VERI.ders.izleme, i = Math.min(durum.adim, z.steps.length - 1), a = z.steps[i], once = z.steps[i - 1];
	return `<section class="izleme" id="izleme" aria-label="Adım adım izleme"><header><h2>Adım adım izle</h2><span>${i ? `Adım ${i} / ${z.steps.length - 1}` : "Başlangıç"}</span></header>
	<div class="izleme-ic">${akis ? akisSemasi(i) : ""}<div>${kod(z.code, a.line ?? -1)}</div>
	<div class="degisken"><table><caption>Değişkenler</caption><thead><tr><th scope="col">Ad</th><th scope="col">Önce</th><th scope="col">Şimdi</th></tr></thead><tbody>${z.vars.map((v) => {
		const o = once?.vars[v] ?? "–", s = a.vars[v] ?? "–";
		return `<tr class="${o !== s ? "degisti" : ""}"><th scope="row">${v}</th><td>${o}</td><td>${s}${o !== s ? '<span class="gizli"> değişti</span>' : ""}</td></tr>`;
	}).join("")}</tbody></table><div class="cikti"><span>Ekran</span><pre>${kac(a.out.join("\n")) || " "}</pre></div></div></div>
	<p class="adim-not" role="status">${kac(a.note)}</p>
	<div class="dugmeler">${is("adim", `${ik("previous", 16)} Geri`, "ikincil", "-1", i ? "" : "disabled")}${is("adim", `Sonraki adım ${ik("next", 16)}`, "ikincil", "1", i < z.steps.length - 1 ? "" : "disabled")}${is("adim", "Başa dön", "metin", "0", i ? "" : "disabled")}</div></section>`;
}
/** for döngüsünün akışı; etkin kutu izleme adımıyla birlikte değişir. */
function akisSemasi(i) {
	const z = VERI.ders.izleme.steps, a = z[i], ilk = z.findIndex((s) => s.line === 5);
	const son = a.line === 5 && !z.slice(i + 1).some((s) => s.line === 5);
	const et = a.line === 6 ? ["govde"] : a.line === 8 ? ["sonra"] : a.line === 5 ? (i === ilk ? ["bas", "kosul", "evet"] : son ? ["gunc", "kosul", "hayir"] : ["gunc", "kosul", "evet"]) : [];
	const k = (id, x, y, w, ad, m, n = "") => `<g class="dugum ${et.includes(id) ? "etkin" : ""}"><rect x="${x}" y="${y}" width="${w}" height="54" rx="${id === "kosul" ? 27 : 8}"/><text x="${x + w / 2}" y="${y + 22}">${ad}</text><text class="k" x="${x + w / 2}" y="${y + 42}">${kac(m)}</text>${n}</g>`;
	const o = (id, d) => `<path class="ok ${et.includes(id) ? "etkin" : ""}" d="${d}" marker-end="url(#ucu)"/>`;
	const iS = a.vars.i;
	return `<figure class="akis"><svg viewBox="0 0 430 372" role="img" aria-label="for döngüsünün akışı: başlangıç, koşul, gövde, güncelleme"><defs><marker id="ucu" viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto"><path d="M0 0 8 4 0 8z" fill="context-stroke"/></marker></defs>
	${o("bas", "M125 58V92")}${o("evet", "M125 150V186")}${o("", "M125 244V282")}${o("gunc", "M205 309H242V123H209")}${o("hayir", "M45 123H22V346H266")}
	<text class="et" x="134" y="174">doğru</text><text class="et" x="30" y="270">yanlış</text>
	${k("bas", 45, 4, 160, "Başlangıç", "int i = 1")}${k("kosul", 45, 96, 160, "Koşul", iS ? `${iS} <= 4 mü?` : "i <= n")}${k("govde", 45, 190, 160, "Gövde", "fakt *= i")}${k("gunc", 45, 282, 160, "Güncelleme", "i++")}${k("sonra", 270, 314, 154, "Döngüden sonra", "cout << fakt")}</svg></figure>`;
}
function alistirma() {
	const n = durum.soru, q = VERI.ders.sorular[n], y = yanit[n] ?? {};
	let alan = "";
	if (q.kind === "predict") alan = q.fields.map((f) => `<label>${f.label} = <input class="cevap" inputmode="numeric" value="${kac(y.deger?.[0] ?? "")}"></label>`).join("");
	else if (q.kind === "output") alan = `<label>Programın yazacağı satırlar<textarea class="cevap" rows="${Math.min(6, q.expected.length + 1)}" spellcheck="false">${kac(y.deger?.[0] ?? "")}</textarea></label>`;
	else alan = q.questions.map((s, i) => `<fieldset><legend>${kac(s.label)}</legend>${s.options.map((o) => `<label class="secenek"><input type="radio" class="cevap" name="s${i}" value="${kac(o)}" ${y.deger?.[i] === o ? "checked" : ""}> <span>${kac(o)}</span></label>`).join("")}</fieldset>`).join("");
	return `<section class="alistirma" id="alistirma"><header><h2>Alıştırma</h2><div class="soru-sec" role="group" aria-label="Alıştırma seç">${VERI.ders.sorular.map((s, i) => is("soru", `${i + 1}. ${s.level}${yanit[i]?.dogru ? " ✓" : ""}`, i === n ? "secili" : "", i, i === n ? 'aria-current="true"' : "")).join("")}</div></header>
	<h3>${kac(q.title)}</h3><p>${kac(q.prompt)}</p>${q.code.length ? kod(q.code) : ""}<div class="cevaplar">${alan}</div>
	${y.sonuc ? `<p class="geri ${y.dogru ? "iyi" : "yeniden"}" role="status">${y.dogru ? ik("check", 16) : ik("lightbulb", 16)}<span>${kac(y.sonuc)}</span></p>` : ""}
	<div class="dugmeler">${is("denetle", "Yanıtı denetle", "ikincil")}${is("ipucu", "İpucu", "metin")}${y.dogru === false ? is("cozum", "Çözümü göster", "metin") : ""}</div></section>`;
}
function denetle() {
	const n = durum.soru, q = VERI.ders.sorular[n];
	const el = [...document.querySelectorAll(".cevap")];
	const deger = q.kind === "choice" ? q.questions.map((_, i) => el.find((e) => e.name === `s${i}` && e.checked)?.value ?? "") : el.map((e) => e.value);
	if (deger.some((d) => !d.trim())) { yanit[n] = { deger, sonuc: "Önce yanıtını yaz ya da seç." }; return; }
	const duz = (s) => s.split("\n").map((x) => x.trim()).filter(Boolean).join("\n");
	const dogru = q.kind === "predict" ? q.fields.every((f, i) => Number(deger[i]) === f.answer) : q.kind === "output" ? duz(deger[0]) === duz(q.expected.join("\n")) : q.questions.every((s, i) => deger[i] === s.answer);
	const tuzak = q.kind === "predict" ? q.tuzak.find((t) => Object.values(t.values)[0] === Number(deger[0]))?.message : q.kind === "output" ? q.tuzak.find((t) => duz(t.output.join("\n")) === duz(deger[0]))?.message : q.questions.map((s, i) => s.why?.[deger[i]]).find(Boolean);
	yanit[n] = { deger, dogru, sonuc: dogru ? `Doğru. ${q.cozum[0] ?? ""}` : (tuzak ?? "Henüz değil. İpucuna bakıp yeniden dene.") };
}
const hatalar = () => `<section><h2>Sık yapılan hatalar</h2><dl class="hatalar">${VERI.ders.hatalar.map((h) => `<div><dt>${kac(h.mistake)}</dt><dd>${kac(h.why)} <b>Çözüm:</b> ${kac(h.fix)}</dd></div>`).join("")}</dl></section>`;
const gercek = () => `<section><h2>Gerçek hayatta</h2><ul>${VERI.ders.gercek.map((g) => `<li>${kac(g)}</li>`).join("")}</ul></section>`;
const ayrintilar = () => `<section class="ayrintilar"><h2>Teknik ayrıntılar</h2>${VERI.ders.ayrinti.map((a) => `<details><summary>${kac(a.heading)}</summary>${bolum({ ...a, heading: "" }).replace("<h3></h3>", "")}</details>`).join("")}</section>`;
const notAlani = (id) => `<section class="not"><h2><label for="not">Ders notum</label></h2><textarea id="not" rows="4" placeholder="Kendi cümlelerinle yaz.">${kac(notlar[id] ?? "")}</textarea></section>`;
const yerImi = (id) => is("yerimi", `${ik("yerimi", 17)} ${yerimi.has(id) ? "Yer imini kaldır" : "Yer imi ekle"}`, "metin", id, `aria-pressed="${yerimi.has(id)}"`);
const labDugme = (id, sinif = "ikincil") => is("bilgi", `${ik("play", 16)} Laboratuvarda dene`, sinif, `Uygulamada bu düğme ${BILGI[id].lab} ekranını dersin örneğiyle açar.`);
function komsu(id) {
	const l = E[DERS[id].egitim].dersler, i = DERS[id].sira;
	return [l[i - 1], l[i + 1]];
}
function oncekiSonraki(id) {
	const [o, s] = komsu(id);
	return `<nav class="onceki-sonraki" aria-label="Dersler arası geçiş">${o ? derseGit(o.id, `${ik("back", 17)}<span><small>Önceki</small>${kac(o.ad)}</span>`, "komsu") : "<span></span>"}
	${is("bitir", biten.has(id) ? `${ik("check", 17)} Tamamlandı` : "Dersi tamamla", biten.has(id) ? "ikincil" : "birincil", id)}
	${s ? derseGit(s.id, `<span><small>Sonraki</small>${kac(s.ad)}</span>${ik("forward", 17)}`, "komsu sag") : "<span></span>"}</nav>`;
}
const doluDegil = (d) => `<section class="bos-ders"><p>${kac(d.ozet)}</p><p class="soluk">Bu prototipte yalnız C++ “for döngüsü” dersi dolu. Diğer derslerin içeriği uygulamada hazırdır.</p>${derseGit(ORNEK_DERS, "Örnek dersi aç", "ikincil")}</section>`;
const modulDersleri = (id, acik) => E[id].moduller.map((m) => `<details class="modul" ${m === acik ? "open" : ""}><summary><span class="mno">${m.kod}</span><span class="mad">${kac(m.ad)}</span><span class="msay">${modulBitti(m) ? `${ik("check", 15)}<span class="gizli">Tamamlandı</span>` : `${modulSayi(m) ? `${modulSayi(m)} / ` : ""}${m.dersler.length}<span class="gizli"> ders</span>`}</span></summary><div>${m.dersler.map((d) => dersSatiri(d)).join("")}</div></details>`).join("");
const seviyeli = (id, acik) => SEVIYE.map((s) => {
	const l = E[id].moduller.filter((m) => m.seviye === s);
	return `<section class="seviye"><h3>${s} <small>${l.reduce((t, m) => t + m.dersler.length, 0)} ders</small></h3>${modulDersleriListe(l, acik)}</section>`;
}).join("");
const modulDersleriListe = (l, acik) => l.map((m) => `<details class="modul" name="modul" ${m.kod === acik?.kod ? "open" : ""}><summary>${ik("next", 16)}<span class="mno">${m.kod}</span><span class="mad">${kac(m.ad)}</span><span class="msay">${modulBitti(m) ? `<span class="im tamam">${ik("check", 14)}</span><span class="gizli">Tamamlandı</span>` : `${modulSayi(m) ? `${modulSayi(m)} / ` : ""}${m.dersler.length} ders`}</span></summary><div>${m.dersler.map((d) => dersSatiri(d)).join("")}</div></details>`).join("");
const projeler = (id) => E[id].projeler.map((p) => is("bilgi", `<b>${kac(p.ad)}</b><span>${kac(p.ozet)}</span>`, "satir proje", `“${p.ad}” projesi uygulamada kendi çalışma alanında açılır.`)).join("");
/** Merkezdeki ikincil araçlar: ad, simge, kısa durum. */
const araclar = (id) => [
	["Laboratuvar", "play", BILGI[id].lab],
	["Karışık alıştırma", "tekrar", "Seçtiğin konulardan sorular"],
	["Yanlışlarım", "warning", basladi(id) ? "3 soru tekrar bekliyor" : "Henüz yanlışın yok"],
	["Ders notlarım", "note", Object.keys(notlar).some((k) => DERS[k].egitim === id) ? "1 derste not var" : "Henüz not yok"],
	["Sözlük", "book", "Terimler ve kısa örnekler"],
	["İlerleme", "layout", "Modüllere göre durum"],
];
const aracListe = (id) => araclar(id).map(([ad, s, m]) => is("bilgi", `${ik(s)}<span><b>${ad}</b><small>${m}</small></span>`, "arac", `“${ad}” uygulamadaki mevcut ekranı yalnız ${BILGI[id].kisa} için süzülmüş olarak açar.`)).join("");

/* Çok eğitimli gelecek görünümü: adlar yalnız yerleşimi denemek içindir. */
const GELECEK = [["Python", "Programlama"], ["Java", "Programlama"], ["C#", "Programlama"], ["Web temelleri", "Web"], ["Linux", "Sistem"], ["Ağ temelleri", "Ağ"], ["Elektronik", "Donanım"], ["Siber güvenlik", "Güvenlik"], ["Adli bilişim", "Güvenlik"], ["Yerel yapay zekâ", "Yapay zekâ"], ["Git", "Araçlar"], ["Algoritmalar", "Programlama"]];
function gelecekHtml() {
	const alanlar = [["Programlama", ["asm8086", "cpp"]], ["Veritabanı", ["tsql"]]];
	for (const [, a] of GELECEK) if (!alanlar.some((x) => x[0] === a)) alanlar.push([a, []]);
	return `<p class="uyari">${ik("warning", 16)} Yapay veri: bu görünüm yalnız eğitim sayısı artınca yerleşimin nasıl davrandığını gösterir. Bu eğitimler planlanmış ürün listesi değildir.</p>
	<div class="gelecek">${alanlar.map(([a, l]) => `<section><h2>${a}</h2>${l.map((id) => git({ ekran: "merkez", egitim: id, gelecek: false }, `${ik(BILGI[id].simge)}<span><b>${BILGI[id].kisa}</b><small>${basladi(id) ? `${sayac(id)} / ${E[id].sayi} ders` : `${E[id].sayi} ders`}</small></span>`, "arac")).join("")}${GELECEK.filter((g) => g[1] === a).map(([ad]) => `<div class="arac yapay">${ik("book")}<span><b>${ad}</b><small>Yapay örnek</small></span></div>`).join("")}</section>`).join("")}</div>`;
}
const suzgec = () => `<div class="suz" role="group" aria-label="Eğitimleri süz">${[["tumu", "Tümü"], ["devam", "Devam edenler"], ["yeni", "Başlanmayanlar"]].map(([k, a]) => is("suz", a, durum.suz === k ? "secili" : "", k, `aria-pressed="${durum.suz === k}"`)).join("")}</div>`;
const suzulen = () => VERI.egitimler.filter((e) => durum.suz === "tumu" || (durum.suz === "devam") === basladi(e.id)).map((e) => e.id);
const suzBos = () => suzulen().length ? "" : `<p class="soluk">Bu süzgece uyan eğitim yok. “Tümü”nü seç.</p>`;
const enSon = () => (sonDers.cpp ? "cpp" : sonDers.asm8086 ? "asm8086" : sonDers.tsql ? "tsql" : null);

/* ================================================================ A: Sade ve odaklı */
const A = {
	kabuk: (ic) => `<header class="ust">${git({ ekran: "egitimler" }, `${LOGO}<b>PraxByte</b>`, "marka")}<nav aria-label="Ana gezinme">${menuA()}</nav>${aramaKutusu("Ders ara")}</header><main id="ana" tabindex="-1">${ic}</main>`,
	egitimler() {
		const s = enSon();
		return `<h1>Eğitimler</h1>${s ? `<section class="devam"><div><p class="ust-not">Kaldığın yer · ${BILGI[s].kisa}</p><h2>${kac(siradaki(s).ad)}</h2><p>${kac(siradaki(s).ozet)}</p></div>${derseGit(siradaki(s).id, "Derse devam et", "birincil")}</section>` : `<section class="devam"><div><p class="ust-not">İlk adım</p><h2>Bir eğitim seç ve ilk derse başla</h2><p>Hiç program yazmadıysan C++ içindeki “Programlama mantığı” modülü iyi bir başlangıçtır.</p></div>${derseGit(E.cpp.dersler[0].id, "İlk dersi aç", "birincil")}</section>`}
		${durum.arama ? aramaSonucu() : durum.gelecek ? gelecekHtml() : `${suzgec()}<div class="a-liste">${suzulen().map((id) => git({ ekran: "merkez", egitim: id }, `${kapak(id, { genis: 520, yuksek: 320 })}<span class="a-bilgi"><b>${E[id].ad}</b><span>${BILGI[id].tanim}</span>${ilerleme(id)}</span><span class="a-git">${basladi(id) ? "Devam et" : "Başla"} ${ik("forward", 16)}</span>`, "a-satir")).join("")}${suzBos()}</div>`}`;
	},
	merkez(id) {
		const d = siradaki(id);
		return `${git({ ekran: "egitimler" }, `${ik("back", 16)} Eğitimler`, "metin geri-don")}<h1>${E[id].ad}</h1><p class="giris">${BILGI[id].tanim}</p>
		<section class="devam"><div><p class="ust-not">${basladi(id) ? "Kaldığın yer" : "İlk ders"} · ${kac(d.modul.ad)}</p><h2>${kac(d.ad)}</h2><p>${kac(d.ozet)}</p></div>${derseGit(d.id, basladi(id) ? "Derse devam et" : "Derse başla", "birincil")}</section>
		${durum.arama ? aramaSonucu(id) : `<h2>Dersler</h2><p class="soluk">Sırayla ilerleyebilir ya da istediğin dersi açabilirsin.</p>${seviyeli(id, d.modul)}
		<h2>Bitirme projeleri</h2>${projeler(id)}<h2>Bu eğitimin araçları</h2><div class="a-arac">${aracListe(id)}</div>`}`;
	},
	ders(id) {
		const d = DERS[id], dolu = id === ORNEK_DERS;
		return `<div class="a-ders"><div class="ders-ust">${git({ ekran: "merkez", egitim: d.egitim }, `${ik("back", 16)} ${BILGI[d.egitim].kisa}`, "metin")}${is("liste", `${ik("liste", 17)} Ders listesi`, "metin", "", `aria-expanded="${durum.liste}"`)}${yerImi(id)}</div>
		${durum.liste ? `<aside class="cekmece" aria-label="Ders listesi"><header><h2>${BILGI[d.egitim].kisa} dersleri</h2>${is("liste", ik("close"), "simge", "", 'aria-label="Ders listesini kapat"')}</header>${modulDersleri(d.egitim, E[d.egitim].moduller.find((m) => m.kod === d.modul.kod))}</aside>` : ""}
		<p class="ust-not">${kac(d.modul.ad)} · ${d.modul.dersler.findIndex((x) => x.id === id) + 1}. ders</p><h1>${kac(d.ad)}</h1>
		${dolu ? `<p class="giris">${kac(VERI.ders.neden)}</p>${VERI.ders.giris.slice(0, 1).map(bolum).join("")}${izleme()}<div class="dugmeler">${labDugme(d.egitim)}</div>${VERI.ders.giris.slice(1).map(bolum).join("")}${alistirma()}${gercek()}${hatalar()}${ayrintilar()}${notAlani(id)}` : doluDegil(d)}${oncekiSonraki(id)}</div>`;
	},
};
const menuA = () => [["Ana sayfa", 0], ["Eğitimler", 1], ["Laboratuvarlar", 0], ["Projeler", 0], ["Notlarım", 0]].map(([a, s]) => s ? git({ ekran: "egitimler" }, a, "secili", 'aria-current="page"') : is("bilgi", a, "", `“${a}” bu prototipin dışında; uygulamadaki ekran değişmez.`)).join("");

/* ================================================================ B: Modern ve profesyonel */
const SEKME = [["genel", "Genel bakış"], ["moduller", "Bütün dersler"], ["projeler", "Bitirme projeleri"], ["araclar", "Tekrar ve notlar"]];
const B = {
	kabuk: (ic, ders) => `<aside class="yan ${ders ? "dar" : ""}">${git({ ekran: "egitimler" }, `${LOGO}<b>PraxByte</b>`, "marka", 'aria-label="PraxByte"')}<nav aria-label="Ana gezinme">${[["Ana sayfa", "home"], ["Eğitimler", "book"], ["Laboratuvarlar", "chip"], ["Kod editörü", "code"], ["Projelerim", "klasor"], null, ["Tekrar merkezi", "tekrar"], ["Notlarım", "note"], ["Sözlük", "liste"]].map((m) => !m ? "<hr>" : m[0] === "Eğitimler" ? git({ ekran: "egitimler" }, `${ik(m[1], 20)}<span>${m[0]}</span>`, "secili", 'aria-current="page" title="Eğitimler"') : is("bilgi", `${ik(m[1], 20)}<span>${m[0]}</span>`, "", `“${m[0]}” bu prototipin dışında; uygulamadaki ekran değişmez.`, `title="${m[0]}"`)).join("")}</nav><div class="yan-alt">${is("bilgi", `${ik("settings", 20)}<span>Ayarlar</span>`, "", "Ayarlar bu prototipin dışında.", 'title="Ayarlar"')}</div></aside>
	<div class="b-sag"><header class="ust">${aramaKutusu()}<span class="cevrimdisi">Çevrimdışı çalışır</span></header><main id="ana" tabindex="-1">${ic}</main></div>`,
	egitimler() {
		const s = enSon();
		return `<div class="baslik"><h1>Eğitimler</h1>${suzgec()}</div>
		${s && !durum.arama && !durum.gelecek ? `<section class="b-devam">${kapak(s, { genis: 1500, yuksek: 330, sinif: "sag-kapak" })}<div><p class="ust-not">Kaldığın yer · ${BILGI[s].kisa}</p><h2>${kac(siradaki(s).ad)}</h2><p>${kac(siradaki(s).ozet)}</p>${derseGit(siradaki(s).id, `Derse devam et ${ik("forward", 17)}`, "birincil")}</div></section>` : ""}
		${durum.arama ? aramaSonucu() : durum.gelecek ? gelecekHtml() : `<div class="b-kartlar">${suzulen().map((id) => git({ ekran: "merkez", egitim: id, sekme: "genel" }, `${kapak(id)}<span class="b-kart-ic"><b>${E[id].ad}</b><span>${BILGI[id].tanim}</span><span class="b-sayi">${E[id].sayi} ders · ${E[id].moduller.length} modül · ${E[id].projeler.length} proje</span>${basladi(id) ? ilerleme(id) : ""}<span class="b-git">${basladi(id) ? `Devam et: ${kac(siradaki(id).ad)}` : "Başla"} ${ik("forward", 16)}</span></span>`, "b-kart")).join("")}${suzBos()}</div>`}`;
	},
	merkez(id) {
		const d = siradaki(id), s = durum.sekme;
		const sagKart = `<aside class="b-yan">${kapak(id, { genis: 720, yuksek: 288 })}<div><p class="ust-not">${basladi(id) ? "Kaldığın yer" : "İlk ders"}</p><h2>${kac(d.ad)}</h2><p>${kac(d.ozet)}</p>${derseGit(d.id, `${basladi(id) ? "Derse devam et" : "Derse başla"} ${ik("forward", 17)}`, "birincil")}${ilerleme(id)}</div></aside>`;
		const govde = durum.arama ? aramaSonucu(id) : s === "genel" ? `<div class="b-iki"><section class="panel"><h2>Ders planı</h2>${modulDersleriListe(genelModuller(id), d.modul)}${git({ sekme: "moduller" }, `Bütün dersleri göster (${E[id].sayi})`, "metin")}</section><div>${sagKart}<section class="panel"><h2>Tekrar ve araçlar</h2><div class="b-arac">${aracListe(id)}</div></section></div></div>`
			: s === "moduller" ? `<div class="b-uc">${seviyeli(id, null)}</div>` : s === "projeler" ? `<section class="panel dar">${projeler(id)}</section>` : `<section class="panel dar"><div class="b-arac">${aracListe(id)}</div></section>`;
		return `${git({ ekran: "egitimler" }, `${ik("back", 16)} Tüm eğitimler`, "metin geri-don")}<h1>${E[id].ad}</h1><div class="sekmeler" role="tablist">${SEKME.map(([k, a]) => git({ sekme: k }, a, s === k ? "secili" : "", `role="tab" aria-selected="${s === k}"`)).join("")}</div>${govde}`;
	},
	ders(id) {
		const d = DERS[id], dolu = id === ORNEK_DERS;
		return `<div class="b-ders"><aside class="b-dersler" aria-label="Ders listesi">${git({ ekran: "merkez", egitim: d.egitim }, `${ik("back", 16)} ${BILGI[d.egitim].kisa}`, "metin")}<div class="kay">${modulDersleri(d.egitim, E[d.egitim].moduller.find((m) => m.kod === d.modul.kod))}</div></aside>
		<article><div class="okuma">${git({ ekran: "merkez", egitim: d.egitim, sekme: "moduller" }, `${ik("liste", 16)} ${BILGI[d.egitim].kisa} dersleri`, "metin dar-liste")}<p class="ust-not">${kac(d.modul.ad)} · ${d.modul.dersler.findIndex((x) => x.id === id) + 1}. ders</p><div class="baslik"><h1>${kac(d.ad)}</h1>${yerImi(id)}</div>
		${dolu ? `<p class="giris">${kac(VERI.ders.neden)}</p>${VERI.ders.giris.map(bolum).join("")}${alistirma()}${gercek()}${hatalar()}${ayrintilar()}` : doluDegil(d)}</div></article>
		${dolu ? `<aside class="b-calisma">${izleme()}<div class="dugmeler">${labDugme(d.egitim)}</div>${notAlani(id)}</aside>` : ""}${oncekiSonraki(id)}</div>`;
	},
};
/** Genel bakışta kaldığın modülün çevresindeki altı modül gösterilir. */
function genelModuller(id) {
	const l = E[id].moduller, i = l.findIndex((m) => m.kod === siradaki(id).modul.kod), b = Math.max(0, Math.min(i - 2, l.length - 8));
	return l.slice(b, b + 8);
}

/* ================================================================ C: Görsel ve keşif odaklı */
const C = {
	kabuk: (ic) => `<aside class="ray">${git({ ekran: "egitimler" }, LOGO, "marka", 'aria-label="PraxByte"')}${[["Ana sayfa", "home"], ["Eğitimler", "book"], ["Laboratuvarlar", "chip"], ["Kod editörü", "code"], ["Notlarım", "note"]].map(([a, s]) => a === "Eğitimler" ? git({ ekran: "egitimler" }, `${ik(s, 20)}<small>${a}</small>`, "secili", 'aria-current="page"') : is("bilgi", `${ik(s, 20)}<small>${a}</small>`, "", `“${a}” bu prototipin dışında; uygulamadaki ekran değişmez.`)).join("")}</aside><div class="c-sag"><main id="ana" tabindex="-1">${ic}</main></div>`,
	egitimler() {
		const s = enSon();
		return `<div class="baslik"><h1>Eğitimler</h1>${aramaKutusu()}${suzgec()}</div>${durum.arama ? aramaSonucu() : durum.gelecek ? gelecekHtml() : `<div class="c-seritler">${suzulen().map((id) => {
			const d = siradaki(id);
			return `<section class="c-serit ${id === s ? "son" : ""}"><div class="c-tanit">${kapak(id, { genis: 560, yuksek: 330 })}<div><h2>${git({ ekran: "merkez", egitim: id, secModul: null }, E[id].ad, "baslik-dugme")}</h2><p>${BILGI[id].tanim}</p></div></div>
			<div class="c-yol-alan">${kucukYol(id)}<div class="c-alt"><p>${basladi(id) ? `<span class="ust-not">Kaldığın yer</span> <b>${kac(d.ad)}</b>` : `<span class="ust-not">İlk ders</span> <b>${kac(d.ad)}</b>`}<br><span class="soluk">${sayac(id) ? `${sayac(id)} / ` : ""}${E[id].sayi} ders · ${E[id].projeler.length} bitirme projesi</span></p>${git({ ekran: "merkez", egitim: id, secModul: null }, "Haritayı aç", "ikincil")}${derseGit(d.id, basladi(id) ? "Derse devam et" : "Başla", id === s || !s ? "birincil" : "ikincil")}</div></div></section>`;
		}).join("")}${suzBos()}</div>`}`;
	},
	merkez(id) {
		const m = E[id].moduller.find((x) => x.kod === (durum.secModul ?? siradaki(id).modul.kod));
		const { once, sonra } = modulBag(id, m);
		const bagL = (l, a) => l.length ? `<h3>${a}</h3><div class="c-bag">${l.map((k) => git({ secModul: k.kod }, `${isaretM(k)}${kac(k.ad)}`, "")).join("")}</div>` : "";
		return `<div class="baslik">${git({ ekran: "egitimler" }, ik("back"), "simge", 'aria-label="Eğitimlere dön" title="Eğitimlere dön"')}<h1>${E[id].ad} haritası</h1>${aramaKutusu(`${BILGI[id].kisa} içinde ara`)}</div>
		${durum.arama ? aramaSonucu(id) : `<div class="c-merkez"><section class="c-harita" aria-label="Modül haritası">${harita(id, m, once, sonra)}</section>
		<aside class="c-secili"><p class="ust-not">${m.seviye} · ${m.kod}</p><h2>${kac(m.ad)}</h2><p class="soluk">${m.dersler.length} ders${modulSayi(m) ? `, ${modulSayi(m)} tamamlandı` : ""}</p>${derseGit((m.dersler.find((d) => Object.values(sonDers).includes(d.id)) ?? m.dersler.find((d) => !biten.has(d.id)) ?? m.dersler[0]).id, modulSayi(m) && !modulBitti(m) ? "Bu modüle devam et" : "Bu modülü aç", "birincil")}<div class="c-dersler">${m.dersler.map((d) => dersSatiri(d)).join("")}</div>${bagL(once, "Önce bilmen iyi olur")}${bagL(sonra, "Buradan sonra")}</aside></div>
		<section class="c-ek"><div><h2>Bitirme projeleri</h2><div class="c-proje">${projeler(id)}</div></div><div><h2>Tekrar ve araçlar</h2><div class="b-arac">${aracListe(id)}</div></div></section>`}`;
	},
	ders(id) {
		const d = DERS[id], dolu = id === ORNEK_DERS, b = VERI.baglar[id] ?? { once: [], sonra: [] };
		const l = (x, a) => x.length ? `<h3>${a}</h3>${[...new Set(x)].slice(0, 4).map((k) => DERS[k] ? dersSatiri(DERS[k]) : "").join("")}` : "";
		return `<div class="c-ders"><header class="c-konum">${git({ ekran: "merkez", egitim: d.egitim, secModul: d.modul.kod }, `${ik("back", 16)} ${BILGI[d.egitim].kisa} haritası`, "metin")}<ol aria-label="${kac(d.modul.ad)} dersleri">${d.modul.dersler.map((x) => `<li class="${x.id === id ? "burada" : biten.has(x.id) ? "tamam" : ""}">${derseGit(x.id, `<i>${biten.has(x.id) ? ik("check", 13) : ""}</i><span>${kac(x.ad)}</span>`, "")}</li>`).join("")}</ol>${yerImi(id)}</header>
		<h1>${kac(d.ad)}</h1>${dolu ? `<p class="giris">${kac(VERI.ders.neden)}</p>${izleme({ akis: true })}<div class="c-alt-iki"><article class="okuma">${VERI.ders.giris.map(bolum).join("")}${alistirma()}${gercek()}${hatalar()}${ayrintilar()}</article><aside class="c-bagli"><section><h2>Konu bağlantıları</h2>${l(b.once, "Bu konudan önce")}${l(b.sonra, "Bu konunun açtığı dersler")}</section>${digerDil()}<div class="dugmeler">${labDugme(d.egitim)}</div>${notAlani(id)}</aside></div>` : doluDegil(d)}${oncekiSonraki(id)}</div>`;
	},
};
const isaretM = (m) => modulBitti(m) ? `<span class="im tamam">${ik("check", 13)}</span>` : `<span class="im"></span>`;
function digerDil() {
	const k = VERI.ders.karsilastirma;
	if (!k) return "";
	return `<section><h2>Diğer dillerde</h2><p>${kac(k.fark)}</p>${["asm8086", "tsql"].map((x) => derseGit(k.diller[x].ders, `<b>${BILGI[x].kisa}</b><span>${kac(k.diller[x].aciklama)}</span>`, "satir")).join("")}</section>`;
}
/** Modüller arası bağlar, derslerin müfredattaki ön bilgi bağlarından çıkarılır. */
function modulBag(id, m) {
	const bul = (yon) => {
		const s = new Set();
		for (const d of m.dersler) for (const k of VERI.baglar[d.id]?.[yon] ?? []) if (DERS[k] && DERS[k].egitim === id && DERS[k].modul.kod !== m.kod) s.add(DERS[k].modul.kod);
		return E[id].moduller.filter((x) => s.has(x.kod));
	};
	return { once: bul("once"), sonra: bul("sonra") };
}
function kucukYol(id) {
	const l = E[id].moduller, su = siradaki(id).modul.kod, W = 1000, a = W / l.length;
	const y = (i) => 44 + Math.sin(i * 0.9) * 16;
	const ps = l.map((_, i) => [a * i + a / 2, y(i)]);
	let bas = 0;
	const bant = SEVIYE.map((s) => { const n = l.filter((m) => m.seviye === s).length, x = bas * a; bas += n; return `<g><line x1="${x + 4}" x2="${x + n * a - 4}" y1="86" y2="86"/><text x="${x + 6}" y="104">${s}</text></g>`; }).join("");
	const kes = l.findIndex((m) => m.kod === su);
	const cz = (p) => p.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("");
	return `<svg class="c-yol" viewBox="0 0 1000 110" role="img" aria-label="${l.length} modül; ${l.filter(modulBitti).length} tanesi tamamlandı"><path d="${cz(ps)}" class="iz"/>${basladi(id) ? `<path d="${cz(ps.slice(0, kes + 1))}" class="iz gecilen"/>` : ""}${ps.map(([x, yy], i) => `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${l[i].kod === su && basladi(id) ? 11 : 7}" class="${modulBitti(l[i]) ? "tamam" : l[i].kod === su && basladi(id) ? "burada" : ""}"><title>${kac(l[i].ad)}</title></circle>`).join("")}<g class="bant">${bant}</g></svg>`;
}
/** Harita: her seviye bir şerit, modüller yılan yolunda; seçili modülün bağları çizilir. */
function harita(id, sec, once, sonra) {
	const sut = 4, KW = 236, KH = 66, AX = 32, AY = 34, W = sut * KW + (sut - 1) * AX + 40;
	let y = 0, svg = "", kutular = "";
	const yer = {}, sira = [];
	for (const s of SEVIYE) {
		const l = E[id].moduller.filter((m) => m.seviye === s), sat = Math.ceil(l.length / sut);
		kutular += `<div class="serit-ad" style="top:${y}px">${s} <small>${l.length} modül</small></div>`;
		y += 34;
		l.forEach((m, i) => {
			const r = Math.floor(i / sut), k = r % 2 ? sut - 1 - (i % sut) : i % sut;
			yer[m.kod] = [20 + k * (KW + AX), y + r * (KH + AY)];
			sira.push(m);
		});
		y += sat * (KH + AY) + 4;
	}
	const orta = (k) => [yer[k][0] + KW / 2, yer[k][1] + KH / 2];
	const cz = (l) => l.map((m, i) => `${i ? "L" : "M"}${orta(m.kod).join(" ")}`).join("");
	const kes = sira.findIndex((m) => m.kod === siradaki(id).modul.kod);
	svg += `<path class="iz" d="${cz(sira)}"/>${basladi(id) ? `<path class="iz gecilen" d="${cz(sira.slice(0, kes + 1))}"/>` : ""}`;
	kutular += sira.map((m) => {
		const c = [m.kod === sec.kod ? "sec" : "", once.includes(m) ? "once" : "", sonra.includes(m) ? "sonra" : "", modulBitti(m) ? "bitti" : ""].join(" ");
		const rol = once.includes(m) ? "Önce" : sonra.includes(m) ? "Sonra" : "";
		return git({ secModul: m.kod }, `${isaretM(m)}<span><b>${kac(m.ad)}</b><small>${m.dersler.length} ders${m.kod === sira[kes].kod && basladi(id) ? " · kaldığın yer" : ""}</small></span>${rol ? `<em>${rol}</em>` : ""}`, `c-modul ${c}`, `style="left:${yer[m.kod][0]}px;top:${yer[m.kod][1]}px;width:${KW}px;height:${KH}px" aria-pressed="${m.kod === sec.kod}"`);
	}).join("");
	return `<div class="c-harita-ic" style="width:${W}px;height:${y}px"><svg width="${W}" height="${y}" aria-hidden="true">${svg}</svg>${kutular}</div>`;
}

/* ---------------------------------------------------------------- Çizim ve olaylar */
const T = { A, B, C };
const AD = { A: "A · Sade", B: "B · Profesyonel", C: "C · Görsel" };
function ciz({ odak = null, kaydir = false } = {}) {
	const t = T[durum.tasarim], ic = durum.ekran === "egitimler" ? t.egitimler() : durum.ekran === "merkez" ? t.merkez(durum.egitim) : t.ders(durum.ders);
	const yer = [...document.querySelectorAll("#ana, article, .kay, .b-calisma, .cekmece")].map((e) => [e.id || e.className, e.scrollTop]);
	document.body.dataset.tasarim = durum.tasarim;
	document.body.dataset.ekran = durum.ekran;
	$("#kok").innerHTML = `<div class="serit-ust" role="region" aria-label="Prototip denetimleri"><b>Tasarım prototipi</b><div role="group" aria-label="Tasarım">${["A", "B", "C"].map((k) => git({ tasarim: k }, AD[k], durum.tasarim === k ? "secili" : "", `aria-pressed="${durum.tasarim === k}"`)).join("")}</div><div role="group" aria-label="Ekran">${git({ ekran: "egitimler", gelecek: false, arama: "" }, "1 Eğitimler", durum.ekran === "egitimler" && !durum.gelecek ? "secili" : "")}${git({ ekran: "merkez", egitim: "cpp", secModul: null, arama: "" }, "2 C++ merkezi", durum.ekran === "merkez" ? "secili" : "")}${git({ ekran: "ders", ders: ORNEK_DERS, arama: "" }, "3 Ders", durum.ekran === "ders" ? "secili" : "")}${git({ ekran: "egitimler", gelecek: true, arama: "" }, "Çok eğitimli görünüm", durum.gelecek ? "secili" : "")}</div><div role="group" aria-label="Örnek öğrenci">${git({ kim: "devam" }, "Devam eden öğrenci", durum.kim === "devam" ? "secili" : "")}${git({ kim: "yeni" }, "Yeni öğrenci", durum.kim === "yeni" ? "secili" : "")}</div><span>Örnek ilerleme; hiçbir şey kaydedilmez.</span></div><div class="uyg t-${durum.tasarim} e-${durum.ekran}">${t.kabuk(ic, durum.ekran === "ders")}</div><div class="bildirim" role="status">${durum.mesaj ? `<p>${kac(durum.mesaj)}</p>${is("kapat", "Tamam", "metin")}` : ""}</div>`;
	for (const [k, s] of kaydir ? [] : yer) { const e = [...document.querySelectorAll("#ana, article, .kay, .b-calisma, .cekmece")].find((x) => (x.id || x.className) === k); if (e) e.scrollTop = s; }
	if (kaydir) for (const e of document.querySelectorAll(".kay")) { const b = e.querySelector(".burada"); if (b) e.scrollTop = b.offsetTop - 200; }
	if (odak) document.querySelector(odak)?.focus({ preventScroll: true });
}
const adres = () => `#${["tasarim", "ekran", "egitim", "ders", "sekme", "kim"].map((k) => durum[k]).join("/")}${durum.gelecek ? "/gelecek" : ""}`;
function adrestenOku() {
	const p = decodeURIComponent(location.hash.slice(1)).split("/");
	if (!T[p[0]]) return;
	["tasarim", "ekran", "egitim", "ders", "sekme", "kim"].forEach((k, i) => { if (p[i]) durum[k] = p[i]; });
	durum.gelecek = p[6] === "gelecek";
}
document.addEventListener("click", (o) => {
	const g = o.target.closest("[data-git]"), b = o.target.closest("[data-is]");
	if (g) {
		const y = JSON.parse(g.dataset.git), once = adres(), kim = durum.kim;
		if (y.ekran && y.ekran !== "egitimler") y.gelecek = false;
		if (y.ekran && y.arama === undefined) y.arama = "";
		if (y.ders === ORNEK_DERS && y.adim === 0 && durum.ders !== ORNEK_DERS) durum.soru = 0;
		Object.assign(durum, y, { mesaj: "" });
		if (durum.kim !== kim) kisiKur(durum.kim);
		if (y.ekran === "ders" && durum.kim) sonDers[DERS[durum.ders].egitim] = durum.ders;
		if (adres() !== once) history.pushState(null, "", adres());
		const ayni = y.secModul || y.sekme;
		ciz({ odak: ayni && !y.ekran ? `[data-git='${g.dataset.git}']` : "#ana", kaydir: !ayni || !!y.ekran });
	} else if (b) {
		const v = b.dataset.deger, ad = b.dataset.is;
		if (ad === "adim") durum.adim = v === "0" ? 0 : durum.adim + Number(v);
		if (ad === "suz") durum.suz = v;
		if (ad === "bilgi") durum.mesaj = v;
		if (ad === "kapat") durum.mesaj = "";
		if (ad === "liste") durum.liste = !durum.liste;
		if (ad === "yerimi") yerimi.has(v) ? yerimi.delete(v) : yerimi.add(v);
		if (ad === "bitir") biten.has(v) ? biten.delete(v) : biten.add(v);
		if (ad === "soru") durum.soru = Number(v);
		if (ad === "denetle") denetle();
		if (ad === "ipucu") yanit[durum.soru] = { ...yanit[durum.soru], sonuc: `İpucu: ${VERI.ders.sorular[durum.soru].ipucu[0]}` };
		if (ad === "cozum") yanit[durum.soru] = { ...yanit[durum.soru], sonuc: `Çözüm: ${VERI.ders.sorular[durum.soru].cozum.join(" ")}` };
		ciz({ odak: `[data-is="${ad}"][data-deger="${CSS.escape(v)}"]:not(:disabled)` });
	}
});
document.addEventListener("input", (o) => {
	if (o.target.id === "ara") { durum.arama = o.target.value; const k = o.target.selectionStart; ciz({ odak: "#ara" }); $("#ara").setSelectionRange(k, k); }
	if (o.target.id === "not") notlar[durum.ders] = o.target.value;
});
document.addEventListener("keydown", (o) => { if (o.key === "Escape" && (durum.liste || durum.arama || durum.mesaj)) { Object.assign(durum, { liste: false, arama: "", mesaj: "" }); ciz(); } });
addEventListener("popstate", () => { const k = durum.kim; Object.assign(durum, { arama: "", mesaj: "", liste: false }); adrestenOku(); if (k !== durum.kim) kisiKur(durum.kim); ciz({ kaydir: true }); });
adrestenOku();
kisiKur(durum.kim);
if (location.search.includes("temiz")) document.documentElement.classList.add("temiz");
ciz({ kaydir: true });
