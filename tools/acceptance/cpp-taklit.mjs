// C++ ekranları için taklit masaüstü köprüsü (0.7.7C). Vite sunucusu ve başsız Edge açar; sayfaya
// `window.__TAURI_INTERNALS__` yerine bellekte çalışan sahte bir arka uç koyar. Gerçek derleme
// yapmaz ve gerçek profil verisine dokunmaz: yalnız arayüz akışını sınar. Öğrenci kodunun açık
// olduğu akış yalnız burada, `izin: true` ile denenir; üründe Rust sabiti kapalıdır.
import { spawn } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const kok = fileURLToPath(new URL("../..", import.meta.url));
const masaustu = join(kok, "apps/desktop");
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Rust'taki sabit örnek listesi (ad, kaynak, girdi, çıktı); depodaki dosyalardan okunur. */
export function ornekler() {
	const s = readFileSync(join(kok, "crates/cpplab/src/sabit.rs"), "utf8").replace(/\r\n/g, "\n");
	const ham = (ad) => new RegExp(`${ad}: &str = r#"([\\s\\S]*?)"#;`).exec(s)[1];
	const coz = (t) => JSON.parse(`"${t.replace(/\\\n\s*/g, "")}"`);
	const liste = [
		{ ad: "merhaba", kaynak: ham("MERHABA"), girdi: "", cikti: "Merhaba Dünya\n" },
		{
			ad: "derleme-hatasi",
			kaynak: "int main() {\n    int çğü = 1; return yok;\n}\n",
			girdi: "",
			cikti: "",
		},
		{ ad: "sonsuz-dongu", kaynak: ham("SONSUZ_DONGU"), girdi: "", cikti: "" },
	];
	const kalip =
		/\(\s*"([a-z0-9-]+)",\s*include_str!\("[^"]+"\),\s*"((?:[^"\\]|\\[\s\S])*)",\s*"((?:[^"\\]|\\[\s\S])*)",?\s*\)/g;
	for (const [, ad, girdi, cikti] of s.matchAll(kalip))
		liste.push({
			ad,
			kaynak: readFileSync(join(kok, `crates/cpplab/ornekler/${ad}.cpp`), "utf8").replace(/\r\n/g, "\n"),
			girdi: coz(girdi),
			cikti: coz(cikti),
		});
	return liste;
}

/** Sayfada çalışır. Durum sessionStorage'dadır; belge değişince (Monaco) korunur. */
function sahteArkaUc({ sqlAdres, izin, ornekler, senaryo, dosyalar, paketHatasi, ogrenciHatasi }) {
	// Derleyici paketi (0135): indirme `__taklit.bilesen.adim()` ile ilerletilir, kurulum taklittir.
	const bil = { inen: 0, durum: null, vcEksik: false, sonraki: null, cagri: [], asama: null, gecen: 0 };
	const BOYUT = 52508044;
	const bilHata = (kod, ileti, ayrinti) => { bil.durum = kod === "durdu" ? "durdu" : "hata"; throw { kod, ileti, ayrinti }; };
	const bilKur = async (indir) => {
		bil.durum = "iniyor"; bil.dur = false;
		while (indir && bil.inen < BOYUT) { if (bil.dur) bilHata("durdu", "İndirme durduruldu."); await new Promise((r) => setTimeout(r, 20)); }
		// `asama` verilirse o adımda beklenir (onay ya da Microsoft kitaplığı).
		while (bil.asama) { bil.durum = bil.asama; await new Promise((r) => setTimeout(r, 20)); }
		bil.durum = "kuruluyor";
		await new Promise((r) => setTimeout(r, 300));
		if (bil.sonraki) { const h = bil.sonraki; bil.sonraki = null; bilHata(...h); }
		bil.durum = "bitti"; bil.inen = 0; bil.vcEksik = false; ogrenciHatasi = null;
	};
	const ANAHTAR = "taklit";
	const bas = () => ({
		aktif: null, revizyon: 1, taslaklar: {}, cop: {}, ayar: null, projeler: {}, epoch: 0,
	});
	const d = JSON.parse(sessionStorage.getItem(ANAHTAR) ?? "null") ?? bas();
	if (!d.kuruldu) {
		d.kuruldu = true;
		for (const [ad, code] of Object.entries(dosyalar ?? {}))
			d.taslaklar[`cpp-${ad}`] = {
				id: `cpp-${ad}`, code,
				context: { language: "cpp", step: 0, view: { anchor: { line: 1, column: 1 }, head: { line: 1, column: 1 }, scrollTop: 0 } },
			};
	}
	const yaz = () => sessionStorage.setItem(ANAHTAR, JSON.stringify(d));
	const dinleyen = new Map();
	const geri = new Map();
	let no = 1;
	let istek = 0;
	let oturum = null;
	let exe = null;
	let suren = null;
	const yay = (event, payload) => {
		for (const [id, l] of dinleyen)
			if (l.event === event) geri.get(l.handler)?.({ event, id, payload });
	};
	const profil = {
		id: "p1", displayName: "Taklit Öğrenci", avatar: 0, createdAt: "2026-01-01T00:00:00Z",
		lastUsedAt: "2026-01-01T00:00:00Z", schemaVersion: 6,
	};
	const acik = () => ({ profile: profil, settings: d.ayar, session: { profileId: "p1", epoch: d.epoch }, lastDocument: null });
	const surum = (r) => {
		if (t.kayitHatasi) throw "Kayıt başarısız (taklit).";
		if (r !== d.revizyon) throw "Oturum veya kayıt sürümü değişti. Yeni kayıt korunuyor.";
		d.revizyon += 1;
		yaz();
		return d.revizyon;
	};
	const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
	/** İşi olaylarıyla birlikte yürütür; iptal edilirse "iptal" döner. */
	const yurut = async (tur, ms) => {
		const n = ++istek;
		suren = { n, iptal: false };
		const bu = suren;
		// Gerçekte olaylar komuttan bağımsız bir yoldan ve gecikerek gelebilir.
		if (t.olayGecikmesi) await bekle(t.olayGecikmesi);
		yay("pb-cpp-olay", { oturum, istek: n, tur });
		const son = performance.now() + ms;
		while (performance.now() < son && !bu.iptal && !(bu.bitir)) await bekle(10);
		yay("pb-cpp-olay", { oturum, istek: n, tur: "bitti" });
		return { n, iptal: bu.iptal };
	};
	const derle = async (kaynak, ortam) => {
		t.derlenen.push(kaynak);
		t.ortamlar = [...(t.ortamlar ?? []), ortam];
		const { n, iptal } = await yurut("derleniyor", t.derlemeMs);
		const satirlar = kaynak.split("\n");
		const i = satirlar.findIndex((x) => /\byok\b/.test(x));
		const ok = !iptal && i < 0;
		exe = ok ? { n, kaynak } : null;
		return {
			oturum, istek: n, basarili: ok, durum: iptal ? "iptal" : "bitti", sureMs: t.derlemeMs, ortam,
			hamTani: i < 0 ? "" : `ornek.cpp:${i + 1}: error: use of undeclared identifier 'yok'`,
			tanilar: i < 0 ? [] : [{
				tur: "hata", satir: i + 1, sutun: satirlar[i].search(/\byok\b/) + 1,
				ileti: t.uzunHata ?? "use of undeclared identifier 'yok'", secenek: null, kaynak: "derleyici",
			}],
		};
	};
	const t = {
		derlenen: [], calisan: [], derlemeMs: 60, calismaMs: 30, kayitHatasi: false, profilHatasi: false, cikis: 0, yay, izin, d,
		/** Program davranışı: (kaynak, girdi) → { stdout, cikis, durum } */
		program(kaynak, girdi) {
			if (/for \(;;\)/.test(kaynak)) return { ms: 3000, durum: "zamanAsimi", cikis: 1, stdout: "" };
			if (/\/ sifir/.test(kaynak)) return { stdout: "önce\n", cikis: 201, tuzak: { neden: "sifiraBolme", satir: kaynak.split("\n").findIndex((x) => /\/ sifir/.test(x)) + 1 } };
			if (t.uzunCikti) return { stdout: t.uzunCikti, cikis: 0 };
			const s = senaryo?.[girdi];
			if (s && kaynak.includes("// doğru")) return s;
			if (s && kaynak.includes("// yanlış")) return { ...s, stdout: s.stdout.replace("İndirim: 5", "İndirim: 4") };
			const o = ornekler.find((x) => x.kaynak === kaynak);
			if (o?.ad === "merhaba") return { stdout: `Merhaba ${girdi.split("\n")[0]}\n`, cikis: 0 };
			return { stdout: o?.cikti ?? "taklit çıktı\n", cikis: 0 };
		},
	};
	t.bilesen = bil;
	window.__taklit = t;
	const ogr = () => (d.ogrenme ??= { progress: [], history: [], activity: [] });
	const etkin = (lessonId) => {
		const o = ogr();
		let a = o.activity.find((x) => x.lessonId === lessonId);
		if (!a) o.activity.push((a = { lessonId, lastAt: null, section: null, seen: false, bookmark: false }));
		return a;
	};
	const izinli = (o) => {
		if (o !== oturum) throw { tur: "eskiOturum", mesaj: "C++ oturumu kapandı." };
	};
	const komut = {
		settings_load: () => ({ document: null, recovered: false }),
		window_info: () => ({ mode: "windowed", monitors: [] }),
		app_flags: () => ({ measurement: false }),
		system_check: () => ({}),
		"plugin:app|version": () => "0.9.1-aday",
		profile_list: () => ({ status: "ready", profiles: [profil], autoOpen: null, active: d.aktif, message: null }),
		profile_open: () => { d.aktif = "p1"; d.epoch += 1; yaz(); return acik(); },
		profile_active: () => (d.aktif ? acik() : null),
		profile_close: () => { d.aktif = null; oturum = null; yaz(); },
		profile_settings_save: ({ document }) => { d.ayar = document; yaz(); },
		// Cihaz ayarı da yazılır (settingsStore.flush); 400 ms gecikmeli olduğu için yoğun bilgisayarda görülür.
		settings_save: () => {},
		workspace_load: async () => { while (t.dosyaKapali) await bekle(50); return { revision: d.revizyon, lastDocument: null, drafts: Object.values(d.taslaklar) }; },
		// yavasKayit: yazma süresi (ms); kayitHatasi: yazma başarısız olur (menu-secimi.mjs).
		draft_save: async ({ revision, draft }) => { if (t.yavasKayit) await bekle(t.yavasKayit); const r = surum(revision); d.taslaklar[draft.id] = draft; yaz(); return r; },
		draft_delete: ({ revision, id }) => { const r = surum(revision); d.cop[id] = d.taslaklar[id]; delete d.taslaklar[id]; yaz(); return r; },
		cpp_file_rename: ({ revision, old, new: y }) => { const r = surum(revision); d.taslaklar[y] = { ...d.taslaklar[old], id: y }; delete d.taslaklar[old]; yaz(); return r; },
		cpp_file_trash: () => Object.keys(d.cop).map((id) => ({ id, deletedAt: "2026-12-22T10:00:00Z" })),
		cpp_file_restore: async ({ revision, id }) => { const r = surum(revision); d.taslaklar[id] = d.cop[id]; delete d.cop[id]; yaz(); await bekle(t.yavasGeri ?? 0); return r; },
		cpp_file_purge: ({ revision, id }) => { const r = surum(revision); delete d.cop[id]; yaz(); return r; },
		// Yedekler (0.7.14B): yalnız arayüz akışı için; saklama kuralı Rust'ta sınanır.
		backup_list: () => { if (t.yedekListeHatasi) throw t.yedekListeHatasi; return d.yedekler ?? []; },
		backup_create: async ({ automatic }) => {
			t.yedekIstekleri = [...(t.yedekIstekleri ?? []), automatic];
			await bekle(t.yedekMs ?? 20);
			if (t.yedekHatasi) throw t.yedekHatasi;
			const n = (d.yedekler ?? []).length + 1;
			const yedek = { ad: `${automatic ? "otomatik" : "elle"}-${n}`, tur: automatic ? "otomatik" : "elle", zaman: `2026-12-2${n}T10:00:00Z`, boyut: 90112 * n, saglam: true };
			d.yedekler = [yedek, ...(d.yedekler ?? [])];
			yaz();
			return { durum: "alindi", yedek };
		},
		backup_restore: async ({ name }) => { await bekle(20); if (t.geriHatasi) throw t.geriHatasi; d.geriYuklenen = name; d.epoch += 1; yaz(); },
		backup_delete: ({ name }) => { d.yedekler = d.yedekler.filter((y) => y.ad !== name); yaz(); },
		// Notlar: yalnız arayüz akışı için; saklama kuralı Rust'ta sınanır.
		note_list: async ({ trash, query }) => {
			if (d.notBekle) await bekle(d.notBekle);
			const q = query?.toLocaleLowerCase("tr") ?? "";
			return {
				lastNote: d.sonNot ?? null,
				notes: Object.values(d.notlar ?? {}).filter((n) => !!n.deletedAt === trash && (n.title + n.body).toLocaleLowerCase("tr").includes(q))
					.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
			};
		},
		note_open: ({ id }) => { d.sonNot = id; yaz(); return d.notlar[id]; },
		note_create: ({ lesson }) => {
			if (t.notHatasi) throw t.notHatasi;
			const zaman = new Date().toISOString();
			const id = String(Object.keys((d.notlar ??= {})).length + 1).padStart(32, "0");
			d.notlar[id] = { id, title: "", body: "", format: "text", revision: 0, createdAt: zaman, updatedAt: zaman, deletedAt: null, lessonId: lesson ?? null };
			yaz();
			return d.notlar[id];
		},
		note_save: async ({ id, revision, title, body }) => {
			if (t.notGecikmesi) {
				t.notYaziliyor = true;
				await bekle(t.notGecikmesi);
				t.notYaziliyor = false;
			}
			if (t.notHatasi) throw t.notHatasi;
			const n = d.notlar[id];
			if (n.revision !== revision || n.deletedAt) throw "Not başka bir kayıtla değişti.";
			Object.assign(n, { title, body, revision: revision + 1, updatedAt: new Date().toISOString() });
			yaz();
			return { revision: n.revision, updatedAt: n.updatedAt };
		},
		note_action: ({ id, action }) => {
			if (action === "purge") delete d.notlar[id];
			else d.notlar[id].deletedAt = action === "trash" ? new Date().toISOString() : null;
			yaz();
		},
		lesson_progress: () => [],
		// Öğrenme kayıtları (0.8.7): saklama kuralı Rust'ta ve durum.ts testlerinde sınanır.
		learning_state: () => { if (t.ogrenmeHatasi) throw t.ogrenmeHatasi; return ogr(); },
		records_load: () => Object.entries(d.kayitlar ?? {}).map(([name, body]) => ({ name, body })),
		app_exit: () => { t.cikis++; },
		records_save: ({ records }) => { if (t.profilHatasi) throw "Kayıt başarısız (taklit)."; d.kayitlar ??= {}; for (const k of records) if (k.body !== null) try { JSON.parse(k.body); } catch { setTimeout(() => { throw Error("Profil dosyası JSON olmayan kaydı reddeder: " + k.name); }); throw "CHECK constraint failed"; } for (const k of records) if (k.body === null) delete d.kayitlar[k.name]; else d.kayitlar[k.name] = k.body; yaz(); },
		practice_load: () => { if (t.pratikHatasi) throw t.pratikHatasi; return d.pratik ?? null; },
		practice_save: ({ practice }) => {
			if (t.pratikHatasi) throw t.pratikHatasi;
			d.pratik = practice && { oturum: practice, updatedAt: new Date().toISOString() }; yaz();
		},
		exercise_attempt: ({ attempt: a, practice }) => {
			if (t.denemeHatasi) throw t.denemeHatasi;
			if (practice) d.pratik = { oturum: practice, updatedAt: new Date().toISOString() };
			const o = ogr();
			const e = o.history.find((h) => ["lessonId", "exerciseId", "seed", "generator"].every((k) => h[k] === a[k]));
			o.history = [{
				...a, ok: undefined, attempts: (e?.attempts ?? 0) + 1, wrongCount: (e?.wrongCount ?? 0) + (a.ok ? 0 : 1),
				firstOk: e ? e.firstOk : a.ok && !a.helped, lastOk: a.ok, helped: a.ok && a.helped,
				reason: a.ok ? (e?.reason ?? null) : a.reason, lastAt: new Date().toISOString(),
			}, ...o.history.filter((h) => h !== e)];
			yaz();
		},
		lesson_visit: ({ lessonId, section, seen }) => {
			const a = etkin(lessonId);
			a.lastAt = new Date().toISOString(); a.section = section ?? a.section; a.seen ||= seen; yaz();
		},
		lesson_bookmark: ({ lessonId, on }) => { etkin(lessonId).bookmark = on; yaz(); },
		lesson_mark: ({ lessonId, completed, review }) => {
			const o = ogr();
			o.progress = [{ lessonId, completed, review }, ...o.progress.filter((p) => p.lessonId !== lessonId)];
			yaz();
			return { completed, review };
		},
		project_list: () => Object.values(d.projeler).map((p) => p.summary),
		project_open: ({ projectId }) => d.projeler[projectId] ?? null,
		project_save: ({ projectId, contentVersion, revision, code }) => {
			const p = d.projeler[projectId];
			if ((p?.revision ?? 0) !== revision) throw "Proje başka bir kayıtla değişti.";
			d.projeler[projectId] = {
				summary: p?.summary ?? { projectId, status: "devam", helpLevel: 0, updatedAt: "", completedAt: null },
				contentVersion, code, revision: revision + 1, lastEval: null, versions: [],
			};
			yaz();
			return { revision: revision + 1, updatedAt: "", recovery: null };
		},
		project_record: ({ projectId, lastEval, passed }) => {
			const p = d.projeler[projectId];
			if (lastEval && JSON.parse(lastEval).revision !== p.revision) throw "eski";
			if (lastEval) p.lastEval = lastEval;
			if (passed) p.summary.status = "tamam";
			yaz();
			return [p.summary, null];
		},
		bilesen_durum: () => ({ indirme: bil.durum && { kimlik: "wasi", durum: bil.durum, toplam: BOYUT, inen: bil.inen, hata: null, gecen: bil.gecen }, vcAdres: "https://download.visualstudio.microsoft.com/ornek/VC_redist.x64.exe", vcOzet: "cc0ff0eb", boyut: BOYUT, vcEksik: bil.vcEksik, artik: bil.durum === "iniyor" ? 0 : bil.inen, surum: ogrenciHatasi ? null : "35-2", eski: false }),
		bilesen_kur: () => { bil.cagri.push("kur"); return bilKur(true); },
		bilesen_dosyadan: async () => { bil.cagri.push("dosyadan"); if (bil.secimYok) return false; await bilKur(false); return true; },
		bilesen_durdur: () => { bil.dur = true; },
		bilesen_dogrula: async () => { bil.cagri.push("dogrula"); if (bil.sonraki) { const [kod, ileti] = bil.sonraki; bil.sonraki = null; throw { kod, ileti }; } },
		bilesen_kaldir: async () => { bil.cagri.push("kaldir"); bil.durum = "bitti"; ogrenciHatasi = { tur: "wasiYok", mesaj: "yok" }; },
		bilesen_artik_sil: () => { bil.inen = 0; bil.durum = null; },
		motor_durum: () => { throw { kod: "motorYok", ileti: "taklit" }; },
		cpp_durum: () => ({ hazir: !paketHatasi, surum: "20261215", llvm: "23.1.8", dosya: 1, bayt: 1, hata: paketHatasi, kullaniciKodu: t.izin, ogrenciHata: ogrenciHatasi }),
		cpp_ornekler: () => ornekler.map(({ ad, kaynak, girdi }) => ({ ad, kaynak, girdi })),
		cpp_ac: async () => { await bekle(t.acilisMs ?? 30); if (paketHatasi && (!t.izin || ogrenciHatasi)) throw t.izin ? ogrenciHatasi : paketHatasi; oturum = ++istek; return [oturum, null]; },
		cpp_kapat: ({ oturum: o }) => { izinli(o); if (suren) suren.iptal = true; oturum = null; },
		cpp_derle: ({ oturum: o, kaynak }) => {
			izinli(o);
			if (!ornekler.some((x) => x.kaynak === kaynak)) throw { tur: "kapali", mesaj: "kapalı" };
			return derle(kaynak, "yerel");
		},
		cpp_dosya_derle: async ({ oturum: o, belge, revizyon }) => {
			if (!t.izin) throw { tur: "kapali", mesaj: "kapalı" };
			izinli(o);
			if (ogrenciHatasi) throw ogrenciHatasi;
			if (revizyon !== d.revizyon) throw { tur: "eskiSurum", mesaj: "sürüm değişti" };
			return { ...(await derle(d.taslaklar[belge].code, "wasi")), belge, revizyon };
		},
		// C ve metin olarak C++ derleme (0.9.9): program çıktısını `__taklit.program` verir.
		c_derle: ({ oturum: o, kaynak }) => { izinli(o); return derle(kaynak, "wasi"); },
		arduino_derle: ({ oturum: o, kaynak }) => { izinli(o); return derle(kaynak, "wasi"); },
		cpp_calistir: async ({ oturum: o, derleme, girdi, etkilesimli }) => {
			izinli(o);
			if (exe?.n !== derleme) throw { tur: "derlemeYok", mesaj: "Güncel bir derleme yok." };
			t.calisan.push({ girdi, etkilesimli });
			const b = (m) => [...new TextEncoder().encode(m)];
			if (etkilesimli) {
				t.gelen = girdi;
				const is = yurut("calisiyor", 120000);
				yay("pb-cpp-akis", { oturum, tur: "cikti", veri: b("Adınız: ") });
				if (!girdi) yay("pb-cpp-akis", { oturum, tur: "bekliyor", veri: [] });
				else suren.bitir = true;
				const { n, iptal } = await is;
				const stdout = iptal ? "Adınız: " : `Adınız: Merhaba ${t.gelen}`;
				if (!iptal && !t.sonParcaDuser) yay("pb-cpp-akis", { oturum, tur: "cikti", veri: b(`Merhaba ${t.gelen}`) });
				return { oturum, istek: n, durum: iptal ? "iptal" : "bitti", cikis: iptal ? 1 : 0, stdout, stderr: "", sureMs: 5, tepeBellek: 1, tuzak: null };
			}
			const p = t.program(exe.kaynak, girdi);
			const { n, iptal } = await yurut("calisiyor", p.ms ?? t.calismaMs);
			return {
				oturum, istek: n, durum: iptal ? "iptal" : (p.durum ?? "bitti"), cikis: iptal ? 1 : p.cikis,
				stdout: iptal ? "" : p.stdout.replaceAll("\n", "\r\n"), stderr: "", sureMs: 5, tepeBellek: 1, tuzak: p.tuzak ?? null,
			};
		},
		cpp_girdi: ({ istek: i, metin }) => { if (suren?.n !== i) return false; if (metin !== null) t.gelen += metin; if (suren) suren.bitir = true; return true; },
		cpp_iptal: () => { if (suren) suren.iptal = true; return true; },
		// Sahte yapay zekâ modeli (ogretmen-model.mjs). `yz.plan` sıradaki yanıtları verir: metin, { hata } ya da { sonsuz: true }.
		yz_durum: async () => {
			if (t.yz?.durumGecikme) await bekle(t.yz.durumGecikme);
			return {
				durum: t.yz?.durum ?? "kapali", model: t.yz?.durum === "hazir" ? "sahte" : null, hata: null, motor: !!t.yz, klasor: "", yuklemeMs: 1, islemci: false, indirme: null,
				modeller: t.yz ? [{ kimlik: "sahte", ad: "Sahte model", boyut: 1, var: true, yarim: 0, ramMb: 1, vramMb: 1, olculdu: false }] : [],
			};
		},
		yz_ac: () => { t.yz.durum = "hazir"; }, yz_kapat: () => { t.yz.durum = "kapali"; },
		yz_durdur: ({ no: n }) => { t.yz.durdur = n; },
		yz_sor: async ({ no: n, mesajlar }) => {
			const y = t.yz;
			(y.istekler ??= []).push(mesajlar);
			if (y.durum !== "hazir") throw { kod: "kapali", ileti: "Model açık değil." };
			if (y.soruyor) throw { kod: "mesgul", ileti: "Önceki soru yanıtlanıyor." };
			y.soruyor = true;
			try {
				const p = y.plan.shift() ?? "KAYNAK: 1\nHazır yanıt.";
				if (p.hata) throw { kod: p.hata, ileti: "sınama" };
				if (!p.sonsuz) return { metin: p, son: "bitti", ilkMs: 1, toplamMs: 1, jeton: 1 };
				let metin = "KAYNAK: 1\n";
				for (;;) {
					metin += "Uzun anlatım sürüyor. ";
					yay("pb-yapay-zeka", { no: n, metin });
					await bekle(30);
					if (y.durdur !== n) continue;
					// Motor durdurmayı hemen değil, sıradaki okumada fark eder.
					await bekle(y.birakma ?? 200);
					return { metin, son: "durduruldu", ilkMs: 1, toplamMs: 1, jeton: 1 };
				}
			} finally { y.soruyor = false; }
		},
		"plugin:event|listen": ({ event, handler }) => { const id = no++; dinleyen.set(id, { event, handler }); return id; },
		"plugin:event|unlisten": ({ eventId }) => { dinleyen.delete(eventId); },
	};
	window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: (_e, id) => dinleyen.delete(id) };
	window.__TAURI_INTERNALS__ = {
		metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
		transformCallback: (f) => { const id = no++; geri.set(id, f); return id; },
		unregisterCallback: (id) => geri.delete(id),
		invoke: async (k, a = {}) => {
			// SQL komutları yerel SQLite sunucusuna gider (sql-motor.mjs).
			if (sqlAdres && k.startsWith("sql_")) return (await fetch(sqlAdres, { method: "POST", body: JSON.stringify({ k, a }) })).json();
			if (!(k in komut)) { t.bilinmeyen = [...(t.bilinmeyen ?? []), k]; return null; }
			return structuredClone(await komut[k](structuredClone(a)));
		},
	};
}

export async function taklitAc({ izin = false, senaryo = {}, dosyalar = {}, paketHatasi = null, ogrenciHatasi = null, sqlAdres = null, gecikme = null, gorunum, w = 1920, h = 1080, olcek = 0 } = {}) {
	// olcek: Windows ekran ölçeği (1.25 gibi). CDP öykünmesi kenarlık yuvarlamasını değiştirmediği için tarayıcıya açılışta verilir.
	// Vite, masaüstü projesinin kendi bağımlılığıdır; oradan yüklenir.
	const { createServer } = await import(
		pathToFileURL(join(masaustu, "node_modules/vite/dist/node/index.js")).href
	);
	const server = await createServer({
		root: masaustu, configFile: join(masaustu, "vite.config.ts"), logLevel: "error",
		// Eşzamanlı derleme ve dosya değişimleri çalışan sınamanın sayfasını yenilemesin.
		server: { host: "127.0.0.1", port: 0, strictPort: false, hmr: false, watch: null },
	});
	// gecikme: { yol, ms } verilen modül, yavaş bilgisayardaki gibi her istekte geç gelir.
	// Vite eklentisi olarak eklenmez: eklenti adı ortak bağımlılık önbelleğinin kimliğini değiştirir,
	// aynı anda çalışan öteki sınamaların önbelleğini siler.
	if (gecikme) server.middlewares.stack.unshift({
		route: "",
		handle: (istek, _, sonra) => istek.url.includes(gecikme.yol) ? setTimeout(sonra, gecikme.ms) : sonra(),
	});
	await server.listen();
	const adres = `http://127.0.0.1:${server.httpServer.address().port}/`;
	const edge = [
		process.env.PRAXBYTE_TEST_EDGE,
		"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
		"C:/Program Files/Microsoft/Edge/Application/msedge.exe",
	].find((p) => p && existsSync(p));
	const klasor = mkdtempSync(join(tmpdir(), "pb-cpp-taklit-"));
	const surec = spawn(edge, [
		"--headless=new", `--user-data-dir=${klasor}`, "--remote-debugging-port=0", "--no-first-run",
		"--no-default-browser-check", "--disable-extensions", "--disable-background-networking",
		"--disable-sync", ...(olcek ? [`--force-device-scale-factor=${olcek}`] : []), "about:blank",
	], { stdio: "ignore", windowsHide: true });
	let port;
	const portDosyasi = join(klasor, "DevToolsActivePort");
	for (let i = 0; i < 100 && !port; i++) {
		await sleep(100);
		if (existsSync(portDosyasi)) port = readFileSync(portDosyasi, "utf8").split("\n")[0];
	}
	const hedef = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === "page");
	const ws = new WebSocket(hedef.webSocketDebuggerUrl);
	await new Promise((r) => ws.addEventListener("open", r, { once: true }));
	let no = 0;
	const bekleyen = new Map();
	const hatalar = [];
	ws.addEventListener("message", (e) => {
		const m = JSON.parse(e.data);
		if (m.method === "Runtime.exceptionThrown")
			hatalar.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
		if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error")
			hatalar.push(m.params.args.map((a) => a.value ?? a.description).join(" "));
		// Yüklenemeyen betiğin gerçek nedeni (ağ değişimi, iptal, sunucu) yalnız burada görünür.
		if (m.method === "Network.loadingFailed" && m.params.type === "Script" && !m.params.canceled)
			hatalar.push(`betik yüklenemedi: ${m.params.errorText}`);
		bekleyen.get(m.id)?.(m);
		bekleyen.delete(m.id);
	});
	// Yanıt gelmezse sınama sonsuza dek beklemez: bağlantı kapanınca ya da 30 saniyede hata verir.
	const gonder = (method, params = {}) =>
		new Promise((r, hata) => {
			const id = ++no;
			const bitir = (f) => (x) => { clearTimeout(sure); ws.removeEventListener("close", kapandi); bekleyen.delete(id); f(x); };
			const kapandi = () => bitir(hata)(Error(`Tarayıcı bağlantısı kapandı: ${method}`));
			const sure = setTimeout(() => bitir(hata)(Error(`Tarayıcı yanıt vermedi: ${method}`)), 30_000);
			ws.addEventListener("close", kapandi);
			bekleyen.set(id, bitir(r));
			ws.send(JSON.stringify({ id, method, params }));
		});
	const d = async (ifade) => {
		const r = await gonder("Runtime.evaluate", { expression: ifade, awaitPromise: true, returnByValue: true });
		const x = r.result?.exceptionDetails;
		if (x) throw Error(`${x.exception?.description ?? x.text} · ${ifade}`);
		return r.result?.result?.value;
	};
	// Uzun iş: 30 saniyelik sınır tarayıcının yanıt vermesi içindir, işin süresi için değil. İş sayfada sürer,
	// bitip bitmediği kısa sorularla izlenir. Yoğun bilgisayarda süren iş böylece "yanıt vermedi" sayılmaz.
	const uzun = async (ifade, enCokMs = 600_000) => {
		const ad = `__uzun${++no}`;
		await d(`(window.${ad} = {}, Promise.resolve(${ifade}).then((v) => { window.${ad}.v = v ?? null; }, (e) => { window.${ad}.h = String(e?.stack ?? e); }), true)`);
		for (const son = Date.now() + enCokMs; Date.now() < son; await sleep(200)) {
			const r = await d(`!window.${ad} ? { h: "Sayfa yenilendi, beklenen işin sonucu kayboldu" } : "h" in window.${ad} ? { h: window.${ad}.h || "İş başarısız" } : "v" in window.${ad} ? { v: window.${ad}.v } : null`)
				// İş sayfanın kendisini de 30 saniyeden uzun meşgul edebilir; toplam süre dolana kadar yeniden sorulur.
				.catch((e) => { if (!/^Tarayıcı yanıt vermedi/.test(e.message)) throw e; });
			if (r?.h) throw Error(r.h);
			if (r) { await d(`delete window.${ad}`); return r.v; }
		}
		throw Error(`İş ${enCokMs / 1000} saniyede bitmedi`);
	};
	await gonder("Page.enable");
	await gonder("Runtime.enable");
	await gonder("Network.enable");
	await gonder("Emulation.setFocusEmulationEnabled", { enabled: true });
	const boyut = (gen, yuk, olcek = 1) =>
		gonder("Emulation.setDeviceMetricsOverride", { width: gen, height: yuk, deviceScaleFactor: olcek, mobile: false });
	await boyut(w, h, olcek ? 0 : 1);
	const ilk = { aktif: true, gorunum };
	await gonder("Page.addScriptToEvaluateOnNewDocument", {
		source: `if (location.protocol === "http:") { (${sahteArkaUc})(${JSON.stringify({ sqlAdres, izin, ornekler: ornekler(), senaryo, dosyalar, paketHatasi, ogrenciHatasi })});
			if (!sessionStorage.getItem("taklit-ilk")) {
				sessionStorage.setItem("taklit-ilk", "1");
				window.__taklit.d.aktif = ${JSON.stringify(ilk.aktif)} ? "p1" : null;
				window.__taklit.d.epoch = 1;
				sessionStorage.setItem("taklit", JSON.stringify(window.__taklit.d));
				sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(gorunum))});
				localStorage.setItem("cpp-guide-p1", "atlandi");
				localStorage.setItem("lab-guide-p1", "1");
			} }`,
	});
	const git = async (g) => {
		if (g) await d(`sessionStorage.setItem("praxbyte.gorunum", ${JSON.stringify(JSON.stringify(g))})`);
		await gonder("Page.navigate", { url: adres });
		await sleep(500);
	};
	await git();
	const q = (s) => `document.querySelector(${JSON.stringify(s)})`;
	const metin = (t) => `[...document.querySelectorAll("button")].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
	const bekle = async (ifade, tur = 400) => {
		for (let i = 0; i < tur; i++) {
			if (await d(`!!(${ifade})`).catch(() => false)) return;
			await sleep(50);
		}
		throw Error(`Beklenen durum yok: ${ifade}${hatalar.length ? ` · ${hatalar.join(" | ")}` : ""}`);
	};
	const tikla = async (ifade) => {
		await bekle(`${ifade} && !${ifade}.disabled`);
		await d(`${ifade}.click()`);
		await sleep(80);
	};
	const VK = { F5: 116, F7: 118, F8: 119, F11: 122, Escape: 27, Enter: 13, Tab: 9, s: 83, f: 70, ArrowUp: 38, ArrowDown: 40, "+": 187, "-": 189, 0: 48 };
	return {
		d, uzun, q, metin, bekle, tikla, git, boyut, gonder, hatalar,
		/** Değiştirici: 2 = Ctrl, 8 = Shift. */
		tus: async (key, modifiers = 0) => {
			for (const type of ["keyDown", "keyUp"])
				await gonder("Input.dispatchKeyEvent", {
					type, key, code: key.length === 1 ? `Key${key.toUpperCase()}` : key, windowsVirtualKeyCode: VK[key], modifiers,
					...(key === "Enter" && type === "keyDown" ? { text: "\r" } : {}),
				});
			await sleep(80);
		},
		yaz: async (text) => { await gonder("Input.insertText", { text }); await sleep(60); },
		/** React'in izlediği alana değer verir. */
		deger: (s, v) =>
			d(`(() => { const e = ${q(s)}; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); })()`),
		cek: async (yol) => {
			const r = await gonder("Page.captureScreenshot", { format: "png" });
			mkdirSync(join(yol, ".."), { recursive: true });
			writeFileSync(yol, Buffer.from(r.result.data, "base64"));
		},
		kapat: async () => {
			await gonder("Browser.close").catch(() => {});
			ws.close();
			await Promise.race([server.close(), sleep(5000)]);
			await sleep(700);
			if (surec.exitCode === null && surec.signalCode === null) {
				const bitti = new Promise((r) => surec.once("exit", r));
				surec.kill();
				await Promise.race([bitti, sleep(5000)]);
			}
			// Edge'in alt süreçleri dosyaları biraz daha tutabilir. Geçici klasörün kalması ekran hatası değildir;
			// yine de görünür olsun diye bildirilir.
			try {
				rmSync(klasor, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
			} catch (e) {
				console.warn(`UYARI: geçici klasör silinemedi (${e.code}): ${klasor}`);
			}
		},
	};
}
