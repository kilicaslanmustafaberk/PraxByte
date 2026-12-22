/* Özgün kapak çizimleri: hepsi aynı eşölçülü (izometrik) çizim yardımcılarıyla üretilir. */
const iso = (x, y, z = 0) => [(x - y) * 0.866, (x + y) * 0.5 - z];
const nokta = (p) => p.map((n) => n.toFixed(1)).join(",");
const cokgen = (ps, dolgu, ek = "") => `<polygon points="${ps.map(nokta).join(" ")}" fill="${dolgu}" ${ek}/>`;
/** Üst, sol ve sağ yüzü ayrı tonda kutu. */
function kutu(x, y, z, w, d, h, [ust, sol, sag], ek = "") {
	const a = iso(x, y, z + h), b = iso(x + w, y, z + h), c = iso(x + w, y + d, z + h), e = iso(x, y + d, z + h);
	const b0 = iso(x + w, y, z), c0 = iso(x + w, y + d, z), e0 = iso(x, y + d, z);
	return cokgen([e, c, c0, e0], sol) + cokgen([b, c, c0, b0], sag) + cokgen([a, b, c, e], ust, ek);
}
const yol = (ps, renk, k = 2, o = 1) =>
	`<polyline points="${ps.map((p) => nokta(iso(...p))).join(" ")}" fill="none" stroke="${renk}" stroke-width="${k}" stroke-linejoin="round" stroke-linecap="round" opacity="${o}"/>`;
const halka = (x, y, renk, z = 0) => {
	const [a, b] = iso(x, y, z);
	return `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="5" ry="3" fill="#101211" stroke="${renk}" stroke-width="2"/>`;
};
/** Üst yüzeye yatırılmış yazı. */
const yaziUst = (x, y, z, metin, boy, renk) => {
	const [a, b] = iso(x, y, z);
	return `<text transform="matrix(.866 .5 -.866 .5 ${a.toFixed(1)} ${b.toFixed(1)})" font-family="Consolas,monospace" font-weight="700" font-size="${boy}" fill="${renk}" text-anchor="middle" dominant-baseline="middle">${metin}</text>`;
};

function cizimAsm() {
	const y = "#7fcf6c", t = "#4fd8d0";
	let s = "";
	// Kart üzerindeki yollar: her yol bir bacağa bağlanır.
	for (let i = 0; i < 8; i++) {
		const x = -98 + i * 28;
		const u = 60 + ((i * 37) % 70);
		const r = i % 3 === 1 ? t : y;
		s += yol([[x, 62], [x, 62 + u], [x + (i % 2 ? 40 : -40), 102 + u], [x + (i % 2 ? 40 : -40), 230]], r, 2, 0.75);
		s += yol([[x, -62], [x, -62 - u], [x + (i % 2 ? -36 : 36), -98 - u], [x + (i % 2 ? -36 : 36), -240]], r, 2, 0.6);
		if (i % 2) s += halka(x + 40, 190 - i * 4, r) + halka(x - 36, -190 + i * 5, r);
	}
	const kucuk = [["#2b302d", "#1a1d1b", "#222624"], [-215, -70, 34, 22], [-230, 60, 26, 40], [190, 40, 40, 26], [170, -110, 26, 26], [-60, 190, 44, 22], [95, 175, 24, 34], [60, -215, 40, 24]];
	for (const [x, yy, w, d] of kucuk.slice(1)) s += kutu(x, yy, 0, w, d, 12, kucuk[0]);
	const metal = ["#c9cfca", "#8b938d", "#6e766f"];
	for (let i = 0; i < 8; i++) s += kutu(-104 + i * 28, -66, 0, 11, 14, 20, metal);
	s += `<g>${kutu(-122, -52, 12, 244, 104, 30, ["#3a3f3c", "#1d201e", "#282c2a"], 'stroke="#535a55" stroke-width="1"')}</g>`;
	for (let i = 0; i < 8; i++) s += kutu(-104 + i * 28, 52, 0, 11, 12, 22, metal);
	s += yaziUst(4, 0, 42, "8086", 46, "#dfe5e0");
	const [cx, cy] = iso(-104, 30, 42);
	s += `<ellipse cx="${cx}" cy="${cy}" rx="7" ry="4" fill="#1d201e" stroke="#5d655f"/>`;
	return s;
}
function cizimCpp() {
	let s = "";
	const tus = [["#2d3230", "#191c1a", "#222624"], ["#33403a", "#1b231e", "#263029"]];
	// Klavye
	for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) s += kutu(-150 + k * 46, 66 + r * 42, 0, 39, 35, 11, tus[(r === 1 && k === 3) || (r === 2 && k === 5) ? 1 : 0]);
	s += yaziUst(-150 + 3 * 46 + 19, 66 + 42 + 17, 11, "{ }", 17, "#a6ee91");
	s += yaziUst(-150 + 5 * 46 + 19, 66 + 84 + 17, 11, "↵", 20, "#a6ee91");
	// Dik duran editör ekranı
	const x0 = -165, x1 = 165, y = 20, h = 235;
	const P = (x, z) => iso(x, y, z);
	s += cokgen([iso(x0, y - 14, 8), iso(x1, y - 14, 8), iso(x1, y - 14, h), iso(x0, y - 14, h)], "#161917");
	s += cokgen([P(x1, 8), iso(x1, y - 14, 8), iso(x1, y - 14, h), P(x1, h)], "#3a403c");
	s += cokgen([P(x0, h), P(x1, h), iso(x1, y - 14, h), iso(x0, y - 14, h)], "#4a524d");
	s += cokgen([P(x0, 8), P(x1, 8), P(x1, h), P(x0, h)], "#151816", 'stroke="#4d554f" stroke-width="1.5"');
	s += cokgen([P(x0, h - 26), P(x1, h - 26), P(x1, h), P(x0, h)], "#232825");
	["#f28b82", "#e8be72", "#a6ee91"].forEach((r, i) => {
		const [a, b] = P(x0 + 16 + i * 14, h - 13);
		s += `<ellipse cx="${a}" cy="${b}" rx="4" ry="4.5" fill="${r}"/>`;
	});
	const satir = [
		[["#78b7ff", "for "], ["#e6eae7", "(int i = 1; i <= 3; i++)"]],
		[["#e6eae7", "{"]],
		[["#e6eae7", "  std::cout << "], ["#e8be72", '"C++ "'], ["#e6eae7", " << i;"]],
		[["#e6eae7", "}"]],
		[["#a3ada6", "// C++ 1  C++ 2  C++ 3"]],
	];
	satir.forEach((l, i) => {
		const [a, b] = P(x0 + 18, h - 56 - i * 30);
		s += `<text transform="matrix(.866 .5 0 1 ${a.toFixed(1)} ${b.toFixed(1)})" font-family="Consolas,monospace" font-size="19" font-weight="600" xml:space="preserve">${l.map(([r, m]) => `<tspan fill="${r}">${m.replaceAll("<", "&lt;")}</tspan>`).join("")}</text>`;
	});
	return s;
}
function cizimSql() {
	let s = "";
	const cizgi = "#78b7ff", y = "#a6ee91";
	// Tablolar: başlık satırı ve hücreler
	const tablo = (x, yy, sut, sat, secili) => {
		let t = kutu(x, yy, 0, sut * 38, sat * 26, 7, ["#1d211f", "#141715", "#191c1a"], 'stroke="#4d554f"');
		for (let r = 0; r < sat; r++) for (let k = 0; k < sut; k++) {
			const a = 3, d = [iso(x + k * 38 + a, yy + r * 26 + a, 7), iso(x + k * 38 + 38 - a, yy + r * 26 + a, 7), iso(x + k * 38 + 38 - a, yy + r * 26 + 26 - a, 7), iso(x + k * 38 + a, yy + r * 26 + 26 - a, 7)];
			t += cokgen(d, r === 0 ? "#3b5876" : r === secili ? "#3f5c3a" : "#2a2f2c");
		}
		return t;
	};
	s += yol([[-20, -40], [-120, -40], [-120, 60]], cizgi, 2.5, 0.9) + yol([[40, 20], [40, 130]], cizgi, 2.5, 0.9) + yol([[60, -40], [150, -40], [150, 20]], y, 2.5, 0.9);
	s += yol([[-260, -40], [-20, -40]], cizgi, 2, 0.25) + yol([[40, -260], [40, -40]], cizgi, 2, 0.25);
	s += tablo(-235, 60, 5, 4, 2) + tablo(-30, 130, 4, 4, 1) + tablo(125, 20, 4, 4, 3);
	// Silindir: üç katman
	const [cx, cy] = iso(10, -50, 0);
	const R = 84, r = 42;
	for (let i = 0; i < 3; i++) {
		const b = cy - i * 58 - 4, u = b - 48;
		s += `<path d="M${cx - R} ${u}V${b}A${R} ${r} 0 0 0 ${cx + R} ${b}V${u}Z" fill="url(#silindir)"/>`;
		s += `<path d="M${cx - R} ${b}A${R} ${r} 0 0 0 ${cx + R} ${b}" fill="none" stroke="${i ? "#78b7ff" : "#a6ee91"}" stroke-width="2.5" opacity=".85"/>`;
		s += `<ellipse cx="${cx}" cy="${u}" rx="${R}" ry="${r}" fill="${i === 2 ? "#59615c" : "#2a2f2c"}" stroke="#79827c" stroke-width="1"/>`;
	}
	return s;
}
const CIZIM = { asm8086: [cizimAsm, "translate(0 -6)"], cpp: [cizimCpp, "translate(4 27) scale(.5)"], tsql: [cizimSql, "translate(-6 16) scale(.62)"] };
/** Tek bir kapak; `genis` sahnenin ne kadar uzaktan görüneceğini belirler. */
function kapak(id, { genis = 520, yuksek = 300, sinif = "" } = {}) {
	const [ciz, kay] = CIZIM[id];
	const isik = { asm8086: "#24402a", cpp: "#22382f", tsql: "#1d3346" }[id];
	return `<svg class="kapak ${sinif}" viewBox="${-genis / 2} ${-yuksek / 2} ${genis} ${yuksek}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><radialGradient id="isik-${id}" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="${isik}"/><stop offset="1" stop-color="#121513"/></radialGradient>
<linearGradient id="silindir"><stop offset="0" stop-color="#3a413d"/><stop offset=".3" stop-color="#8b958f"/><stop offset=".55" stop-color="#4a524d"/><stop offset="1" stop-color="#1c1f1d"/></linearGradient></defs>
<rect x="-1500" y="-1000" width="3000" height="2000" fill="url(#isik-${id})"/><g transform="${kay}">${ciz()}</g></svg>`;
}
